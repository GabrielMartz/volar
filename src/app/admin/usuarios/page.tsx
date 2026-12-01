import type { Metadata } from "next";
import Link from "next/link";
import { UserPlus } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { Flash } from "@/components/admin/flash";
import { Pagination } from "@/components/admin/pagination";
import { SearchForm } from "@/components/admin/search-form";
import { EmptyRow, Table, Td, Th } from "@/components/admin/table";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { inputClasses } from "@/components/ui/form-field";
import { requireAdmin } from "@/lib/auth/guards";
import { getAdminUsuarios, parsePage } from "@/lib/data/admin";
import { formatFecha } from "@/lib/format";
import { ROLES, type RolValue } from "@/lib/labels";
import { firstParam } from "@/lib/validations";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Usuarios" };

export default async function AdminUsuariosPage({ searchParams }: PageProps<"/admin/usuarios">) {
  const admin = await requireAdmin();
  const sp = await searchParams;
  const q = firstParam(sp.q)?.trim().slice(0, 100) || undefined;
  const rawRol = firstParam(sp.rol);
  const rol = rawRol && rawRol in ROLES ? (rawRol as RolValue) : undefined;
  const page = parsePage(firstParam(sp.page));
  const data = await getAdminUsuarios({ q, rol, page });

  return (
    <>
      <AdminPageHeader
        title="Usuarios"
        description="Clientes y administradores registrados."
        actions={
          <ButtonLink href="/admin/usuarios/nuevo">
            <UserPlus className="size-4" aria-hidden />
            Nuevo usuario
          </ButtonLink>
        }
      />
      <Flash ok={firstParam(sp.ok)} />
      <SearchForm basePath="/admin/usuarios" q={q} placeholder="Buscar por nombre o correo">
        <label>
          <span className="sr-only">Rol</span>
          <select name="rol" defaultValue={rol ?? ""} className={`${inputClasses} h-10 sm:w-44`}>
            <option value="">Todos los roles</option>
            {(Object.keys(ROLES) as RolValue[]).map((r) => (
              <option key={r} value={r}>{ROLES[r].label}</option>
            ))}
          </select>
        </label>
      </SearchForm>

      <Table label="Usuarios">
        <thead>
          <tr>
            <Th>Usuario</Th>
            <Th>Teléfono</Th>
            <Th>Rol</Th>
            <Th>Estado</Th>
            <Th>Reservas</Th>
            <Th>Registro</Th>
            <Th className="text-right">Acciones</Th>
          </tr>
        </thead>
        <tbody>
          {data.items.length === 0 ? (
            <EmptyRow colSpan={7}>{q || rol ? "No hay usuarios con esos filtros." : "Aún no hay usuarios."}</EmptyRow>
          ) : (
            data.items.map((u) => (
              <tr key={u.id}>
                <Td>
                  <Link href={`/admin/usuarios/${u.id}`} className="font-semibold text-volar-navy hover:underline">
                    {u.nombre} {u.apellido}
                  </Link>
                  {u.id === admin.id && <span className="ml-2 text-xs text-volar-muted">(tú)</span>}
                  <p className="text-xs text-volar-muted">{u.email}</p>
                </Td>
                <Td>{u.telefono ?? "—"}</Td>
                <Td><Badge tone={ROLES[u.rol].tone}>{ROLES[u.rol].label}</Badge></Td>
                <Td>{u.activo ? <Badge tone="green">Activo</Badge> : <Badge tone="red">Desactivado</Badge>}</Td>
                <Td>{u._count.reservas}</Td>
                <Td className="whitespace-nowrap">{formatFecha(u.createdAt)}</Td>
                <Td className="text-right">
                  <ButtonLink href={`/admin/usuarios/${u.id}`} variant="secondary" size="sm">Editar</ButtonLink>
                </Td>
              </tr>
            ))
          )}
        </tbody>
      </Table>
      <Pagination basePath="/admin/usuarios" page={data.page} pages={data.pages} total={data.total} params={{ q, rol }} />
    </>
  );
}
