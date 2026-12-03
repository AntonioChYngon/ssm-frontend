"use client";

// D24 · Selector de varias áreas responsables del catálogo: buscador, lista con casillas y las elegidas arriba.
import { useId, useMemo, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { MAX_AREAS } from "@/lib/areas";

type Props = {
  label: string;
  opciones: string[];
  valor: string[];
  onChange: (areas: string[]) => void;
  error?: string;
  help?: string;
};

/** Sin acentos ni mayúsculas, para que "secretaria academica" encuentre "Secretaría Académica". */
const normalizar = (texto: string) => texto.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export const SelectorAreas = ({ label, opciones, valor, onChange, error, help }: Props) => {
  const id = useId();
  const [busqueda, setBusqueda] = useState("");
  const lleno = valor.length >= MAX_AREAS;
  const visibles = useMemo(() => {
    const filtro = normalizar(busqueda.trim());
    return filtro ? opciones.filter((o) => normalizar(o).includes(filtro)) : opciones;
  }, [busqueda, opciones]);

  const alternar = (area: string) =>
    onChange(valor.includes(area) ? valor.filter((a) => a !== area) : lleno ? valor : [...valor, area]);

  return (
    <fieldset className={["field", error ? "field--error" : ""].join(" ")} style={{ border: 0, margin: 0, padding: 0 }} aria-describedby={`${id}-help`}>
      <legend className="field__label" style={{ marginBottom: 8 }}>{label}</legend>

      {valor.length > 0 ? (
        <ul className="row row--wrap" style={{ gap: 8, listStyle: "none", margin: "0 0 8px", padding: 0 }} aria-label="Áreas elegidas">
          {valor.map((area, i) => (
            <li key={area} className="tag" style={{ gap: 8 }}>
              <span>{i + 1}. {area}</span>
              <button type="button" className="field__toggle" style={{ width: 28, height: 28 }} onClick={() => alternar(area)} aria-label={`Quitar ${area}`}>
                <Icon name="cerrar" size={16} />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="t-small t-muted" style={{ margin: "0 0 8px" }}>Aún no eliges ninguna área.</p>
      )}

      <div className="field__control">
        <span className="field__icon"><Icon name="buscar" size={20} /></span>
        <input
          type="search"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          placeholder="Busca un área, por ejemplo: Secretaría Académica"
          aria-label={`Buscar en ${label.replace(" *", "")}`}
          aria-controls={`${id}-lista`}
        />
      </div>
      <div id={`${id}-lista`} role="group" aria-label="Catálogo de áreas"
        style={{ maxHeight: 240, overflowY: "auto", border: "1px solid var(--color-gray-200)", borderRadius: 8, padding: "4px 12px", marginTop: 8 }}>
        {visibles.length === 0 ? (
          <p className="t-small t-muted" style={{ margin: "8px 0" }}>No hay áreas con ese nombre.</p>
        ) : (
          visibles.map((area) => {
            const elegida = valor.includes(area);
            return (
              <label key={area} className="check" style={{ display: "flex", minHeight: 40 }}>
                <input type="checkbox" checked={elegida} disabled={!elegida && lleno} onChange={() => alternar(area)} />
                <span>{area}</span>
              </label>
            );
          })
        )}
      </div>
      <p className="field__help" id={`${id}-help`} role={error ? "alert" : undefined} style={{ margin: "6px 0 0" }}>
        {error && <Icon name="alerta" size={16} />}
        {error ?? help ?? (lleno ? `Llegaste al máximo de ${MAX_AREAS} áreas.` : "Puedes elegir una o varias áreas (hasta 10).")}
      </p>
    </fieldset>
  );
};
