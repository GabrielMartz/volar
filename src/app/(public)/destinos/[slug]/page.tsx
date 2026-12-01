import type { Metadata } from "next";
import { SmartImage } from "@/components/ui/smart-image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Luggage, MapPin } from "lucide-react";
import { PackageCard } from "@/components/packages/package-card";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { EmptyState } from "@/components/ui/empty-state";
import { getDestinoBySlug } from "@/lib/data/catalog";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: PageProps<"/destinos/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const destino = await getDestinoBySlug(slug);
  if (!destino) return { title: "Destino no encontrado" };
  return {
    title: `${destino.nombre}, ${destino.pais}`,
    description: destino.descripcion.slice(0, 160),
  };
}

export default async function DestinoPage({ params }: PageProps<"/destinos/[slug]">) {
  const { slug } = await params;
  const destino = await getDestinoBySlug(slug);
  if (!destino) notFound();

  return (
    <>
      <section className="relative isolate overflow-hidden bg-volar-navy">
        <SmartImage
          src={destino.imagen}
          alt={`${destino.nombre}, ${destino.pais}`}
          fill
          priority
          sizes="100vw"
          className="-z-10 object-cover"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-volar-navy-dark/90 via-volar-navy-dark/40 to-volar-navy-dark/10" />
        <Container className="flex min-h-[22rem] flex-col justify-end py-10 sm:min-h-[28rem]">
          <Link
            href="/destinos"
            className="mb-auto inline-flex w-fit items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 text-sm font-semibold text-white backdrop-blur hover:bg-white/25"
          >
            <ArrowLeft className="size-4" aria-hidden />
            Destinos
          </Link>
          <p className="mt-10 flex items-center gap-1.5 text-sm font-bold uppercase tracking-[0.16em] text-volar-teal">
            <MapPin className="size-4" aria-hidden />
            {destino.pais}
          </p>
          <h1 className="mt-2 font-display text-4xl text-white sm:text-6xl">{destino.nombre}</h1>
        </Container>
      </section>

      <Container className="grid gap-10 py-12 lg:grid-cols-[1fr_20rem]">
        <div>
          <h2 className="text-xl font-bold text-volar-navy">Sobre el destino</h2>
          <p className="mt-3 whitespace-pre-line leading-relaxed text-volar-ink/90">{destino.descripcion}</p>
        </div>
        <aside className="h-fit rounded-2xl border border-volar-line bg-white p-6">
          <p className="text-sm text-volar-muted">Paquetes disponibles</p>
          <p className="mt-1 font-display text-4xl text-volar-navy">{destino.paquetes.length}</p>
          <ButtonLink href="/contacto" variant="secondary" className="mt-5 w-full">
            Pedir un viaje a medida
          </ButtonLink>
        </aside>
      </Container>

      <section className="bg-white py-12 sm:py-16">
        <Container>
          <h2 className="font-display text-3xl text-volar-navy">Paquetes a {destino.nombre}</h2>
          {destino.paquetes.length > 0 ? (
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {destino.paquetes.map((p) => (
                <PackageCard key={p.id} paquete={p} />
              ))}
            </div>
          ) : (
            <EmptyState
              className="mt-8"
              icon={Luggage}
              title="Aún no hay paquetes para este destino"
              description="Escríbenos y armamos una propuesta personalizada para ti."
              action={<ButtonLink href="/contacto">Contactar a un asesor</ButtonLink>}
            />
          )}
        </Container>
      </section>
    </>
  );
}
