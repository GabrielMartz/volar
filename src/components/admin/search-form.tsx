import Link from "next/link";
import type { ReactNode } from "react";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { inputClasses } from "@/components/ui/form-field";

/** Formulario GET de búsqueda/filtros para los listados del panel. */
export function SearchForm({
  basePath,
  q,
  placeholder,
  children,
}: {
  basePath: string;
  q?: string;
  placeholder: string;
  children?: ReactNode;
}) {
  return (
    <form method="get" action={basePath} role="search" className="mb-4 flex flex-col gap-2 sm:flex-row">
      <label className="relative flex-1">
        <span className="sr-only">{placeholder}</span>
        <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-volar-muted" aria-hidden />
        <input type="search" name="q" defaultValue={q ?? ""} placeholder={placeholder} maxLength={100} className={`${inputClasses} h-10 pl-10`} />
      </label>
      {children}
      <div className="flex gap-2">
        <Button type="submit" size="sm" className="h-10">
          Filtrar
        </Button>
        <Link href={basePath} className="inline-flex h-10 items-center rounded-full px-3 text-sm font-semibold text-volar-blue hover:underline">
          Limpiar
        </Link>
      </div>
    </form>
  );
}
