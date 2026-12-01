"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarCheck, LayoutDashboard, Luggage, Mail, MapPinned, Users } from "lucide-react";
import { cn } from "@/lib/cn";

const items = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/destinos", label: "Destinos", icon: MapPinned },
  { href: "/admin/paquetes", label: "Paquetes", icon: Luggage },
  { href: "/admin/reservas", label: "Reservas", icon: CalendarCheck },
  { href: "/admin/usuarios", label: "Usuarios", icon: Users },
  { href: "/admin/mensajes", label: "Mensajes", icon: Mail },
];

export function AdminNav({ mensajesSinLeer }: { mensajesSinLeer: number }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Administración" className="-mx-4 overflow-x-auto px-4 lg:mx-0 lg:px-0">
      <ul className="flex gap-1.5 lg:flex-col">
        {items.map(({ href, label, icon: Icon, exact }) => {
          const active = exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
          return (
            <li key={href} className="shrink-0">
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors",
                  active ? "bg-volar-teal text-volar-navy" : "text-white/80 hover:bg-white/10 hover:text-white",
                )}
              >
                <Icon className="size-4" aria-hidden />
                {label}
                {href === "/admin/mensajes" && mensajesSinLeer > 0 && (
                  <span className="ml-auto rounded-full bg-white px-2 text-xs font-bold text-volar-navy">
                    {mensajesSinLeer}
                    <span className="sr-only"> sin leer</span>
                  </span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
