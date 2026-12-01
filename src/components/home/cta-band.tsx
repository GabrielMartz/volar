import { ArrowRight, MessageSquare } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";

export function CtaBand() {
  return (
    <section className="pb-16 sm:pb-24">
      <Container>
        <div className="relative overflow-hidden rounded-3xl bg-volar-navy px-6 py-12 sm:px-12 sm:py-16">
          <div
            aria-hidden
            className="absolute -right-24 -top-24 size-72 rounded-full border-[28px] border-volar-teal/20"
          />
          <div className="relative max-w-2xl">
            <h2 className="font-display text-3xl leading-tight text-white sm:text-4xl">
              ¿Tienes un viaje en mente que no ves aquí?
            </h2>
            <p className="mt-3 text-white/80">
              Cuéntanos a dónde quieres ir, con quién y en qué fechas. Un asesor de VOLAR te
              responderá con una propuesta a tu medida.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href="/contacto" variant="accent" size="lg">
                <MessageSquare className="size-5" aria-hidden />
                Hablar con un asesor
              </ButtonLink>
              <ButtonLink href="/paquetes" variant="light" size="lg">
                Ver todos los paquetes
                <ArrowRight className="size-5" aria-hidden />
              </ButtonLink>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
