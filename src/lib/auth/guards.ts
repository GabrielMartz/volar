import "server-only";
import { notFound, redirect } from "next/navigation";
import { getSessionUser, type SessionUser } from "@/lib/auth/session";

/** Ruta interna segura para redirigir tras el login (evita open redirects). */
export function safeNext(value: unknown, fallback = "/mi-cuenta"): string {
  if (typeof value !== "string") return fallback;
  if (!value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) return fallback;
  if (value.length > 300) return fallback;
  return value;
}

/** Para páginas: exige sesión; si no hay, redirige al login conservando el destino. */
export async function requireUser(next?: string): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) {
    redirect(next ? `/login?next=${encodeURIComponent(safeNext(next))}` : "/login");
  }
  return user;
}

/**
 * Para páginas de administración: exige rol ADMIN verificado en el servidor.
 * A un usuario sin permisos se le responde 404 para no revelar el panel.
 */
export async function requireAdmin(): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=%2Fadmin");
  if (user.rol !== "ADMIN") notFound();
  return user;
}

export class AuthorizationError extends Error {
  constructor(message = "No tienes permisos para realizar esta acción.") {
    super(message);
    this.name = "AuthorizationError";
  }
}

/** Para Server Actions: lanza AuthorizationError en lugar de redirigir. */
export async function assertUser(): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) throw new AuthorizationError("Tu sesión expiró. Inicia sesión de nuevo.");
  return user;
}

export async function assertAdmin(): Promise<SessionUser> {
  const user = await assertUser();
  if (user.rol !== "ADMIN") throw new AuthorizationError();
  return user;
}
