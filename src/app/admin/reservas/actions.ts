"use server";

import { revalidatePath } from "next/cache";
import { assertAdmin } from "@/lib/auth/guards";
import { adminErrorState } from "@/lib/admin-actions";
import { cambiarEstadoReservaAdmin } from "@/lib/services/reservas";
import { estadoReservaSchema } from "@/lib/validations-admin";
import type { FormState } from "@/lib/validations";

export async function actualizarEstadoReserva(id: number, _prev: FormState, formData: FormData): Promise<FormState> {
  try {
    await assertAdmin();
    const parsed = estadoReservaSchema.safeParse(formData.get("estado"));
    if (!parsed.success) return { status: "error", message: "Selecciona un estado válido." };
    await cambiarEstadoReservaAdmin(id, parsed.data);
  } catch (error) {
    return adminErrorState(error, "reserva-estado");
  }
  revalidatePath("/admin", "layout");
  revalidatePath("/mi-cuenta", "layout");
  return { status: "success", message: "Estado actualizado." };
}
