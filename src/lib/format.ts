const currencyFormatter = new Intl.NumberFormat("es-CO", {
  style: "currency",
  currency: "COP",
  maximumFractionDigits: 0,
});

/** Formatea un importe en pesos colombianos. Acepta Decimal serializado. */
export function formatPrecio(value: number | string): string {
  return currencyFormatter.format(Number(value));
}

const dateFormatter = new Intl.DateTimeFormat("es-CO", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

const dateTimeFormatter = new Intl.DateTimeFormat("es-CO", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "America/Bogota",
});

/** Fecha de calendario (columnas @db.Date se guardan a medianoche UTC). */
export function formatFecha(value: Date | string): string {
  return dateFormatter.format(new Date(value));
}

/** Fecha y hora de un evento (creación, pago…), en hora de Colombia. */
export function formatFechaHora(value: Date | string): string {
  return dateTimeFormatter.format(new Date(value));
}

export function formatDias(dias: number): string {
  return `${dias} ${dias === 1 ? "día" : "días"}`;
}

export function formatPasajeros(n: number): string {
  return `${n} ${n === 1 ? "pasajero" : "pasajeros"}`;
}
