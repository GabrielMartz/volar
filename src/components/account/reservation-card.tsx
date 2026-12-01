import { SmartImage } from "@/components/ui/smart-image";
import Link from "next/link";
import { CalendarDays, ChevronRight, Users } from "lucide-react";
import { EstadoPagoBadge, EstadoReservaBadge } from "@/components/reservas/status-badges";
import type { ReservaLista } from "@/lib/data/reservas";
import { formatFecha, formatPasajeros, formatPrecio } from "@/lib/format";

export function ReservationCard({ reserva }: { reserva: ReservaLista }) {
  return (
    <Link
      href={`/mi-cuenta/reservas/${reserva.codigo}`}
      className="group flex gap-4 rounded-2xl bg-white p-3 shadow-card transition-shadow hover:shadow-card-hover sm:p-4"
    >
      <div className="relative hidden aspect-square w-24 shrink-0 overflow-hidden rounded-xl bg-volar-mist sm:block">
        <SmartImage src={reserva.paquete.imagen} alt="" fill sizes="96px" className="object-cover" />
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-xs font-semibold text-volar-blue">{reserva.codigo}</span>
          <EstadoReservaBadge estado={reserva.estado} />
          {reserva.estado !== "CANCELADA" && <EstadoPagoBadge estado={reserva.pagoEstado} />}
        </div>
        <p className="truncate font-bold text-volar-navy">{reserva.paquete.nombre}</p>
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-volar-muted">
          <span className="inline-flex items-center gap-1.5">
            <CalendarDays className="size-4" aria-hidden />
            {formatFecha(reserva.fechaViaje)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Users className="size-4" aria-hidden />
            {formatPasajeros(reserva.pasajeros)}
          </span>
          <span className="font-semibold text-volar-navy">{formatPrecio(reserva.precioTotal)}</span>
        </div>
      </div>
      <ChevronRight className="size-5 shrink-0 self-center text-volar-muted transition-transform group-hover:translate-x-0.5" aria-hidden />
    </Link>
  );
}
