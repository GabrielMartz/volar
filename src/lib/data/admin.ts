import "server-only";
import { prisma } from "@/lib/prisma";
import { isoToDate, todayISO } from "@/lib/dates";
import { parseIncluye } from "@/lib/data/catalog";
import type { Prisma } from "@/generated/prisma/client";
import type { EstadoReservaValue, RolValue } from "@/lib/labels";

/* ------------------------------------------------------------------ */
/* Paginación                                                          */
/* ------------------------------------------------------------------ */

export const PAGE_SIZE = 20;

export function parsePage(value: string | undefined): number {
  const n = Number(value);
  return Number.isInteger(n) && n >= 1 && n <= 10_000 ? n : 1;
}

export type Paginated<T> = { items: T[]; total: number; page: number; pages: number };

function paginate<T>(items: T[], total: number, page: number): Paginated<T> {
  return { items, total, page, pages: Math.max(1, Math.ceil(total / PAGE_SIZE)) };
}

const skipTake = (page: number) => ({ skip: (page - 1) * PAGE_SIZE, take: PAGE_SIZE });

/* ------------------------------------------------------------------ */
/* Dashboard                                                           */
/* ------------------------------------------------------------------ */

export async function getDashboard() {
  const hoy = isoToDate(todayISO());

  const [
    reservasPorEstado,
    ingresos,
    clientes,
    destinosActivos,
    paquetesActivos,
    mensajesSinLeer,
    ultimasReservas,
    proximasSalidas,
    topPaquetes,
  ] = await Promise.all([
    prisma.reserva.groupBy({ by: ["estado"], _count: { _all: true } }),
    prisma.pago.aggregate({ where: { estado: "APROBADO" }, _sum: { monto: true }, _count: { _all: true } }),
    prisma.usuario.count({ where: { rol: "CLIENTE" } }),
    prisma.destino.count({ where: { activo: true } }),
    prisma.paquete.count({ where: { activo: true } }),
    prisma.mensaje.count({ where: { leido: false } }),
    prisma.reserva.findMany({
      orderBy: { createdAt: "desc" },
      take: 6,
      select: {
        id: true,
        codigo: true,
        estado: true,
        precioTotal: true,
        createdAt: true,
        usuario: { select: { nombre: true, apellido: true } },
        paquete: { select: { nombre: true } },
      },
    }),
    prisma.reserva.findMany({
      where: { estado: "CONFIRMADA", fechaViaje: { gte: hoy } },
      orderBy: { fechaViaje: "asc" },
      take: 5,
      select: {
        id: true,
        codigo: true,
        fechaViaje: true,
        pasajeros: true,
        paquete: { select: { nombre: true } },
      },
    }),
    prisma.reserva.groupBy({
      by: ["paqueteId"],
      where: { estado: { not: "CANCELADA" } },
      _count: { _all: true },
      _sum: { pasajeros: true },
      orderBy: { _count: { paqueteId: "desc" } },
      take: 5,
    }),
  ]);

  const conteo: Record<EstadoReservaValue, number> = { PENDIENTE: 0, CONFIRMADA: 0, CANCELADA: 0 };
  for (const g of reservasPorEstado) conteo[g.estado] = g._count._all;

  const nombres = await prisma.paquete.findMany({
    where: { id: { in: topPaquetes.map((t) => t.paqueteId) } },
    select: { id: true, nombre: true },
  });
  const nombrePorId = new Map(nombres.map((p) => [p.id, p.nombre]));

  return {
    reservas: { ...conteo, total: conteo.PENDIENTE + conteo.CONFIRMADA + conteo.CANCELADA },
    ingresos: ingresos._sum.monto?.toString() ?? "0",
    pagosAprobados: ingresos._count._all,
    clientes,
    destinosActivos,
    paquetesActivos,
    mensajesSinLeer,
    ultimasReservas: ultimasReservas.map((r) => ({ ...r, precioTotal: r.precioTotal.toString() })),
    proximasSalidas,
    topPaquetes: topPaquetes.map((t) => ({
      paqueteId: t.paqueteId,
      nombre: nombrePorId.get(t.paqueteId) ?? `Paquete #${t.paqueteId}`,
      reservas: t._count._all,
      pasajeros: t._sum.pasajeros ?? 0,
    })),
  };
}

/* ------------------------------------------------------------------ */
/* Destinos                                                            */
/* ------------------------------------------------------------------ */

export async function getAdminDestinos(params: { q?: string; page: number }) {
  const where: Prisma.DestinoWhereInput = params.q
    ? { OR: [{ nombre: { contains: params.q } }, { pais: { contains: params.q } }] }
    : {};
  const [items, total] = await Promise.all([
    prisma.destino.findMany({
      where,
      orderBy: [{ activo: "desc" }, { nombre: "asc" }],
      select: {
        id: true,
        nombre: true,
        slug: true,
        pais: true,
        imagen: true,
        destacado: true,
        activo: true,
        _count: { select: { paquetes: true } },
      },
      ...skipTake(params.page),
    }),
    prisma.destino.count({ where }),
  ]);
  return paginate(items, total, params.page);
}

export function getAdminDestino(id: number) {
  return prisma.destino.findUnique({
    where: { id },
    select: {
      id: true,
      nombre: true,
      slug: true,
      pais: true,
      descripcion: true,
      imagen: true,
      destacado: true,
      activo: true,
      _count: { select: { paquetes: true } },
    },
  });
}

export function getDestinosOpciones() {
  return prisma.destino.findMany({
    select: { id: true, nombre: true, pais: true, activo: true },
    orderBy: { nombre: "asc" },
  });
}

/* ------------------------------------------------------------------ */
/* Paquetes                                                            */
/* ------------------------------------------------------------------ */

export async function getAdminPaquetes(params: { q?: string; destinoId?: number; page: number }) {
  const where: Prisma.PaqueteWhereInput = {
    ...(params.destinoId ? { destinoId: params.destinoId } : {}),
    ...(params.q ? { OR: [{ nombre: { contains: params.q } }, { destino: { nombre: { contains: params.q } } }] } : {}),
  };
  const [rows, total] = await Promise.all([
    prisma.paquete.findMany({
      where,
      orderBy: [{ activo: "desc" }, { createdAt: "desc" }],
      select: {
        id: true,
        nombre: true,
        slug: true,
        imagen: true,
        precio: true,
        duracionDias: true,
        capacidad: true,
        destacado: true,
        activo: true,
        destino: { select: { nombre: true } },
        _count: { select: { reservas: true } },
      },
      ...skipTake(params.page),
    }),
    prisma.paquete.count({ where }),
  ]);
  return paginate(
    rows.map((r) => ({ ...r, precio: r.precio.toString() })),
    total,
    params.page,
  );
}

export async function getAdminPaquete(id: number) {
  const row = await prisma.paquete.findUnique({
    where: { id },
    select: {
      id: true,
      nombre: true,
      slug: true,
      descripcion: true,
      precio: true,
      duracionDias: true,
      capacidad: true,
      imagen: true,
      incluye: true,
      destacado: true,
      activo: true,
      destinoId: true,
      _count: { select: { reservas: true } },
    },
  });
  if (!row) return null;
  return { ...row, precio: row.precio.toString(), incluye: parseIncluye(row.incluye) };
}

/* ------------------------------------------------------------------ */
/* Reservas                                                            */
/* ------------------------------------------------------------------ */

export async function getAdminReservas(params: { q?: string; estado?: EstadoReservaValue; page: number }) {
  const where: Prisma.ReservaWhereInput = {
    ...(params.estado ? { estado: params.estado } : {}),
    ...(params.q
      ? {
          OR: [
            { codigo: { contains: params.q } },
            { usuario: { email: { contains: params.q } } },
            { usuario: { nombre: { contains: params.q } } },
            { usuario: { apellido: { contains: params.q } } },
            { paquete: { nombre: { contains: params.q } } },
          ],
        }
      : {}),
  };
  const [rows, total] = await Promise.all([
    prisma.reserva.findMany({
      where,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        codigo: true,
        fechaViaje: true,
        pasajeros: true,
        precioTotal: true,
        estado: true,
        createdAt: true,
        usuario: { select: { nombre: true, apellido: true, email: true } },
        paquete: { select: { nombre: true } },
        pago: { select: { estado: true } },
      },
      ...skipTake(params.page),
    }),
    prisma.reserva.count({ where }),
  ]);
  return paginate(
    rows.map((r) => ({ ...r, precioTotal: r.precioTotal.toString() })),
    total,
    params.page,
  );
}

export async function getAdminReserva(id: number) {
  const row = await prisma.reserva.findUnique({
    where: { id },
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
      usuario: { select: { id: true, nombre: true, apellido: true, email: true, telefono: true } },
      paquete: { select: { id: true, nombre: true, slug: true, capacidad: true, destino: { select: { nombre: true } } } },
      pago: {
        select: { metodo: true, referencia: true, monto: true, estado: true, intentos: true, updatedAt: true },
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

/* ------------------------------------------------------------------ */
/* Usuarios                                                            */
/* ------------------------------------------------------------------ */

export async function getAdminUsuarios(params: { q?: string; rol?: RolValue; page: number }) {
  const where: Prisma.UsuarioWhereInput = {
    ...(params.rol ? { rol: params.rol } : {}),
    ...(params.q
      ? {
          OR: [
            { nombre: { contains: params.q } },
            { apellido: { contains: params.q } },
            { email: { contains: params.q } },
          ],
        }
      : {}),
  };
  const [items, total] = await Promise.all([
    prisma.usuario.findMany({
      where,
      orderBy: { createdAt: "desc" },
      // Nunca se selecciona passwordHash.
      select: {
        id: true,
        nombre: true,
        apellido: true,
        email: true,
        telefono: true,
        rol: true,
        activo: true,
        createdAt: true,
        _count: { select: { reservas: true } },
      },
      ...skipTake(params.page),
    }),
    prisma.usuario.count({ where }),
  ]);
  return paginate(items, total, params.page);
}

export function getAdminUsuario(id: number) {
  return prisma.usuario.findUnique({
    where: { id },
    select: {
      id: true,
      nombre: true,
      apellido: true,
      email: true,
      telefono: true,
      rol: true,
      activo: true,
      createdAt: true,
      _count: { select: { reservas: true } },
    },
  });
}

/* ------------------------------------------------------------------ */
/* Mensajes                                                            */
/* ------------------------------------------------------------------ */

export async function getAdminMensajes(params: { soloNoLeidos: boolean; page: number }) {
  const where: Prisma.MensajeWhereInput = params.soloNoLeidos ? { leido: false } : {};
  const [items, total] = await Promise.all([
    prisma.mensaje.findMany({
      where,
      orderBy: [{ leido: "asc" }, { createdAt: "desc" }],
      ...skipTake(params.page),
    }),
    prisma.mensaje.count({ where }),
  ]);
  return paginate(items, total, params.page);
}
