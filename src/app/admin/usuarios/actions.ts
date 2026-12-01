"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { assertAdmin } from "@/lib/auth/guards";
import { hashPassword } from "@/lib/auth/password";
import { AdminError, adminErrorState } from "@/lib/admin-actions";
import { isUniqueViolation } from "@/lib/prisma-errors";
import { usuarioCrearSchema, usuarioEditarSchema } from "@/lib/validations-admin";
import { fieldErrorsOf, formValues, type FormState } from "@/lib/validations";

export async function crearUsuario(_prev: FormState, formData: FormData): Promise<FormState> {
  const values = formValues(formData, ["nombre", "apellido", "email", "telefono", "rol"]);
  try {
    await assertAdmin();
    const parsed = usuarioCrearSchema.safeParse({ ...values, password: String(formData.get("password") ?? "") });
    if (!parsed.success) {
      return { status: "error", message: "Revisa los campos marcados.", fieldErrors: fieldErrorsOf(parsed.error), values };
    }
    const { password, ...d } = parsed.data;
    await prisma.usuario.create({
      data: {
        nombre: d.nombre,
        apellido: d.apellido,
        email: d.email,
        telefono: d.telefono,
        rol: d.rol,
        passwordHash: await hashPassword(password),
      },
    });
  } catch (error) {
    if (isUniqueViolation(error)) {
      return { status: "error", fieldErrors: { email: "Ya existe un usuario con este correo." }, values };
    }
    return adminErrorState(error, "usuario-crear", values);
  }
  revalidatePath("/admin", "layout");
  redirect("/admin/usuarios?ok=creado");
}

/** ¿Quedaría al menos un administrador activo además del indicado? */
async function hayOtroAdminActivo(excluirId: number): Promise<boolean> {
  const otros = await prisma.usuario.count({ where: { rol: "ADMIN", activo: true, id: { not: excluirId } } });
  return otros > 0;
}

export async function actualizarUsuario(id: number, _prev: FormState, formData: FormData): Promise<FormState> {
  const values = formValues(formData, ["nombre", "apellido", "telefono", "rol", "activo"]);
  try {
    const admin = await assertAdmin();
    const parsed = usuarioEditarSchema.safeParse({ ...values, password: String(formData.get("password") ?? "") });
    if (!parsed.success) {
      return { status: "error", message: "Revisa los campos marcados.", fieldErrors: fieldErrorsOf(parsed.error), values };
    }
    const d = parsed.data;

    const actual = await prisma.usuario.findUnique({ where: { id }, select: { rol: true, activo: true } });
    if (!actual) throw new AdminError("El usuario no existe.");

    const pierdeAdmin = actual.rol === "ADMIN" && actual.activo && (d.rol !== "ADMIN" || !d.activo);
    if (id === admin.id && pierdeAdmin) {
      throw new AdminError("No puedes quitarte el rol de administrador ni desactivar tu propia cuenta.");
    }
    if (pierdeAdmin && !(await hayOtroAdminActivo(id))) {
      throw new AdminError("Debe quedar al menos un administrador activo.");
    }

    const passwordHash = d.password ? await hashPassword(d.password) : undefined;
    await prisma.$transaction(async (tx) => {
      await tx.usuario.update({
        where: { id },
        data: {
          nombre: d.nombre,
          apellido: d.apellido,
          telefono: d.telefono,
          rol: d.rol,
          activo: d.activo,
          ...(passwordHash ? { passwordHash } : {}),
        },
      });
      // Desactivar o restablecer la contraseña cierra las sesiones del usuario.
      if (!d.activo || d.password) {
        await tx.sesion.deleteMany({ where: { usuarioId: id } });
      }
    });
  } catch (error) {
    return adminErrorState(error, "usuario-editar", values);
  }
  revalidatePath("/admin", "layout");
  redirect("/admin/usuarios?ok=guardado");
}

export async function eliminarUsuario(id: number, _prev: FormState, _formData: FormData): Promise<FormState> {
  try {
    const admin = await assertAdmin();
    if (id === admin.id) throw new AdminError("No puedes eliminar tu propia cuenta.");

    const usuario = await prisma.usuario.findUnique({
      where: { id },
      select: { rol: true, activo: true, _count: { select: { reservas: true } } },
    });
    if (!usuario) throw new AdminError("El usuario no existe.");
    if (usuario._count.reservas > 0) {
      throw new AdminError("Tiene reservas registradas. Desactívalo en lugar de eliminarlo para conservar el historial.");
    }
    if (usuario.rol === "ADMIN" && usuario.activo && !(await hayOtroAdminActivo(id))) {
      throw new AdminError("Debe quedar al menos un administrador activo.");
    }
    // Las sesiones se eliminan en cascada.
    await prisma.usuario.delete({ where: { id } });
  } catch (error) {
    return adminErrorState(error, "usuario-eliminar");
  }
  revalidatePath("/admin", "layout");
  redirect("/admin/usuarios?ok=eliminado");
}
