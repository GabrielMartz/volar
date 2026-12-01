import Link from "next/link";
import { cn } from "@/lib/cn";

/** Marca VOLAR: isotipo de ala + logotipo. */
export function Logo({ tone = "dark", className }: { tone?: "dark" | "light"; className?: string }) {
  const light = tone === "light";
  return (
    <Link
      href="/"
      className={cn("group inline-flex items-center gap-2.5", className)}
      aria-label="VOLAR – Agencia de Viajes, ir al inicio"
    >
      <svg viewBox="0 0 32 32" className="size-8 shrink-0" aria-hidden>
        <circle cx="16" cy="16" r="16" className={light ? "fill-white" : "fill-volar-navy"} />
        <path
          d="M7 19.5c4.6-1.2 9.3-4.3 13.6-9.5l4.4-.5-2.7 3.6c-2.9 3.8-7.3 6.6-12.4 7.4z"
          className="fill-volar-teal"
        />
        <path d="M11.5 22.5c3.3-.4 6.6-1.7 9.4-4" fill="none" strokeWidth="1.6" strokeLinecap="round"
          className={light ? "stroke-volar-navy" : "stroke-white"} />
      </svg>
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            "text-lg font-extrabold tracking-[0.2em]",
            light ? "text-white" : "text-volar-navy",
          )}
        >
          VOLAR
        </span>
        <span
          className={cn(
            "mt-0.5 text-[0.625rem] font-medium uppercase tracking-[0.14em]",
            light ? "text-white/70" : "text-volar-muted",
          )}
        >
          Agencia de Viajes
        </span>
      </span>
    </Link>
  );
}
