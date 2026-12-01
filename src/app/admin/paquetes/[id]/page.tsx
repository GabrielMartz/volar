import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { eliminarPaquete, guardarPaquete } from "@/app/admin/paquetes/actions";
import { ActionButton } from "@/components/admin/action-button";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { PaqueteForm } from "@/components/admin/paquete-form";
import { requireAdmin } from "@/lib/auth/guards";
import { parseId } from "@/lib/admin-actions";
import { getAdminPaquete, getDestinosOpciones } from "@/lib/data/admin";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Editar paquete" };

export default async function EditarPaquetePage({ params }: PageProps<"/admin/paquetes/[id]">) {
  await requireAdmin();
  const id = parseId((await params).id);
  const [paquete, destinos] = await Promise.all([id ? getAdminPaquete(id) : null, getDestinosOpciones()]);
  if (!paquete) notFound();

  return (
    <div className="max-w-3xl">
      <AdminPageHeader
        title={`Editar: ${paquete.nombre}`}
        description={`${paquete._count.reservas} reservas en su historial. Cambiar el precio no altera las reservas existentes.`}
        actions={
          paquete.activo ? (
            <Link href={`/paquetes/${paquete.slug}`} target="_blank" className="inline-flex items-center gap-1.5 text-sm font-semibold text-volar-blue hover:underline">
              Ver en el sitio
              <ExternalLink className="size-4" aria-hidden />
            </Link>
          ) : undefined
        }
      />
      <PaqueteForm action={guardarPaquete.bind(null, paquete.id)} paquete={paquete} destinos={destinos} />

      <section className="mt-6 rounded-2xl border border-red-200 bg-white p-6">
        <h2 className="font-bold text-red-700">Eliminar paquete</h2>
        <p className="mt-1 text-sm text-volar-muted">
          Solo se pueden eliminar paquetes sin reservas. Si tiene historial, desactívalo para ocultarlo.
        </p>
        <ActionButton
          className="mt-4"
          action={eliminarPaquete.bind(null, paquete.id)}
          variant="danger"
          confirm="¿Eliminar definitivamente?"
          pendingText="Eliminando…"
        >
          Eliminar paquete
        </ActionButton>
      </section>
    </div>
  );
}
