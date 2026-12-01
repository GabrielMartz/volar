import "server-only";
import { createHmac, randomBytes } from "node:crypto";
import { cache } from "react";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { getAuthSecret, isProduction } from "@/lib/env";
import type { Rol } from "@/generated/prisma/client";

/*
 * Sesiones de servidor:
 * - La cookie guarda un token aleatorio de 256 bits (HttpOnly, SameSite=Lax,
 *   Secure en producción). Nunca se expone a JavaScript del navegador.
 * - En MySQL solo se guarda HMAC-SHA256(AUTH_SECRET, token): una fuga de la
 *   base de datos no permite suplantar sesiones.
 * - Cerrar sesión elimina el registro, así que el token queda inválido.
 */

export const SESSION_COOKIE = "volar_sesion";
const SESSION_DAYS = 7;

export type SessionUser = {
  id: number;
  nombre: string;
  apellido: string;
  email: string;
  telefono: string | null;
  rol: Rol;
};

function hashToken(token: string): string {
  return createHmac("sha256", getAuthSecret()).update(token).digest("hex");
}

export async function createSession(usuarioId: number): Promise<void> {
  const token = randomBytes(32).toString("base64url");
  const expiraEn = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);

  await prisma.$transaction([
    // Limpieza oportunista de sesiones vencidas del usuario.
    prisma.sesion.deleteMany({ where: { usuarioId, expiraEn: { lt: new Date() } } }),
    prisma.sesion.create({ data: { usuarioId, tokenHash: hashToken(token), expiraEn } }),
  ]);

  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: isProduction,
    sameSite: "lax",
    path: "/",
    expires: expiraEn,
  });
}

/**
 * Usuario de la sesión actual, o null. Se memoriza por petición con `cache`
 * para que layout, páginas y componentes compartan una sola consulta.
 */
export const getSessionUser = cache(async (): Promise<SessionUser | null> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token || token.length > 100) return null;

  const sesion = await prisma.sesion.findUnique({
    where: { tokenHash: hashToken(token) },
    select: {
      expiraEn: true,
      usuario: {
        select: {
          id: true,
          nombre: true,
          apellido: true,
          email: true,
          telefono: true,
          rol: true,
          activo: true,
        },
      },
    },
  });

  if (!sesion || sesion.expiraEn < new Date() || !sesion.usuario.activo) return null;

  const { id, nombre, apellido, email, telefono, rol } = sesion.usuario;
  return { id, nombre, apellido, email, telefono, rol };
});

/** Elimina la sesión actual de la base de datos y borra la cookie. */
export async function destroySession(): Promise<void> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token) {
    await prisma.sesion.deleteMany({ where: { tokenHash: hashToken(token) } });
  }
  store.delete(SESSION_COOKIE);
}

/** Cierra todas las sesiones de un usuario salvo, opcionalmente, la actual. */
export async function destroyOtherSessions(usuarioId: number, keepCurrent: boolean): Promise<void> {
  const token = keepCurrent ? (await cookies()).get(SESSION_COOKIE)?.value : undefined;
  await prisma.sesion.deleteMany({
    where: {
      usuarioId,
      ...(token ? { tokenHash: { not: hashToken(token) } } : {}),
    },
  });
}
