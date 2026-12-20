import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { handler, HttpError, json, requireApiUser } from "@/lib/api";

const ALLOWED_MIME: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/svg+xml": ".svg",
};

const MAX_BYTES = 10 * 1024 * 1024; // 10 MB

/** POST /api/uploads/media — subida segura de portadas y figuras editoriales (editor en jefe). */
export const POST = handler(async (req: Request) => {
  await requireApiUser(req, ["EDITOR_IN_CHIEF"]);
  const form = await req.formData();
  const file = form.get("file");
  const folder = form.get("folder") === "covers" ? "covers" : "figures";

  if (!(file instanceof File)) throw new HttpError(400, "Seleccione una imagen para subir");
  if (file.size === 0) throw new HttpError(400, "El archivo está vacío");
  if (file.size > MAX_BYTES) throw new HttpError(413, "La imagen supera el máximo de 10 MB");

  const ext = ALLOWED_MIME[file.type];
  if (!ext) throw new HttpError(415, "Formato no admitido. Use JPG, PNG, WebP o SVG");

  const bytes = Buffer.from(await file.arrayBuffer());
  const filename = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}${ext}`;
  const dir = path.join(process.cwd(), "public", "uploads", folder);
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(path.join(dir, filename), bytes);

  return json({ url: `/uploads/${folder}/${filename}`, sizeBytes: file.size, mimeType: file.type }, 201);
});
