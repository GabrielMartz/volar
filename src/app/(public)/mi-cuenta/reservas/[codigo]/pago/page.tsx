import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, FlaskConical } from "lucide-react";
import { PaymentForm } from "@/components/account/payment-form";
import { Alert } from "@/components/ui/alert";
import { requireUser } from "@/lib/auth/guards";
import { getReservaDeUsuario } from "@/lib/data/reservas";
import { dateToISO, todayISO } from "@/lib/dates";
import { formatFecha, formatPasajeros, formatPrecio } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Pago simulado" };

export default async function PagoPage({ params }: PageProps<"/mi-cuenta/reservas/[codigo]/pago">) {
  const { codigo } = await params;
  const user = await requireUser(`/mi-cuenta/reservas/${codigo}/pago`);
  const reserva = await getReservaDeUsuario(user.id, codigo);
  if (!reserva) notFound();

  // Solo se paga una reserva pendiente con fecha futura.
  if (reserva.estado !== "PENDIENTE" || dateToISO(reserva.fechaViaje) < todayISO()) {
    redirect(`/mi-cuenta/reservas/${codigo}`);
  }

  return (
    <div className="flex flex-col gap-6">
      <Link href={`/mi-cuenta/reservas/${codigo}`} className="inline-flex w-fit items-center gap-1.5 text-sm font-semibold text-volar-blue hover:underline">
        <ArrowLeft className="size-4" aria-hidden />
        Volver a la reserva
      </Link>

      <h1 className="font-display text-3xl text-volar-navy">Pago de la reserva {reserva.codigo}</h1>

      <Alert tone="warning" title="Modo demostración">
        <span className="inline-flex items-start gap-2">
          <FlaskConical className="mt-0.5 size-4 shrink-0" aria-hidden />
          Este pago es simulado. No se realizará ningún cobro y no debes ingresar datos reales de tarjetas ni de
          cuentas bancarias: este formulario no los solicita.
        </span>
      </Alert>

      <section className="rounded-2xl bg-white p-6 shadow-card">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-volar-muted">Resumen</h2>
        <p className="mt-2 font-bold text-volar-navy">{reserva.paquete.nombre}</p>
        <p className="mt-1 text-sm text-volar-muted">
          {formatFecha(reserva.fechaViaje)} · {formatPasajeros(reserva.pasajeros)} · {formatPrecio(reserva.precioUnitario)} por persona
        </p>
      </section>

      <section className="rounded-2xl bg-white p-6 shadow-card sm:p-8">
        <PaymentForm codigo={reserva.codigo} monto={reserva.precioTotal} />
      </section>
    </div>
  );
}
