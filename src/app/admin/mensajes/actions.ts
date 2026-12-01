"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { assertAdmin } from "@/lib/auth/guards";
import { AdminError, adminErrorState } from "@/lib/admin-actions";
import type { FormState } from "@/lib/validations";

export async function alternarLeido(id: number, _prev: FormState, _formData: FormData): Promise<FormState> {
  try {
    await assertAdmin();
    const m = await prisma.mensaje.findUnique({ where: { id }, select: { leido: true } });
    if (!m) throw new AdminError("El mensaje no existe.");
    await prisma.mensaje.update({ where: { id }, data: { leido: !m.leido } });
  } catch (error) {
    return adminErrorState(error, "mensaje-leido");
  }
  revalidatePath("/admin", "layout");
  return { status: "success" };
}

export async function eliminarMensaje(id: number, _prev: FormState, _formData: FormData): Promise<FormState> {
  try {
    await assertAdmin();
    await prisma.mensaje.deleteMany({ where: { id } });
  } catch (error) {
    return adminErrorState(error, "mensaje-eliminar");
  }
  revalidatePath("/admin", "layout");
  return { status: "success" };
}
