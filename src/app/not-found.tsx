import { Compass } from "lucide-react";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <Container className="py-24 text-center">
          <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-volar-mist text-volar-blue">
            <Compass className="size-7" aria-hidden />
          </span>
          <p className="mt-6 text-sm font-bold uppercase tracking-[0.18em] text-volar-blue">Error 404</p>
          <h1 className="mt-2 font-display text-4xl text-volar-navy">Este destino no está en el mapa</h1>
          <p className="mx-auto mt-3 max-w-md text-volar-muted">
            La página que buscas no existe o ya no está disponible.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <ButtonLink href="/">Volver al inicio</ButtonLink>
            <ButtonLink href="/paquetes" variant="secondary">
              Explorar paquetes
            </ButtonLink>
          </div>
        </Container>
      </main>
      <SiteFooter />
    </>
  );
}
