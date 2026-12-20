import "server-only";
import path from "node:path";
import crypto from "node:crypto";

import { prisma } from "./prisma";
import { createStorage, type StorageProvider } from "./storage-core";

export type { StorageProvider };
export const storage: StorageProvider = createStorage(prisma);

export const MAX_UPLOAD_BYTES = Number(process.env.MAX_UPLOAD_MB ?? 50) * 1024 * 1024;

const ALLOWED: Record<string, string[]> = {
  document: [
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "application/vnd.oasis.opendocument.text",
    "application/x-tex",
    "text/x-tex",
    "application/rtf",
  ],
  image: ["image/png", "image/jpeg", "image/tiff", "image/svg+xml", "image/webp", "application/pdf", "application/postscript"],
  any: [],
};

export function checkUpload(file: File, category: keyof typeof ALLOWED) {
  if (file.size === 0) return "El archivo está vacío.";
  if (file.size > MAX_UPLOAD_BYTES) return `El archivo «${file.name}» supera el máximo permitido.`;
  const allowed = ALLOWED[category];
  if (allowed.length && file.type && !allowed.includes(file.type)) {
    return `Formato no admitido para «${file.name}» (${file.type}).`;
  }
  return null;
}

export async function saveUpload(file: File, folder: string) {
  const buf = Buffer.from(await file.arrayBuffer());
  const ext = path.extname(file.name).toLowerCase().replace(/[^.a-z0-9]/g, "").slice(0, 10);
  const key = `${folder}/${crypto.randomUUID()}${ext}`;
  await storage.put(key, buf);
  return {
    storageKey: key,
    originalName: file.name.slice(0, 255),
    mimeType: file.type || "application/octet-stream",
    sizeBytes: buf.length,
    sha256: crypto.createHash("sha256").update(buf).digest("hex"),
  };
}
