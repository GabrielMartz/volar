"use client";

import { useActionState } from "react";
import { Save } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { ButtonLink } from "@/components/ui/button";
import { CheckboxField } from "@/components/ui/checkbox-field";
import { InputField, SelectField } from "@/components/ui/form-field";
import { PasswordField } from "@/components/ui/password-field";
import { SubmitButton } from "@/components/ui/submit-button";
import { ROLES, type RolValue } from "@/lib/labels";
import { initialFormState, type FormState } from "@/lib/validations";

type Usuario = {
  nombre: string;
  apellido: string;
  email: string;
  telefono: string | null;
  rol: RolValue;
  activo: boolean;
};

export function UsuarioForm({
  action,
  usuario,
  esUnoMismo = false,
}: {
  action: (prev: FormState, formData: FormData) => Promise<FormState>;
  usuario?: Usuario;
  esUnoMismo?: boolean;
}) {
  const [state, formAction] = useActionState(action, initialFormState);
  const errors = state.fieldErrors ?? {};
  const v = state.values;
  const val = (k: "nombre" | "apellido" | "email" | "telefono" | "rol") =>
    v?.[k] ?? (usuario ? String(usuario[k] ?? "") : k === "rol" ? "CLIENTE" : "");
  const editando = Boolean(usuario);

  return (
    <form action={formAction} noValidate className="flex flex-col gap-5 rounded-2xl bg-white p-6 shadow-card sm:p-8">
      {state.status === "error" && state.message && <Alert tone="error">{state.message}</Alert>}

      <div className="grid gap-5 sm:grid-cols-2">
        <InputField label="Nombre" name="nombre" required maxLength={80} defaultValue={val("nombre")} error={errors.nombre} />
        <InputField label="Apellido" name="apellido" required maxLength={80} defaultValue={val("apellido")} error={errors.apellido} />
      </div>
      {editando ? (
        <InputField label="Correo electrónico" name="email-solo-lectura" value={usuario!.email} readOnly disabled
          hint="El correo identifica la cuenta y no se puede cambiar." />
      ) : (
        <InputField label="Correo electrónico" name="email" type="email" required maxLength={191} defaultValue={val("email")} error={errors.email} />
      )}
      <div className="grid gap-5 sm:grid-cols-2">
        <InputField label="Teléfono (opcional)" name="telefono" type="tel" maxLength={30} defaultValue={val("telefono")} error={errors.telefono} />
        <SelectField label="Rol" name="rol" defaultValue={val("rol")} error={errors.rol}>
          {(Object.keys(ROLES) as RolValue[]).map((r) => (
            <option key={r} value={r}>{ROLES[r].label}</option>
          ))}
        </SelectField>
      </div>

      <PasswordField
        label={editando ? "Restablecer contraseña (opcional)" : "Contraseña"}
        name="password"
        autoComplete="new-password"
        required={!editando}
        maxLength={72}
        error={errors.password}
        hint={editando ? "Déjalo vacío para no cambiarla. Si la cambias, se cerrarán sus sesiones." : "Mínimo 8 caracteres, con letras y números."}
      />

      {editando && (
        <CheckboxField
          name="activo"
          label="Cuenta activa"
          description={esUnoMismo ? "No puedes desactivar tu propia cuenta." : "Si se desactiva, no podrá iniciar sesión."}
          defaultChecked={v ? v.activo === "on" : usuario!.activo}
        />
      )}
      {/* Al crear, la cuenta siempre queda activa. */}
      {!editando && <input type="hidden" name="activo" value="on" />}

      <div className="flex flex-wrap gap-3 pt-2">
        <SubmitButton pendingText="Guardando…">
          <Save className="size-4" aria-hidden />
          {editando ? "Guardar cambios" : "Crear usuario"}
        </SubmitButton>
        <ButtonLink href="/admin/usuarios" variant="ghost">
          Cancelar
        </ButtonLink>
      </div>
    </form>
  );
}
