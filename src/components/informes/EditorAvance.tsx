"use client";

// HU-07 · Captura del avance y las observaciones de una recomendación, con guardado por fila.
// D25: si la recomendación tiene metas se escribe el % de cada meta y el total se calcula solo (ponderado por lo que
// aporta cada meta). Sin metas se escribe el total. Siempre enteros de 0 a 100; el backend vuelve a validar y calcular.
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Badge, Progress } from "@/components/ui/Display";
import { TextAreaField, TextField } from "@/components/ui/Field";
import { avanceTotalPorMetas, fechaLegible, leerPorcentaje } from "@/lib/reglas-informe";
import type { AvanceDetalle, AvancePayload } from "@/lib/types";

type Props = {
  avance: AvanceDetalle;
  ocupado: boolean;
  /** Guarda la fila; devuelve true si el servidor aceptó el cambio. */
  guardar: (datos: AvancePayload) => Promise<boolean>;
  /** Avisa a la pantalla si la fila tiene cambios sin guardar (para el aviso al salir). */
  alCambiar: (sucio: boolean) => void;
};

const texto = (valor: number | null) => (valor === null ? "" : String(valor));

export const EditorAvance = ({ avance, ocupado, guardar, alCambiar }: Props) => {
  const conMetas = avance.calculadoPorMetas && avance.metas.length > 0;
  const [porcentaje, setPorcentaje] = useState(texto(avance.porcentaje));
  const [porMeta, setPorMeta] = useState<string[]>(avance.metas.map((m) => texto(m.porcentaje)));
  const [observaciones, setObservaciones] = useState(avance.observaciones ?? "");
  const [error, setError] = useState<string | null>(null);
  const [errorMeta, setErrorMeta] = useState<Record<number, string>>({});
  const [guardado, setGuardado] = useState(false);

  // Cuando el servidor responde, la fila toma sus valores (fuente de verdad).
  const firmaMetas = avance.metas.map((m) => `${m.id}:${texto(m.porcentaje)}`).join("|");
  useEffect(() => {
    setPorcentaje(texto(avance.porcentaje));
    setPorMeta(avance.metas.map((m) => texto(m.porcentaje)));
    setObservaciones(avance.observaciones ?? "");
  }, [avance.porcentaje, avance.observaciones, firmaMetas]);

  const metasSucias = conMetas && porMeta.some((v, i) => v !== texto(avance.metas[i]?.porcentaje ?? null));
  const sucio = (conMetas ? metasSucias : porcentaje !== texto(avance.porcentaje)) || observaciones.trim() !== (avance.observaciones ?? "");
  useEffect(() => alCambiar(sucio), [sucio, alCambiar]);
  // Al desaparecer la fila (p. ej. el informe se envió) deja de contar como pendiente.
  const alCambiarRef = useRef(alCambiar);
  alCambiarRef.current = alCambiar;
  useEffect(() => () => alCambiarRef.current(false), []);

  // Total que se ve mientras se escribe: con metas, el calculado (si todas tienen un número válido).
  const lecturasMetas = porMeta.map((v) => leerPorcentaje(v));
  const metasCompletas = lecturasMetas.every((l) => "valor" in l);
  const lectura = leerPorcentaje(porcentaje);
  const valorValido = conMetas
    ? metasCompletas
      ? avanceTotalPorMetas(avance.metas, lecturasMetas.map((l) => ("valor" in l ? l.valor : 0)))
      : null
    : "valor" in lectura
      ? lectura.valor
      : null;

  const limpiarAvisos = () => {
    setError(null);
    setGuardado(false);
  };

  const onGuardar = async () => {
    if (conMetas) {
      const errores: Record<number, string> = {};
      lecturasMetas.forEach((l, i) => {
        if (!("valor" in l)) errores[i] = l.error;
      });
      setErrorMeta(errores);
      if (Object.keys(errores).length) {
        setError("Escribe el % de avance de cada meta (entero de 0 a 100).");
        return;
      }
      limpiarAvisos();
      const metas = avance.metas.map((m, i) => ({ metaId: m.id, porcentaje: (lecturasMetas[i] as { valor: number }).valor }));
      if (await guardar({ metas, observaciones })) setGuardado(true);
      return;
    }
    if (!("valor" in lectura)) {
      setError(lectura.error);
      return;
    }
    limpiarAvisos();
    if (await guardar({ porcentaje: lectura.valor, observaciones })) setGuardado(true);
  };

  const comparacion = (
    <div className="stack grow" style={{ gap: 6, paddingTop: conMetas ? 0 : 30 }}>
      <span className="t-small t-muted">
        {avance.esperadoAlCorte === null ? "Sin metas que venzan antes del corte" : `El plan comprometía ${avance.esperadoAlCorte}% al corte`}
      </span>
      {valorValido !== null && <Progress value={valorValido} width={200} />}
      {valorValido !== null && avance.esperadoAlCorte !== null && valorValido < avance.esperadoAlCorte && (
        <Badge estado="Pendiente">Por debajo de lo esperado</Badge>
      )}
    </div>
  );

  return (
    <div className="stack" style={{ gap: 12 }}>
      {conMetas ? (
        <fieldset className="stack" style={{ gap: 10, border: 0, margin: 0, padding: 0 }}>
          <legend className="field__label" style={{ marginBottom: 4 }}>Avance de cada meta</legend>
          {avance.metas.map((m, i) => (
            <div key={m.id} className="row row--top row--responsive" style={{ gap: 16 }}>
              <div style={{ width: 160 }}>
                <TextField
                  label={`Meta ${i + 1} (%)`}
                  inputMode="numeric"
                  placeholder="0 a 100"
                  value={porMeta[i] ?? ""}
                  maxLength={3}
                  error={errorMeta[i]}
                  onChange={(e) => {
                    const valor = e.target.value.replace(/[^\d]/g, "");
                    setPorMeta((actual) => actual.map((v, j) => (j === i ? valor : v)));
                    setErrorMeta((actual) => {
                      const copia = { ...actual };
                      delete copia[i];
                      return copia;
                    });
                    limpiarAvisos();
                  }}
                />
              </div>
              <div className="grow" style={{ paddingTop: 30 }}>
                <div>{m.descripcion}</div>
                <div className="t-small t-muted">
                  {m.fechaCompromiso ? `Compromiso: ${fechaLegible(m.fechaCompromiso)}` : "Sin fecha compromiso"}
                  {m.porcentajeEsperado !== null ? ` · ${m.porcentajeEsperado}% esperado` : ""}
                  {` · Pesa ${Math.round(m.peso)}% del total`}
                </div>
              </div>
            </div>
          ))}
          <div className="row row--top row--responsive" style={{ gap: 16 }}>
            <div style={{ width: 160 }}>
              <span className="field__label">Avance total</span>
              <p className="t-medium" style={{ margin: "8px 0 0", fontSize: 24 }} aria-live="polite">
                {valorValido === null ? "—" : `${valorValido} %`}
              </p>
              <span className="t-small t-muted">Se calcula solo</span>
            </div>
            {comparacion}
          </div>
          {error && <p className="field__help t-danger" role="alert" style={{ margin: 0 }}>{error}</p>}
        </fieldset>
      ) : (
        <div className="row row--top row--responsive" style={{ gap: 16 }}>
          <div style={{ width: 200 }}>
            <TextField
              label="% de avance"
              inputMode="numeric"
              placeholder="0 a 100"
              value={porcentaje}
              maxLength={3}
              error={error ?? undefined}
              help={error ? undefined : "Entero de 0 a 100"}
              onChange={(e) => {
                setPorcentaje(e.target.value.replace(/[^\d]/g, ""));
                limpiarAvisos();
              }}
            />
          </div>
          {comparacion}
        </div>
      )}
      <TextAreaField
        label="Observaciones de la coordinación (opcional)"
        placeholder="Describe el avance, lo que falta o por qué hay rezago…"
        value={observaciones}
        maxLength={4000}
        rows={2}
        onChange={(e) => {
          setObservaciones(e.target.value);
          setGuardado(false);
        }}
      />
      <div className="row" style={{ gap: 12 }}>
        <Button variant={sucio ? "primario" : "contorno"} icon="check" disabled={ocupado || !sucio} onClick={() => void onGuardar()}>
          Guardar avance
        </Button>
        {sucio && <span className="t-small t-warning">Cambios sin guardar</span>}
        {guardado && !sucio && <span className="t-small t-success" role="status">Guardado</span>}
      </div>
    </div>
  );
};
