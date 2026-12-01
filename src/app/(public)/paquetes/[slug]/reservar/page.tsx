import type { Metadata } from "next";
import { SmartImage } from "@/components/ui/smart-image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Clock, MapPin, ShieldCheck } from "lucide-react";
import { ReservationForm } from "@/components/forms/reservation-form";
import { Container } from "@/components/ui/container";
import { requireUser } from "@/lib/auth/guards";
import { getPaqueteBySlug } from "@/lib/data/catalog";
import { formatDias, formatPrecio } from "@/lib/format";
import { RESERVA_RULES, rangoFechasReserva } from "@/lib/reservas-rules";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Reservar paquete" };

export default async function ReservarPage({ params }: PageProps<"/paquetes/[slug]/reservar">) {
  const { slug } = await params;
  const user = await requireUser(`/paquetes/${slug}/reservar`);

  const paquete = await getPaqueteBySlug(slug);
  if (!paquete) notFound();

  const { min, max } = rangoFechasReserva();
  const maxPasajeros = Math.min(paquete.capacidad, RESERVA_RULES.maxPasajerosPorReserva);

  return (
    <Container className="py-8 sm:py-12">
      <Link
        href={`/paquetes/${paquete.slug}`}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-volar-blue hover:underline"
      >
        <ArrowLeft className="size-4" aria-hidden />
        Volver al paquete
      </Link>

      <h1 className="mt-4 font-display text-3xl text-volar-navy sm:text-4xl">Reserva tu viaje</h1>
      <p className="mt-2 text-volar-muted">
        Reservando como <span className="font-semibold text-volar-navy">{user.nombre} {user.apellido}</span> ({user.email})
      </p>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_24rem]">
        <section aria-label="Datos de la reserva" className="rounded-2xl border border-volar-line bg-white p-6 shadow-card sm:p-8">
          <ReservationForm
            slug={paquete.slug}
            precio={paquete.precio}
            minFecha={min}
            maxFecha={max}
            maxPasajeros={maxPasajeros}
          />
        </section>

        <aside className="h-fit overflow-hidden rounded-2xl bg-white shadow-card lg:sticky lg:top-24">
          <div className="relative aspect-[16/9] bg-volar-mist">
            <SmartImage src={paquete.imagen} alt={paquete.nombre} fill sizes="(min-width: 1024px) 24rem, 100vw" className="object-cover" />
          </div>
          <div className="p-6">
            <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-volar-blue">
              <MapPin className="size-3.5" aria-hidden />
              {paquete.destino.nombre}, {paquete.destino.pais}
            </p>
            <h2 className="mt-1 text-lg font-bold text-volar-navy">{paquete.nombre}</h2>
            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between gap-3">
                <dt className="text-volar-muted">Duración</dt>
                <dd className="inline-flex items-center gap-1.5 font-medium">
                  <Clock className="size-4 text-volar-teal-dark" aria-hidden />
                  {formatDias(paquete.duracionDias)}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-volar-muted">Precio por persona</dt>
                <dd className="font-semibold text-volar-navy">{formatPrecio(paquete.precio)}</dd>
              </div>
            </dl>
            <p className="mt-5 flex items-start gap-2 rounded-xl bg-volar-bg p-3 text-xs text-volar-muted">
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-volar-teal-dark" aria-hidden />
              La reserva queda pendiente hasta completar el pago (simulado). Podrás pagarla o cancelarla desde
              &quot;Mis reservas&quot;.
            </p>
          </div>
        </aside>
      </div>
    </Container>
  );
}
