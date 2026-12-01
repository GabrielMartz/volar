import Link from "next/link";
import { SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { inputClasses } from "@/components/ui/form-field";
import { DURACIONES, ORDENES, type FiltrosPaquetes } from "@/lib/validations";
import { formatPrecio } from "@/lib/format";

type Opciones = {
  destinos: Array<{ nombre: string; slug: string; pais: string }>;
  paises: string[];
  precioMin: number;
  precioMax: number;
};

const labelClasses = "text-sm font-semibold text-volar-navy";

/** Formulario GET: funciona sin JavaScript y la URL refleja los filtros. */
export function PackageFilters({
  filtros,
  opciones,
  idPrefix = "f",
}: {
  filtros: FiltrosPaquetes;
  opciones: Opciones;
  idPrefix?: string;
}) {
  const id = (name: string) => `${idPrefix}-${name}`;
  return (
    <form method="get" role="search" aria-label="Filtrar paquetes" className="flex flex-col gap-5">
      <div className="flex flex-col gap-1.5">
        <label htmlFor={id("q")} className={labelClasses}>
          Buscar
        </label>
        <input
          id={id("q")}
          type="search"
          name="q"
          defaultValue={filtros.q ?? ""}
          placeholder="Nombre, destino o país"
          maxLength={100}
          className={inputClasses}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor={id("destino")} className={labelClasses}>
          Destino
        </label>
        <select id={id("destino")} name="destino" defaultValue={filtros.destino ?? ""} className={inputClasses}>
          <option value="">Todos los destinos</option>
          {opciones.destinos.map((d) => (
            <option key={d.slug} value={d.slug}>
              {d.nombre} ({d.pais})
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor={id("pais")} className={labelClasses}>
          País
        </label>
        <select id={id("pais")} name="pais" defaultValue={filtros.pais ?? ""} className={inputClasses}>
          <option value="">Todos los países</option>
          {opciones.paises.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
      </div>

      <fieldset className="flex flex-col gap-1.5">
        <legend className={labelClasses}>Precio por persona (COP)</legend>
        <div className="mt-1.5 grid grid-cols-2 gap-2">
          <label>
            <span className="sr-only">Precio mínimo</span>
            <input
              type="number"
              name="precioMin"
              min={0}
              step={50000}
              inputMode="numeric"
              defaultValue={filtros.precioMin ?? ""}
              placeholder="Mínimo"
              className={inputClasses}
            />
          </label>
          <label>
            <span className="sr-only">Precio máximo</span>
            <input
              type="number"
              name="precioMax"
              min={0}
              step={50000}
              inputMode="numeric"
              defaultValue={filtros.precioMax ?? ""}
              placeholder="Máximo"
              className={inputClasses}
            />
          </label>
        </div>
        {opciones.precioMax > 0 && (
          <p className="text-xs text-volar-muted">
            Entre {formatPrecio(opciones.precioMin)} y {formatPrecio(opciones.precioMax)}
          </p>
        )}
      </fieldset>

      <fieldset>
        <legend className={labelClasses}>Duración</legend>
        <div className="mt-2 flex flex-col gap-2">
          <label className="flex items-center gap-2 text-sm">
            <input
              type="radio"
              name="duracion"
              value=""
              defaultChecked={!filtros.duracion}
              className="size-4 accent-volar-blue"
            />
            Cualquiera
          </label>
          {Object.entries(DURACIONES).map(([key, d]) => (
            <label key={key} className="flex items-center gap-2 text-sm">
              <input
                type="radio"
                name="duracion"
                value={key}
                defaultChecked={filtros.duracion === key}
                className="size-4 accent-volar-blue"
              />
              {d.label}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="flex flex-col gap-1.5">
        <label htmlFor={id("orden")} className={labelClasses}>
          Ordenar por
        </label>
        <select id={id("orden")} name="orden" defaultValue={filtros.orden ?? "relevancia"} className={inputClasses}>
          {Object.entries(ORDENES).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-col gap-2 pt-1">
        <Button type="submit">
          <SlidersHorizontal className="size-4" aria-hidden />
          Aplicar filtros
        </Button>
        <Link
          href="/paquetes"
          className="rounded-full py-2 text-center text-sm font-semibold text-volar-blue hover:underline"
        >
          Limpiar filtros
        </Link>
      </div>
    </form>
  );
}
