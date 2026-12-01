import { z } from "zod";
import { emailSchema, passwordSchema, telefonoSchema } from "@/lib/validations";
import { slugify } from "@/lib/slug";

/* Checkboxes de formularios HTML: llegan como "on" o no llegan. */
const checkbox = z
  .union([z.literal("on"), z.literal("true"), z.literal("")])
  .optional()
  .transform((v) => v === "on" || v === "true");

const imagenSchema = z
  .string()
  .trim()
  .min(1, "Indica la URL de la imagen.")
  .max(500, "La URL es demasiado larga (máximo 500 caracteres).")
  .refine((v) => {
    try {
      return new URL(v).protocol === "https:";
    } catch {
      return false;
    }
  }, "Usa una URL https:// válida.");

const slugSchema = z
  .string()
  .trim()
  .max(120, "El identificador es demasiado largo.")
  .optional()
  .transform((v) => (v ? slugify(v) : ""));

const entero = (campo: string, min: number, max: number) =>
  z.coerce
    .number({ error: `Indica ${campo}.` })
    .int(`${campo[0].toUpperCase()}${campo.slice(1)} debe ser un número entero.`)
    .min(min, `El mínimo es ${min}.`)
    .max(max, `El máximo es ${max}.`);

export const destinoSchema = z
  .object({
    nombre: z.string().trim().min(2, "Escribe el nombre (mínimo 2 caracteres).").max(120),
    slug: slugSchema,
    pais: z.string().trim().min(2, "Escribe el país.").max(80),
    descripcion: z.string().trim().min(20, "La descripción debe tener al menos 20 caracteres.").max(5000),
    imagen: imagenSchema,
    destacado: checkbox,
    activo: checkbox,
  })
  .transform((d) => ({ ...d, slug: d.slug || slugify(d.nombre) }));

export type DestinoInput = z.infer<typeof destinoSchema>;

/**
 * Normaliza un precio escrito a mano a formato "1234567.89":
 *  "1.890.000" → "1890000"   "1.890.000,50" → "1890000.50"
 *  "1890000,5" → "1890000.5" "1890000.50"   → "1890000.50"
 */
export function normalizarPrecio(raw: string): string {
  const v = raw.replace(/[\s$]/g, "");
  if (/^\d{1,3}(\.\d{3})+(,\d{1,2})?$/.test(v)) return v.replaceAll(".", "").replace(",", ".");
  if (/^\d{1,3}(,\d{3})+(\.\d{1,2})?$/.test(v)) return v.replaceAll(",", "");
  if (/^\d+,\d{1,2}$/.test(v)) return v.replace(",", ".");
  return v;
}

export const paqueteSchema = z
  .object({
    nombre: z.string().trim().min(3, "Escribe el nombre (mínimo 3 caracteres).").max(150),
    slug: slugSchema,
    destinoId: z.coerce.number({ error: "Selecciona un destino." }).int().positive("Selecciona un destino."),
    descripcion: z.string().trim().min(20, "La descripción debe tener al menos 20 caracteres.").max(5000),
    // Precio en COP; se valida como texto para no perder precisión y se guarda como Decimal.
    precio: z
      .string()
      .trim()
      .transform(normalizarPrecio)
      .refine((v) => /^\d{1,10}(\.\d{1,2})?$/.test(v), "Escribe un precio válido (ej.: 1890000).")
      .refine((v) => Number(v) > 0, "El precio debe ser mayor que 0."),
    duracionDias: entero("la duración", 1, 60),
    capacidad: entero("la capacidad", 1, 500),
    imagen: imagenSchema,
    incluye: z
      .string()
      .max(3000, "La lista de servicios es demasiado larga.")
      .optional()
      .transform((v) =>
        (v ?? "")
          .split("\n")
          .map((l) => l.trim())
          .filter(Boolean)
          .slice(0, 30),
      )
      .refine((items) => items.every((i) => i.length <= 150), "Cada elemento debe tener máximo 150 caracteres."),
    destacado: checkbox,
    activo: checkbox,
  })
  .transform((d) => ({ ...d, slug: d.slug || slugify(d.nombre) }));

export type PaqueteInput = z.infer<typeof paqueteSchema>;

export const estadoReservaSchema = z.enum(["PENDIENTE", "CONFIRMADA", "CANCELADA"], {
  error: "Selecciona un estado válido.",
});

const rolSchema = z.enum(["CLIENTE", "ADMIN"], { error: "Selecciona un rol válido." });

const nombre = z.string().trim().min(2, "Mínimo 2 caracteres.").max(80);

export const usuarioCrearSchema = z.object({
  nombre,
  apellido: nombre,
  email: emailSchema,
  telefono: telefonoSchema,
  rol: rolSchema,
  password: passwordSchema,
});

export const usuarioEditarSchema = z.object({
  nombre,
  apellido: nombre,
  telefono: telefonoSchema,
  rol: rolSchema,
  activo: checkbox,
  // Opcional: solo si el administrador quiere restablecerla.
  password: z
    .string()
    .optional()
    .transform((v) => (v ? v : undefined))
    .pipe(passwordSchema.optional()),
});
