import "server-only";
import { NextResponse } from "next/server";
import { ZodError } from "zod";
import type { Role } from "@prisma/client";
import { getCurrentUser, hasRole, type CurrentUser } from "@/lib/auth/session";

export class HttpError extends Error {
  constructor(public status: number, message: string, public details?: unknown) {
    super(message);
  }
}

export function json<T>(data: T, init?: number | ResponseInit) {
  return NextResponse.json(data, typeof init === "number" ? { status: init } : init);
}

/** Envuelve un handler REST con manejo uniforme de errores. */
export function handler<Args extends unknown[]>(fn: (...args: Args) => Promise<Response>) {
  return async (...args: Args): Promise<Response> => {
    try {
      return await fn(...args);
    } catch (err) {
      if (err instanceof HttpError) return json({ error: err.message, details: err.details }, err.status);
      if (err instanceof ZodError) {
        return json({ error: "Datos inválidos", details: err.flatten() }, 422);
      }
      console.error(err);
      return json({ error: "Error interno del servidor" }, 500);
    }
  };
}

/** Protección CSRF básica: las peticiones que modifican estado deben venir del mismo origen. */
export function assertSameOrigin(req: Request) {
  if (["GET", "HEAD", "OPTIONS"].includes(req.method)) return;
  // Los navegadores marcan las solicitudes entre sitios; se rechazan aunque falte Origin.
  if (req.headers.get("sec-fetch-site") === "cross-site") throw new HttpError(403, "Origen no permitido");
  const origin = req.headers.get("origin");
  if (!origin) return; // clientes no-navegador (curl, integraciones) dependen de la cookie SameSite
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  try {
    if (new URL(origin).host !== host) throw new HttpError(403, "Origen no permitido");
  } catch (e) {
    if (e instanceof HttpError) throw e;
    throw new HttpError(403, "Origen no permitido");
  }
}

export async function requireApiUser(req: Request, roles?: Role[]): Promise<CurrentUser> {
  assertSameOrigin(req);
  const user = await getCurrentUser();
  if (!user) throw new HttpError(401, "Debe iniciar sesión");
  if (roles && roles.length && !hasRole(user, ...roles)) throw new HttpError(403, "Permisos insuficientes");
  return user;
}
