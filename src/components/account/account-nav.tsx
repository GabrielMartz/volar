"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutGrid, Ticket, UserRound } from "lucide-react";
import { cn } from "@/lib/cn";

const items = [
  { href: "/mi-cuenta", label: "Resumen", icon: LayoutGrid, exact: true },
  { href: "/mi-cuenta/reservas", label: "Mis reservas", icon: Ticket, exact: false },
  { href: "/mi-cuenta/perfil", label: "Perfil", icon: UserRound, exact: false },
];

export function AccountNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Mi cuenta" className="-mx-4 overflow-x-auto px-4 lg:mx-0 lg:px-0 print:hidden">
      <ul className="flex gap-2 lg:flex-col">
        {items.map(({ href, label, icon: Icon, exact }) => {
          const active = exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
          return (
            <li key={href} className="shrink-0">
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors",
                  active ? "bg-volar-navy text-white" : "bg-white text-volar-ink hover:bg-volar-mist lg:bg-transparent",
                )}
              >
                <Icon className="size-4" aria-hidden />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
