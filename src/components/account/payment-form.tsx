"use client";

import { useActionState } from "react";
import { CircleCheck, CircleX, CreditCard, Landmark, Lock } from "lucide-react";
import { pagarReserva } from "@/app/(public)/mi-cuenta/actions";
import { Alert } from "@/components/ui/alert";
import { SubmitButton } from "@/components/ui/submit-button";
import { cn } from "@/lib/cn";
import { formatPrecio } from "@/lib/format";
import { METODOS_PAGO } from "@/lib/labels";
import { initialFormState } from "@/lib/validations";

const iconos = { TARJETA_PRUEBA: CreditCard, TRANSFERENCIA_SIMULADA: Landmark } as const;

const optionClasses =
  "flex cursor-pointer items-start gap-3 rounded-xl border border-volar-line bg-white p-4 transition-colors " +
  "hover:border-volar-blue has-[:checked]:border-volar-blue has-[:checked]:bg-volar-mist has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-volar-teal/30";

export function PaymentForm({ codigo, monto }: { codigo: string; monto: string }) {
  const [state, formAction] = useActionState(pagarReserva.bind(null, codigo), initialFormState);
  const errors = state.fieldErrors ?? {};
  const values = state.values ?? {};

  return (
    <form action={formAction} className="flex flex-col gap-6">
      {state.status === "error" && state.message && <Alert tone="error">{state.message}</Alert>}

      <fieldset>
        <legend className="text-sm font-semibold text-volar-navy">1. Método de pago de prueba</legend>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {(Object.keys(METODOS_PAGO) as Array<keyof typeof METODOS_PAGO>).map((key) => {
            const Icon = iconos[key];
            return (
              <label key={key} className={optionClasses}>
                <input
                  type="radio"
                  name="metodo"
                  value={key}
                  defaultChecked={(values.metodo || "TARJETA_PRUEBA") === key}
                  className="mt-1 size-4 accent-volar-blue"
                />
                <span>
                  <span className="flex items-center gap-2 font-semibold text-volar-navy">
                    <Icon className="size-4 text-volar-blue" aria-hidden />
                    {METODOS_PAGO[key].label}
                  </span>
                  <span className="mt-1 block text-xs text-volar-muted">{METODOS_PAGO[key].descripcion}</span>
                </span>
              </label>
            );
          })}
        </div>
        {errors.metodo && <p className="mt-2 text-xs font-medium text-red-600">{errors.metodo}</p>}
      </fieldset>

      <fieldset>
        <legend className="text-sm font-semibold text-volar-navy">2. Resultado de la simulación</legend>
        <p className="mt-1 text-xs text-volar-muted">
          Como es una demostración, tú eliges si el pago se aprueba o se rechaza.
        </p>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <label className={optionClasses}>
            <input
              type="radio"
              name="resultado"
              value="APROBADO"
              defaultChecked={(values.resultado || "APROBADO") === "APROBADO"}
              className="mt-1 size-4 accent-volar-blue"
            />
            <span>
              <span className="flex items-center gap-2 font-semibold text-emerald-700">
                <CircleCheck className="size-4" aria-hidden />
                Simular pago aprobado
              </span>
              <span className="mt-1 block text-xs text-volar-muted">La reserva pasará a confirmada.</span>
            </span>
          </label>
          <label className={optionClasses}>
            <input
              type="radio"
              name="resultado"
              value="RECHAZADO"
              defaultChecked={values.resultado === "RECHAZADO"}
              className="mt-1 size-4 accent-volar-blue"
            />
            <span>
              <span className="flex items-center gap-2 font-semibold text-red-600">
                <CircleX className="size-4" aria-hidden />
                Simular pago rechazado
              </span>
              <span className="mt-1 block text-xs text-volar-muted">La reserva seguirá pendiente.</span>
            </span>
          </label>
        </div>
        {errors.resultado && <p className="mt-2 text-xs font-medium text-red-600">{errors.resultado}</p>}
      </fieldset>

      <div className={cn("flex flex-col gap-3 rounded-2xl bg-volar-navy p-5 text-white sm:flex-row sm:items-center sm:justify-between")}>
        <div>
          <p className="text-sm text-white/70">Total a pagar (simulado)</p>
          <p className="text-2xl font-extrabold">{formatPrecio(monto)}</p>
        </div>
        <SubmitButton variant="accent" size="lg" pendingText="Procesando simulación…">
          <Lock className="size-4" aria-hidden />
          Procesar pago de prueba
        </SubmitButton>
      </div>
    </form>
  );
}
