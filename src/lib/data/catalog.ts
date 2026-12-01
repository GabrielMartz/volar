import "server-only";
import { cache } from "react";
import { prisma } from "@/lib/prisma";
import type { Prisma } from "@/generated/prisma/client";
import {
  DURACIONES,
  type FiltrosDestinos,
  type FiltrosPaquetes,
} from "@/lib/validations";

/* ------------------------------------------------------------------ */
/* Tipos serializables (Decimal → string) para la UI                   */
/* ------------------------------------------------------------------ */

export type DestinoResumen = {
  id: number;
  nombre: string;
  slug: string;
  pais: string;
  descripcion: string;
  imagen: string;
  destacado: boolean;
  totalPaquetes: number;
  precioDesde: string | null;
};

export type PaqueteResumen = {
  id: number;
  nombre: string;
  slug: string;
  descripcion: string;
  precio: string;
  duracionDias: number;
  capacidad: number;
  imagen: string;
  destacado: boolean;
  destino: { nombre: string; slug: string; pais: string };
};

export type PaqueteDetalle = PaqueteResumen & {
  incluye: string[];
  destino: PaqueteResumen["destino"] & { id: number; descripcion: string };
};

const paqueteResumenSelect = {
  id: true,
  nombre: true,
  slug: true,
  descripcion: true,
  precio: true,
  duracionDias: true,
  capacidad: true,
  imagen: true,
  destacado: true,
  destino: { select: { nombre: true, slug: true, pais: true } },
} satisfies Prisma.PaqueteSelect;

type PaqueteResumenRow = Prisma.PaqueteGetPayload<{ select: typeof paqueteResumenSelect }>;

function toPaqueteResumen(row: PaqueteResumenRow): PaqueteResumen {
  return { ...row, precio: row.precio.toString() };
}

/** `incluye` es JSON libre; solo se aceptan arrays de textos. */
export function parseIncluye(value: Prisma.JsonValue | null): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === "string");
}

/** Solo se muestran paquetes activos cuyo destino también está activo. */
const paqueteVisible = {
  activo: true,
  destino: { activo: true },
} satisfies Prisma.PaqueteWhereInput;

/* ------------------------------------------------------------------ */
/* Destinos                                                            */
/* ------------------------------------------------------------------ */

async function withResumenPaquetes(
  destinos: Array<{
    id: number;
    nombre: string;
    slug: string;
    pais: string;
    descripcion: string;
    imagen: string;
    destacado: boolean;
  }>,
): Promise<DestinoResumen[]> {
  if (destinos.length === 0) return [];

  const stats = await prisma.paquete.groupBy({
    by: ["destinoId"],
    where: { activo: true, destinoId: { in: destinos.map((d) => d.id) } },
    _count: { _all: true },
    _min: { precio: true },
  });
  const byId = new Map(stats.map((s) => [s.destinoId, s]));

  return destinos.map((d) => {
    const s = byId.get(d.id);
    return {
      ...d,
      totalPaquetes: s?._count._all ?? 0,
      precioDesde: s?._min.precio?.toString() ?? null,
    };
  });
}

const destinoSelect = {
  id: true,
  nombre: true,
  slug: true,
  pais: true,
  descripcion: true,
  imagen: true,
  destacado: true,
} satisfies Prisma.DestinoSelect;

export async function getDestinos(filtros: FiltrosDestinos = {}): Promise<DestinoResumen[]> {
  const where: Prisma.DestinoWhereInput = { activo: true };
  if (filtros.pais) where.pais = filtros.pais;
  if (filtros.q) {
    // La intercalación por defecto de MySQL 8 no distingue mayúsculas ni tildes.
    where.OR = [
      { nombre: { contains: filtros.q } },
      { pais: { contains: filtros.q } },
      { descripcion: { contains: filtros.q } },
    ];
  }

  const destinos = await prisma.destino.findMany({
    where,
    select: destinoSelect,
    orderBy: [{ destacado: "desc" }, { nombre: "asc" }],
  });
  return withResumenPaquetes(destinos);
}

export async function getDestinosDestacados(limit = 6): Promise<DestinoResumen[]> {
  const destinos = await prisma.destino.findMany({
    where: { activo: true, destacado: true },
    select: destinoSelect,
    orderBy: { nombre: "asc" },
    take: limit,
  });
  return withResumenPaquetes(destinos);
}

export async function getPaisesConDestinos(): Promise<string[]> {
  const rows = await prisma.destino.findMany({
    where: { activo: true },
    select: { pais: true },
    distinct: ["pais"],
    orderBy: { pais: "asc" },
  });
  return rows.map((r) => r.pais);
}

export const getDestinoBySlug = cache(async (slug: string) => {
  const destino = await prisma.destino.findFirst({
    where: { slug, activo: true },
    select: {
      ...destinoSelect,
      paquetes: {
        where: { activo: true },
        select: paqueteResumenSelect,
        orderBy: [{ destacado: "desc" }, { precio: "asc" }],
      },
    },
  });
  if (!destino) return null;
  return { ...destino, paquetes: destino.paquetes.map(toPaqueteResumen) };
});

/* ------------------------------------------------------------------ */
/* Paquetes                                                            */
/* ------------------------------------------------------------------ */

function buildPaquetesWhere(filtros: FiltrosPaquetes): Prisma.PaqueteWhereInput {
  const and: Prisma.PaqueteWhereInput[] = [paqueteVisible];

  if (filtros.q) {
    and.push({
      OR: [
        { nombre: { contains: filtros.q } },
        { descripcion: { contains: filtros.q } },
        { destino: { nombre: { contains: filtros.q } } },
        { destino: { pais: { contains: filtros.q } } },
      ],
    });
  }
  if (filtros.destino) and.push({ destino: { slug: filtros.destino } });
  if (filtros.pais) and.push({ destino: { pais: filtros.pais } });

  const { precioMin, precioMax } = filtros;
  if (precioMin !== undefined || precioMax !== undefined) {
    // Si el usuario invierte el rango, se corrige en lugar de no devolver nada.
    const [min, max] =
      precioMin !== undefined && precioMax !== undefined && precioMin > precioMax
        ? [precioMax, precioMin]
        : [precioMin, precioMax];
    and.push({ precio: { gte: min, lte: max } });
  }

  if (filtros.duracion) {
    const { min, max } = DURACIONES[filtros.duracion];
    and.push({ duracionDias: { gte: min, lte: max } });
  }

  return { AND: and };
}

function buildPaquetesOrder(
  orden: FiltrosPaquetes["orden"],
): Prisma.PaqueteOrderByWithRelationInput[] {
  switch (orden) {
    case "precio-asc":
      return [{ precio: "asc" }];
    case "precio-desc":
      return [{ precio: "desc" }];
    case "duracion":
      return [{ duracionDias: "asc" }, { precio: "asc" }];
    default:
      return [{ destacado: "desc" }, { createdAt: "desc" }];
  }
}

export async function getPaquetes(filtros: FiltrosPaquetes = {}): Promise<PaqueteResumen[]> {
  const rows = await prisma.paquete.findMany({
    where: buildPaquetesWhere(filtros),
    select: paqueteResumenSelect,
    orderBy: buildPaquetesOrder(filtros.orden),
  });
  return rows.map(toPaqueteResumen);
}

export async function getPaquetesDestacados(limit = 6): Promise<PaqueteResumen[]> {
  const rows = await prisma.paquete.findMany({
    where: { ...paqueteVisible, destacado: true },
    select: paqueteResumenSelect,
    orderBy: { precio: "asc" },
    take: limit,
  });
  return rows.map(toPaqueteResumen);
}

export const getPaqueteBySlug = cache(async (slug: string): Promise<PaqueteDetalle | null> => {
  const row = await prisma.paquete.findFirst({
    where: { ...paqueteVisible, slug },
    select: {
      ...paqueteResumenSelect,
      incluye: true,
      destino: {
        select: { id: true, nombre: true, slug: true, pais: true, descripcion: true },
      },
    },
  });
  if (!row) return null;
  return { ...row, precio: row.precio.toString(), incluye: parseIncluye(row.incluye) };
});

export async function getPaquetesRelacionados(
  destinoId: number,
  excluirId: number,
  limit = 3,
): Promise<PaqueteResumen[]> {
  const rows = await prisma.paquete.findMany({
    where: { ...paqueteVisible, destinoId, id: { not: excluirId } },
    select: paqueteResumenSelect,
    orderBy: { precio: "asc" },
    take: limit,
  });
  return rows.map(toPaqueteResumen);
}

/** Opciones para los filtros del catálogo de paquetes. */
export async function getOpcionesFiltroPaquetes() {
  const [destinos, paises, rango] = await Promise.all([
    prisma.destino.findMany({
      where: { activo: true, paquetes: { some: { activo: true } } },
      select: { nombre: true, slug: true, pais: true },
      orderBy: { nombre: "asc" },
    }),
    getPaisesConDestinos(),
    prisma.paquete.aggregate({
      where: paqueteVisible,
      _min: { precio: true },
      _max: { precio: true },
    }),
  ]);

  return {
    destinos,
    paises,
    precioMin: rango._min.precio ? Number(rango._min.precio) : 0,
    precioMax: rango._max.precio ? Number(rango._max.precio) : 0,
  };
}

/** Indicadores públicos para la portada. */
export async function getEstadisticasPublicas() {
  const [destinos, paquetes, paises] = await Promise.all([
    prisma.destino.count({ where: { activo: true } }),
    prisma.paquete.count({ where: paqueteVisible }),
    prisma.destino.findMany({
      where: { activo: true },
      select: { pais: true },
      distinct: ["pais"],
    }),
  ]);
  return { destinos, paquetes, paises: paises.length };
}
