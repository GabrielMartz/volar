import Image from "next/image";
import { Logo } from "@/components/layout/logo";

const IMAGEN =
  "https://images.unsplash.com/photo-1587595431973-160d0d94add1?w=1400&q=75&auto=format&fit=crop";

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="grid min-h-dvh flex-1 lg:grid-cols-2">
      <div className="flex flex-col px-4 py-8 sm:px-10">
        <Logo />
        <main className="flex flex-1 items-center justify-center py-10">
          <div className="w-full max-w-md">{children}</div>
        </main>
        <p className="text-center text-xs text-volar-muted">
          VOLAR – Agencia de Viajes · Proyecto de demostración
        </p>
      </div>

      <div className="relative hidden overflow-hidden bg-volar-navy lg:block">
        <Image src={IMAGEN} alt="Machu Picchu entre montañas" fill priority sizes="50vw" className="object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-volar-navy-dark/85 via-volar-navy/20 to-transparent" />
        <blockquote className="absolute inset-x-0 bottom-0 p-12 text-white">
          <p className="font-display text-4xl leading-tight">
            El mundo te espera.
            <br />
            <span className="italic text-volar-teal">Atrévete a VOLAR.</span>
          </p>
        </blockquote>
      </div>
    </div>
  );
}
