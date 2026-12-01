import "server-only";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { generarReferenciaPago } from "@/lib/codes";
import { dateToISO, todayISO } from "@/lib/dates";
import { isUniqueViolation } from "@/lib/prisma-errors";

/*
 * PAGOS SIMULADOS — DEMOSTRACIÓN
 * No hay pasarela ni cobros reales. No se reciben ni guardan números de
 * tarjeta, CVV ni datos bancarios: solo el método ficticio elegido, una
 * referencia aleatoria y el resultado (aprobado/rechazado) que el usuario
 * selecciona explícitamente para la simulación.
 */

export const pagoSimuladoSchema = z.object({
  metodo: z.enum(["TARJETA_PRUEBA", "TRANSFERENCIA_SIMULADA"], {
    error: "Selecciona un método de pago de prueba.",
  }),
  resultado: z.enum(["APROBADO", "RECHAZADO"], {
    error: "Selecciona el resultado de la simulación.",
  }),
});

export type PagoSimuladoInput = z.infer<typeof pagoSimuladoSchema>;

export class PagoError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "PagoError";
  }
}

export async function procesarPagoSimulado(params: {
  usuarioId: number;
  codigo: string;
  input: PagoSimuladoInput;
}): Promise<{ estado: "APROBADO" | "RECHAZADO"; referencia: string }> {
  const { usuarioId, codigo, input } = params;

  for (let intento = 0; intento < 3; intento++) {
    try {
      return await prisma.$transaction(async (tx) => {
        // Bloquea la reserva: evita dos pagos simultáneos de la misma reserva.
        await tx.$queryRaw`SELECT id FROM reservas WHERE codigo = ${codigo} AND usuarioId = ${usuarioId} FOR UPDATE`;

        const reserva = await tx.reserva.findFirst({
          where: { codigo, usuarioId },
          select: {
            id: true,
            estado: true,
            fechaViaje: true,
            precioTotal: true,
            pago: { select: { id: true, estado: true } },
          },
        });

        if (!reserva) throw new PagoError("No encontramos esta reserva.");
        if (reserva.estado === "CANCELADA") throw new PagoError("Esta reserva está cancelada y no se puede pagar.");
        if (reserva.estado === "CONFIRMADA" || reserva.pago?.estado === "APROBADO") {
          throw new PagoError("Esta reserva ya está pagada y confirmada.");
        }
        if (dateToISO(reserva.fechaViaje) < todayISO()) {
          throw new PagoError("La fecha de viaje de esta reserva ya pasó.");
        }

        const referencia = generarReferenciaPago();
        // El monto sale de la reserva guardada, nunca del navegador.
        const datos = {
          metodo: input.metodo,
          referencia,
          monto: reserva.precioTotal,
          estado: input.resultado,
        };

        if (reserva.pago) {
          // Reintento tras un rechazo: se actualiza el registro único de pago.
          await tx.pago.update({
            where: { id: reserva.pago.id },
            data: { ...datos, intentos: { increment: 1 } },
          });
        } else {
          await tx.pago.create({ data: { ...datos, reservaId: reserva.id } });
        }

        if (input.resultado === "APROBADO") {
          await tx.reserva.update({ where: { id: reserva.id }, data: { estado: "CONFIRMADA" } });
        }
        // Si se rechaza, la reserva sigue PENDIENTE y puede volver a intentarse.

        return { estado: input.resultado, referencia };
      });
    } catch (error) {
      if (isUniqueViolation(error) && intento < 2) continue; // colisión de referencia
      throw error;
    }
  }
  throw new Error("No se pudo generar una referencia de pago única.");
}
