import { Container } from "@/components/ui/container";

type Props = { destinos: number; paquetes: number; paises: number };

export function StatsBand({ destinos, paquetes, paises }: Props) {
  const stats = [
    { value: destinos, label: destinos === 1 ? "destino" : "destinos" },
    { value: paquetes, label: paquetes === 1 ? "paquete disponible" : "paquetes disponibles" },
    { value: paises, label: paises === 1 ? "país" : "países" },
    { value: "24/7", label: "acompañamiento" },
  ];

  return (
    <section aria-label="VOLAR en cifras" className="border-b border-volar-line bg-white">
      <Container>
        <dl className="grid grid-cols-2 divide-volar-line py-6 sm:grid-cols-4 sm:divide-x">
          {stats.map((s) => (
            <div key={s.label} className="px-4 py-3 text-center">
              <dt className="sr-only">{s.label}</dt>
              <dd>
                <span className="block font-display text-3xl text-volar-navy">{s.value}</span>
                <span className="text-sm text-volar-muted">{s.label}</span>
              </dd>
            </div>
          ))}
        </dl>
      </Container>
    </section>
  );
}
