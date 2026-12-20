import { assertSameOrigin, handler, json } from "@/lib/api";
import { destroySession } from "@/lib/auth/session";

export const POST = handler(async (req: Request) => {
  assertSameOrigin(req);
  await destroySession();
  return json({ ok: true });
});
