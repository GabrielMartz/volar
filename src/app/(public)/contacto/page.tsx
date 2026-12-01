import type { Metadata } from "next";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { ContactForm } from "@/components/forms/contact-form";
import { Container } from "@/components/ui/container";
import { PageHeader } from "@/components/ui/page-header";
import { getPaqueteBySlug } from "@/lib/data/catalog";
import { firstParam } from "@/lib/validations";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contacto",
  description: "Escríbenos y un asesor de VOLAR te ayudará a planear tu viaje.",
};

const canales = [
  { icon: Phone, label: "Teléfono y WhatsApp", value: "+57 300 000 0000" },
  { icon: Mail, label: "Correo", value: "hola@volar.example" },
  { icon: MapPin, label: "Oficina", value: "Calle 10 # 5-51, Cartagena" },
  { icon: Clock, label: "Horario", value: "Lunes a sábado, 8:00 a. m. – 6:00 p. m." },
];

export default async function ContactoPage({ searchParams }: PageProps<"/contacto">) {
  // Si se llega desde un paquete, se precarga el asunto con su nombre.
  const slug = firstParam((await searchParams).paquete);
  const paquete = slug && slug.length <= 170 ? await getPaqueteBySlug(slug) : null;
  const asuntoInicial = paquete ? `Información sobre: ${paquete.nombre}` : "";

  return (
    <>
      <PageHeader
        eyebrow="Contacto"
        title="Hablemos de tu próximo viaje"
        description="Déjanos tu mensaje y un asesor te responderá en menos de 24 horas hábiles."
      />
      <Container className="grid gap-8 py-10 lg:grid-cols-[1fr_22rem] lg:py-14">
        <section className="rounded-2xl border border-volar-line bg-white p-6 shadow-card sm:p-8" aria-label="Formulario de contacto">
          <ContactForm asuntoInicial={asuntoInicial} />
        </section>

        <aside className="flex flex-col gap-4">
          {canales.map(({ icon: Icon, label, value }) => (
            <div key={label} className="flex items-start gap-4 rounded-2xl bg-white p-5 shadow-card">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-volar-teal/15 text-volar-navy">
                <Icon className="size-5" aria-hidden />
              </span>
              <div>
                <p className="text-sm font-semibold text-volar-navy">{label}</p>
                <p className="text-sm text-volar-muted">{value}</p>
              </div>
            </div>
          ))}
        </aside>
      </Container>
    </>
  );
}
