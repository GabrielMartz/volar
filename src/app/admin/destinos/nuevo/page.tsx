import type { Metadata } from "next";
import { guardarDestino } from "@/app/admin/destinos/actions";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { DestinoForm } from "@/components/admin/destino-form";
import { requireAdmin } from "@/lib/auth/guards";

export const metadata: Metadata = { title: "Nuevo destino" };

export default async function NuevoDestinoPage() {
  await requireAdmin();
  return (
    <div className="max-w-3xl">
      <AdminPageHeader title="Nuevo destino" />
      <DestinoForm action={guardarDestino.bind(null, null)} />
    </div>
  );
}
