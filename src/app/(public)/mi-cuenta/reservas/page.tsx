import type { Metadata } from "next";
import Link from "next/link";
import { Ticket } from "lucide-react";
import { ReservationCard } from "@/components/account/reservation-card";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { requireUser } from "@/lib/auth/guards";
import { getReservasDeUsuario } from "@/lib/data/reservas";
import { cn } from "@/lib/cn";
import { ESTADOS_RESERVA, type EstadoReservaValue } from "@/lib/labels";
import { firstParam } from "@/lib/validations";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Mis reservas" };

const filtros: Array<{ value?: EstadoReservaValue; label: string }> = [
  { label: "Todas" },
  { value: "PENDIENTE", label: "Pendientes" },
  { value: "CONFIRMADA", label: "Confirmadas" },
  { value: "CANCELADA", label: "Canceladas" },
];

export default async function MisReservasPage({ searchParams }: PageProps<"/mi-cuenta/reservas">) {
  const user = await requireUser("/mi-cuenta/reservas");
  const raw = firstParam((await searchParams).estado);
  const estado = raw && raw in ESTADOS_RESERVA ? (raw as EstadoReservaValue) : undefined;
  const reservas = await getReservasDeUsuario(user.id, estado);

  return (
    <div>
      <h1 className="font-display text-3xl text-volar-navy">Mis reservas</h1>

      <nav aria-label="Filtrar por estado" className="mt-5 flex flex-wrap gap-2">
        {filtros.map((f) => {
          const active = f.value === estado;
          return (
            <Link
              key={f.label}
              href={f.value ? `/mi-cuenta/reservas?estado=${f.value}` : "/mi-cuenta/reservas"}
              aria-current={active ? "page" : undefined}
              className={cn(
                "rounded-full px-4 py-1.5 text-sm font-semibold transition-colors",
                active ? "bg-volar-navy text-white" : "bg-white text-volar-ink shadow-card hover:bg-volar-mist",
              )}
            >
              {f.label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-6 flex flex-col gap-3">
        {reservas.length > 0 ? (
          reservas.map((r) => <ReservationCard key={r.id} reserva={r} />)
        ) : (
          <EmptyState
            icon={Ticket}
            title={estado ? "No tienes reservas con este estado" : "Todavía no tienes reservas"}
            description={estado ? "Prueba con otro filtro." : "Cuando reserves un paquete aparecerá aquí con su estado y pago."}
            action={<ButtonLink href="/paquetes">Explorar paquetes</ButtonLink>}
          />
        )}
      </div>
    </div>
  );
}
