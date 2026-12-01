import { SmartImage } from "@/components/ui/smart-image";
import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";
import type { DestinoResumen } from "@/lib/data/catalog";
import { formatPrecio } from "@/lib/format";

export function DestinationCard({ destino, priority = false }: { destino: DestinoResumen; priority?: boolean }) {
  return (
    <Link
      href={`/destinos/${destino.slug}`}
      className="group relative flex aspect-[4/5] flex-col justify-end overflow-hidden rounded-2xl bg-volar-navy shadow-card transition-shadow hover:shadow-card-hover sm:aspect-[3/4]"
    >
      <SmartImage
        src={destino.imagen}
        alt={`${destino.nombre}, ${destino.pais}`}
        fill
        priority={priority}
        sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
        className="object-cover transition-transform duration-500 group-hover:scale-105"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-volar-navy-dark/90 via-volar-navy-dark/25 to-transparent" />

      <div className="relative p-5 text-white">
        <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-volar-teal">
          <MapPin className="size-3.5" aria-hidden />
          {destino.pais}
        </p>
        <h3 className="mt-1 font-display text-2xl leading-tight sm:text-3xl">{destino.nombre}</h3>
        <div className="mt-3 flex items-center justify-between gap-3 text-sm text-white/85">
          <span>
            {destino.totalPaquetes > 0 && destino.precioDesde
              ? `${destino.totalPaquetes} ${destino.totalPaquetes === 1 ? "paquete" : "paquetes"} · desde ${formatPrecio(destino.precioDesde)}`
              : "Próximamente nuevos paquetes"}
          </span>
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white/15 transition-colors group-hover:bg-volar-teal group-hover:text-volar-navy">
            <ArrowRight className="size-4" aria-hidden />
          </span>
        </div>
      </div>
    </Link>
  );
}
