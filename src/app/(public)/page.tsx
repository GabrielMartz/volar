import { ArrowRight, Compass } from "lucide-react";
import { Hero } from "@/components/home/hero";
import { StatsBand } from "@/components/home/stats-band";
import { WhyVolar } from "@/components/home/why-volar";
import { CtaBand } from "@/components/home/cta-band";
import { DestinationCard } from "@/components/destinations/destination-card";
import { PackageCard } from "@/components/packages/package-card";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { EmptyState } from "@/components/ui/empty-state";
import { SectionHeading } from "@/components/ui/section-heading";
import {
  getDestinosDestacados,
  getEstadisticasPublicas,
  getPaquetesDestacados,
} from "@/lib/data/catalog";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [destinos, paquetes, stats] = await Promise.all([
    getDestinosDestacados(6),
    getPaquetesDestacados(6),
    getEstadisticasPublicas(),
  ]);

  return (
    <>
      <Hero />
      <StatsBand {...stats} />

      <section className="py-16 sm:py-24">
        <Container>
          <SectionHeading
            eyebrow="Destinos destacados"
            title="Lugares que te van a cambiar la mirada"
            description="Del Caribe colombiano a las capitales de Europa: elige tu próximo destino."
            action={
              <ButtonLink href="/destinos" variant="secondary">
                Todos los destinos
                <ArrowRight className="size-4" aria-hidden />
              </ButtonLink>
            }
          />
          {destinos.length > 0 ? (
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {destinos.map((d, i) => (
                <DestinationCard key={d.id} destino={d} priority={i < 2} />
              ))}
            </div>
          ) : (
            <EmptyState
              className="mt-10"
              icon={Compass}
              title="Aún no hay destinos destacados"
              description="Muy pronto publicaremos nuevos destinos. Mientras tanto, revisa el catálogo completo."
              action={<ButtonLink href="/destinos">Ver destinos</ButtonLink>}
            />
          )}
        </Container>
      </section>

      <section className="bg-white py-16 sm:py-24">
        <Container>
          <SectionHeading
            eyebrow="Paquetes populares"
            title="Todo listo para que solo te ocupes de disfrutar"
            description="Hotel, traslados y experiencias en un solo precio por persona."
            action={
              <ButtonLink href="/paquetes" variant="secondary">
                Ver catálogo
                <ArrowRight className="size-4" aria-hidden />
              </ButtonLink>
            }
          />
          {paquetes.length > 0 ? (
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {paquetes.map((p) => (
                <PackageCard key={p.id} paquete={p} />
              ))}
            </div>
          ) : (
            <EmptyState
              className="mt-10"
              title="No hay paquetes destacados por ahora"
              description="Consulta el catálogo completo para ver todas las opciones disponibles."
              action={<ButtonLink href="/paquetes">Ver paquetes</ButtonLink>}
            />
          )}
        </Container>
      </section>

      <WhyVolar />
      <CtaBand />
    </>
  );
}
