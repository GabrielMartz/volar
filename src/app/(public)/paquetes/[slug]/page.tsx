import type { Metadata } from "next";
import { SmartImage } from "@/components/ui/smart-image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Check, Clock, MapPin, Users } from "lucide-react";
import { PackageCard } from "@/components/packages/package-card";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { getPaqueteBySlug, getPaquetesRelacionados } from "@/lib/data/catalog";
import { formatDias, formatPrecio } from "@/lib/format";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: PageProps<"/paquetes/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const paquete = await getPaqueteBySlug(slug);
  if (!paquete) return { title: "Paquete no encontrado" };
  return { title: paquete.nombre, description: paquete.descripcion.slice(0, 160) };
}

export default async function PaquetePage({ params }: PageProps<"/paquetes/[slug]">) {
  const { slug } = await params;
  const paquete = await getPaqueteBySlug(slug);
  if (!paquete) notFound();

  const relacionados = await getPaquetesRelacionados(paquete.destino.id, paquete.id);

  return (
    <>
      <Container className="pt-6 sm:pt-10">
        <nav aria-label="Ruta de navegación" className="text-sm text-volar-muted">
          <ol className="flex flex-wrap items-center gap-1.5">
            <li>
              <Link href="/paquetes" className="inline-flex items-center gap-1 font-semibold text-volar-blue hover:underline">
                <ArrowLeft className="size-4" aria-hidden />
                Paquetes
              </Link>
            </li>
            <li aria-hidden>/</li>
            <li>
              <Link href={`/destinos/${paquete.destino.slug}`} className="hover:underline">
                {paquete.destino.nombre}
              </Link>
            </li>
            <li aria-hidden>/</li>
            <li aria-current="page" className="truncate text-volar-ink">
              {paquete.nombre}
            </li>
          </ol>
        </nav>
      </Container>

      <Container className="grid gap-8 py-6 lg:grid-cols-[1fr_22rem] lg:gap-12 lg:py-8">
        <div>
          <div className="relative aspect-[16/10] overflow-hidden rounded-3xl bg-volar-mist">
            <SmartImage
              src={paquete.imagen}
              alt={paquete.nombre}
              fill
              priority
              sizes="(min-width: 1024px) 60vw, 100vw"
              className="object-cover"
            />
          </div>

          <p className="mt-8 flex items-center gap-1.5 text-sm font-bold uppercase tracking-[0.14em] text-volar-blue">
            <MapPin className="size-4" aria-hidden />
            {paquete.destino.nombre}, {paquete.destino.pais}
          </p>
          <h1 className="mt-2 font-display text-3xl leading-tight text-volar-navy sm:text-5xl">
            {paquete.nombre}
          </h1>

          <ul className="mt-5 flex flex-wrap gap-3 text-sm">
            <li className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 shadow-card">
              <Clock className="size-4 text-volar-teal-dark" aria-hidden />
              {formatDias(paquete.duracionDias)}
            </li>
            <li className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 shadow-card">
              <Users className="size-4 text-volar-teal-dark" aria-hidden />
              Hasta {paquete.capacidad} pasajeros por salida
            </li>
          </ul>

          <h2 className="mt-10 text-xl font-bold text-volar-navy">Descripción</h2>
          <p className="mt-3 whitespace-pre-line leading-relaxed text-volar-ink/90">{paquete.descripcion}</p>

          {paquete.incluye.length > 0 && (
            <>
              <h2 className="mt-10 text-xl font-bold text-volar-navy">¿Qué incluye?</h2>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {paquete.incluye.map((item) => (
                  <li key={item} className="flex items-start gap-3 rounded-xl bg-white p-4 text-sm shadow-card">
                    <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-volar-teal/20 text-volar-navy">
                      <Check className="size-3.5" aria-hidden />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>

        <aside className="lg:sticky lg:top-24 lg:h-fit">
          <div className="rounded-2xl border border-volar-line bg-white p-6 shadow-card">
            <p className="text-sm text-volar-muted">Precio por persona</p>
            <p className="mt-1 text-3xl font-extrabold text-volar-navy">{formatPrecio(paquete.precio)}</p>
            <p className="mt-1 text-xs text-volar-muted">
              El total se calcula según el número de pasajeros al reservar.
            </p>
            <ButtonLink
              href={`/paquetes/${paquete.slug}/reservar`}
              variant="accent"
              size="lg"
              className="mt-6 w-full"
            >
              Reservar ahora
            </ButtonLink>
            <ButtonLink
              href={`/contacto?paquete=${encodeURIComponent(paquete.slug)}`}
              variant="secondary"
              className="mt-3 w-full"
            >
              Solicitar información
            </ButtonLink>
            <p className="mt-4 text-center text-xs text-volar-muted">
              Necesitas una cuenta para reservar. Pago 100 % simulado.
            </p>
          </div>
        </aside>
      </Container>

      {relacionados.length > 0 && (
        <section className="bg-white py-12 sm:py-16">
          <Container>
            <h2 className="font-display text-3xl text-volar-navy">Más viajes a {paquete.destino.nombre}</h2>
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {relacionados.map((p) => (
                <PackageCard key={p.id} paquete={p} />
              ))}
            </div>
          </Container>
        </section>
      )}
    </>
  );
}
