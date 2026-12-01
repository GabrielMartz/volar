"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { AuthorizationError, assertUser } from "@/lib/auth/guards";
import { destroyOtherSessions } from "@/lib/auth/session";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { cancelarReservaDeUsuario, ReservaError } from "@/lib/services/reservas";
import { PagoError, pagoSimuladoSchema, procesarPagoSimulado } from "@/lib/services/pagos";
import {
  cambioPasswordSchema,
  fieldErrorsOf,
  formValues,
  perfilSchema,
  type FormState,
} from "@/lib/validations";

const ERROR_GENERICO = "Ocurrió un problema inesperado. Inténtalo de nuevo.";

function errorState(error: unknown, scope: string, values?: Record<string, string>): FormState {
  if (error instanceof AuthorizationError || error instanceof ReservaError || error instanceof PagoError) {
    return { status: "error", message: error.message, values };
  }
  console.error(`[${scope}]`, error);
  return { status: "error", message: ERROR_GENERICO, values };
}

/* ------------------------------ Perfil ------------------------------ */

export async function actualizarPerfil(_prev: FormState, formData: FormData): Promise<FormState> {
  const values = formValues(formData, ["nombre", "apellido", "telefono"]);
  try {
    const user = await assertUser();
    const parsed = perfilSchema.safeParse(values);
    if (!parsed.success) {
      return { status: "error", message: "Revisa los campos marcados.", fieldErrors: fieldErrorsOf(parsed.error), values };
    }
    // Solo se actualizan campos permitidos (sin rol, email ni contraseña).
    await prisma.usuario.update({
      where: { id: user.id },
      data: { nombre: parsed.data.nombre, apellido: parsed.data.apellido, telefono: parsed.data.telefono },
    });
  } catch (error) {
    return errorState(error, "perfil", values);
  }
  revalidatePath("/", "layout");
  return { status: "success", message: "Tus datos se guardaron correctamente.", values };
}

export async function cambiarPassword(_prev: FormState, formData: FormData): Promise<FormState> {
  try {
    const user = await assertUser();
    const parsed = cambioPasswordSchema.safeParse({
      actual: String(formData.get("actual") ?? ""),
      nueva: String(formData.get("nueva") ?? ""),
      confirmacion: String(formData.get("confirmacion") ?? ""),
    });
    if (!parsed.success) {
      return { status: "error", message: "Revisa los campos marcados.", fieldErrors: fieldErrorsOf(parsed.error) };
    }

    const actual = await prisma.usuario.findUnique({ where: { id: user.id }, select: { passwordHash: true } });
    if (!(await verifyPassword(parsed.data.actual, actual?.passwordHash))) {
      return { status: "error", fieldErrors: { actual: "La contraseña actual no es correcta." } };
    }

    await prisma.usuario.update({
      where: { id: user.id },
      data: { passwordHash: await hashPassword(parsed.data.nueva) },
    });
    // Por seguridad, se cierran las sesiones abiertas en otros dispositivos.
    await destroyOtherSessions(user.id, true);
  } catch (error) {
    return errorState(error, "password");
  }
  return { status: "success", message: "Contraseña actualizada. Cerramos tus sesiones en otros dispositivos." };
}

/* ----------------------------- Reservas ----------------------------- */

export async function cancelarReserva(codigo: string, _prev: FormState, _formData: FormData): Promise<FormState> {
  try {
    const user = await assertUser();
    await cancelarReservaDeUsuario(user.id, codigo);
  } catch (error) {
    return errorState(error, "cancelar-reserva");
  }
  revalidatePath("/mi-cuenta", "layout");
  return { status: "success", message: "Reserva cancelada." };
}

export async function pagarReserva(codigo: string, _prev: FormState, formData: FormData): Promise<FormState> {
  const values = formValues(formData, ["metodo", "resultado"]);
  let resultado: "APROBADO" | "RECHAZADO";

  try {
    const user = await assertUser();
    const parsed = pagoSimuladoSchema.safeParse(values);
    if (!parsed.success) {
      return { status: "error", message: "Completa las opciones del pago.", fieldErrors: fieldErrorsOf(parsed.error), values };
    }
    ({ estado: resultado } = await procesarPagoSimulado({ usuarioId: user.id, codigo, input: parsed.data }));
  } catch (error) {
    return errorState(error, "pago", values);
  }

  revalidatePath("/mi-cuenta", "layout");
  redirect(`/mi-cuenta/reservas/${codigo}?pago=${resultado === "APROBADO" ? "aprobado" : "rechazado"}`);
}
