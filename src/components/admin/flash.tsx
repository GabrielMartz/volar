import { Alert } from "@/components/ui/alert";

const MENSAJES: Record<string, string> = {
  creado: "Registro creado correctamente.",
  guardado: "Cambios guardados correctamente.",
  eliminado: "Registro eliminado correctamente.",
};

/** Muestra una confirmación tras crear/editar/eliminar (parámetro ?ok=...). */
export function Flash({ ok }: { ok?: string }) {
  const mensaje = ok ? MENSAJES[ok] : undefined;
  if (!mensaje) return null;
  return (
    <Alert tone="success" className="mb-4">
      {mensaje}
    </Alert>
  );
}
