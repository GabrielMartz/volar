"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, LayoutDashboard, LogOut, Ticket, UserRound } from "lucide-react";
import { cerrarSesion } from "@/app/(auth)/actions";

type Props = { nombre: string; email: string; esAdmin: boolean };

export function UserMenu({ nombre, email, esAdmin }: Props) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const inicial = nombre.charAt(0).toUpperCase();

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="flex items-center gap-2 rounded-full border border-volar-line bg-white py-1 pl-1 pr-3 text-sm font-semibold text-volar-navy hover:border-volar-blue"
      >
        <span className="flex size-8 items-center justify-center rounded-full bg-volar-navy text-white">{inicial}</span>
        <span className="max-w-32 truncate">{nombre}</span>
        <ChevronDown className="size-4" aria-hidden />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 top-full z-50 mt-2 w-64 overflow-hidden rounded-2xl border border-volar-line bg-white shadow-card-hover"
        >
          <div className="border-b border-volar-line px-4 py-3">
            <p className="truncate text-sm font-semibold text-volar-navy">{nombre}</p>
            <p className="truncate text-xs text-volar-muted">{email}</p>
          </div>
          <div className="p-2" onClick={() => setOpen(false)}>
            {esAdmin && (
              <MenuLink href="/admin" icon={LayoutDashboard}>
                Panel de administración
              </MenuLink>
            )}
            <MenuLink href="/mi-cuenta" icon={UserRound}>
              Mi cuenta
            </MenuLink>
            <MenuLink href="/mi-cuenta/reservas" icon={Ticket}>
              Mis reservas
            </MenuLink>
          </div>
          <form action={cerrarSesion} className="border-t border-volar-line p-2">
            <button
              type="submit"
              role="menuitem"
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
            >
              <LogOut className="size-4" aria-hidden />
              Cerrar sesión
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

function MenuLink({
  href,
  icon: Icon,
  children,
}: {
  href: string;
  icon: typeof UserRound;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      role="menuitem"
      className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-volar-ink hover:bg-volar-bg"
    >
      <Icon className="size-4 text-volar-blue" aria-hidden />
      {children}
    </Link>
  );
}
