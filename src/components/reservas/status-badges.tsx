import { Badge } from "@/components/ui/badge";
import {
  ESTADOS_PAGO,
  ESTADOS_RESERVA,
  type EstadoPagoValue,
  type EstadoReservaValue,
} from "@/lib/labels";

export function EstadoReservaBadge({ estado }: { estado: EstadoReservaValue }) {
  const { label, tone } = ESTADOS_RESERVA[estado];
  return <Badge tone={tone}>{label}</Badge>;
}

export function EstadoPagoBadge({ estado }: { estado: EstadoPagoValue | null }) {
  if (!estado) return <Badge tone="neutral">Sin pago</Badge>;
  const { label, tone } = ESTADOS_PAGO[estado];
  return <Badge tone={tone}>{label}</Badge>;
}
