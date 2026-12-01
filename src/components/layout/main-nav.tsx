"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { isActivePath, mainNav } from "@/components/layout/nav-links";

/**
 * Navegación principal. En escritorio muestra los enlaces en línea;
 * en móvil, un panel desplegable que incluye también `accountSlot`.
 */
export function MainNav({ accountSlot, mobileAccountSlot }: { accountSlot?: ReactNode; mobileAccountSlot?: ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  // Cierra el menú móvil al navegar.
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <nav aria-label="Principal" className="hidden items-center gap-1 md:flex">
        {mainNav.map((item) => {
          const active = isActivePath(pathname, item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "rounded-full px-4 py-2 text-sm font-semibold transition-colors",
                active ? "bg-volar-mist text-volar-navy" : "text-volar-muted hover:text-volar-navy",
              )}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="hidden items-center gap-2 md:flex">{accountSlot}</div>

      <button
        type="button"
        className="inline-flex size-11 items-center justify-center rounded-full text-volar-navy hover:bg-volar-mist md:hidden"
        aria-expanded={open}
        aria-controls="menu-movil"
        aria-label={open ? "Cerrar menú" : "Abrir menú"}
        onClick={() => setOpen((v) => !v)}
      >
        {open ? <X className="size-6" aria-hidden /> : <Menu className="size-6" aria-hidden />}
      </button>

      {open && (
        <div
          id="menu-movil"
          className="absolute inset-x-0 top-full border-b border-volar-line bg-white shadow-card md:hidden"
        >
          <nav aria-label="Principal móvil" className="flex flex-col gap-1 px-4 py-4">
            {mainNav.map((item) => {
              const active = isActivePath(pathname, item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "rounded-xl px-4 py-3 text-base font-semibold",
                    active ? "bg-volar-mist text-volar-navy" : "text-volar-ink hover:bg-volar-bg",
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
          {mobileAccountSlot && (
            <div className="border-t border-volar-line px-4 py-4">{mobileAccountSlot}</div>
          )}
        </div>
      )}
    </>
  );
}
