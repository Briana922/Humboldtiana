import { promises as fs } from "node:fs";
import path from "node:path";
import type { PrismaClient } from "@prisma/client";

/**
 * Proveedores de almacenamiento de archivos (sin dependencias de Next.js, para usarlos también desde el seed).
 * - "local" (por defecto): disco, en STORAGE_DIR.
 * - "database": PostgreSQL (tabla file_blobs). Útil en alojamientos sin disco persistente.
 */
export interface StorageProvider {
  put(key: string, data: Buffer): Promise<void>;
  get(key: string): Promise<Buffer>;
  remove(key: string): Promise<void>;
  removePrefix(prefix: string): Promise<void>;
}

export class LocalStorage implements StorageProvider {
  private root: string;
  constructor(root: string) { this.root = path.resolve(root); }
  private resolve(key: string) {
    const full = path.resolve(this.root, key);
    if (!full.startsWith(this.root + path.sep)) throw new Error("Clave de almacenamiento inválida");
    return full;
  }
  async put(key: string, data: Buffer) {
    const full = this.resolve(key);
    await fs.mkdir(path.dirname(full), { recursive: true });
    await fs.writeFile(full, data);
  }
  async get(key: string) { return fs.readFile(this.resolve(key)); }
  async remove(key: string) { await fs.rm(this.resolve(key), { force: true }); }
  async removePrefix(prefix: string) { await fs.rm(this.resolve(prefix), { recursive: true, force: true }); }
}

export class DatabaseStorage implements StorageProvider {
  constructor(private db: PrismaClient) {}
  async put(key: string, data: Buffer) {
    const bytes = new Uint8Array(data);
    await this.db.fileBlob.upsert({ where: { key }, create: { key, data: bytes }, update: { data: bytes } });
  }
  async get(key: string) {
    const row = await this.db.fileBlob.findUnique({ where: { key } });
    if (!row) throw new Error("Archivo no encontrado en el almacenamiento");
    return Buffer.from(row.data);
  }
  async remove(key: string) { await this.db.fileBlob.deleteMany({ where: { key } }); }
  async removePrefix(prefix: string) { await this.db.fileBlob.deleteMany({ where: { key: { startsWith: prefix.endsWith("/") ? prefix : `${prefix}/` } } }); }
}

export function createStorage(db: PrismaClient): StorageProvider {
  return process.env.STORAGE_DRIVER === "database"
    ? new DatabaseStorage(db)
    : new LocalStorage(path.resolve(process.cwd(), process.env.STORAGE_DIR ?? "storage/uploads"));
}
