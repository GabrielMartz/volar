import type { Metadata } from "next";
import Link from "next/link";
import { Mail, Reply } from "lucide-react";
import { alternarLeido, eliminarMensaje } from "@/app/admin/mensajes/actions";
import { ActionButton } from "@/components/admin/action-button";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { Pagination } from "@/components/admin/pagination";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { requireAdmin } from "@/lib/auth/guards";
import { getAdminMensajes, parsePage } from "@/lib/data/admin";
import { cn } from "@/lib/cn";
import { formatFechaHora } from "@/lib/format";
import { firstParam } from "@/lib/validations";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Mensajes" };

export default async function AdminMensajesPage({ searchParams }: PageProps<"/admin/mensajes">) {
  await requireAdmin();
  const sp = await searchParams;
  const soloNoLeidos = firstParam(sp.filtro) === "no-leidos";
  const page = parsePage(firstParam(sp.page));
  const data = await getAdminMensajes({ soloNoLeidos, page });

  const tabs = [
    { label: "Todos", href: "/admin/mensajes", active: !soloNoLeidos },
    { label: "Sin leer", href: "/admin/mensajes?filtro=no-leidos", active: soloNoLeidos },
  ];

  return (
    <>
      <AdminPageHeader title="Mensajes" description="Mensajes recibidos desde el formulario de contacto." />
      <nav aria-label="Filtro" className="mb-4 flex gap-2">
        {tabs.map((t) => (
          <Link
            key={t.label}
            href={t.href}
            aria-current={t.active ? "page" : undefined}
            className={cn(
              "rounded-full px-4 py-1.5 text-sm font-semibold",
              t.active ? "bg-volar-navy text-white" : "bg-white text-volar-ink shadow-card hover:bg-volar-mist",
            )}
          >
            {t.label}
          </Link>
        ))}
      </nav>

      {data.items.length === 0 ? (
        <EmptyState icon={Mail} title={soloNoLeidos ? "No hay mensajes sin leer" : "Aún no hay mensajes"} />
      ) : (
        <ul className="flex flex-col gap-3">
          {data.items.map((m) => (
            <li key={m.id} className={cn("rounded-2xl bg-white p-5 shadow-card", !m.leido && "border-l-4 border-volar-teal")}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-bold text-volar-navy">{m.asunto}</p>
                    {!m.leido && <Badge tone="teal">Nuevo</Badge>}
                  </div>
                  <p className="mt-0.5 text-sm text-volar-muted">
                    {m.nombre} · <a href={`mailto:${m.email}`} className="hover:underline">{m.email}</a> · {formatFechaHora(m.createdAt)}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <a
                    href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.asunto}`)}`}
                    className="inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-sm font-semibold text-volar-blue hover:bg-volar-mist"
                  >
                    <Reply className="size-4" aria-hidden />
                    Responder
                  </a>
                  <ActionButton action={alternarLeido.bind(null, m.id)} variant="ghost">
                    {m.leido ? "Marcar no leído" : "Marcar leído"}
                  </ActionButton>
                  <ActionButton action={eliminarMensaje.bind(null, m.id)} variant="ghost" confirm="¿Eliminar?" pendingText="Eliminando…">
                    Eliminar
                  </ActionButton>
                </div>
              </div>
              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed">{m.contenido}</p>
            </li>
          ))}
        </ul>
      )}
      <Pagination
        basePath="/admin/mensajes"
        page={data.page}
        pages={data.pages}
        total={data.total}
        params={{ filtro: soloNoLeidos ? "no-leidos" : undefined }}
      />
    </>
  );
}
