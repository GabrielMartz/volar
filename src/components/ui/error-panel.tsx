"use client";

import { useEffect } from "react";
import { RotateCcw, TriangleAlert } from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/button";

/** UI compartida por los archivos error.tsx de cada sección. */
export function ErrorPanel({
  error,
  retry,
  title = "No pudimos cargar esta página",
  homeHref = "/",
}: {
  error: unknown;
  retry: () => void;
  title?: string;
  homeHref?: string;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  const digest =
    error instanceof Error && "digest" in error && typeof error.digest === "string"
      ? error.digest
      : undefined;

  return (
    <div className="mx-auto my-16 max-w-lg rounded-2xl border border-volar-line bg-white p-8 text-center shadow-card">
      <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-amber-50 text-amber-600">
        <TriangleAlert className="size-6" aria-hidden />
      </span>
      <h1 className="mt-4 font-display text-2xl text-volar-navy">{title}</h1>
      <p className="mt-2 text-sm text-volar-muted">
        Ocurrió un problema temporal al consultar la información. Inténtalo de nuevo en unos
        segundos.
      </p>
      {digest && <p className="mt-3 text-xs text-volar-muted">Código de referencia: {digest}</p>}
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Button onClick={() => retry()}>
          <RotateCcw className="size-4" aria-hidden />
          Reintentar
        </Button>
        <ButtonLink href={homeHref} variant="secondary">
          Volver
        </ButtonLink>
      </div>
    </div>
  );
}
