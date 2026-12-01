import type { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getDisponibilidad } from "@/lib/services/reservas";
import { isValidISODate } from "@/lib/dates";

export const dynamic = "force-dynamic";

/** GET /api/paquetes/:slug/disponibilidad?fecha=YYYY-MM-DD → cupos libres. */
export async function GET(request: NextRequest, ctx: RouteContext<"/api/paquetes/[slug]/disponibilidad">) {
  const { slug } = await ctx.params;
  const fecha = request.nextUrl.searchParams.get("fecha") ?? "";

  if (!isValidISODate(fecha) || slug.length > 170) {
    return Response.json({ error: "Parámetros no válidos." }, { status: 400 });
  }

  try {
    const paquete = await prisma.paquete.findFirst({
      where: { slug, activo: true, destino: { activo: true } },
      select: { id: true, capacidad: true },
    });
    if (!paquete) return Response.json({ error: "Paquete no encontrado." }, { status: 404 });

    const data = await getDisponibilidad(paquete.id, paquete.capacidad, fecha);
    return Response.json(data, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("[disponibilidad]", error);
    return Response.json({ error: "No se pudo consultar la disponibilidad." }, { status: 500 });
  }
}
