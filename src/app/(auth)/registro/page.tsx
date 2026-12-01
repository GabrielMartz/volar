import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { RegisterForm } from "@/components/forms/register-form";
import { getSessionUser } from "@/lib/auth/session";
import { safeNext } from "@/lib/auth/guards";
import { firstParam } from "@/lib/validations";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Crear cuenta" };

export default async function RegistroPage({ searchParams }: PageProps<"/registro">) {
  const rawNext = firstParam((await searchParams).next);
  const next = rawNext ? safeNext(rawNext) : undefined;

  if (await getSessionUser()) redirect(next ?? "/mi-cuenta");

  const loginHref = next ? `/login?next=${encodeURIComponent(next)}` : "/login";

  return (
    <>
      <h1 className="font-display text-3xl text-volar-navy sm:text-4xl">Crea tu cuenta</h1>
      <p className="mt-2 text-volar-muted">Reserva tus viajes y sigue su estado en un solo lugar.</p>
      <div className="mt-8">
        <RegisterForm next={next} />
      </div>
      <p className="mt-6 text-center text-sm text-volar-muted">
        ¿Ya tienes cuenta?{" "}
        <Link href={loginHref} className="font-semibold text-volar-blue hover:underline">
          Inicia sesión
        </Link>
      </p>
    </>
  );
}
