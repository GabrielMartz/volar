"use client";

import { useActionState } from "react";
import { Save } from "lucide-react";
import { ImageUrlField } from "@/components/admin/image-url-field";
import { Alert } from "@/components/ui/alert";
import { ButtonLink } from "@/components/ui/button";
import { CheckboxField } from "@/components/ui/checkbox-field";
import { InputField, SelectField, TextareaField } from "@/components/ui/form-field";
import { SubmitButton } from "@/components/ui/submit-button";
import { initialFormState, type FormState } from "@/lib/validations";

type Paquete = {
  nombre: string;
  slug: string;
  destinoId: number;
  descripcion: string;
  precio: string;
  duracionDias: number;
  capacidad: number;
  imagen: string;
  incluye: string[];
  destacado: boolean;
  activo: boolean;
};

type DestinoOpcion = { id: number; nombre: string; pais: string; activo: boolean };

export function PaqueteForm({
  action,
  paquete,
  destinos,
}: {
  action: (prev: FormState, formData: FormData) => Promise<FormState>;
  paquete?: Paquete;
  destinos: DestinoOpcion[];
}) {
  const [state, formAction] = useActionState(action, initialFormState);
  const errors = state.fieldErrors ?? {};
  const v = state.values;

  const inicial: Record<string, string> = paquete
    ? {
        nombre: paquete.nombre,
        slug: paquete.slug,
        destinoId: String(paquete.destinoId),
        descripcion: paquete.descripcion,
        // Decimal "1890000.00" → "1890000" para editarlo cómodamente.
        precio: paquete.precio.replace(/\.00$/, ""),
        duracionDias: String(paquete.duracionDias),
        capacidad: String(paquete.capacidad),
        imagen: paquete.imagen,
        incluye: paquete.incluye.join("\n"),
      }
    : {};
  const val = (k: string) => v?.[k] ?? inicial[k] ?? "";
  const checked = (k: "destacado" | "activo", fallback: boolean) => (v ? v[k] === "on" : paquete ? paquete[k] : fallback);

  return (
    <form action={formAction} noValidate className="flex flex-col gap-5 rounded-2xl bg-white p-6 shadow-card sm:p-8">
      {state.status === "error" && state.message && <Alert tone="error">{state.message}</Alert>}

      <InputField label="Nombre del paquete" name="nombre" required maxLength={150} defaultValue={val("nombre")} error={errors.nombre} />
      <div className="grid gap-5 sm:grid-cols-2">
        <SelectField label="Destino" name="destinoId" required defaultValue={val("destinoId")} error={errors.destinoId}>
          <option value="" disabled>
            Selecciona un destino
          </option>
          {destinos.map((d) => (
            <option key={d.id} value={d.id}>
              {d.nombre} ({d.pais}){d.activo ? "" : " — inactivo"}
            </option>
          ))}
        </SelectField>
        <InputField
          label="Identificador en la URL (slug)"
          name="slug"
          maxLength={120}
          defaultValue={val("slug")}
          error={errors.slug}
          hint="Opcional: se genera a partir del nombre."
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-3">
        <InputField label="Precio por persona (COP)" name="precio" inputMode="decimal" required defaultValue={val("precio")}
          error={errors.precio} placeholder="1890000" />
        <InputField label="Duración (días)" name="duracionDias" type="number" min={1} max={60} required
          defaultValue={val("duracionDias")} error={errors.duracionDias} />
        <InputField label="Capacidad por salida" name="capacidad" type="number" min={1} max={500} required
          defaultValue={val("capacidad")} error={errors.capacidad} hint="Pasajeros máximos por fecha." />
      </div>

      <TextareaField label="Descripción" name="descripcion" required rows={5} maxLength={5000}
        defaultValue={val("descripcion")} error={errors.descripcion} />
      <TextareaField
        label="¿Qué incluye? (uno por línea)"
        name="incluye"
        rows={6}
        maxLength={3000}
        defaultValue={val("incluye")}
        error={errors.incluye}
        placeholder={"Tiquetes aéreos ida y regreso\n3 noches de hotel\nDesayunos diarios"}
      />
      <ImageUrlField defaultValue={val("imagen")} error={errors.imagen} />

      <div className="grid gap-3 sm:grid-cols-2">
        <CheckboxField name="activo" label="Activo" description="Visible y reservable en el sitio." defaultChecked={checked("activo", true)} />
        <CheckboxField name="destacado" label="Destacado" description="Aparece en la página de inicio." defaultChecked={checked("destacado", false)} />
      </div>

      <div className="flex flex-wrap gap-3 pt-2">
        <SubmitButton pendingText="Guardando…">
          <Save className="size-4" aria-hidden />
          {paquete ? "Guardar cambios" : "Crear paquete"}
        </SubmitButton>
        <ButtonLink href="/admin/paquetes" variant="ghost">
          Cancelar
        </ButtonLink>
      </div>
    </form>
  );
}
