import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { Container } from "@/components/ui/container";
import { Logo } from "@/components/layout/logo";
import { mainNav } from "@/components/layout/nav-links";

export function SiteFooter() {
  return (
    <footer className="mt-auto bg-volar-navy text-white/80 print:hidden">
      <Container className="grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div className="lg:col-span-2">
          <Logo tone="light" />
          <p className="mt-4 max-w-sm text-sm leading-relaxed">
            El mundo te espera. Diseñamos viajes a la medida por Colombia y el mundo, con
            acompañamiento antes, durante y después de cada aventura.
          </p>
        </div>

        <div>
          <h2 className="text-sm font-bold uppercase tracking-[0.14em] text-volar-teal">Explora</h2>
          <ul className="mt-4 space-y-2 text-sm">
            {mainNav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="hover:text-white">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="text-sm font-bold uppercase tracking-[0.14em] text-volar-teal">Contacto</h2>
          <ul className="mt-4 space-y-3 text-sm">
            <li className="flex items-start gap-2">
              <MapPin className="mt-0.5 size-4 shrink-0 text-volar-teal" aria-hidden />
              Calle 10 # 5-51, Cartagena, Colombia
            </li>
            <li className="flex items-center gap-2">
              <Phone className="size-4 shrink-0 text-volar-teal" aria-hidden />
              +57 300 000 0000
            </li>
            <li className="flex items-center gap-2">
              <Mail className="size-4 shrink-0 text-volar-teal" aria-hidden />
              hola@volar.example
            </li>
          </ul>
        </div>
      </Container>

      <div className="border-t border-white/10">
        <Container className="flex flex-col gap-2 py-5 text-xs text-white/60 sm:flex-row sm:justify-between">
          <p>© {new Date().getFullYear()} VOLAR – Agencia de Viajes. Proyecto de demostración.</p>
          <p>Los pagos de este sitio son simulados: no se realizan cobros reales.</p>
        </Container>
      </div>
    </footer>
  );
}
