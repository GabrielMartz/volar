import "server-only";
import { AuthorizationError } from "@/lib/auth/guards";
import { ReservaError } from "@/lib/services/reservas";
import { isForeignKeyViolation } from "@/lib/prisma-errors";
import type { FormState } from "@/lib/validations";

/** Error de negocio del panel, con mensaje apto para mostrar. */
export class AdminError extends Error {
  constructor(
    message: string,
    public field?: string,
  ) {
    super(message);
    this.name = "AdminError";
  }
}

export function adminErrorState(error: unknown, scope: string, values?: Record<string, string>): FormState {
  if (error instanceof AdminError) {
    return {
      status: "error",
      message: error.message,
      fieldErrors: error.field ? { [error.field]: error.message } : undefined,
      values,
    };
  }
  if (error instanceof AuthorizationError || error instanceof ReservaError) {
    return { status: "error", message: error.message, values };
  }
  if (isForeignKeyViolation(error)) {
    return { status: "error", message: "No se puede completar: hay registros relacionados.", values };
  }
  console.error(`[admin:${scope}]`, error);
  return { status: "error", message: "Ocurrió un problema inesperado. Inténtalo de nuevo.", values };
}

/** Valida un id numérico recibido por la URL o un formulario. */
export function parseId(value: unknown): number | null {
  const n = Number(value);
  return Number.isInteger(n) && n > 0 && n < 2_147_483_647 ? n : null;
}
