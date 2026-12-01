import { z } from "zod";
import { addDaysISO, isValidISODate, todayISO } from "@/lib/dates";

/** Reglas de negocio de las reservas (compartidas por cliente y servidor). */
export const RESERVA_RULES = {
  /** Días mínimos de anticipación respecto a hoy. */
  anticipacionMinDias: 3,
  /** Hasta cuántos días en el futuro se puede reservar. */
  ventanaMaxDias: 365,
  /** Máximo de pasajeros en una sola reserva (además de la capacidad del paquete). */
  maxPasajerosPorReserva: 10,
} as const;

export function rangoFechasReserva(hoy = todayISO()) {
  return {
    min: addDaysISO(hoy, RESERVA_RULES.anticipacionMinDias),
    max: addDaysISO(hoy, RESERVA_RULES.ventanaMaxDias),
  };
}

export const fechaViajeSchema = z
  .string()
  .trim()
  .refine(isValidISODate, "Selecciona una fecha válida.")
  .refine((v) => v >= rangoFechasReserva().min, {
    message: `Reserva con al menos ${RESERVA_RULES.anticipacionMinDias} días de anticipación.`,
  })
  .refine((v) => v <= rangoFechasReserva().max, {
    message: "Solo se puede reservar hasta con un año de anticipación.",
  });

export const reservaSchema = z.object({
  fechaViaje: fechaViajeSchema,
  pasajeros: z.coerce
    .number({ error: "Indica el número de pasajeros." })
    .int("El número de pasajeros debe ser entero.")
    .min(1, "Debe viajar al menos 1 pasajero.")
    .max(RESERVA_RULES.maxPasajerosPorReserva, {
      message: `Máximo ${RESERVA_RULES.maxPasajerosPorReserva} pasajeros por reserva.`,
    }),
  notas: z
    .string()
    .trim()
    .max(500, "Las notas no pueden superar 500 caracteres.")
    .optional()
    .transform((v) => (v ? v : null)),
});

export type ReservaInput = z.infer<typeof reservaSchema>;
