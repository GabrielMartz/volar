"use client";

import { useActionState, useEffect, useRef } from "react";
import { KeyRound, Save } from "lucide-react";
import { actualizarPerfil, cambiarPassword } from "@/app/(public)/mi-cuenta/actions";
import { Alert } from "@/components/ui/alert";
import { InputField } from "@/components/ui/form-field";
import { PasswordField } from "@/components/ui/password-field";
import { SubmitButton } from "@/components/ui/submit-button";
import { initialFormState } from "@/lib/validations";

type Perfil = { nombre: string; apellido: string; email: string; telefono: string | null };

export function ProfileForm({ perfil }: { perfil: Perfil }) {
  const [state, formAction] = useActionState(actualizarPerfil, initialFormState);
  const errors = state.fieldErrors ?? {};
  const values = state.values ?? {};

  return (
    <form action={formAction} noValidate className="flex flex-col gap-5">
      {state.status === "success" && <Alert tone="success">{state.message}</Alert>}
      {state.status === "error" && state.message && <Alert tone="error">{state.message}</Alert>}

      <div className="grid gap-5 sm:grid-cols-2">
        <InputField label="Nombre" name="nombre" autoComplete="given-name" required maxLength={80}
          defaultValue={values.nombre ?? perfil.nombre} error={errors.nombre} />
        <InputField label="Apellido" name="apellido" autoComplete="family-name" required maxLength={80}
          defaultValue={values.apellido ?? perfil.apellido} error={errors.apellido} />
      </div>
      <InputField label="Correo electrónico" name="email-solo-lectura" type="email" value={perfil.email} readOnly disabled
        hint="El correo identifica tu cuenta y no se puede cambiar." />
      <InputField label="Teléfono (opcional)" name="telefono" type="tel" autoComplete="tel" maxLength={30}
        defaultValue={values.telefono ?? perfil.telefono ?? ""} error={errors.telefono} />

      <SubmitButton className="w-fit" pendingText="Guardando…">
        <Save className="size-4" aria-hidden />
        Guardar cambios
      </SubmitButton>
    </form>
  );
}

export function PasswordForm() {
  const [state, formAction] = useActionState(cambiarPassword, initialFormState);
  const errors = state.fieldErrors ?? {};
  const formRef = useRef<HTMLFormElement>(null);

  // Limpia los campos tras un cambio exitoso.
  useEffect(() => {
    if (state.status === "success") formRef.current?.reset();
  }, [state]);

  return (
    <form ref={formRef} action={formAction} noValidate className="flex flex-col gap-5">
      {state.status === "success" && <Alert tone="success">{state.message}</Alert>}
      {state.status === "error" && state.message && <Alert tone="error">{state.message}</Alert>}

      <PasswordField label="Contraseña actual" name="actual" autoComplete="current-password" required maxLength={72}
        error={errors.actual} />
      <div className="grid gap-5 sm:grid-cols-2">
        <PasswordField label="Nueva contraseña" name="nueva" autoComplete="new-password" required maxLength={72}
          hint="Mínimo 8 caracteres, con letras y números." error={errors.nueva} />
        <PasswordField label="Confirmar nueva contraseña" name="confirmacion" autoComplete="new-password" required
          maxLength={72} error={errors.confirmacion} />
      </div>

      <SubmitButton variant="secondary" className="w-fit" pendingText="Actualizando…">
        <KeyRound className="size-4" aria-hidden />
        Cambiar contraseña
      </SubmitButton>
    </form>
  );
}
