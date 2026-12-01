import "server-only";
import { prisma } from "@/lib/prisma";

export type DbStatus =
  | { ok: true; destinos: number; paquetes: number }
  | { ok: false; motivo: string };

/** Comprueba la conexión a MySQL sin exponer detalles sensibles. */
export async function getDbStatus(): Promise<DbStatus> {
  try {
    const [destinos, paquetes] = await Promise.all([
      prisma.destino.count(),
      prisma.paquete.count(),
    ]);
    return { ok: true, destinos, paquetes };
  } catch (error) {
    console.error("[salud] Error de base de datos:", error);
    const message = error instanceof Error ? error.message : "";
    if (message.includes("DATABASE_URL")) {
      return { ok: false, motivo: "DATABASE_URL no está configurada." };
    }
    if (/doesn't exist|does not exist|P2021/i.test(message)) {
      return { ok: false, motivo: "Faltan las tablas: ejecuta las migraciones." };
    }
    return { ok: false, motivo: "No fue posible conectar con MySQL." };
  }
}
