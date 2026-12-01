import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { alternarDestino } from "@/app/admin/destinos/actions";
import { ActionButton } from "@/components/admin/action-button";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { Flash } from "@/components/admin/flash";
import { Pagination } from "@/components/admin/pagination";
import { SearchForm } from "@/components/admin/search-form";
import { EmptyRow, Table, Td, Th } from "@/components/admin/table";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { SmartImage } from "@/components/ui/smart-image";
import { requireAdmin } from "@/lib/auth/guards";
import { getAdminDestinos, parsePage } from "@/lib/data/admin";
import { firstParam } from "@/lib/validations";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Destinos" };

export default async function AdminDestinosPage({ searchParams }: PageProps<"/admin/destinos">) {
  await requireAdmin();
  const sp = await searchParams;
  const q = firstParam(sp.q)?.trim().slice(0, 100) || undefined;
  const page = parsePage(firstParam(sp.page));
  const data = await getAdminDestinos({ q, page });

  return (
    <>
      <AdminPageHeader
        title="Destinos"
        description="Crea, edita, activa o destaca los destinos del catálogo."
        actions={
          <ButtonLink href="/admin/destinos/nuevo">
            <Plus className="size-4" aria-hidden />
            Nuevo destino
          </ButtonLink>
        }
      />
      <Flash ok={firstParam(sp.ok)} />
      <SearchForm basePath="/admin/destinos" q={q} placeholder="Buscar por nombre o país" />

      <Table label="Destinos">
        <thead>
          <tr>
            <Th>Destino</Th>
            <Th>Paquetes</Th>
            <Th>Estado</Th>
            <Th>Destacado</Th>
            <Th className="text-right">Acciones</Th>
          </tr>
        </thead>
        <tbody>
          {data.items.length === 0 ? (
            <EmptyRow colSpan={5}>{q ? "No hay destinos que coincidan con la búsqueda." : "Aún no hay destinos."}</EmptyRow>
          ) : (
            data.items.map((d) => (
              <tr key={d.id}>
                <Td>
                  <div className="flex items-center gap-3">
                    <div className="relative size-12 shrink-0 overflow-hidden rounded-lg bg-volar-mist">
                      <SmartImage src={d.imagen} alt="" fill sizes="48px" className="object-cover" />
                    </div>
                    <div className="min-w-0">
                      <Link href={`/admin/destinos/${d.id}`} className="font-semibold text-volar-navy hover:underline">{d.nombre}</Link>
                      <p className="text-xs text-volar-muted">{d.pais} · /{d.slug}</p>
                    </div>
                  </div>
                </Td>
                <Td>{d._count.paquetes}</Td>
                <Td>{d.activo ? <Badge tone="green">Activo</Badge> : <Badge tone="neutral">Inactivo</Badge>}</Td>
                <Td>{d.destacado ? <Badge tone="teal">Sí</Badge> : <span className="text-volar-muted">No</span>}</Td>
                <Td>
                  <div className="flex flex-wrap justify-end gap-2">
                    <ActionButton action={alternarDestino.bind(null, d.id, "activo")} variant="ghost">
                      {d.activo ? "Desactivar" : "Activar"}
                    </ActionButton>
                    <ActionButton action={alternarDestino.bind(null, d.id, "destacado")} variant="ghost">
                      {d.destacado ? "Quitar destacado" : "Destacar"}
                    </ActionButton>
                    <ButtonLink href={`/admin/destinos/${d.id}`} variant="secondary" size="sm">Editar</ButtonLink>
                  </div>
                </Td>
              </tr>
            ))
          )}
        </tbody>
      </Table>
      <Pagination basePath="/admin/destinos" page={data.page} pages={data.pages} total={data.total} params={{ q }} />
    </>
  );
}
