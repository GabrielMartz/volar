import type { Metadata } from "next";
import Link from "next/link";
import { CalendarCheck, Mail, MapPinned, Users, Wallet } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { EstadoReservaBadge } from "@/components/reservas/status-badges";
import { requireAdmin } from "@/lib/auth/guards";
import { getDashboard } from "@/lib/data/admin";
import { formatFecha, formatFechaHora, formatPasajeros, formatPrecio } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Dashboard" };

export default async function AdminDashboardPage() {
  await requireAdmin();
  const d = await getDashboard();

  const kpis = [
    { label: "Ingresos (pagos aprobados)", value: formatPrecio(d.ingresos), sub: `${d.pagosAprobados} pagos simulados`, icon: Wallet, href: "/admin/reservas?estado=CONFIRMADA" },
    { label: "Reservas", value: d.reservas.total, sub: `${d.reservas.PENDIENTE} pendientes · ${d.reservas.CONFIRMADA} confirmadas`, icon: CalendarCheck, href: "/admin/reservas" },
    { label: "Clientes registrados", value: d.clientes, sub: "Usuarios con rol cliente", icon: Users, href: "/admin/usuarios?rol=CLIENTE" },
    { label: "Catálogo activo", value: `${d.paquetesActivos} paquetes`, sub: `${d.destinosActivos} destinos activos`, icon: MapPinned, href: "/admin/paquetes" },
    { label: "Mensajes sin leer", value: d.mensajesSinLeer, sub: "Formulario de contacto", icon: Mail, href: "/admin/mensajes?filtro=no-leidos" },
  ];

  const maxReservas = Math.max(1, ...d.topPaquetes.map((t) => t.reservas));

  return (
    <>
      <AdminPageHeader title="Dashboard" description="Indicadores calculados en tiempo real desde la base de datos." />

      <section aria-label="Indicadores" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {kpis.map(({ label, value, sub, icon: Icon, href }) => (
          <Link key={label} href={href} className="rounded-2xl bg-white p-5 shadow-card transition-shadow hover:shadow-card-hover">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-volar-muted">{label}</p>
              <Icon className="size-4 shrink-0 text-volar-blue" aria-hidden />
            </div>
            <p className="mt-3 text-2xl font-extrabold text-volar-navy">{value}</p>
            <p className="mt-1 text-xs text-volar-muted">{sub}</p>
          </Link>
        ))}
      </section>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <section className="rounded-2xl bg-white p-5 shadow-card sm:p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-volar-navy">Últimas reservas</h2>
            <Link href="/admin/reservas" className="text-sm font-semibold text-volar-blue hover:underline">Ver todas</Link>
          </div>
          {d.ultimasReservas.length === 0 ? (
            <p className="py-10 text-center text-sm text-volar-muted">Aún no hay reservas.</p>
          ) : (
            <ul className="mt-4 divide-y divide-volar-line">
              {d.ultimasReservas.map((r) => (
                <li key={r.id}>
                  <Link href={`/admin/reservas/${r.id}`} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-3 hover:bg-volar-bg sm:-mx-2 sm:px-2 sm:rounded-lg">
                    <span className="font-mono text-xs font-semibold text-volar-blue">{r.codigo}</span>
                    <span className="min-w-0 flex-1 truncate text-sm">
                      <span className="font-semibold">{r.usuario.nombre} {r.usuario.apellido}</span>
                      <span className="text-volar-muted"> · {r.paquete.nombre}</span>
                    </span>
                    <EstadoReservaBadge estado={r.estado} />
                    <span className="w-full text-xs text-volar-muted sm:w-auto">
                      {formatPrecio(r.precioTotal)} · {formatFechaHora(r.createdAt)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <div className="flex flex-col gap-6">
          <section className="rounded-2xl bg-white p-5 shadow-card sm:p-6">
            <h2 className="font-bold text-volar-navy">Próximas salidas confirmadas</h2>
            {d.proximasSalidas.length === 0 ? (
              <p className="py-6 text-center text-sm text-volar-muted">No hay salidas confirmadas próximamente.</p>
            ) : (
              <ul className="mt-3 space-y-3">
                {d.proximasSalidas.map((s) => (
                  <li key={s.id} className="flex items-start justify-between gap-3 text-sm">
                    <Link href={`/admin/reservas/${s.id}`} className="min-w-0 hover:underline">
                      <span className="block truncate font-semibold">{s.paquete.nombre}</span>
                      <span className="text-xs text-volar-muted">{s.codigo} · {formatPasajeros(s.pasajeros)}</span>
                    </Link>
                    <span className="shrink-0 text-xs font-semibold text-volar-navy">{formatFecha(s.fechaViaje)}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="rounded-2xl bg-white p-5 shadow-card sm:p-6">
            <h2 className="font-bold text-volar-navy">Paquetes más reservados</h2>
            {d.topPaquetes.length === 0 ? (
              <p className="py-6 text-center text-sm text-volar-muted">Sin datos todavía.</p>
            ) : (
              <ul className="mt-4 space-y-3">
                {d.topPaquetes.map((t) => (
                  <li key={t.paqueteId}>
                    <div className="flex justify-between gap-3 text-sm">
                      <span className="truncate">{t.nombre}</span>
                      <span className="shrink-0 font-semibold text-volar-navy">
                        {t.reservas} <span className="font-normal text-volar-muted">({t.pasajeros} pax)</span>
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 rounded-full bg-volar-mist" aria-hidden>
                      <div className="h-2 rounded-full bg-volar-blue" style={{ width: `${(t.reservas / maxReservas) * 100}%` }} />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </>
  );
}
