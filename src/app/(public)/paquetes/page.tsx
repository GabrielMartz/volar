import type { Metadata } from "next";
import { SearchX, SlidersHorizontal } from "lucide-react";
import { PackageCard } from "@/components/packages/package-card";
import { PackageFilters } from "@/components/packages/package-filters";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { getOpcionesFiltroPaquetes, getPaquetes } from "@/lib/data/catalog";
import { parseFiltrosPaquetes } from "@/lib/validations";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Paquetes",
  description: "Paquetes de viaje con hotel, traslados y experiencias.",
};

export default async function PaquetesPage({ searchParams }: PageProps<"/paquetes">) {
  const filtros = parseFiltrosPaquetes(await searchParams);
  const [paquetes, opciones] = await Promise.all([getPaquetes(filtros), getOpcionesFiltroPaquetes()]);

  const filtrosActivos = [
    filtros.q,
    filtros.destino,
    filtros.pais,
    filtros.precioMin,
    filtros.precioMax,
    filtros.duracion,
  ].filter((v) => v !== undefined).length;

  return (
    <>
      <PageHeader
        eyebrow="Paquetes"
        title="Encuentra el viaje perfecto"
        description="Filtra por destino, país, presupuesto y duración. Todos los precios son por persona."
      />

      <Container className="grid gap-8 py-10 lg:grid-cols-[18rem_1fr] lg:py-14">
        {/* En móvil los filtros se pliegan; en escritorio quedan fijos a la izquierda. */}
        <aside className="lg:sticky lg:top-24 lg:h-fit">
          <details className="group rounded-2xl border border-volar-line bg-white lg:hidden" open={filtrosActivos > 0}>
            <summary className="flex cursor-pointer list-none items-center justify-between px-5 py-4 font-semibold text-volar-navy">
              <span className="flex items-center gap-2">
                <SlidersHorizontal className="size-4" aria-hidden />
                Filtros{filtrosActivos > 0 && ` (${filtrosActivos})`}
              </span>
              <span className="text-sm text-volar-blue group-open:hidden">Mostrar</span>
              <span className="hidden text-sm text-volar-blue group-open:inline">Ocultar</span>
            </summary>
            <div className="border-t border-volar-line p-5">
              <PackageFilters filtros={filtros} opciones={opciones} idPrefix="fm" />
            </div>
          </details>
          <div className="hidden rounded-2xl border border-volar-line bg-white p-5 lg:block">
            <PackageFilters filtros={filtros} opciones={opciones} idPrefix="fd" />
          </div>
        </aside>

        <section aria-label="Resultados">
          <p className="mb-5 text-sm text-volar-muted" role="status">
            {paquetes.length === 1 ? "1 paquete encontrado" : `${paquetes.length} paquetes encontrados`}
            {filtrosActivos > 0 && " con los filtros aplicados"}
          </p>
          {paquetes.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {paquetes.map((p, i) => (
                <PackageCard key={p.id} paquete={p} priority={i < 2} />
              ))}
            </div>
          ) : (
            <EmptyState
              icon={SearchX}
              title="No hay paquetes que coincidan"
              description="Prueba ampliando el rango de precio, cambiando la duración o quitando algún filtro."
              action={
                <ButtonLink href="/paquetes" variant="secondary">
                  Limpiar filtros
                </ButtonLink>
              }
            />
          )}
        </section>
      </Container>
    </>
  );
}
