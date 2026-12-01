/*
 * Fechas de viaje: se manejan como cadenas "YYYY-MM-DD" (fecha de calendario,
 * sin hora) y se guardan en columnas @db.Date como medianoche UTC.
 * "Hoy" se calcula en la zona horaria de la agencia (Colombia), no en la del
 * servidor (Vercel ejecuta en UTC).
 */

export const ZONA_HORARIA = "America/Bogota";

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

export function todayISO(): string {
  // en-CA formatea como YYYY-MM-DD.
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: ZONA_HORARIA,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export function isValidISODate(value: string): boolean {
  if (!ISO_DATE.test(value)) return false;
  const d = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}

export function isoToDate(iso: string): Date {
  return new Date(`${iso}T00:00:00.000Z`);
}

export function dateToISO(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function addDaysISO(iso: string, days: number): string {
  const d = isoToDate(iso);
  d.setUTCDate(d.getUTCDate() + days);
  return dateToISO(d);
}
