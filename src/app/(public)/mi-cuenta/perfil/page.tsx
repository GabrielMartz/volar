import type { Metadata } from "next";
import { PasswordForm, ProfileForm } from "@/components/account/profile-forms";
import { requireUser } from "@/lib/auth/guards";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Perfil" };

export default async function PerfilPage() {
  const user = await requireUser("/mi-cuenta/perfil");

  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-display text-3xl text-volar-navy">Perfil</h1>

      <section className="rounded-2xl bg-white p-6 shadow-card sm:p-8" aria-labelledby="datos">
        <h2 id="datos" className="text-lg font-bold text-volar-navy">Datos personales</h2>
        <div className="mt-5">
          <ProfileForm
            perfil={{ nombre: user.nombre, apellido: user.apellido, email: user.email, telefono: user.telefono }}
          />
        </div>
      </section>

      <section className="rounded-2xl bg-white p-6 shadow-card sm:p-8" aria-labelledby="seguridad">
        <h2 id="seguridad" className="text-lg font-bold text-volar-navy">Seguridad</h2>
        <p className="mt-1 text-sm text-volar-muted">Al cambiar la contraseña se cerrarán tus sesiones en otros dispositivos.</p>
        <div className="mt-5">
          <PasswordForm />
        </div>
      </section>
    </div>
  );
}
