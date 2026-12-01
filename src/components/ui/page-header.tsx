import type { ReactNode } from "react";
import { Container } from "@/components/ui/container";

/** Cabecera de páginas internas del sitio público. */
export function PageHeader({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow?: string;
  title: string;
  description?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <section className="border-b border-volar-line bg-white">
      <Container className="py-10 sm:py-14">
        {eyebrow && (
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-volar-blue">{eyebrow}</p>
        )}
        <h1 className="mt-2 font-display text-3xl leading-tight text-volar-navy sm:text-5xl">{title}</h1>
        {description && <p className="mt-3 max-w-2xl text-volar-muted sm:text-lg">{description}</p>}
        {children}
      </Container>
    </section>
  );
}
