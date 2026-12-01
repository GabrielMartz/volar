import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { alternarPaquete } from "@/app/admin/paquetes/actions";
import { ActionButton } from "@/components/admin/action-button";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { Flash } from "@/components/admin/flash";
import { Pagination } from "@/components/admin/pagination";
import { SearchForm } from "@/components/admin/search-form";
import { EmptyRow, Table, Td, Th } from "@/components/admin/table";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { inputClasses } from "@/components/ui/form-field";
import { SmartImage } from "@/components/ui/smart-image";
import { requireAdmin } from "@/lib/auth/guards";
import { parseId } from "@/lib/admin-actions";
import { getAdminPaquetes, getDestinosOpciones, parsePage } from "@/lib/data/admin";
import { formatDias, formatPrecio } from "@/lib/format";
import { firstParam } from "@/lib/validations";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Paquetes" };

export default async function AdminPaquetesPage({ searchParams }: PageProps<"/admin/paquetes">) {
  await requireAdmin();
  const sp = await searchParams;
  const q = firstParam(sp.q)?.trim().slice(0, 100) || undefined;
  const destinoId = parseId(firstParam(sp.destino)) ?? undefined;
  const page = parsePage(firstParam(sp.page));
  const [data, destinos] = await Promise.all([getAdminPaquetes({ q, destinoId, page }), getDestinosOpciones()]);

  return (
    <>
      <AdminPageHeader
        title="Paquetes"
        description="Gestiona precios, capacidad, servicios incluidos y visibilidad."
        actions={
          <ButtonLink href="/admin/paquetes/nuevo">
            <Plus className="size-4" aria-hidden />
            Nuevo paquete
          </ButtonLink>
        }
      />
      <Flash ok={firstParam(sp.ok)} />
      <SearchForm basePath="/admin/paquetes" q={q} placeholder="Buscar por nombre o destino">
        <label>
          <span className="sr-only">Destino</span>
          <select name="destino" defaultValue={destinoId ?? ""} className={`${inputClasses} h-10 sm:w-52`}>
            <option value="">Todos los destinos</option>
            {destinos.map((d) => (
              <option key={d.id} value={d.id}>{d.nombre}</option>
            ))}
          </select>
        </label>
      </SearchForm>

      <Table label="Paquetes">
        <thead>
          <tr>
            <Th>Paquete</Th>
            <Th>Precio</Th>
            <Th>Duración</Th>
            <Th>Capacidad</Th>
            <Th>Reservas</Th>
            <Th>Estado</Th>
            <Th className="text-right">Acciones</Th>
          </tr>
        </thead>
        <tbody>
          {data.items.length === 0 ? (
            <EmptyRow colSpan={7}>{q || destinoId ? "No hay paquetes con esos filtros." : "Aún no hay paquetes."}</EmptyRow>
          ) : (
            data.items.map((p) => (
              <tr key={p.id}>
                <Td>
                  <div className="flex items-center gap-3">
                    <div className="relative size-12 shrink-0 overflow-hidden rounded-lg bg-volar-mist">
                      <SmartImage src={p.imagen} alt="" fill sizes="48px" className="object-cover" />
                    </div>
                    <div className="min-w-0">
                      <Link href={`/admin/paquetes/${p.id}`} className="font-semibold text-volar-navy hover:underline">{p.nombre}</Link>
                      <p className="text-xs text-volar-muted">
                        {p.destino.nombre}
                        {p.destacado && " · ★ destacado"}
                      </p>
                    </div>
                  </div>
                </Td>
                <Td className="whitespace-nowrap font-semibold">{formatPrecio(p.precio)}</Td>
                <Td className="whitespace-nowrap">{formatDias(p.duracionDias)}</Td>
                <Td>{p.capacidad}</Td>
                <Td>{p._count.reservas}</Td>
                <Td>{p.activo ? <Badge tone="green">Activo</Badge> : <Badge tone="neutral">Inactivo</Badge>}</Td>
                <Td>
                  <div className="flex flex-wrap justify-end gap-2">
                    <ActionButton action={alternarPaquete.bind(null, p.id, "activo")} variant="ghost">
                      {p.activo ? "Desactivar" : "Activar"}
                    </ActionButton>
                    <ActionButton action={alternarPaquete.bind(null, p.id, "destacado")} variant="ghost">
                      {p.destacado ? "Quitar destacado" : "Destacar"}
                    </ActionButton>
                    <ButtonLink href={`/admin/paquetes/${p.id}`} variant="secondary" size="sm">Editar</ButtonLink>
                  </div>
                </Td>
              </tr>
            ))
          )}
        </tbody>
      </Table>
      <Pagination
        basePath="/admin/paquetes"
        page={data.page}
        pages={data.pages}
        total={data.total}
        params={{ q, destino: destinoId ? String(destinoId) : undefined }}
      />
    </>
  );
}
