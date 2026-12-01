import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { actualizarUsuario, eliminarUsuario } from "@/app/admin/usuarios/actions";
import { ActionButton } from "@/components/admin/action-button";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { UsuarioForm } from "@/components/admin/usuario-form";
import { requireAdmin } from "@/lib/auth/guards";
import { parseId } from "@/lib/admin-actions";
import { getAdminUsuario } from "@/lib/data/admin";
import { formatFecha } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Editar usuario" };

export default async function EditarUsuarioPage({ params }: PageProps<"/admin/usuarios/[id]">) {
  const admin = await requireAdmin();
  const id = parseId((await params).id);
  const usuario = id ? await getAdminUsuario(id) : null;
  if (!usuario) notFound();

  const esUnoMismo = usuario.id === admin.id;

  return (
    <div className="max-w-3xl">
      <AdminPageHeader
        title={`${usuario.nombre} ${usuario.apellido}`}
        description={
          <>
            Registrado el {formatFecha(usuario.createdAt)} ·{" "}
            <Link href={`/admin/reservas?q=${encodeURIComponent(usuario.email)}`} className="font-semibold text-volar-blue hover:underline">
              {usuario._count.reservas} {usuario._count.reservas === 1 ? "reserva" : "reservas"}
            </Link>
          </>
        }
      />
      <UsuarioForm action={actualizarUsuario.bind(null, usuario.id)} usuario={usuario} esUnoMismo={esUnoMismo} />

      {!esUnoMismo && (
        <section className="mt-6 rounded-2xl border border-red-200 bg-white p-6">
          <h2 className="font-bold text-red-700">Eliminar usuario</h2>
          <p className="mt-1 text-sm text-volar-muted">
            Solo se pueden eliminar usuarios sin reservas. Para bloquear el acceso conservando el historial, desactiva la cuenta.
          </p>
          <ActionButton
            className="mt-4"
            action={eliminarUsuario.bind(null, usuario.id)}
            variant="danger"
            confirm="¿Eliminar definitivamente?"
            pendingText="Eliminando…"
          >
            Eliminar usuario
          </ActionButton>
        </section>
      )}
    </div>
  );
}
