import type { Metadata } from "next";
import { crearUsuario } from "@/app/admin/usuarios/actions";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { UsuarioForm } from "@/components/admin/usuario-form";
import { requireAdmin } from "@/lib/auth/guards";

export const metadata: Metadata = { title: "Nuevo usuario" };

export default async function NuevoUsuarioPage() {
  await requireAdmin();
  return (
    <div className="max-w-3xl">
      <AdminPageHeader title="Nuevo usuario" description="Crea una cuenta de cliente o de administrador." />
      <UsuarioForm action={crearUsuario} />
    </div>
  );
}
