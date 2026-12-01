"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { assertAdmin } from "@/lib/auth/guards";
import { AdminError, adminErrorState } from "@/lib/admin-actions";
import { isUniqueViolation } from "@/lib/prisma-errors";
import { paqueteSchema } from "@/lib/validations-admin";
import { fieldErrorsOf, formValues, type FormState } from "@/lib/validations";

const CAMPOS = [
  "nombre",
  "slug",
  "destinoId",
  "descripcion",
  "precio",
  "duracionDias",
  "capacidad",
  "imagen",
  "incluye",
  "destacado",
  "activo",
] as const;

export async function guardarPaquete(id: number | null, _prev: FormState, formData: FormData): Promise<FormState> {
  const values = formValues(formData, CAMPOS);
  try {
    await assertAdmin();
    const parsed = paqueteSchema.safeParse(values);
    if (!parsed.success) {
      return { status: "error", message: "Revisa los campos marcados.", fieldErrors: fieldErrorsOf(parsed.error), values };
    }
    const d = parsed.data;

    const destino = await prisma.destino.findUnique({ where: { id: d.destinoId }, select: { id: true } });
    if (!destino) throw new AdminError("El destino seleccionado no existe.", "destinoId");

    const data = {
      nombre: d.nombre,
      slug: d.slug,
      descripcion: d.descripcion,
      precio: d.precio, // string → Decimal sin pasar por Number
      duracionDias: d.duracionDias,
      capacidad: d.capacidad,
      imagen: d.imagen,
      incluye: d.incluye,
      destacado: d.destacado,
      activo: d.activo,
      destinoId: d.destinoId,
    };

    if (id) {
      await prisma.paquete.update({ where: { id }, data });
    } else {
      await prisma.paquete.create({ data });
    }
  } catch (error) {
    if (isUniqueViolation(error)) {
      return { status: "error", fieldErrors: { slug: "Ya existe un paquete con este identificador (slug)." }, values };
    }
    return adminErrorState(error, "paquete", values);
  }
  revalidatePath("/", "layout");
  redirect(`/admin/paquetes?ok=${id ? "guardado" : "creado"}`);
}

export async function alternarPaquete(
  id: number,
  campo: "activo" | "destacado",
  _prev: FormState,
  _formData: FormData,
): Promise<FormState> {
  try {
    await assertAdmin();
    // Los argumentos enlazados con .bind() llegan del navegador: se validan.
    if (campo !== "activo" && campo !== "destacado") throw new AdminError("Operación no válida.");
    const actual = await prisma.paquete.findUnique({ where: { id }, select: { activo: true, destacado: true } });
    if (!actual) throw new AdminError("El paquete no existe.");
    await prisma.paquete.update({ where: { id }, data: { [campo]: !actual[campo] } });
  } catch (error) {
    return adminErrorState(error, "paquete-alternar");
  }
  revalidatePath("/", "layout");
  return { status: "success" };
}

export async function eliminarPaquete(id: number, _prev: FormState, _formData: FormData): Promise<FormState> {
  try {
    await assertAdmin();
    const reservas = await prisma.reserva.count({ where: { paqueteId: id } });
    if (reservas > 0) {
      throw new AdminError(
        `Tiene ${reservas} ${reservas === 1 ? "reserva" : "reservas"} en su historial. Desactívalo en lugar de eliminarlo.`,
      );
    }
    await prisma.paquete.delete({ where: { id } });
  } catch (error) {
    return adminErrorState(error, "paquete-eliminar");
  }
  revalidatePath("/", "layout");
  redirect("/admin/paquetes?ok=eliminado");
}
