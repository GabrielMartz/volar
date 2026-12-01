import { SmartImage } from "@/components/ui/smart-image";
import Link from "next/link";
import { Clock, MapPin, Star, Users } from "lucide-react";
import type { PaqueteResumen } from "@/lib/data/catalog";
import { formatDias, formatPrecio } from "@/lib/format";

export function PackageCard({ paquete, priority = false }: { paquete: PaqueteResumen; priority?: boolean }) {
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl bg-white shadow-card transition-shadow hover:shadow-card-hover">
      <div className="relative aspect-[4/3] overflow-hidden bg-volar-mist">
        <SmartImage
          src={paquete.imagen}
          alt={paquete.nombre}
          fill
          priority={priority}
          sizes="(min-width: 1280px) 25vw, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
        {paquete.destacado && (
          <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-xs font-bold text-volar-navy">
            <Star className="size-3.5 fill-volar-teal text-volar-teal" aria-hidden />
            Destacado
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-volar-blue">
          <MapPin className="size-3.5" aria-hidden />
          {paquete.destino.nombre}, {paquete.destino.pais}
        </p>
        <h3 className="mt-2 text-lg font-bold leading-snug text-volar-navy">
          {/* El enlace cubre toda la tarjeta mediante el pseudo-elemento. */}
          <Link href={`/paquetes/${paquete.slug}`} className="after:absolute after:inset-0">
            {paquete.nombre}
          </Link>
        </h3>
        <p className="mt-2 line-clamp-2 text-sm text-volar-muted">{paquete.descripcion}</p>

        <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-sm text-volar-muted">
          <span className="inline-flex items-center gap-1.5">
            <Clock className="size-4 text-volar-teal-dark" aria-hidden />
            {formatDias(paquete.duracionDias)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Users className="size-4 text-volar-teal-dark" aria-hidden />
            Hasta {paquete.capacidad} por salida
          </span>
        </div>

        <div className="mt-auto pt-5">
          <div className="flex items-end justify-between gap-3 border-t border-volar-line pt-4">
            <div>
              <p className="text-xs text-volar-muted">Por persona</p>
              <p className="text-xl font-extrabold text-volar-navy">{formatPrecio(paquete.precio)}</p>
            </div>
            <span className="rounded-full bg-volar-mist px-4 py-2 text-sm font-semibold text-volar-navy transition-colors group-hover:bg-volar-teal">
              Ver paquete
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}
