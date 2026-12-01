"use client";

import { useActionState } from "react";
import { Save } from "lucide-react";
import { ImageUrlField } from "@/components/admin/image-url-field";
import { Alert } from "@/components/ui/alert";
import { ButtonLink } from "@/components/ui/button";
import { CheckboxField } from "@/components/ui/checkbox-field";
import { InputField, TextareaField } from "@/components/ui/form-field";
import { SubmitButton } from "@/components/ui/submit-button";
import { initialFormState, type FormState } from "@/lib/validations";

type Destino = {
  nombre: string;
  slug: string;
  pais: string;
  descripcion: string;
  imagen: string;
  destacado: boolean;
  activo: boolean;
};

export function DestinoForm({
  action,
  destino,
}: {
  action: (prev: FormState, formData: FormData) => Promise<FormState>;
  destino?: Destino;
}) {
  const [state, formAction] = useActionState(action, initialFormState);
  const errors = state.fieldErrors ?? {};
  // Tras un error se conservan los valores enviados.
  const v = state.values;
  const val = (k: keyof Destino) => (v ? v[k] : destino ? String(destino[k]) : "");
  const checked = (k: "destacado" | "activo", fallback: boolean) => (v ? v[k] === "on" : destino ? destino[k] : fallback);

  return (
    <form action={formAction} noValidate className="flex flex-col gap-5 rounded-2xl bg-white p-6 shadow-card sm:p-8">
      {state.status === "error" && state.message && <Alert tone="error">{state.message}</Alert>}

      <div className="grid gap-5 sm:grid-cols-2">
        <InputField label="Nombre" name="nombre" required maxLength={120} defaultValue={val("nombre")} error={errors.nombre} />
        <InputField label="País" name="pais" required maxLength={80} defaultValue={val("pais")} error={errors.pais} />
      </div>
      <InputField
        label="Identificador en la URL (slug)"
        name="slug"
        maxLength={120}
        defaultValue={val("slug")}
        error={errors.slug}
        hint="Opcional. Si lo dejas vacío se genera a partir del nombre (ej.: santa-marta)."
      />
      <TextareaField label="Descripción" name="descripcion" required rows={6} maxLength={5000}
        defaultValue={val("descripcion")} error={errors.descripcion} />
      <ImageUrlField defaultValue={val("imagen")} error={errors.imagen} />

      <div className="grid gap-3 sm:grid-cols-2">
        <CheckboxField name="activo" label="Activo" description="Visible en el sitio público." defaultChecked={checked("activo", true)} />
        <CheckboxField name="destacado" label="Destacado" description="Aparece en la página de inicio." defaultChecked={checked("destacado", false)} />
      </div>

      <div className="flex flex-wrap gap-3 pt-2">
        <SubmitButton pendingText="Guardando…">
          <Save className="size-4" aria-hidden />
          {destino ? "Guardar cambios" : "Crear destino"}
        </SubmitButton>
        <ButtonLink href="/admin/destinos" variant="ghost">
          Cancelar
        </ButtonLink>
      </div>
    </form>
  );
}
