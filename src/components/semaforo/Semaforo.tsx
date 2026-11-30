// D19 · Semáforo de riesgo. El color nunca va solo: siempre lleva su palabra (y el motivo como texto o al pasar el
// cursor), para quien no distingue colores o usa lector de pantalla. Las reglas viven en el backend (common/semaforo.ts).
import type { ColorSemaforo, ConteoSemaforo, Semaforo } from "@/lib/types";

export const ETIQUETA_SEMAFORO: Record<ColorSemaforo, string> = {
  ROJO: "Atrasada",
  AMARILLO: "En riesgo",
  VERDE: "En tiempo",
  GRIS: "Sin datos",
};

/** Orden de lectura: lo urgente primero. */
export const COLORES_SEMAFORO: readonly ColorSemaforo[] = ["ROJO", "AMARILLO", "VERDE", "GRIS"];

const clase = (color: ColorSemaforo) => `semaforo semaforo--${color.toLowerCase()}`;

/** Color + palabra; con `detalle` muestra además el motivo debajo. */
export const SemaforoChip = ({ semaforo, detalle = false }: { semaforo: Semaforo; detalle?: boolean }) => {
  const etiqueta = semaforo.motivo === "Cumplida" ? "Cumplida" : ETIQUETA_SEMAFORO[semaforo.color];
  return (
    <span className="stack" style={{ gap: 2 }}>
      <span className={clase(semaforo.color)} title={semaforo.motivo} aria-label={`Semáforo: ${etiqueta}. ${semaforo.motivo}`}>
        <span className="semaforo__punto" aria-hidden="true" />
        {etiqueta}
      </span>
      {detalle && <span className="t-small t-muted">{semaforo.motivo}</span>}
    </span>
  );
};

/** Cuántas recomendaciones hay de cada color. Con `soloConDatos` oculta los colores en cero. */
export const ConteoSemaforos = ({ conteo, soloConDatos = false }: { conteo: ConteoSemaforo; soloConDatos?: boolean }) => {
  const colores = COLORES_SEMAFORO.filter((c) => !soloConDatos || conteo[c] > 0);
  if (colores.length === 0) return <span className="t-small t-muted">Sin recomendaciones con seguimiento</span>;
  return (
    <span className="row row--wrap" style={{ gap: 8 }} role="list" aria-label="Recomendaciones por color del semáforo">
      {colores.map((c) => (
        <span key={c} role="listitem" className={clase(c)} title={ETIQUETA_SEMAFORO[c]}>
          <span className="semaforo__punto" aria-hidden="true" />
          <span className="t-medium" style={{ fontVariantNumeric: "tabular-nums" }}>{conteo[c]}</span> {ETIQUETA_SEMAFORO[c].toLowerCase()}
        </span>
      ))}
    </span>
  );
};
