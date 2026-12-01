import type { Metadata } from "next";
import Link from "next/link";
import { Search, SearchX } from "lucide-react";
import { DestinationCard } from "@/components/destinations/destination-card";
import { Button, ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { EmptyState } from "@/components/ui/empty-state";
import { inputClasses } from "@/components/ui/form-field";
import { PageHeader } from "@/components/ui/page-header";
import { getDestinos, getPaisesConDestinos } from "@/lib/data/catalog";
import { parseFiltrosDestinos } from "@/lib/validations";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Destinos",
  description: "Explora los destinos de VOLAR en Colombia y el mundo.",
};

export default async function DestinosPage({ searchParams }: PageProps<"/destinos">) {
  const filtros = parseFiltrosDestinos(await searchParams);
  const [destinos, paises] = await Promise.all([getDestinos(filtros), getPaisesConDestinos()]);
  const hayFiltros = Boolean(filtros.q || filtros.pais);

  return (
    <>
      <PageHeader
        eyebrow="Destinos"
        title="¿A dónde te llevamos?"
        description="Playas de agua turquesa, ciudades llenas de historia y paisajes de montaña."
      >
        <form
          method="get"
          role="search"
          aria-label="Buscar destinos"
          className="mt-8 grid max-w-3xl gap-3 sm:grid-cols-[1fr_14rem_auto]"
        >
          <label className="relative">
            <span className="sr-only">Buscar por nombre o país</span>
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-volar-muted" aria-hidden />
            <input
              type="search"
              name="q"
              defaultValue={filtros.q ?? ""}
              placeholder="Buscar por nombre o país"
              maxLength={100}
              className={`${inputClasses} h-11 pl-10`}
            />
          </label>
          <label>
            <span className="sr-only">País</span>
            <select name="pais" defaultValue={filtros.pais ?? ""} className={`${inputClasses} h-11`}>
              <option value="">Todos los países</option>
              {paises.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </label>
          <Button type="submit" className="h-11">
            Buscar
          </Button>
        </form>
      </PageHeader>

      <Container className="py-10 sm:py-14">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-volar-muted" role="status">
            {destinos.length === 1 ? "1 destino encontrado" : `${destinos.length} destinos encontrados`}
          </p>
          {hayFiltros && (
            <Link href="/destinos" className="text-sm font-semibold text-volar-blue hover:underline">
              Limpiar búsqueda
            </Link>
          )}
        </div>

        {destinos.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {destinos.map((d, i) => (
              <DestinationCard key={d.id} destino={d} priority={i < 3} />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={SearchX}
            title="No encontramos destinos con esa búsqueda"
            description="Prueba con otro nombre o selecciona otro país."
            action={
              <ButtonLink href="/destinos" variant="secondary">
                Ver todos los destinos
              </ButtonLink>
            }
          />
        )}
      </Container>
    </>
  );
}
