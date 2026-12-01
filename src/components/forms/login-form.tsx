"use client";

import { useActionState } from "react";
import { LogIn } from "lucide-react";
import { iniciarSesion } from "@/app/(auth)/actions";
import { Alert } from "@/components/ui/alert";
import { InputField } from "@/components/ui/form-field";
import { PasswordField } from "@/components/ui/password-field";
import { SubmitButton } from "@/components/ui/submit-button";
import { initialFormState } from "@/lib/validations";

export function LoginForm({ next }: { next?: string }) {
  const [state, formAction] = useActionState(iniciarSesion, initialFormState);
  const errors = state.fieldErrors ?? {};

  return (
    <form action={formAction} noValidate className="flex flex-col gap-5">
      {state.status === "error" && state.message && <Alert tone="error">{state.message}</Alert>}
      {next && <input type="hidden" name="next" value={next} />}

      <InputField
        label="Correo electrónico"
        name="email"
        type="email"
        autoComplete="email"
        required
        maxLength={191}
        defaultValue={state.values?.email}
        error={errors.email}
      />
      <PasswordField
        label="Contraseña"
        name="password"
        autoComplete="current-password"
        required
        maxLength={72}
        error={errors.password}
      />

      <SubmitButton size="lg" className="w-full" pendingText="Iniciando sesión…">
        <LogIn className="size-4" aria-hidden />
        Iniciar sesión
      </SubmitButton>
    </form>
  );
}
