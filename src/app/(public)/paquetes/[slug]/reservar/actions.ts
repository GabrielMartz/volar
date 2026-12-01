"use server";

import { redirect } from "next/navigation";
import { AuthorizationError, assertUser } from "@/lib/auth/guards";
import { crearReserva, ReservaError } from "@/lib/services/reservas";
import { reservaSchema } from "@/lib/reservas-rules";
import { fieldErrorsOf, formValues, type FormState } from "@/lib/validations";

export async function crearReservaAction(slug: string, _prev: FormState, formData: FormData): Promise<FormState> {
  const values = formValues(formData, ["fechaViaje", "pasajeros", "notas"]);
  let codigo: string;

  try {
    // El usuario sale de la sesión del servidor, nunca del formulario.
    const user = await assertUser();

    const parsed = reservaSchema.safeParse(values);
    if (!parsed.success) {
      return { status: "error", message: "Revisa los datos de tu reserva.", fieldErrors: fieldErrorsOf(parsed.error), values };
    }

    ({ codigo } = await crearReserva({ usuarioId: user.id, slug, input: parsed.data }));
  } catch (error) {
    if (error instanceof AuthorizationError) {
      return { status: "error", message: error.message, values };
    }
    if (error instanceof ReservaError) {
      return {
        status: "error",
        message: error.message,
        fieldErrors: error.field ? { [error.field]: error.message } : undefined,
        values,
      };
    }
    console.error("[reserva]", error);
    return { status: "error", message: "No pudimos crear tu reserva. Inténtalo de nuevo.", values };
  }

  redirect(`/mi-cuenta/reservas/${codigo}?nueva=1`);
}
