import type { Metadata } from "next";
import { guardarPaquete } from "@/app/admin/paquetes/actions";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { PaqueteForm } from "@/components/admin/paquete-form";
import { Alert } from "@/components/ui/alert";
import { ButtonLink } from "@/components/ui/button";
import { requireAdmin } from "@/lib/auth/guards";
import { getDestinosOpciones } from "@/lib/data/admin";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Nuevo paquete" };

export default async function NuevoPaquetePage() {
  await requireAdmin();
  const destinos = await getDestinosOpciones();

  return (
    <div className="max-w-3xl">
      <AdminPageHeader title="Nuevo paquete" />
      {destinos.length === 0 ? (
        <Alert tone="warning" title="Primero crea un destino">
          <p>Cada paquete pertenece a un destino.</p>
          <ButtonLink href="/admin/destinos/nuevo" size="sm" className="mt-3">
            Crear destino
          </ButtonLink>
        </Alert>
      ) : (
        <PaqueteForm action={guardarPaquete.bind(null, null)} destinos={destinos} />
      )}
    </div>
  );
}
