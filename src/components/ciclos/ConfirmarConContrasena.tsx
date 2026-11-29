"use client";

// D17 · Confirmación de acciones delicadas sobre un ciclo (corregir, dar de baja, reactivar): explica lo que va a
// pasar y pide otra vez la contraseña de la Administración. El error del backend (p. ej. contraseña incorrecta) se
// muestra dentro del mismo diálogo para no perder lo escrito.
import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Display";
import { TextField } from "@/components/ui/Field";
import { Icon } from "@/components/ui/Icon";

type Props = {
  titulo: string;
  /** Qué va a pasar, con las consecuencias. */
  children: ReactNode;
  peligro?: boolean;
  confirmarTexto: string;
  /** Si se indica, pide también un motivo (mínimo 10 caracteres). */
  etiquetaMotivo?: string;
  onCancelar: () => void;
  /** Debe lanzar un Error con el mensaje para el usuario si algo falla. */
  onConfirmar: (datos: { contrasena: string; motivo: string }) => Promise<void>;
};

export const ConfirmarConContrasena = ({ titulo, children, peligro, confirmarTexto, etiquetaMotivo, onCancelar, onConfirmar }: Props) => {
  const [contrasena, setContrasena] = useState("");
  const [motivo, setMotivo] = useState("");
  const [error, setError] = useState<string>();
  const [enviando, setEnviando] = useState(false);
  const primerCampo = useRef<HTMLDivElement>(null);
  const tituloId = useId();

  // Al abrir, el foco va al primer campo (motivo o contraseña).
  useEffect(() => {
    primerCampo.current?.querySelector<HTMLElement>("textarea, input")?.focus();
  }, []);

  useEffect(() => {
    const alPresionar = (evento: KeyboardEvent) => evento.key === "Escape" && !enviando && onCancelar();
    window.addEventListener("keydown", alPresionar);
    return () => window.removeEventListener("keydown", alPresionar);
  }, [enviando, onCancelar]);

  const confirmar = async (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault();
    if (etiquetaMotivo && motivo.trim().length < 10) return setError(`Escribe el ${etiquetaMotivo.toLowerCase()} (al menos 10 caracteres).`);
    if (!contrasena) return setError("Escribe tu contraseña para confirmar.");
    setEnviando(true);
    setError(undefined);
    try {
      await onConfirmar({ contrasena, motivo: motivo.trim() });
    } catch (e) {
      setError(e instanceof Error ? e.message : "No pudimos completar la acción. Intenta de nuevo.");
      setContrasena("");
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="overlay" role="presentation" onClick={() => !enviando && onCancelar()}>
      <form className="modal" role="dialog" aria-modal="true" aria-labelledby={tituloId} onClick={(e) => e.stopPropagation()} onSubmit={confirmar} noValidate>
        <span className="modal__icon" style={{ background: peligro ? "var(--color-danger-bg)" : "var(--color-warning-bg)", color: peligro ? "var(--color-danger-text)" : "var(--color-warning-text)" }}>
          <Icon name="alerta" size={28} />
        </span>
        <h2 id={tituloId} className="t-h2">{titulo}</h2>
        <div className="stack t-body" style={{ gap: 8 }}>{children}</div>
        <div ref={primerCampo} className="stack" style={{ gap: 12 }}>
          {etiquetaMotivo && (
            <div className="field">
              <label htmlFor={`${tituloId}-motivo`} className="field__label">{etiquetaMotivo} (obligatorio)</label>
              <div className="field__control field__control--area">
                <textarea id={`${tituloId}-motivo`} value={motivo} maxLength={500} onChange={(e) => setMotivo(e.target.value)} placeholder="Ej. Se registró con la fecha de emisión equivocada." />
              </div>
            </div>
          )}
          <TextField label="Tu contraseña" type="password" autoComplete="current-password" value={contrasena} onChange={(e) => setContrasena(e.target.value)} help="Por seguridad, confirma que eres tú." />
        </div>
        {error && <Alert tipo="error">{error}</Alert>}
        <div className="row" style={{ justifyContent: "flex-end", gap: 12 }}>
          <Button variant="contorno" onClick={onCancelar} disabled={enviando}>Cancelar</Button>
          <Button type="submit" variant={peligro ? "peligro" : "primario"} icon={peligro ? "eliminar" : "check"} disabled={enviando}>{enviando ? "Confirmando…" : confirmarTexto}</Button>
        </div>
      </form>
    </div>
  );
};
