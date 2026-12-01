import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/forms/login-form";
import { getSessionUser } from "@/lib/auth/session";
import { safeNext } from "@/lib/auth/guards";
import { firstParam } from "@/lib/validations";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Iniciar sesión" };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const rawNext = firstParam((await searchParams).next);
  const next = rawNext ? safeNext(rawNext) : undefined;

  const user = await getSessionUser();
  if (user) redirect(next ?? (user.rol === "ADMIN" ? "/admin" : "/mi-cuenta"));

  const registroHref = next ? `/registro?next=${encodeURIComponent(next)}` : "/registro";

  return (
    <>
      <h1 className="font-display text-3xl text-volar-navy sm:text-4xl">Bienvenido de nuevo</h1>
      <p className="mt-2 text-volar-muted">Inicia sesión para reservar y consultar tus viajes.</p>
      <div className="mt-8">
        <LoginForm next={next} />
      </div>
      <p className="mt-6 text-center text-sm text-volar-muted">
        ¿Aún no tienes cuenta?{" "}
        <Link href={registroHref} className="font-semibold text-volar-blue hover:underline">
          Regístrate gratis
        </Link>
      </p>
      <p className="mt-2 text-center text-sm">
        <Link href="/" className="text-volar-muted hover:text-volar-navy hover:underline">
          Volver al inicio
        </Link>
      </p>
    </>
  );
}
