"use client";

import { useActionState } from "react";
import { UserPlus } from "lucide-react";
import { registrar } from "@/app/(auth)/actions";
import { Alert } from "@/components/ui/alert";
import { InputField } from "@/components/ui/form-field";
import { PasswordField } from "@/components/ui/password-field";
import { SubmitButton } from "@/components/ui/submit-button";
import { initialFormState } from "@/lib/validations";

export function RegisterForm({ next }: { next?: string }) {
  const [state, formAction] = useActionState(registrar, initialFormState);
  const errors = state.fieldErrors ?? {};
  const values = state.values ?? {};

  return (
    <form action={formAction} noValidate className="flex flex-col gap-5">
      {state.status === "error" && state.message && <Alert tone="error">{state.message}</Alert>}
      {next && <input type="hidden" name="next" value={next} />}

      <div className="grid gap-5 sm:grid-cols-2">
        <InputField
          label="Nombre"
          name="nombre"
          autoComplete="given-name"
          required
          maxLength={80}
          defaultValue={values.nombre}
          error={errors.nombre}
        />
        <InputField
          label="Apellido"
          name="apellido"
          autoComplete="family-name"
          required
          maxLength={80}
          defaultValue={values.apellido}
          error={errors.apellido}
        />
      </div>
      <InputField
        label="Correo electrónico"
        name="email"
        type="email"
        autoComplete="email"
        required
        maxLength={191}
        defaultValue={values.email}
        error={errors.email}
      />
      <InputField
        label="Teléfono (opcional)"
        name="telefono"
        type="tel"
        autoComplete="tel"
        maxLength={30}
        defaultValue={values.telefono}
        error={errors.telefono}
      />
      <PasswordField
        label="Contraseña"
        name="password"
        autoComplete="new-password"
        required
        maxLength={72}
        hint="Mínimo 8 caracteres, con al menos una letra y un número."
        error={errors.password}
      />
      <PasswordField
        label="Confirma tu contraseña"
        name="confirmacion"
        autoComplete="new-password"
        required
        maxLength={72}
        error={errors.confirmacion}
      />

      <SubmitButton size="lg" className="w-full" pendingText="Creando tu cuenta…">
        <UserPlus className="size-4" aria-hidden />
        Crear cuenta
      </SubmitButton>
    </form>
  );
}
