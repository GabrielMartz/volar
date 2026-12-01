import "server-only";
import { prisma } from "@/lib/prisma";

const WINDOW_MINUTES = 15;
const MAX_FAILURES = 5;

/** Minutos restantes de bloqueo para un correo, o 0 si puede intentarlo. */
export async function loginLockMinutes(email: string): Promise<number> {
  const since = new Date(Date.now() - WINDOW_MINUTES * 60_000);
  const failures = await prisma.intentoLogin.findMany({
    where: { email, exitoso: false, createdAt: { gte: since } },
    select: { createdAt: true },
    orderBy: { createdAt: "asc" },
  });
  if (failures.length < MAX_FAILURES) return 0;

  // El bloqueo termina cuando el intento fallido más antiguo de la ventana caduca.
  const oldest = failures[failures.length - MAX_FAILURES].createdAt.getTime();
  const remainingMs = oldest + WINDOW_MINUTES * 60_000 - Date.now();
  return Math.max(1, Math.ceil(remainingMs / 60_000));
}

export async function recordLoginAttempt(email: string, exitoso: boolean): Promise<void> {
  if (exitoso) {
    // Un acceso correcto reinicia el contador de fallos de ese correo.
    await prisma.intentoLogin.deleteMany({ where: { email } });
    return;
  }
  await prisma.$transaction([
    prisma.intentoLogin.create({ data: { email, exitoso: false } }),
    // Limpieza oportunista de registros antiguos.
    prisma.intentoLogin.deleteMany({
      where: { createdAt: { lt: new Date(Date.now() - 24 * 60 * 60_000) } },
    }),
  ]);
}
