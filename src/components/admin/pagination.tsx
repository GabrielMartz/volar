import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/cn";

type Props = {
  basePath: string;
  page: number;
  pages: number;
  total: number;
  /** Parámetros actuales de búsqueda (se conservan al paginar). */
  params?: Record<string, string | undefined>;
};

function href(basePath: string, params: Props["params"], page: number) {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params ?? {})) if (v) sp.set(k, v);
  if (page > 1) sp.set("page", String(page));
  const qs = sp.toString();
  return qs ? `${basePath}?${qs}` : basePath;
}

export function Pagination({ basePath, page, pages, total, params }: Props) {
  const linkClass = "inline-flex h-9 items-center gap-1 rounded-full px-3 text-sm font-semibold";
  return (
    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-volar-muted">
      <p>
        {total === 1 ? "1 registro" : `${total} registros`} · página {page} de {pages}
      </p>
      {pages > 1 && (
        <nav aria-label="Paginación" className="flex gap-2">
          {page > 1 ? (
            <Link href={href(basePath, params, page - 1)} className={cn(linkClass, "bg-white text-volar-navy shadow-card hover:bg-volar-mist")}>
              <ChevronLeft className="size-4" aria-hidden />
              Anterior
            </Link>
          ) : (
            <span className={cn(linkClass, "text-volar-muted/60")} aria-disabled>
              <ChevronLeft className="size-4" aria-hidden />
              Anterior
            </span>
          )}
          {page < pages ? (
            <Link href={href(basePath, params, page + 1)} className={cn(linkClass, "bg-white text-volar-navy shadow-card hover:bg-volar-mist")}>
              Siguiente
              <ChevronRight className="size-4" aria-hidden />
            </Link>
          ) : (
            <span className={cn(linkClass, "text-volar-muted/60")} aria-disabled>
              Siguiente
              <ChevronRight className="size-4" aria-hidden />
            </span>
          )}
        </nav>
      )}
    </div>
  );
}
