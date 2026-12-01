"use server";

import { prisma } from "@/lib/prisma";
import { contactoSchema, fieldErrorsOf, type FormState } from "@/lib/validations";

export async function enviarMensaje(_prev: FormState, formData: FormData): Promise<FormState> {
  const values = {
    nombre: String(formData.get("nombre") ?? ""),
    email: String(formData.get("email") ?? ""),
    asunto: String(formData.get("asunto") ?? ""),
    contenido: String(formData.get("contenido") ?? ""),
  };

  // Campo trampa: los humanos no lo ven; si viene relleno, es un bot.
  // Se responde como éxito para no darle pistas.
  if (String(formData.get("sitio_web") ?? "").trim() !== "") {
    return { status: "success", message: "¡Gracias! Hemos recibido tu mensaje." };
  }

  const parsed = contactoSchema.safeParse(values);
  if (!parsed.success) {
    return {
      status: "error",
      message: "Revisa los campos marcados.",
      fieldErrors: fieldErrorsOf(parsed.error),
      values,
    };
  }

  try {
    await prisma.mensaje.create({ data: parsed.data });
  } catch (error) {
    console.error("[contacto] No se pudo guardar el mensaje:", error);
    return {
      status: "error",
      message: "No pudimos enviar tu mensaje en este momento. Inténtalo de nuevo más tarde.",
      values,
    };
  }

  return {
    status: "success",
    message: `¡Gracias, ${parsed.data.nombre}! Un asesor de VOLAR te responderá pronto a ${parsed.data.email}.`,
  };
}
