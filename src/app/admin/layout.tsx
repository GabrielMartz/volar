import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink, LogOut } from "lucide-react";
import { cerrarSesion } from "@/app/(auth)/actions";
import { AdminNav } from "@/components/admin/admin-nav";
import { Logo } from "@/components/layout/logo";
import { requireAdmin } from "@/lib/auth/guards";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: { default: "Administración", template: "%s · Administración | VOLAR" },
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  // Verificación real del rol en el servidor. Cada página y cada acción
  // vuelven a verificarlo (requireAdmin / assertAdmin).
  const admin = await requireAdmin();
  const mensajesSinLeer = await prisma.mensaje.count({ where: { leido: false } });

  return (
    <div className="flex min-h-dvh flex-1 flex-col lg:flex-row">
      <aside className="bg-volar-navy px-4 pb-3 pt-4 text-white lg:sticky lg:top-0 lg:flex lg:h-dvh lg:w-64 lg:shrink-0 lg:flex-col lg:px-5 lg:py-6">
        <div className="flex items-center justify-between gap-3">
          <Logo tone="light" />
          <form action={cerrarSesion} className="lg:hidden">
            <button type="submit" className="flex size-10 items-center justify-center rounded-full text-white/80 hover:bg-white/10" aria-label="Cerrar sesión">
              <LogOut className="size-5" aria-hidden />
            </button>
          </form>
        </div>
        <p className="mb-3 mt-4 hidden text-xs font-bold uppercase tracking-[0.16em] text-volar-teal lg:block">Administración</p>
        <div className="mt-3 lg:mt-0">
          <AdminNav mensajesSinLeer={mensajesSinLeer} />
        </div>

        <div className="mt-auto hidden border-t border-white/10 pt-4 lg:block">
          <p className="truncate text-sm font-semibold">{admin.nombre} {admin.apellido}</p>
          <p className="truncate text-xs text-white/60">{admin.email}</p>
          <div className="mt-3 flex flex-col gap-1">
            <Link href="/" className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm text-white/80 hover:bg-white/10 hover:text-white">
              <ExternalLink className="size-4" aria-hidden />
              Ver sitio público
            </Link>
            <form action={cerrarSesion}>
              <button type="submit" className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-sm text-white/80 hover:bg-white/10 hover:text-white">
                <LogOut className="size-4" aria-hidden />
                Cerrar sesión
              </button>
            </form>
          </div>
        </div>
      </aside>

      <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-10">{children}</main>
    </div>
  );
}
