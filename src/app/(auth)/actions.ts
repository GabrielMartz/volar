"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { createSession, destroySession } from "@/lib/auth/session";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { loginLockMinutes, recordLoginAttempt } from "@/lib/auth/throttle";
import { safeNext } from "@/lib/auth/guards";
import { isUniqueViolation } from "@/lib/prisma-errors";
import {
  fieldErrorsOf,
  formValues,
  loginSchema,
  registroSchema,
  type FormState,
} from "@/lib/validations";

const ERROR_GENERICO = "Ocurrió un problema inesperado. Inténtalo de nuevo en unos minutos.";

export async function registrar(_prev: FormState, formData: FormData): Promise<FormState> {
  // Nunca se devuelven contraseñas al formulario.
  const values = formValues(formData, ["nombre", "apellido", "email", "telefono"]);
  const parsed = registroSchema.safeParse({
    ...values,
    password: String(formData.get("password") ?? ""),
    confirmacion: String(formData.get("confirmacion") ?? ""),
  });

  if (!parsed.success) {
    return { status: "error", message: "Revisa los campos marcados.", fieldErrors: fieldErrorsOf(parsed.error), values };
  }

  const { nombre, apellido, email, telefono, password } = parsed.data;
  let usuarioId: number;

  try {
    const existe = await prisma.usuario.findUnique({ where: { email }, select: { id: true } });
    if (existe) {
      return {
        status: "error",
        fieldErrors: { email: "Ya existe una cuenta con este correo. Inicia sesión." },
        values,
      };
    }

    const usuario = await prisma.usuario.create({
      // El rol se fija en el servidor: un registro público siempre es CLIENTE.
      data: { nombre, apellido, email, telefono, passwordHash: await hashPassword(password), rol: "CLIENTE" },
      select: { id: true },
    });
    usuarioId = usuario.id;
    await createSession(usuarioId);
  } catch (error) {
    if (isUniqueViolation(error)) {
      return { status: "error", fieldErrors: { email: "Ya existe una cuenta con este correo." }, values };
    }
    console.error("[registro]", error);
    return { status: "error", message: ERROR_GENERICO, values };
  }

  redirect(safeNext(formData.get("next"), "/mi-cuenta?bienvenida=1"));
}

export async function iniciarSesion(_prev: FormState, formData: FormData): Promise<FormState> {
  const values = formValues(formData, ["email"]);
  const parsed = loginSchema.safeParse({
    email: values.email,
    password: String(formData.get("password") ?? ""),
  });

  if (!parsed.success) {
    return { status: "error", fieldErrors: fieldErrorsOf(parsed.error), values };
  }

  const { email, password } = parsed.data;
  let destino: string;

  try {
    const bloqueo = await loginLockMinutes(email);
    if (bloqueo > 0) {
      return {
        status: "error",
        message: `Demasiados intentos fallidos. Inténtalo de nuevo en ${bloqueo} ${bloqueo === 1 ? "minuto" : "minutos"}.`,
        values,
      };
    }

    const usuario = await prisma.usuario.findUnique({
      where: { email },
      select: { id: true, passwordHash: true, rol: true, activo: true },
    });

    const valida = await verifyPassword(password, usuario?.passwordHash);
    if (!usuario || !valida) {
      await recordLoginAttempt(email, false);
      return { status: "error", message: "Correo o contraseña incorrectos.", values };
    }

    if (!usuario.activo) {
      return {
        status: "error",
        message: "Tu cuenta está desactivada. Escríbenos desde la página de contacto.",
        values,
      };
    }

    await recordLoginAttempt(email, true);
    await createSession(usuario.id);
    destino = safeNext(formData.get("next"), usuario.rol === "ADMIN" ? "/admin" : "/mi-cuenta");
  } catch (error) {
    console.error("[login]", error);
    return { status: "error", message: ERROR_GENERICO, values };
  }

  redirect(destino);
}

export async function cerrarSesion(): Promise<void> {
  try {
    await destroySession();
  } catch (error) {
    console.error("[logout]", error);
  }
  redirect("/");
}
