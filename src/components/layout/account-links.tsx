import Link from "next/link";
import { LayoutDashboard, LogOut, Ticket, UserRound } from "lucide-react";
import { cerrarSesion } from "@/app/(auth)/actions";
import { ButtonLink } from "@/components/ui/button";
import { UserMenu } from "@/components/layout/user-menu";
import type { SessionUser } from "@/lib/auth/session";

/** Área de cuenta para escritorio. */
export function AccountDesktop({ user }: { user: SessionUser | null }) {
  if (!user) {
    return (
      <>
        <ButtonLink href="/login" variant="ghost" size="sm">
          Iniciar sesión
        </ButtonLink>
        <ButtonLink href="/registro" size="sm">
          Crear cuenta
        </ButtonLink>
      </>
    );
  }
  return <UserMenu nombre={user.nombre} email={user.email} esAdmin={user.rol === "ADMIN"} />;
}

/** Área de cuenta dentro del menú móvil. */
export function AccountMobile({ user }: { user: SessionUser | null }) {
  if (!user) {
    return (
      <div className="grid grid-cols-2 gap-2">
        <ButtonLink href="/login" variant="secondary">
          Iniciar sesión
        </ButtonLink>
        <ButtonLink href="/registro">Crear cuenta</ButtonLink>
      </div>
    );
  }

  const itemClass =
    "flex items-center gap-3 rounded-xl px-4 py-3 text-base font-semibold text-volar-ink hover:bg-volar-bg";

  return (
    <div className="flex flex-col gap-1">
      <p className="px-4 pb-2 text-sm text-volar-muted">
        Hola, <span className="font-semibold text-volar-navy">{user.nombre}</span>
      </p>
      {user.rol === "ADMIN" && (
        <Link href="/admin" className={itemClass}>
          <LayoutDashboard className="size-5 text-volar-blue" aria-hidden />
          Panel de administración
        </Link>
      )}
      <Link href="/mi-cuenta" className={itemClass}>
        <UserRound className="size-5 text-volar-blue" aria-hidden />
        Mi cuenta
      </Link>
      <Link href="/mi-cuenta/reservas" className={itemClass}>
        <Ticket className="size-5 text-volar-blue" aria-hidden />
        Mis reservas
      </Link>
      <form action={cerrarSesion}>
        <button type="submit" className={`${itemClass} w-full text-red-600 hover:bg-red-50`}>
          <LogOut className="size-5" aria-hidden />
          Cerrar sesión
        </button>
      </form>
    </div>
  );
}
