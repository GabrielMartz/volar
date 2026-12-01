"use client";

import { useActionState, useEffect, useState } from "react";
import { CalendarCheck, LoaderCircle, Minus, Plus } from "lucide-react";
import { crearReservaAction } from "@/app/(public)/paquetes/[slug]/reservar/actions";
import { Alert } from "@/components/ui/alert";
import { InputField, TextareaField } from "@/components/ui/form-field";
import { SubmitButton } from "@/components/ui/submit-button";
import { formatPrecio } from "@/lib/format";
import { initialFormState } from "@/lib/validations";

type Props = {
  slug: string;
  precio: string;
  minFecha: string;
  maxFecha: string;
  maxPasajeros: number;
};

type Consulta = { fecha: string; disponibles: number | null };

type Disponibilidad =
  | { status: "loading" }
  | { status: "ok"; disponibles: number }
  | { status: "error" };

export function ReservationForm({ slug, precio, minFecha, maxFecha, maxPasajeros }: Props) {
  const action = crearReservaAction.bind(null, slug);
  const [state, formAction] = useActionState(action, initialFormState);
  const errors = state.fieldErrors ?? {};

  const [fecha, setFecha] = useState(state.values?.fechaViaje ?? "");
  const [pasajeros, setPasajeros] = useState(() => {
    const n = Number(state.values?.pasajeros);
    return Number.isInteger(n) && n >= 1 ? Math.min(n, maxPasajeros) : 1;
  });
  // Último resultado recibido, asociado a la fecha consultada. "Cargando" se
  // deriva: la fecha actual aún no tiene resultado.
  const [consulta, setConsulta] = useState<Consulta | null>(null);

  // Consulta los cupos libres cuando cambia la fecha (solo informativo:
  // el servidor vuelve a validar la capacidad dentro de la transacción).
  useEffect(() => {
    if (!fecha || fecha < minFecha || fecha > maxFecha) return;
    const controller = new AbortController();
    fetch(`/api/paquetes/${encodeURIComponent(slug)}/disponibilidad?fecha=${fecha}`, {
      signal: controller.signal,
      cache: "no-store",
    })
      .then((r) => (r.ok ? r.json() : Promise.reject(r)))
      .then((data: { disponibles: number }) => setConsulta({ fecha, disponibles: data.disponibles }))
      .catch((e) => {
        if (e?.name !== "AbortError") setConsulta({ fecha, disponibles: null });
      });
    return () => controller.abort();
  }, [fecha, slug, minFecha, maxFecha]);

  const fechaEnRango = Boolean(fecha) && fecha >= minFecha && fecha <= maxFecha;
  const disp: Disponibilidad =
    consulta?.fecha !== fecha
      ? { status: "loading" }
      : consulta.disponibles === null
        ? { status: "error" }
        : { status: "ok", disponibles: consulta.disponibles };
  const sinCupo = fechaEnRango && disp.status === "ok" && disp.disponibles === 0;
  const excede = fechaEnRango && disp.status === "ok" && pasajeros > disp.disponibles;
  const limite = fechaEnRango && disp.status === "ok" ? Math.max(1, Math.min(maxPasajeros, disp.disponibles)) : maxPasajeros;
  const totalEstimado = Number(precio) * pasajeros;

  return (
    <form action={formAction} noValidate className="flex flex-col gap-6">
      {state.status === "error" && state.message && <Alert tone="error">{state.message}</Alert>}

      <div>
        <InputField
          label="Fecha de salida"
          name="fechaViaje"
          type="date"
          required
          min={minFecha}
          max={maxFecha}
          value={fecha}
          onChange={(e) => setFecha(e.target.value)}
          error={errors.fechaViaje}
          hint="Reserva con al menos 3 días de anticipación."
        />
        <div className="mt-2 min-h-5 text-sm" aria-live="polite">
          {fechaEnRango && disp.status === "loading" && (
            <span className="inline-flex items-center gap-1.5 text-volar-muted">
              <LoaderCircle className="size-4 animate-spin" aria-hidden />
              Consultando disponibilidad…
            </span>
          )}
          {fechaEnRango && disp.status === "ok" &&
            (disp.disponibles > 0 ? (
              <span className="font-medium text-emerald-700">
                {disp.disponibles} {disp.disponibles === 1 ? "cupo disponible" : "cupos disponibles"} para esta fecha
              </span>
            ) : (
              <span className="font-medium text-red-600">No quedan cupos para esta fecha. Elige otra.</span>
            ))}
          {fechaEnRango && disp.status === "error" && (
            <span className="text-amber-700">No pudimos consultar los cupos; se validarán al confirmar.</span>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="pasajeros" className="text-sm font-semibold text-volar-navy">
          Pasajeros
        </label>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setPasajeros((n) => Math.max(1, n - 1))}
            disabled={pasajeros <= 1}
            className="flex size-11 items-center justify-center rounded-full border border-volar-line bg-white text-volar-navy hover:border-volar-blue disabled:opacity-40"
            aria-label="Quitar un pasajero"
          >
            <Minus className="size-4" aria-hidden />
          </button>
          <input
            id="pasajeros"
            name="pasajeros"
            type="number"
            inputMode="numeric"
            min={1}
            max={limite}
            value={pasajeros}
            onChange={(e) => {
              const n = Math.trunc(Number(e.target.value));
              setPasajeros(Number.isFinite(n) ? Math.min(Math.max(n, 1), maxPasajeros) : 1);
            }}
            aria-invalid={errors.pasajeros || excede ? true : undefined}
            aria-describedby="pasajeros-help"
            className="h-11 w-20 rounded-xl border border-volar-line bg-white text-center text-base font-semibold text-volar-ink focus:border-volar-blue focus:outline-none focus:ring-3 focus:ring-volar-teal/25"
          />
          <button
            type="button"
            onClick={() => setPasajeros((n) => Math.min(limite, n + 1))}
            disabled={pasajeros >= limite}
            className="flex size-11 items-center justify-center rounded-full border border-volar-line bg-white text-volar-navy hover:border-volar-blue disabled:opacity-40"
            aria-label="Añadir un pasajero"
          >
            <Plus className="size-4" aria-hidden />
          </button>
        </div>
        <p id="pasajeros-help" className={`text-xs ${errors.pasajeros || excede ? "font-medium text-red-600" : "text-volar-muted"}`}>
          {errors.pasajeros ??
            (excede && disp.status === "ok"
              ? `Solo quedan ${disp.disponibles} cupos para esta fecha.`
              : `Máximo ${maxPasajeros} pasajeros por reserva.`)}
        </p>
      </div>

      <TextareaField
        label="Notas para el asesor (opcional)"
        name="notas"
        rows={3}
        maxLength={500}
        placeholder="Ej.: viajamos con un niño de 5 años, preferimos cama doble…"
        defaultValue={state.values?.notas}
        error={errors.notas}
        className="[&_textarea]:min-h-24"
      />

      <div className="rounded-2xl bg-volar-mist p-5">
        <div className="flex items-center justify-between text-sm text-volar-muted">
          <span>
            {formatPrecio(precio)} × {pasajeros} {pasajeros === 1 ? "pasajero" : "pasajeros"}
          </span>
        </div>
        <div className="mt-2 flex items-end justify-between gap-3">
          <span className="font-semibold text-volar-navy">Total estimado</span>
          <span className="text-2xl font-extrabold text-volar-navy">{formatPrecio(totalEstimado)}</span>
        </div>
        <p className="mt-2 text-xs text-volar-muted">
          El total definitivo se calcula en el servidor con el precio vigente al confirmar.
        </p>
      </div>

      <SubmitButton size="lg" className="w-full" disabled={sinCupo || excede} pendingText="Confirmando reserva…">
        <CalendarCheck className="size-5" aria-hidden />
        Confirmar reserva
      </SubmitButton>
    </form>
  );
}
