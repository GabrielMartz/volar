import Image from "next/image";
import { Search } from "lucide-react";
import { Container } from "@/components/ui/container";
import { DURACIONES } from "@/lib/validations";

const HERO_IMAGE =
  "https://images.unsplash.com/photo-1506929562872-bb421503ef21?w=2000&q=75&auto=format&fit=crop";

export function Hero() {
  return (
    <section className="relative isolate overflow-hidden bg-volar-navy">
      <Image
        src={HERO_IMAGE}
        alt="Aguas turquesa del Caribe con lanchas junto a la playa"
        fill
        priority
        sizes="100vw"
        className="-z-10 object-cover"
      />
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-volar-navy-dark/90 via-volar-navy/65 to-volar-navy/10" />

      <Container className="flex min-h-[34rem] flex-col justify-center py-20 sm:min-h-[38rem] lg:py-28">
        <p className="text-sm font-bold uppercase tracking-[0.22em] text-volar-teal">
          VOLAR – Agencia de Viajes
        </p>
        <h1 className="mt-4 max-w-2xl font-display text-4xl leading-[1.05] text-white sm:text-6xl">
          El mundo te espera.{" "}
          <span className="italic text-volar-teal">Atrévete a VOLAR.</span>
        </h1>
        <p className="mt-5 max-w-xl text-base text-white/85 sm:text-lg">
          Paquetes con hotel, traslados y experiencias en los destinos más bellos de Colombia y el
          mundo. Reserva en minutos y viaja tranquilo.
        </p>

        <form
          action="/paquetes"
          method="get"
          role="search"
          aria-label="Buscar paquetes"
          className="mt-9 grid w-full max-w-3xl gap-2 rounded-2xl bg-white p-2 shadow-card-hover sm:grid-cols-[1fr_auto_auto] sm:rounded-full"
        >
          <label className="flex items-center gap-3 rounded-xl px-4 sm:rounded-full">
            <Search className="size-5 shrink-0 text-volar-blue" aria-hidden />
            <span className="sr-only">¿A dónde quieres ir?</span>
            <input
              type="search"
              name="q"
              placeholder="¿A dónde quieres ir? Cartagena, París…"
              className="h-12 w-full bg-transparent text-sm text-volar-ink placeholder:text-volar-muted focus:outline-none"
              maxLength={100}
            />
          </label>
          <label className="flex items-center border-volar-line px-3 sm:border-l">
            <span className="sr-only">Duración</span>
            <select
              name="duracion"
              defaultValue=""
              className="h-12 w-full bg-transparent text-sm text-volar-ink focus:outline-none"
            >
              <option value="">Cualquier duración</option>
              {Object.entries(DURACIONES).map(([key, d]) => (
                <option key={key} value={key}>
                  {d.label}
                </option>
              ))}
            </select>
          </label>
          <button
            type="submit"
            className="h-12 rounded-xl bg-volar-teal px-7 text-sm font-bold text-volar-navy transition-colors hover:bg-volar-teal-dark hover:text-white sm:rounded-full"
          >
            Buscar viajes
          </button>
        </form>
      </Container>
    </section>
  );
}
