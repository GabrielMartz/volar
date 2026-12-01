"use client";

import { useActionState } from "react";
import { Alert } from "@/components/ui/alert";
import { SelectField } from "@/components/ui/form-field";
import { SubmitButton } from "@/components/ui/submit-button";
import { ESTADOS_RESERVA, type EstadoReservaValue } from "@/lib/labels";
import { initialFormState, type FormState } from "@/lib/validations";

export function ReservaEstadoForm({
  action,
  estadoActual,
}: {
  action: (prev: FormState, formData: FormData) => Promise<FormState>;
  estadoActual: EstadoReservaValue;
}) {
  const [state, formAction] = useActionState(action, initialFormState);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      {state.status === "success" && <Alert tone="success">{state.message}</Alert>}
      {state.status === "error" && state.message && <Alert tone="error">{state.message}</Alert>}
      <SelectField label="Estado de la reserva" name="estado" defaultValue={estadoActual} key={estadoActual}>
        {(Object.keys(ESTADOS_RESERVA) as EstadoReservaValue[]).map((e) => (
          <option key={e} value={e}>
            {ESTADOS_RESERVA[e].label}
          </option>
        ))}
      </SelectField>
      <p className="text-xs text-volar-muted">
        Confirmar manualmente equivale a registrar un pago fuera de línea. Reactivar una reserva cancelada vuelve a
        validar la capacidad.
      </p>
      <SubmitButton className="w-fit" pendingText="Actualizando…">
        Actualizar estado
      </SubmitButton>
    </form>
  );
}
