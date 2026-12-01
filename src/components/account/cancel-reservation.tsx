"use client";

import { useActionState, useState } from "react";
import { cancelarReserva } from "@/app/(public)/mi-cuenta/actions";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { SubmitButton } from "@/components/ui/submit-button";
import { initialFormState } from "@/lib/validations";

/** Cancelación en dos pasos (sin diálogos del navegador). */
export function CancelReservation({ codigo }: { codigo: string }) {
  const [confirmando, setConfirmando] = useState(false);
  const [state, formAction] = useActionState(cancelarReserva.bind(null, codigo), initialFormState);

  if (state.status === "success") {
    return <Alert tone="success">{state.message}</Alert>;
  }

  return (
    <div className="flex flex-col gap-3">
      {state.status === "error" && state.message && <Alert tone="error">{state.message}</Alert>}
      {!confirmando ? (
        <Button variant="secondary" onClick={() => setConfirmando(true)} className="w-full">
          Cancelar reserva
        </Button>
      ) : (
        <form action={formAction} className="rounded-xl border border-red-200 bg-red-50 p-4">
          <p className="text-sm font-semibold text-red-900">¿Seguro que quieres cancelar esta reserva?</p>
          <p className="mt-1 text-xs text-red-800">Los cupos se liberarán y no podrás pagarla después.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <SubmitButton variant="danger" size="sm" pendingText="Cancelando…">
              Sí, cancelar
            </SubmitButton>
            <Button variant="ghost" size="sm" onClick={() => setConfirmando(false)}>
              No, volver
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
