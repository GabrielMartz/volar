import { AccountNav } from "@/components/account/account-nav";
import { Container } from "@/components/ui/container";
import { requireUser } from "@/lib/auth/guards";

export default async function MiCuentaLayout({ children }: LayoutProps<"/mi-cuenta">) {
  // Cada página vuelve a verificar la sesión; aquí solo se usa para el saludo.
  const user = await requireUser("/mi-cuenta");

  return (
    <Container className="py-8 sm:py-12">
      <div className="mb-6 print:hidden">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-volar-blue">Mi cuenta</p>
        <p className="mt-1 font-display text-2xl text-volar-navy sm:text-3xl">Hola, {user.nombre}</p>
      </div>
      <div className="grid gap-6 lg:grid-cols-[14rem_1fr] lg:gap-10">
        <aside className="lg:sticky lg:top-24 lg:h-fit">
          <AccountNav />
        </aside>
        <div className="min-w-0">{children}</div>
      </div>
    </Container>
  );
}
