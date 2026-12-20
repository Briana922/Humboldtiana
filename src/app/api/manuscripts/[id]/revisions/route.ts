import { handler, HttpError, json, requireApiUser } from "@/lib/api";
import { checkUpload, saveUpload } from "@/lib/storage";
import { submitRevision } from "@/server/manuscripts";

type Ctx = { params: Promise<{ id: string }> };

/** POST multipart: responseLetter (texto), manuscript (archivo corregido), responseFile?, figures[]? */
export const POST = handler(async (req: Request, { params }: Ctx) => {
  const user = await requireApiUser(req);
  const { id } = await params;
  const form = await req.formData();
  const responseLetter = String(form.get("responseLetter") ?? "").trim();
  if (responseLetter.length < 20) throw new HttpError(422, "Incluya una respuesta a los revisores (mínimo 20 caracteres)");
  const main = form.get("manuscript");
  if (!(main instanceof File) || main.size === 0) throw new HttpError(422, "Adjunte la versión corregida del manuscrito");
  const response = form.get("responseFile");
  const figures = form.getAll("figures").filter((f): f is File => f instanceof File && f.size > 0);
  const err = [checkUpload(main, "document"), response instanceof File && response.size ? checkUpload(response, "document") : null, ...figures.map((f) => checkUpload(f, "image"))].filter(Boolean);
  if (err.length) throw new HttpError(422, err.join(" "));

  const files: Parameters<typeof submitRevision>[3] = [{ kind: "REVISION", data: await saveUpload(main, "revisions") }];
  if (response instanceof File && response.size) files.push({ kind: "RESPONSE_LETTER", data: await saveUpload(response, "revisions") });
  for (const f of figures) files.push({ kind: "FIGURE", data: await saveUpload(f, "figures") });
  return json(await submitRevision(user, id, responseLetter, files), 201);
});
