import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { actualizarEstadoReserva } from "@/app/admin/reservas/actions";
import { ReservaEstadoForm } from "@/components/admin/reserva-estado-form";
import { EstadoPagoBadge, EstadoReservaBadge } from "@/components/reservas/status-badges";
import { requireAdmin } from "@/lib/auth/guards";
import { parseId } from "@/lib/admin-actions";
import { getAdminReserva } from "@/lib/data/admin";
import { formatFecha, formatFechaHora, formatPasajeros, formatPrecio } from "@/lib/format";
import { METODOS_PAGO } from "@/lib/labels";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Detalle de reserva" };

export default async function AdminReservaPage({ params }: PageProps<"/admin/reservas/[id]">) {
  await requireAdmin();
  const id = parseId((await params).id);
  const r = id ? await getAdminReserva(id) : null;
  if (!r) notFound();

  return (
    <div className="max-w-5xl">
      <Link href="/admin/reservas" className="inline-flex items-center gap-1.5 text-sm font-semibold text-volar-blue hover:underline">
        <ArrowLeft className="size-4" aria-hidden />
        Reservas
      </Link>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <h1 className="font-mono text-2xl font-bold text-volar-navy">{r.codigo}</h1>
        <EstadoReservaBadge estado={r.estado} />
        <EstadoPagoBadge estado={r.pago?.estado ?? null} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_20rem]">
        <div className="flex flex-col gap-6">
          <section className="rounded-2xl bg-white p-6 shadow-card">
            <h2 className="font-bold text-volar-navy">Reserva</h2>
            <dl className="mt-4 grid gap-4 sm:grid-cols-2">
              <Dato label="Paquete">
                <Link href={`/admin/paquetes/${r.paquete.id}`} className="font-semibold text-volar-blue hover:underline">{r.paquete.nombre}</Link>
                <span className="block text-xs text-volar-muted">{r.paquete.destino.nombre} · capacidad {r.paquete.capacidad}/salida</span>
              </Dato>
              <Dato label="Fecha de salida">{formatFecha(r.fechaViaje)}</Dato>
              <Dato label="Pasajeros">{formatPasajeros(r.pasajeros)}</Dato>
              <Dato label="Precio aplicado por persona">{formatPrecio(r.precioUnitario)}</Dato>
              <Dato label="Total"><span className="text-lg font-extrabold text-volar-navy">{formatPrecio(r.precioTotal)}</span></Dato>
              <Dato label="Creada">{formatFechaHora(r.createdAt)}</Dato>
            </dl>
            {r.notas && (
              <div className="mt-4 rounded-xl bg-volar-bg p-4 text-sm">
                <p className="font-semibold text-volar-navy">Notas del cliente</p>
                <p className="mt-1 whitespace-pre-line">{r.notas}</p>
              </div>
            )}
          </section>

          <section className="rounded-2xl bg-white p-6 shadow-card">
            <h2 className="font-bold text-volar-navy">Cliente</h2>
            <dl className="mt-4 grid gap-4 sm:grid-cols-2">
              <Dato label="Nombre">
                <Link href={`/admin/usuarios/${r.usuario.id}`} className="font-semibold text-volar-blue hover:underline">
                  {r.usuario.nombre} {r.usuario.apellido}
                </Link>
              </Dato>
              <Dato label="Correo"><a href={`mailto:${r.usuario.email}`} className="hover:underline">{r.usuario.email}</a></Dato>
              <Dato label="Teléfono">{r.usuario.telefono ?? "—"}</Dato>
            </dl>
          </section>

          <section className="rounded-2xl bg-white p-6 shadow-card">
            <h2 className="font-bold text-volar-navy">Pago simulado</h2>
            {r.pago ? (
              <dl className="mt-4 grid gap-4 sm:grid-cols-2">
                <Dato label="Referencia"><span className="font-mono text-sm">{r.pago.referencia}</span></Dato>
                <Dato label="Estado"><EstadoPagoBadge estado={r.pago.estado} /></Dato>
                <Dato label="Método">{METODOS_PAGO[r.pago.metodo].label}</Dato>
                <Dato label="Monto">{formatPrecio(r.pago.monto)}</Dato>
                <Dato label="Intentos">{r.pago.intentos}</Dato>
                <Dato label="Último intento">{formatFechaHora(r.pago.updatedAt)}</Dato>
              </dl>
            ) : (
              <p className="mt-2 text-sm text-volar-muted">El cliente aún no ha intentado pagar esta reserva.</p>
            )}
          </section>
        </div>

        <aside className="h-fit rounded-2xl bg-white p-6 shadow-card lg:sticky lg:top-10">
          <h2 className="mb-4 font-bold text-volar-navy">Gestionar estado</h2>
          <ReservaEstadoForm action={actualizarEstadoReserva.bind(null, r.id)} estadoActual={r.estado} />
        </aside>
      </div>
    </div>
  );
}

function Dato({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="text-xs font-semibold uppercase tracking-wide text-volar-muted">{label}</dt>
      <dd className="mt-1">{children}</dd>
    </div>
  );
}
