import "server-only";
import { prisma } from "@/lib/prisma";
import { generarCodigoReserva } from "@/lib/codes";
import { isoToDate } from "@/lib/dates";
import { isUniqueViolation } from "@/lib/prisma-errors";
import type { ReservaInput } from "@/lib/reservas-rules";
import type { Prisma } from "@/generated/prisma/client";

type Tx = Prisma.TransactionClient;

/** Error de negocio: su mensaje se puede mostrar al usuario. */
export class ReservaError extends Error {
  constructor(
    message: string,
    public field?: string,
  ) {
    super(message);
    this.name = "ReservaError";
  }
}

/** Pasajeros ya comprometidos (reservas no canceladas) en una salida. */
export async function pasajerosOcupados(
  db: Tx | typeof prisma,
  paqueteId: number,
  fechaViaje: Date,
  excluirReservaId?: number,
): Promise<number> {
  const agg = await db.reserva.aggregate({
    where: {
      paqueteId,
      fechaViaje,
      estado: { not: "CANCELADA" },
      ...(excluirReservaId ? { id: { not: excluirReservaId } } : {}),
    },
    _sum: { pasajeros: true },
  });
  return agg._sum.pasajeros ?? 0;
}

/**
 * Bloquea la fila del paquete hasta el fin de la transacción. Todas las
 * operaciones que comprometen cupos de un paquete pasan por aquí, así que se
 * serializan y no pueden sobrepasar la capacidad aunque lleguen a la vez.
 */
export async function bloquearPaquete(tx: Tx, paqueteId: number): Promise<void> {
  await tx.$queryRaw`SELECT id FROM paquetes WHERE id = ${paqueteId} FOR UPDATE`;
}

export async function getDisponibilidad(paqueteId: number, capacidad: number, fechaISO: string) {
  const ocupados = await pasajerosOcupados(prisma, paqueteId, isoToDate(fechaISO));
  return { capacidad, ocupados, disponibles: Math.max(0, capacidad - ocupados) };
}

/**
 * Crea una reserva PENDIENTE. El precio se toma siempre de la base de datos
 * (nunca del navegador) y se guarda una copia del precio unitario aplicado.
 */
export async function crearReserva(params: {
  usuarioId: number;
  slug: string;
  input: ReservaInput;
}): Promise<{ codigo: string }> {
  const { usuarioId, slug, input } = params;
  const fechaViaje = isoToDate(input.fechaViaje);

  // Reintenta solo si el código aleatorio colisiona (extremadamente improbable).
  for (let intento = 0; intento < 3; intento++) {
    try {
      return await prisma.$transaction(async (tx) => {
        const paquete = await tx.paquete.findFirst({
          where: { slug, activo: true, destino: { activo: true } },
          select: { id: true, precio: true, capacidad: true },
        });
        if (!paquete) throw new ReservaError("Este paquete ya no está disponible.");

        await bloquearPaquete(tx, paquete.id);

        const duplicada = await tx.reserva.findFirst({
          where: {
            usuarioId,
            paqueteId: paquete.id,
            fechaViaje,
            estado: { in: ["PENDIENTE", "CONFIRMADA"] },
          },
          select: { codigo: true },
        });
        if (duplicada) {
          throw new ReservaError(
            `Ya tienes una reserva para esta fecha (${duplicada.codigo}). Revísala en "Mis reservas".`,
            "fechaViaje",
          );
        }

        if (input.pasajeros > paquete.capacidad) {
          throw new ReservaError(
            `Este paquete admite como máximo ${paquete.capacidad} pasajeros por salida.`,
            "pasajeros",
          );
        }

        const ocupados = await pasajerosOcupados(tx, paquete.id, fechaViaje);
        const disponibles = paquete.capacidad - ocupados;
        if (input.pasajeros > disponibles) {
          throw new ReservaError(
            disponibles > 0
              ? `Solo quedan ${disponibles} ${disponibles === 1 ? "cupo" : "cupos"} para esta fecha.`
              : "No quedan cupos para esta fecha. Prueba con otra.",
            disponibles > 0 ? "pasajeros" : "fechaViaje",
          );
        }

        const reserva = await tx.reserva.create({
          data: {
            codigo: generarCodigoReserva(),
            fechaViaje,
            pasajeros: input.pasajeros,
            precioUnitario: paquete.precio,
            precioTotal: paquete.precio.mul(input.pasajeros),
            notas: input.notas,
            estado: "PENDIENTE",
            usuarioId,
            paqueteId: paquete.id,
          },
          select: { codigo: true },
        });
        return reserva;
      });
    } catch (error) {
      if (isUniqueViolation(error) && intento < 2) continue;
      throw error;
    }
  }
  throw new Error("No se pudo generar un código de reserva único.");
}

/** El cliente solo puede cancelar reservas propias que siguen pendientes. */
export async function cancelarReservaDeUsuario(usuarioId: number, codigo: string): Promise<void> {
  const result = await prisma.reserva.updateMany({
    where: { codigo, usuarioId, estado: "PENDIENTE" },
    data: { estado: "CANCELADA" },
  });
  if (result.count === 0) {
    throw new ReservaError("Esta reserva ya no se puede cancelar desde tu cuenta.");
  }
}

/**
 * Cambio de estado desde el panel de administración. Reactivar una reserva
 * cancelada vuelve a comprometer cupos, así que se revalida la capacidad.
 */
export async function cambiarEstadoReservaAdmin(
  reservaId: number,
  nuevoEstado: "PENDIENTE" | "CONFIRMADA" | "CANCELADA",
): Promise<void> {
  await prisma.$transaction(async (tx) => {
    const reserva = await tx.reserva.findUnique({
      where: { id: reservaId },
      select: { id: true, estado: true, pasajeros: true, fechaViaje: true, paqueteId: true },
    });
    if (!reserva) throw new ReservaError("La reserva no existe.");
    if (reserva.estado === nuevoEstado) return;

    if (reserva.estado === "CANCELADA") {
      await bloquearPaquete(tx, reserva.paqueteId);
      const paquete = await tx.paquete.findUniqueOrThrow({
        where: { id: reserva.paqueteId },
        select: { capacidad: true },
      });
      const ocupados = await pasajerosOcupados(tx, reserva.paqueteId, reserva.fechaViaje, reserva.id);
      if (ocupados + reserva.pasajeros > paquete.capacidad) {
        throw new ReservaError(
          `No se puede reactivar: solo quedan ${Math.max(0, paquete.capacidad - ocupados)} cupos para esa fecha.`,
        );
      }
    }

    await tx.reserva.update({ where: { id: reserva.id }, data: { estado: nuevoEstado } });
  });
}
