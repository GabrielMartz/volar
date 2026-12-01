import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Compass, Mail, Phone } from "lucide-react";
import { ReservationCard } from "@/components/account/reservation-card";
import { Alert } from "@/components/ui/alert";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { requireUser } from "@/lib/auth/guards";
import { getResumenCuenta } from "@/lib/data/reservas";
import { firstParam } from "@/lib/validations";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Mi cuenta" };

export default async function MiCuentaPage({ searchParams }: PageProps<"/mi-cuenta">) {
  const user = await requireUser("/mi-cuenta");
  const resumen = await getResumenCuenta(user.id);
  const bienvenida = firstParam((await searchParams).bienvenida) === "1";

  const stats = [
    { label: "Reservas", value: resumen.total, href: "/mi-cuenta/reservas" },
    { label: "Confirmadas", value: resumen.CONFIRMADA, href: "/mi-cuenta/reservas?estado=CONFIRMADA" },
    { label: "Pendientes de pago", value: resumen.PENDIENTE, href: "/mi-cuenta/reservas?estado=PENDIENTE" },
    { label: "Canceladas", value: resumen.CANCELADA, href: "/mi-cuenta/reservas?estado=CANCELADA" },
  ];

  return (
    <div className="flex flex-col gap-8">
      <h1 className="sr-only">Resumen de mi cuenta</h1>
      {bienvenida && (
        <Alert tone="success" title="¡Tu cuenta está lista!">
          Ya puedes reservar cualquier paquete y seguir el estado de tus viajes desde aquí.
        </Alert>
      )}

      <section aria-label="Resumen de reservas" className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {stats.map((s) => (
          <Link key={s.label} href={s.href} className="rounded-2xl bg-white p-5 shadow-card transition-shadow hover:shadow-card-hover">
            <p className="font-display text-3xl text-volar-navy">{s.value}</p>
            <p className="mt-1 text-sm text-volar-muted">{s.label}</p>
          </Link>
        ))}
      </section>

      <section>
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-volar-navy">Tu próximo viaje</h2>
          <Link href="/mi-cuenta/reservas" className="inline-flex items-center gap-1 text-sm font-semibold text-volar-blue hover:underline">
            Ver todas
            <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>
        {resumen.proxima ? (
          <ReservationCard reserva={resumen.proxima} />
        ) : (
          <EmptyState
            icon={Compass}
            title="No tienes viajes próximos"
            description="Explora nuestros paquetes y reserva tu próxima aventura."
            action={<ButtonLink href="/paquetes">Explorar paquetes</ButtonLink>}
          />
        )}
      </section>

      <section className="rounded-2xl bg-white p-6 shadow-card">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-volar-navy">Datos de la cuenta</h2>
            <p className="mt-2 font-semibold">{user.nombre} {user.apellido}</p>
            <p className="mt-1 flex items-center gap-2 text-sm text-volar-muted">
              <Mail className="size-4" aria-hidden />
              {user.email}
            </p>
            <p className="mt-1 flex items-center gap-2 text-sm text-volar-muted">
              <Phone className="size-4" aria-hidden />
              {user.telefono ?? "Sin teléfono registrado"}
            </p>
          </div>
          <ButtonLink href="/mi-cuenta/perfil" variant="secondary" size="sm">
            Editar perfil
          </ButtonLink>
        </div>
      </section>
    </div>
  );
}
