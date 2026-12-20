import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { Role, User } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { roleList } from "@/lib/json";
import { SESSION_COOKIE, SESSION_MAX_AGE, signSession, verifySession } from "./token";

export type CurrentUser = Pick<User, "id" | "email" | "name" | "isDemo"> & { roles: Role[] };

/** Usuario autenticado, leído siempre desde la base de datos (los roles nunca se toman solo del token). */
export async function getCurrentUser(): Promise<CurrentUser | null> {
  const store = await cookies();
  const session = await verifySession(store.get(SESSION_COOKIE)?.value);
  if (!session) return null;
  const user = await prisma.user.findUnique({
    where: { id: session.sub },
    select: { id: true, email: true, name: true, roles: true, isDemo: true, active: true },
  });
  if (!user || !user.active) return null;
  return { id: user.id, email: user.email, name: user.name, roles: roleList(user.roles), isDemo: user.isDemo };
}

export async function createSession(user: { id: string; name: string; email: string; roles: Role[] }) {
  const token = await signSession({ sub: user.id, name: user.name, email: user.email, roles: user.roles });
  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
}

export async function destroySession() {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}

export function hasRole(user: Pick<CurrentUser, "roles"> | null, ...roles: Role[]) {
  if (!user) return false;
  if (user.roles.includes("EDITOR_IN_CHIEF")) return true; // el editor en jefe tiene todas las capacidades
  return roles.some((r) => user.roles.includes(r));
}

export const isEditor = (u: Pick<CurrentUser, "roles"> | null) => hasRole(u, "EDITOR");
export const isChief = (u: Pick<CurrentUser, "roles"> | null) => !!u && u.roles.includes("EDITOR_IN_CHIEF");

/** Para páginas del panel: redirige a /ingresar si no hay sesión o falta el rol. */
export async function requireUser(roles?: Role[]): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/ingresar");
  if (roles && roles.length && !hasRole(user, ...roles)) redirect("/panel?error=permiso");
  return user;
}
