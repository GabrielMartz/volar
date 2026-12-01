import type { BadgeTone } from "@/components/ui/badge";

export type EstadoReservaValue = "PENDIENTE" | "CONFIRMADA" | "CANCELADA";
export type EstadoPagoValue = "PENDIENTE" | "APROBADO" | "RECHAZADO";
export type MetodoPagoValue = "TARJETA_PRUEBA" | "TRANSFERENCIA_SIMULADA";
export type RolValue = "CLIENTE" | "ADMIN";

export const ESTADOS_RESERVA: Record<EstadoReservaValue, { label: string; tone: BadgeTone }> = {
  PENDIENTE: { label: "Pendiente de pago", tone: "amber" },
  CONFIRMADA: { label: "Confirmada", tone: "green" },
  CANCELADA: { label: "Cancelada", tone: "red" },
};

export const ESTADOS_PAGO: Record<EstadoPagoValue, { label: string; tone: BadgeTone }> = {
  PENDIENTE: { label: "Pago pendiente", tone: "amber" },
  APROBADO: { label: "Pago aprobado", tone: "green" },
  RECHAZADO: { label: "Pago rechazado", tone: "red" },
};

export const METODOS_PAGO: Record<MetodoPagoValue, { label: string; descripcion: string }> = {
  TARJETA_PRUEBA: {
    label: "Tarjeta de prueba",
    descripcion: "Simula un pago con tarjeta. No se solicitan datos de tarjeta.",
  },
  TRANSFERENCIA_SIMULADA: {
    label: "Transferencia simulada",
    descripcion: "Simula una transferencia bancaria. No se solicitan datos bancarios.",
  },
};

export const ROLES: Record<RolValue, { label: string; tone: BadgeTone }> = {
  CLIENTE: { label: "Cliente", tone: "neutral" },
  ADMIN: { label: "Administrador", tone: "blue" },
};
