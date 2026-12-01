import type { Metadata } from "next";
import { SmartImage } from "@/components/ui/smart-image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CreditCard, Receipt } from "lucide-react";
import { CancelReservation } from "@/components/account/cancel-reservation";
import { EstadoPagoBadge, EstadoReservaBadge } from "@/components/reservas/status-badges";
import { Alert } from "@/components/ui/alert";
import { ButtonLink } from "@/components/ui/button";
import { PrintButton } from "@/components/ui/print-button";
import { requireUser } from "@/lib/auth/guards";
import { getReservaDeUsuario } from "@/lib/data/reservas";
import { dateToISO, todayISO } from "@/lib/dates";
import { formatDias, formatFecha, formatFechaHora, formatPasajeros, formatPrecio } from "@/lib/format";
import { METODOS_PAGO } from "@/lib/labels";
import { firstParam } from "@/lib/validations";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: PageProps<"/mi-cuenta/reservas/[codigo]">): Promise<Metadata> {
  const { codigo } = await params;
  return { title: `Reserva ${codigo}` };
}

export default async function ReservaDetallePage({ params, searchParams }: PageProps<"/mi-cuenta/reservas/[codigo]">) {
  const { codigo } = await params;
  const user = await requireUser(`/mi-cuenta/reservas/${codigo}`);
  const reserva = await getReservaDeUsuario(user.id, codigo);
  if (!reserva) notFound();

  const sp = await searchParams;
  const esNueva = firstParam(sp.nueva) === "1";
  const pagoParam = firstParam(sp.pago);
  const pendiente = reserva.estado === "PENDIENTE";
  const fechaPasada = dateToISO(reserva.fechaViaje) < todayISO();
  const pagoAprobado = reserva.pago?.estado === "APROBADO";

  return (
    <div className="flex flex-col gap-6">
      <Link href="/mi-cuenta/reservas" className="inline-flex w-fit items-center gap-1.5 text-sm font-semibold text-volar-blue hover:underline print:hidden">
        <ArrowLeft className="size-4" aria-hidden />
        Mis reservas
      </Link>

      {esNueva && pendiente && (
        <Alert tone="success" title="¡Reserva creada!">
          Guardamos tus cupos con el código <strong>{reserva.codigo}</strong>. Completa el pago simulado para confirmarla.
        </Alert>
      )}
      {pagoParam === "aprobado" && pagoAprobado && (
        <Alert tone="success" title="Pago aprobado (simulación)">
          Tu reserva está confirmada. Abajo encontrarás el comprobante.
        </Alert>
      )}
      {pagoParam === "rechazado" && reserva.pago?.estado === "RECHAZADO" && (
        <Alert tone="error" title="Pago rechazado (simulación)">
          Tu reserva sigue pendiente. Puedes intentar el pago de nuevo.
        </Alert>
      )}

      <section className="overflow-hidden rounded-2xl bg-white shadow-card">
        <div className="relative aspect-[3/1] bg-volar-mist print:hidden">
          <SmartImage src={reserva.paquete.imagen} alt="" fill sizes="(min-width: 1024px) 60vw, 100vw" className="object-cover" />
        </div>
        <div className="p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-sm font-bold text-volar-blue">{reserva.codigo}</span>
            <EstadoReservaBadge estado={reserva.estado} />
            {reserva.estado !== "CANCELADA" && <EstadoPagoBadge estado={reserva.pago?.estado ?? null} />}
          </div>
          <h1 className="mt-3 font-display text-2xl text-volar-navy sm:text-3xl">{reserva.paquete.nombre}</h1>
          <p className="mt-1 text-volar-muted">
            {reserva.paquete.destino.nombre}, {reserva.paquete.destino.pais} · {formatDias(reserva.paquete.duracionDias)}
          </p>

          <dl className="mt-6 grid gap-4 sm:grid-cols-2">
            <Dato label="Fecha de salida" value={formatFecha(reserva.fechaViaje)} />
            <Dato label="Pasajeros" value={formatPasajeros(reserva.pasajeros)} />
            <Dato label="Precio por persona" value={formatPrecio(reserva.precioUnitario)} />
            <Dato label="Total" value={formatPrecio(reserva.precioTotal)} strong />
            <Dato label="Titular" value={`${reserva.usuario.nombre} ${reserva.usuario.apellido}`} />
            <Dato label="Reservada el" value={formatFechaHora(reserva.createdAt)} />
          </dl>
          {reserva.notas && (
            <div className="mt-4 rounded-xl bg-volar-bg p-4 text-sm">
              <p className="font-semibold text-volar-navy">Notas</p>
              <p className="mt-1 whitespace-pre-line text-volar-muted">{reserva.notas}</p>
            </div>
          )}
        </div>
      </section>

      {pendiente && (
        <section className="rounded-2xl bg-white p-6 shadow-card print:hidden">
          <h2 className="text-lg font-bold text-volar-navy">Siguientes pasos</h2>
          {fechaPasada ? (
            <p className="mt-2 text-sm text-volar-muted">La fecha de esta reserva ya pasó y no puede pagarse.</p>
          ) : (
            <p className="mt-2 text-sm text-volar-muted">
              Tu reserva está pendiente de pago. {reserva.pago?.estado === "RECHAZADO" && `Intentos anteriores: ${reserva.pago.intentos}.`}
            </p>
          )}
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {!fechaPasada && (
              <ButtonLink href={`/mi-cuenta/reservas/${reserva.codigo}/pago`} variant="accent" className="w-full">
                <CreditCard className="size-4" aria-hidden />
                {reserva.pago?.estado === "RECHAZADO" ? "Reintentar pago" : "Pagar ahora"}
              </ButtonLink>
            )}
            <CancelReservation codigo={reserva.codigo} />
          </div>
        </section>
      )}

      {reserva.pago && (
        <section className="rounded-2xl border border-volar-line bg-white p-6 shadow-card sm:p-8" aria-labelledby="comprobante">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 id="comprobante" className="flex items-center gap-2 text-lg font-bold text-volar-navy">
                <Receipt className="size-5 text-volar-blue" aria-hidden />
                {pagoAprobado ? "Comprobante de pago" : "Último intento de pago"}
              </h2>
              <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-amber-700">
                Documento de demostración · sin validez comercial
              </p>
            </div>
            {pagoAprobado && <PrintButton />}
          </div>
          <dl className="mt-5 grid gap-4 sm:grid-cols-2">
            <Dato label="Referencia" value={reserva.pago.referencia} mono />
            <Dato label="Estado" value={<EstadoPagoBadge estado={reserva.pago.estado} />} />
            <Dato label="Método (simulado)" value={METODOS_PAGO[reserva.pago.metodo].label} />
            <Dato label="Monto" value={formatPrecio(reserva.pago.monto)} strong />
            <Dato label="Fecha" value={formatFechaHora(reserva.pago.updatedAt)} />
            <Dato label="Reserva" value={reserva.codigo} mono />
            <Dato label="Cliente" value={`${reserva.usuario.nombre} ${reserva.usuario.apellido}`} />
            <Dato label="Correo" value={reserva.usuario.email} />
          </dl>
          <p className="mt-5 text-xs text-volar-muted">
            VOLAR – Agencia de Viajes. Este pago fue simulado: no se realizó ningún cobro ni se almacenaron datos de tarjetas o cuentas bancarias.
          </p>
        </section>
      )}
    </div>
  );
}

function Dato({
  label,
  value,
  strong,
  mono,
}: {
  label: string;
  value: React.ReactNode;
  strong?: boolean;
  mono?: boolean;
}) {
  return (
    <div>
      <dt className="text-xs font-semibold uppercase tracking-wide text-volar-muted">{label}</dt>
      <dd className={`mt-1 ${strong ? "text-lg font-extrabold text-volar-navy" : "text-volar-ink"} ${mono ? "font-mono text-sm" : ""}`}>
        {value}
      </dd>
    </div>
  );
}
