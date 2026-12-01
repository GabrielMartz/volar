import "server-only";
import { randomInt } from "node:crypto";
import { todayISO } from "@/lib/dates";

// Sin caracteres ambiguos (0/O, 1/I/L) para que el código sea fácil de dictar.
const ALFABETO = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

function aleatorio(longitud: number): string {
  let out = "";
  for (let i = 0; i < longitud; i++) out += ALFABETO[randomInt(ALFABETO.length)];
  return out;
}

/** Código de reserva legible y único (la BD lo garantiza con @unique): VOL-7KQ2MX */
export function generarCodigoReserva(): string {
  return `VOL-${aleatorio(6)}`;
}

/** Referencia ficticia de pago simulado: SIM-20261130-8H3KQ2MZ */
export function generarReferenciaPago(): string {
  return `SIM-${todayISO().replaceAll("-", "")}-${aleatorio(8)}`;
}
