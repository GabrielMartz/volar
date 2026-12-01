import { Headset, ShieldCheck, Sparkles, Wallet } from "lucide-react";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";

const features = [
  {
    icon: Sparkles,
    title: "Viajes curados",
    text: "Seleccionamos hoteles, traslados y experiencias que hemos probado nosotros mismos.",
  },
  {
    icon: Wallet,
    title: "Precios claros",
    text: "El total se calcula con el precio vigente y lo ves antes de confirmar. Sin cargos ocultos.",
  },
  {
    icon: ShieldCheck,
    title: "Reserva segura",
    text: "Validamos disponibilidad en tiempo real y recibes un código único por cada reserva.",
  },
  {
    icon: Headset,
    title: "Acompañamiento",
    text: "Un asesor te acompaña antes, durante y después del viaje por el canal que prefieras.",
  },
];

export function WhyVolar() {
  return (
    <section className="py-16 sm:py-24">
      <Container>
        <SectionHeading
          eyebrow="Por qué VOLAR"
          title="Planear tu viaje también debe sentirse como unas vacaciones"
        />
        <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {features.map(({ icon: Icon, title, text }) => (
            <li key={title} className="rounded-2xl border border-volar-line bg-white p-6">
              <span className="flex size-11 items-center justify-center rounded-xl bg-volar-teal/15 text-volar-navy">
                <Icon className="size-5" aria-hidden />
              </span>
              <h3 className="mt-4 text-base font-bold text-volar-navy">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-volar-muted">{text}</p>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
