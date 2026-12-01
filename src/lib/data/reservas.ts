import "server-only";
import { prisma } from "@/lib/prisma";
import { isoToDate, todayISO } from "@/lib/dates";
import type { Prisma } from "@/generated/prisma/client";
import type { EstadoReservaValue } from "@/lib/labels";

const reservaListaSelect = {
  id: true,
  codigo: true,
  fechaViaje: true,
  pasajeros: true,
  precioTotal: true,
  estado: true,
  createdAt: true,
  paquete: {
    select: {
      nombre: true,
      slug: true,
      imagen: true,
      duracionDias: true,
      destino: { select: { nombre: true, pais: true } },
    },
  },
  pago: { select: { estado: true } },
} satisfies Prisma.ReservaSelect;

type ReservaListaRow = Prisma.ReservaGetPayload<{ select: typeof reservaListaSelect }>;

export type ReservaLista = Omit<ReservaListaRow, "precioTotal" | "pago"> & {
  precioTotal: string;
  pagoEstado: "PENDIENTE" | "APROBADO" | "RECHAZADO" | null;
};

function toLista(row: ReservaListaRow): ReservaLista {
  const { pago, ...rest } = row;
  return { ...rest, precioTotal: row.precioTotal.toString(), pagoEstado: pago?.estado ?? null };
}

export async function getReservasDeUsuario(
  usuarioId: number,
  estado?: EstadoReservaValue,
): Promise<ReservaLista[]> {
  const rows = await prisma.reserva.findMany({
    where: { usuarioId, ...(estado ? { estado } : {}) },
    select: reservaListaSelect,
    orderBy: { createdAt: "desc" },
  });
  return rows.map(toLista);
}

/** Detalle de una reserva, solo si pertenece al usuario indicado. */
export async function getReservaDeUsuario(usuarioId: number, codigo: string) {
  if (codigo.length > 16) return null;
  const row = await prisma.reserva.findFirst({
    where: { codigo, usuarioId },
    select: {
      id: true,
      codigo: true,
      fechaViaje: true,
      pasajeros: true,
      precioUnitario: true,
      precioTotal: true,
      estado: true,
      notas: true,
      createdAt: true,
      updatedAt: true,
      usuario: { select: { nombre: true, apellido: true, email: true, telefono: true } },
      paquete: {
        select: {
          nombre: true,
          slug: true,
          imagen: true,
          duracionDias: true,
          destino: { select: { nombre: true, pais: true, slug: true } },
        },
      },
      pago: {
        select: {
          metodo: true,
          referencia: true,
          monto: true,
          estado: true,
          intentos: true,
          createdAt: true,
          updatedAt: true,
        },
      },
    },
  });
  if (!row) return null;

  return {
    ...row,
    precioUnitario: row.precioUnitario.toString(),
    precioTotal: row.precioTotal.toString(),
    pago: row.pago ? { ...row.pago, monto: row.pago.monto.toString() } : null,
  };
}

export type ReservaDetalle = NonNullable<Awaited<ReturnType<typeof getReservaDeUsuario>>>;

export async function getResumenCuenta(usuarioId: number) {
  const [porEstado, proxima] = await Promise.all([
    prisma.reserva.groupBy({
      by: ["estado"],
      where: { usuarioId },
      _count: { _all: true },
    }),
    prisma.reserva.findFirst({
      where: {
        usuarioId,
        estado: { in: ["PENDIENTE", "CONFIRMADA"] },
        fechaViaje: { gte: isoToDate(todayISO()) },
      },
      select: reservaListaSelect,
      orderBy: { fechaViaje: "asc" },
    }),
  ]);

  const conteo = { PENDIENTE: 0, CONFIRMADA: 0, CANCELADA: 0 } as Record<EstadoReservaValue, number>;
  for (const g of porEstado) conteo[g.estado] = g._count._all;

  return {
    total: conteo.PENDIENTE + conteo.CONFIRMADA + conteo.CANCELADA,
    ...conteo,
    proxima: proxima ? toLista(proxima) : null,
  };
}
