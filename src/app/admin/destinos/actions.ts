"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { assertAdmin } from "@/lib/auth/guards";
import { AdminError, adminErrorState } from "@/lib/admin-actions";
import { isUniqueViolation } from "@/lib/prisma-errors";
import { destinoSchema } from "@/lib/validations-admin";
import { fieldErrorsOf, formValues, type FormState } from "@/lib/validations";

const CAMPOS = ["nombre", "slug", "pais", "descripcion", "imagen", "destacado", "activo"] as const;

function revalidarCatalogo() {
  revalidatePath("/", "layout");
}

export async function guardarDestino(id: number | null, _prev: FormState, formData: FormData): Promise<FormState> {
  const values = formValues(formData, CAMPOS);
  try {
    await assertAdmin();
    const parsed = destinoSchema.safeParse(values);
    if (!parsed.success) {
      return { status: "error", message: "Revisa los campos marcados.", fieldErrors: fieldErrorsOf(parsed.error), values };
    }
    // Asignación explícita de campos permitidos (sin asignación masiva).
    const { nombre, slug, pais, descripcion, imagen, destacado, activo } = parsed.data;
    const data = { nombre, slug, pais, descripcion, imagen, destacado, activo };

    if (id) {
      await prisma.destino.update({ where: { id }, data });
    } else {
      await prisma.destino.create({ data });
    }
  } catch (error) {
    if (isUniqueViolation(error)) {
      return { status: "error", fieldErrors: { slug: "Ya existe un destino con este identificador (slug)." }, values };
    }
    return adminErrorState(error, "destino", values);
  }
  revalidarCatalogo();
  redirect(`/admin/destinos?ok=${id ? "guardado" : "creado"}`);
}

export async function alternarDestino(
  id: number,
  campo: "activo" | "destacado",
  _prev: FormState,
  _formData: FormData,
): Promise<FormState> {
  try {
    await assertAdmin();
    // Los argumentos enlazados con .bind() llegan del navegador: se validan.
    if (campo !== "activo" && campo !== "destacado") throw new AdminError("Operación no válida.");
    const actual = await prisma.destino.findUnique({ where: { id }, select: { activo: true, destacado: true } });
    if (!actual) throw new AdminError("El destino no existe.");
    await prisma.destino.update({ where: { id }, data: { [campo]: !actual[campo] } });
  } catch (error) {
    return adminErrorState(error, "destino-alternar");
  }
  revalidarCatalogo();
  return { status: "success" };
}

export async function eliminarDestino(id: number, _prev: FormState, _formData: FormData): Promise<FormState> {
  try {
    await assertAdmin();
    const paquetes = await prisma.paquete.count({ where: { destinoId: id } });
    if (paquetes > 0) {
      throw new AdminError(
        `Tiene ${paquetes} ${paquetes === 1 ? "paquete" : "paquetes"}. Elimínalos o desactiva el destino.`,
      );
    }
    await prisma.destino.delete({ where: { id } });
  } catch (error) {
    return adminErrorState(error, "destino-eliminar");
  }
  revalidarCatalogo();
  redirect("/admin/destinos?ok=eliminado");
}
