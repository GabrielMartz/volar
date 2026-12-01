"use client";

import { useActionState, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { SubmitButton } from "@/components/ui/submit-button";
import { initialFormState, type FormState } from "@/lib/validations";

type Variant = "primary" | "accent" | "secondary" | "ghost" | "danger" | "light";

/**
 * Botón que ejecuta una Server Action (ya enlazada con sus argumentos).
 * Con `confirm`, pide una segunda confirmación en línea antes de ejecutar.
 */
export function ActionButton({
  action,
  children,
  confirm,
  variant = "secondary",
  pendingText = "Procesando…",
  className,
}: {
  action: (prev: FormState, formData: FormData) => Promise<FormState>;
  children: ReactNode;
  confirm?: string;
  variant?: Variant;
  pendingText?: string;
  className?: string;
}) {
  const [state, formAction] = useActionState(action, initialFormState);
  const [confirmando, setConfirmando] = useState(false);

  const error = state.status === "error" && state.message ? (
    <p role="alert" className="mt-1.5 text-xs font-medium text-red-600">
      {state.message}
    </p>
  ) : null;

  if (confirm && !confirmando) {
    return (
      <div className={className}>
        <Button variant={variant} size="sm" onClick={() => setConfirmando(true)}>
          {children}
        </Button>
        {error}
      </div>
    );
  }

  return (
    <div className={className}>
      <form action={formAction} className="flex flex-wrap items-center gap-2">
        {confirm && <span className="text-xs font-semibold text-red-700">{confirm}</span>}
        <SubmitButton variant={variant} size="sm" pendingText={pendingText}>
          {confirm ? "Sí, confirmar" : children}
        </SubmitButton>
        {confirm && (
          <Button variant="ghost" size="sm" onClick={() => setConfirmando(false)}>
            Cancelar
          </Button>
        )}
      </form>
      {error}
    </div>
  );
}
