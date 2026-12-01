import type { Metadata } from "next";
import Link from "next/link";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { Pagination } from "@/components/admin/pagination";
import { SearchForm } from "@/components/admin/search-form";
import { EmptyRow, Table, Td, Th } from "@/components/admin/table";
import { EstadoPagoBadge, EstadoReservaBadge } from "@/components/reservas/status-badges";
import { inputClasses } from "@/components/ui/form-field";
import { requireAdmin } from "@/lib/auth/guards";
import { getAdminReservas, parsePage } from "@/lib/data/admin";
import { formatFecha, formatPrecio } from "@/lib/format";
import { ESTADOS_RESERVA, type EstadoReservaValue } from "@/lib/labels";
import { firstParam } from "@/lib/validations";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Reservas" };

export default async function AdminReservasPage({ searchParams }: PageProps<"/admin/reservas">) {
  await requireAdmin();
  const sp = await searchParams;
  const q = firstParam(sp.q)?.trim().slice(0, 100) || undefined;
  const rawEstado = firstParam(sp.estado);
  const estado = rawEstado && rawEstado in ESTADOS_RESERVA ? (rawEstado as EstadoReservaValue) : undefined;
  const page = parsePage(firstParam(sp.page));
  const data = await getAdminReservas({ q, estado, page });

  return (
    <>
      <AdminPageHeader title="Reservas" description="Consulta las reservas, sus pagos simulados y gestiona su estado." />
      <SearchForm basePath="/admin/reservas" q={q} placeholder="Código, cliente, correo o paquete">
        <label>
          <span className="sr-only">Estado</span>
          <select name="estado" defaultValue={estado ?? ""} className={`${inputClasses} h-10 sm:w-48`}>
            <option value="">Todos los estados</option>
            {(Object.keys(ESTADOS_RESERVA) as EstadoReservaValue[]).map((e) => (
              <option key={e} value={e}>{ESTADOS_RESERVA[e].label}</option>
            ))}
          </select>
        </label>
      </SearchForm>

      <Table label="Reservas">
        <thead>
          <tr>
            <Th>Código</Th>
            <Th>Cliente</Th>
            <Th>Paquete</Th>
            <Th>Salida</Th>
            <Th>Pax</Th>
            <Th>Total</Th>
            <Th>Estado</Th>
            <Th>Pago</Th>
          </tr>
        </thead>
        <tbody>
          {data.items.length === 0 ? (
            <EmptyRow colSpan={8}>{q || estado ? "No hay reservas con esos filtros." : "Aún no hay reservas."}</EmptyRow>
          ) : (
            data.items.map((r) => (
              <tr key={r.id} className="hover:bg-volar-bg">
                <Td>
                  <Link href={`/admin/reservas/${r.id}`} className="font-mono text-xs font-bold text-volar-blue hover:underline">
                    {r.codigo}
                  </Link>
                </Td>
                <Td>
                  <p className="font-semibold">{r.usuario.nombre} {r.usuario.apellido}</p>
                  <p className="text-xs text-volar-muted">{r.usuario.email}</p>
                </Td>
                <Td className="max-w-56 truncate">{r.paquete.nombre}</Td>
                <Td className="whitespace-nowrap">{formatFecha(r.fechaViaje)}</Td>
                <Td>{r.pasajeros}</Td>
                <Td className="whitespace-nowrap font-semibold">{formatPrecio(r.precioTotal)}</Td>
                <Td><EstadoReservaBadge estado={r.estado} /></Td>
                <Td><EstadoPagoBadge estado={r.pago?.estado ?? null} /></Td>
              </tr>
            ))
          )}
        </tbody>
      </Table>
      <Pagination basePath="/admin/reservas" page={data.page} pages={data.pages} total={data.total} params={{ q, estado }} />
    </>
  );
}
