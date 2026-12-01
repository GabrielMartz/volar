import { z } from "zod";

/* ------------------------------------------------------------------ */
/* Utilidades                                                          */
/* ------------------------------------------------------------------ */

/** Primer valor de un parámetro de búsqueda (puede venir como array). */
export function firstParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

/** Convierte un ZodError en { campo: "primer mensaje" }. */
export function fieldErrorsOf(error: z.ZodError): Record<string, string> {
  const result: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "_form");
    result[key] ??= issue.message;
  }
  return result;
}

const textoOpcional = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((v) => (v ? v : undefined));

const enteroOpcional = z
  .string()
  .trim()
  .optional()
  .transform((v) => {
    if (!v) return undefined;
    const n = Number(v.replace(/[^\d]/g, ""));
    return Number.isFinite(n) && n >= 0 ? n : undefined;
  });

/* ------------------------------------------------------------------ */
/* Filtros del catálogo (searchParams)                                 */
/* ------------------------------------------------------------------ */

export const DURACIONES = {
  corta: { label: "Hasta 4 días", min: 1, max: 4 },
  media: { label: "5 a 7 días", min: 5, max: 7 },
  larga: { label: "8 días o más", min: 8, max: undefined },
} as const;

export type DuracionKey = keyof typeof DURACIONES;

export const ORDENES = {
  relevancia: "Destacados primero",
  "precio-asc": "Precio: menor a mayor",
  "precio-desc": "Precio: mayor a menor",
  duracion: "Duración más corta",
} as const;

export type OrdenKey = keyof typeof ORDENES;

/** Filtros de paquetes. Valores inválidos se ignoran en lugar de fallar. */
export const filtrosPaquetesSchema = z.object({
  q: textoOpcional(100),
  destino: textoOpcional(140),
  pais: textoOpcional(80),
  precioMin: enteroOpcional,
  precioMax: enteroOpcional,
  duracion: z
    .enum(Object.keys(DURACIONES) as [DuracionKey, ...DuracionKey[]])
    .optional()
    .catch(undefined),
  orden: z
    .enum(Object.keys(ORDENES) as [OrdenKey, ...OrdenKey[]])
    .optional()
    .catch(undefined),
});

export type FiltrosPaquetes = Partial<z.infer<typeof filtrosPaquetesSchema>>;

export const filtrosDestinosSchema = z.object({
  q: textoOpcional(100),
  pais: textoOpcional(80),
});

export type FiltrosDestinos = Partial<z.infer<typeof filtrosDestinosSchema>>;

type RawSearchParams = Record<string, string | string[] | undefined>;

export function parseFiltrosPaquetes(params: RawSearchParams): FiltrosPaquetes {
  const parsed = filtrosPaquetesSchema.safeParse({
    q: firstParam(params.q),
    destino: firstParam(params.destino),
    pais: firstParam(params.pais),
    precioMin: firstParam(params.precioMin),
    precioMax: firstParam(params.precioMax),
    duracion: firstParam(params.duracion),
    orden: firstParam(params.orden),
  });
  return parsed.success ? parsed.data : {};
}

export function parseFiltrosDestinos(params: RawSearchParams): FiltrosDestinos {
  const parsed = filtrosDestinosSchema.safeParse({
    q: firstParam(params.q),
    pais: firstParam(params.pais),
  });
  return parsed.success ? parsed.data : {};
}

/* ------------------------------------------------------------------ */
/* Contacto                                                            */
/* ------------------------------------------------------------------ */

export const contactoSchema = z.object({
  nombre: z
    .string()
    .trim()
    .min(2, "Escribe tu nombre (mínimo 2 caracteres).")
    .max(120, "El nombre es demasiado largo."),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .max(191, "El correo es demasiado largo.")
    .pipe(z.email("Escribe un correo electrónico válido.")),
  asunto: z
    .string()
    .trim()
    .min(3, "Escribe un asunto (mínimo 3 caracteres).")
    .max(150, "El asunto es demasiado largo."),
  contenido: z
    .string()
    .trim()
    .min(10, "Cuéntanos un poco más (mínimo 10 caracteres).")
    .max(3000, "El mensaje no puede superar 3000 caracteres."),
});

export type ContactoInput = z.infer<typeof contactoSchema>;

/** Estado genérico devuelto por las Server Actions de formularios. */
export type FormState = {
  status: "idle" | "success" | "error";
  message?: string;
  fieldErrors?: Record<string, string>;
  values?: Record<string, string>;
};

export const initialFormState: FormState = { status: "idle" };

/* ------------------------------------------------------------------ */
/* Autenticación y perfil                                              */
/* ------------------------------------------------------------------ */

export const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(1, "Escribe tu correo electrónico.")
  .max(191, "El correo es demasiado largo.")
  .pipe(z.email("Escribe un correo electrónico válido."));

// bcrypt solo usa los primeros 72 bytes, por eso el máximo.
export const passwordSchema = z
  .string()
  .min(8, "La contraseña debe tener al menos 8 caracteres.")
  .max(72, "La contraseña no puede superar 72 caracteres.")
  .regex(/[A-Za-zÁÉÍÓÚÑáéíóúñ]/, "Incluye al menos una letra.")
  .regex(/\d/, "Incluye al menos un número.");

const nombreSchema = (campo: string) =>
  z
    .string()
    .trim()
    .min(2, `Escribe tu ${campo} (mínimo 2 caracteres).`)
    .max(80, `El ${campo} es demasiado largo.`);

export const telefonoSchema = z
  .string()
  .trim()
  .max(30, "El teléfono es demasiado largo.")
  .regex(/^[+\d\s()-]*$/, "Usa solo números, espacios, +, ( ) y -.")
  .optional()
  .transform((v) => (v ? v : null));

export const registroSchema = z
  .object({
    nombre: nombreSchema("nombre"),
    apellido: nombreSchema("apellido"),
    email: emailSchema,
    telefono: telefonoSchema,
    password: passwordSchema,
    confirmacion: z.string(),
  })
  .refine((d) => d.password === d.confirmacion, {
    path: ["confirmacion"],
    message: "Las contraseñas no coinciden.",
  });

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Escribe tu contraseña.").max(72, "Contraseña no válida."),
});

export const perfilSchema = z.object({
  nombre: nombreSchema("nombre"),
  apellido: nombreSchema("apellido"),
  telefono: telefonoSchema,
});

export const cambioPasswordSchema = z
  .object({
    actual: z.string().min(1, "Escribe tu contraseña actual.").max(72),
    nueva: passwordSchema,
    confirmacion: z.string(),
  })
  .refine((d) => d.nueva === d.confirmacion, {
    path: ["confirmacion"],
    message: "Las contraseñas no coinciden.",
  })
  .refine((d) => d.nueva !== d.actual, {
    path: ["nueva"],
    message: "La nueva contraseña debe ser distinta de la actual.",
  });

/** Lee varios campos de texto de un FormData (para devolverlos al formulario). */
export function formValues(formData: FormData, keys: readonly string[]): Record<string, string> {
  return Object.fromEntries(keys.map((k) => [k, String(formData.get(k) ?? "")]));
}
