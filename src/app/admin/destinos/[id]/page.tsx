import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { eliminarDestino, guardarDestino } from "@/app/admin/destinos/actions";
import { ActionButton } from "@/components/admin/action-button";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { DestinoForm } from "@/components/admin/destino-form";
import { requireAdmin } from "@/lib/auth/guards";
import { parseId } from "@/lib/admin-actions";
import { getAdminDestino } from "@/lib/data/admin";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Editar destino" };

export default async function EditarDestinoPage({ params }: PageProps<"/admin/destinos/[id]">) {
  await requireAdmin();
  const id = parseId((await params).id);
  const destino = id ? await getAdminDestino(id) : null;
  if (!destino) notFound();

  return (
    <div className="max-w-3xl">
      <AdminPageHeader
        title={`Editar: ${destino.nombre}`}
        description={`${destino._count.paquetes} paquetes asociados`}
        actions={
          destino.activo ? (
            <Link href={`/destinos/${destino.slug}`} target="_blank" className="inline-flex items-center gap-1.5 text-sm font-semibold text-volar-blue hover:underline">
              Ver en el sitio
              <ExternalLink className="size-4" aria-hidden />
            </Link>
          ) : undefined
        }
      />
      <DestinoForm action={guardarDestino.bind(null, destino.id)} destino={destino} />

      <section className="mt-6 rounded-2xl border border-red-200 bg-white p-6">
        <h2 className="font-bold text-red-700">Eliminar destino</h2>
        <p className="mt-1 text-sm text-volar-muted">
          Solo se pueden eliminar destinos sin paquetes. Para ocultarlo sin perder datos, desactívalo.
        </p>
        <ActionButton
          className="mt-4"
          action={eliminarDestino.bind(null, destino.id)}
          variant="danger"
          confirm="¿Eliminar definitivamente?"
          pendingText="Eliminando…"
        >
          Eliminar destino
        </ActionButton>
      </section>
    </div>
  );
}
