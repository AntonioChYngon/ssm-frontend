"use client";

// Mejora 5 · Calendario y línea del tiempo del ciclo (D20). Una sola pantalla para Administración y coordinación:
// el backend decide qué licenciaturas ve cada cuenta y a qué pantalla lleva cada evento.
// - Mes: cuadrícula de lunes a domingo; al elegir un día se listan sus eventos debajo.
// - Agenda: de 30 días atrás a 6 meses adelante, agrupada por día ("Próximos eventos").
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { SelectorLicenciaturas, useLicenciaturasEnUrl } from "@/components/filtros/SelectorLicenciaturas";
import { Button } from "@/components/ui/Button";
import { Alert, Card, EmptyState } from "@/components/ui/Display";
import { TextField } from "@/components/ui/Field";
import { Icon } from "@/components/ui/Icon";
import { ApiError, obtenerCalendario } from "@/lib/api";
import type { Calendario, EstadoEventoCalendario, EventoCalendario, TipoEventoCalendario } from "@/lib/types";

const TIPOS: { tipo: TipoEventoCalendario; etiqueta: string }[] = [
  { tipo: "META", etiqueta: "Metas" },
  { tipo: "CUMPLIMIENTO", etiqueta: "Fechas de cumplimiento" },
  { tipo: "ENTREGA", etiqueta: "Entregas semestrales" },
  { tipo: "RECORDATORIO", etiqueta: "Recordatorios enviados" },
  { tipo: "CICLO", etiqueta: "Inicio y fin del ciclo" },
];
const ETIQUETA_TIPO = Object.fromEntries(TIPOS.map((t) => [t.tipo, t.etiqueta])) as Record<TipoEventoCalendario, string>;

const ESTADOS: Record<EstadoEventoCalendario, string> = {
  VENCIDA: "Vencida",
  PENDIENTE: "Pendiente",
  ENTREGADA: "Entregada",
  CUMPLIDA: "Cumplida",
  INFORMATIVO: "Aviso",
};

const DIAS_SEMANA = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
const MAXIMO_POR_DIA = 3;

const DIA_MS = 86_400_000;
const sumarDias = (fecha: string, dias: number) => new Date(Date.parse(`${fecha}T00:00:00Z`) + dias * DIA_MS).toISOString().slice(0, 10);
const hoyLocal = () => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Mexico_City" }).format(new Date());
const nombreMes = (mes: string) => new Intl.DateTimeFormat("es-MX", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${mes}-01T00:00:00Z`));
const fechaLarga = (fecha: string) =>
  new Intl.DateTimeFormat("es-MX", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${fecha}T00:00:00Z`));
const cambiarMes = (mes: string, delta: number) => {
  const [anio, m] = mes.split("-").map(Number);
  const fecha = new Date(Date.UTC(anio!, m! - 1 + delta, 1));
  return fecha.toISOString().slice(0, 7);
};

/** Días visibles de la cuadrícula de un mes: del lunes de la primera semana al domingo de la última. */
const diasDelMes = (mes: string) => {
  const primero = `${mes}-01`;
  const desfase = (new Date(`${primero}T00:00:00Z`).getUTCDay() + 6) % 7;
  const inicio = sumarDias(primero, -desfase);
  const ultimo = sumarDias(`${cambiarMes(mes, 1)}-01`, -1);
  const fin = sumarDias(ultimo, (7 - ((new Date(`${ultimo}T00:00:00Z`).getUTCDay() + 6) % 7) - 1) % 7);
  const dias: string[] = [];
  for (let d = inicio; d <= fin; d = sumarDias(d, 1)) dias.push(d);
  return dias;
};

const agruparPorDia = (eventos: readonly EventoCalendario[]) => {
  const grupos = new Map<string, EventoCalendario[]>();
  for (const e of eventos) grupos.set(e.fecha, [...(grupos.get(e.fecha) ?? []), e]);
  return grupos;
};

const EventoFila = ({ evento, mostrarLicenciatura }: { evento: EventoCalendario; mostrarLicenciatura: boolean }) => (
  <li className={`evento-cal evento-cal--${evento.estado.toLowerCase()}`}>
    <span className="evento-cal__estado">{ESTADOS[evento.estado]}</span>
    <div className="grow stack" style={{ gap: 2 }}>
      <Link href={evento.enlace} className="t-medium evento-cal__titulo">{evento.titulo}</Link>
      <span className="t-small t-muted">
        {ETIQUETA_TIPO[evento.tipo]}
        {mostrarLicenciatura ? ` · ${evento.licenciatura}` : ""} · Ciclo {evento.ciclo}
        {evento.area ? ` · ${evento.area}` : ""}
      </span>
      <span className="t-small">{evento.detalle}</span>
    </div>
  </li>
);

const ListaDelDia = ({ fecha, eventos, hoy, mostrarLicenciatura }: { fecha: string; eventos: EventoCalendario[]; hoy: string; mostrarLicenciatura: boolean }) => (
  <section className="stack" style={{ gap: 8 }} aria-label={fechaLarga(fecha)}>
    <h3 className="t-h3" style={{ margin: 0 }}>
      {fechaLarga(fecha)}
      {fecha === hoy && <span className="evento-cal__hoy">Hoy</span>}
    </h3>
    <ul className="stack" style={{ gap: 8, margin: 0, padding: 0, listStyle: "none" }}>
      {eventos.map((e) => <EventoFila key={e.id} evento={e} mostrarLicenciatura={mostrarLicenciatura} />)}
    </ul>
  </section>
);

export const VistaCalendario = ({ esAdmin }: { esAdmin: boolean }) => {
  const hoy = useMemo(hoyLocal, []);
  const [vista, setVista] = useState<"mes" | "agenda">("mes");
  const [mes, setMes] = useState(hoy.slice(0, 7));
  const [diaElegido, setDiaElegido] = useState(hoy);
  const [tipos, setTipos] = useState<TipoEventoCalendario[]>(TIPOS.map((t) => t.tipo));
  const [soloVencidos, setSoloVencidos] = useState(false);
  const [cicloId, setCicloId] = useState("");
  const [area, setArea] = useState("");
  const [areaConsulta, setAreaConsulta] = useState("");
  const [datos, setDatos] = useState<Calendario | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string>();
  const licenciaturas = useLicenciaturasEnUrl();

  // El área se escribe a mano: se consulta 400 ms después de dejar de escribir.
  useEffect(() => {
    const espera = window.setTimeout(() => setAreaConsulta(area.trim()), 400);
    return () => window.clearTimeout(espera);
  }, [area]);

  const dias = useMemo(() => diasDelMes(mes), [mes]);
  const rango = vista === "mes" ? { desde: dias[0]!, hasta: dias[dias.length - 1]! } : { desde: sumarDias(hoy, -30), hasta: sumarDias(hoy, 180) };

  useEffect(() => {
    if (!licenciaturas.listo) return;
    if (tipos.length === 0) {
      setDatos((anterior) => (anterior ? { ...anterior, eventos: [] } : anterior));
      setCargando(false);
      return;
    }
    let vigente = true;
    setCargando(true);
    obtenerCalendario({
      ...rango,
      licenciaturaIds: esAdmin ? licenciaturas.parametro : undefined,
      cicloId: cicloId || undefined,
      area: areaConsulta || undefined,
      tipos: tipos.length === TIPOS.length ? undefined : tipos.join(","),
    })
      .then((respuesta) => {
        if (!vigente) return;
        setDatos(respuesta);
        setError(undefined);
      })
      .catch((e) => vigente && setError(e instanceof ApiError ? e.message : "No pudimos cargar el calendario."))
      .finally(() => vigente && setCargando(false));
    return () => {
      vigente = false;
    };
    // rango se deriva de vista, mes y hoy.
  }, [vista, mes, hoy, tipos, cicloId, areaConsulta, esAdmin, licenciaturas.listo, licenciaturas.parametro]);

  const eventos = useMemo(() => (datos?.eventos ?? []).filter((e) => !soloVencidos || e.estado === "VENCIDA"), [datos, soloVencidos]);
  const porDia = useMemo(() => agruparPorDia(eventos), [eventos]);
  const mostrarLicenciatura = esAdmin;

  const alternarTipo = (tipo: TipoEventoCalendario) => setTipos((actuales) => (actuales.includes(tipo) ? actuales.filter((t) => t !== tipo) : [...actuales, tipo]));
  const irAlMes = (delta: number) => {
    const nuevo = delta === 0 ? hoy.slice(0, 7) : cambiarMes(mes, delta);
    setMes(nuevo);
    setDiaElegido(delta === 0 ? hoy : `${nuevo}-01`);
  };

  return (
    <div className="stack" style={{ gap: 16 }}>
      <Card style={{ gap: 16 }}>
        <div className="row row--wrap" style={{ gap: 12 }}>
          <div className="row" role="group" aria-label="Vista" style={{ gap: 8 }}>
            <button type="button" className="chip" aria-pressed={vista === "mes"} onClick={() => setVista("mes")}>Mes</button>
            <button type="button" className="chip" aria-pressed={vista === "agenda"} onClick={() => setVista("agenda")}>Próximos eventos</button>
          </div>
          {vista === "mes" && (
            <div className="row" style={{ gap: 8 }}>
              <Button variant="contorno" icon="flecha-izquierda" onClick={() => irAlMes(-1)} aria-label="Mes anterior">Anterior</Button>
              <Button variant="contorno" onClick={() => irAlMes(0)}>Hoy</Button>
              <Button variant="contorno" icon="chevron-derecha" onClick={() => irAlMes(1)} aria-label="Mes siguiente">Siguiente</Button>
              <span className="t-h3" style={{ textTransform: "capitalize" }} aria-live="polite">{nombreMes(mes)}</span>
            </div>
          )}
        </div>
        <div className="row row--wrap" style={{ gap: 8 }} role="group" aria-label="Tipos de evento">
          {TIPOS.map((t) => (
            <button key={t.tipo} type="button" className="chip" aria-pressed={tipos.includes(t.tipo)} onClick={() => alternarTipo(t.tipo)}>{t.etiqueta}</button>
          ))}
          <button type="button" className="chip" aria-pressed={soloVencidos} onClick={() => setSoloVencidos((v) => !v)}>Solo vencidos</button>
        </div>
        <div className="row row--wrap row--top" style={{ gap: 16 }}>
          {esAdmin && <SelectorLicenciaturas seleccion={licenciaturas.ids} alCambiar={licenciaturas.cambiar} />}
          <div className="field" style={{ minWidth: 220 }}>
            <label className="field__label" htmlFor="calendario-ciclo">Ciclo</label>
            <div className="field__control">
              <select id="calendario-ciclo" value={cicloId} onChange={(e) => setCicloId(e.target.value)}>
                <option value="">Todos los ciclos del periodo</option>
                {(datos?.ciclos ?? []).map((c) => (
                  <option key={c.id} value={c.id}>{esAdmin ? `${c.licenciatura} · ${c.nombre}` : c.nombre}</option>
                ))}
              </select>
              <span className="field__icon" aria-hidden><Icon name="chevron-abajo" size={20} /></span>
            </div>
          </div>
          <div style={{ minWidth: 240 }}>
            <TextField label="Área responsable" value={area} onChange={(e) => setArea(e.target.value)} list="calendario-areas" placeholder="Ej. Secretaría Académica" />
            <datalist id="calendario-areas">
              {(datos?.areas ?? []).map((a) => <option key={a} value={a} />)}
            </datalist>
          </div>
        </div>
      </Card>

      {error && <Alert tipo="error">{error}</Alert>}

      {vista === "mes" ? (
        <>
          <div className="calendario" aria-busy={cargando}>
            {DIAS_SEMANA.map((d) => <div key={d} className="calendario__encabezado" aria-hidden="true">{d}</div>)}
            {dias.map((dia) => {
              const delDia = porDia.get(dia) ?? [];
              const fuera = !dia.startsWith(mes);
              return (
                <button
                  key={dia}
                  type="button"
                  className={`calendario__dia${fuera ? " calendario__dia--fuera" : ""}${dia === hoy ? " calendario__dia--hoy" : ""}`}
                  aria-pressed={dia === diaElegido}
                  aria-label={`${fechaLarga(dia)}: ${delDia.length ? `${delDia.length} ${delDia.length === 1 ? "evento" : "eventos"}` : "sin eventos"}`}
                  onClick={() => setDiaElegido(dia)}
                >
                  <span className="calendario__numero">{Number(dia.slice(8))}</span>
                  {delDia.slice(0, MAXIMO_POR_DIA).map((e) => (
                    <span key={e.id} className={`calendario__evento evento-cal--${e.estado.toLowerCase()}`}>{e.numero ? `R${e.numero} · ` : ""}{ETIQUETA_TIPO[e.tipo]}</span>
                  ))}
                  {delDia.length > MAXIMO_POR_DIA && <span className="t-small t-muted">+{delDia.length - MAXIMO_POR_DIA} más</span>}
                </button>
              );
            })}
          </div>
          <Card>
            {(porDia.get(diaElegido) ?? []).length === 0 ? (
              <p className="t-muted" style={{ margin: 0 }}>{cargando ? "Cargando…" : `Sin eventos el ${fechaLarga(diaElegido)}.`}</p>
            ) : (
              <ListaDelDia fecha={diaElegido} eventos={porDia.get(diaElegido)!} hoy={hoy} mostrarLicenciatura={mostrarLicenciatura} />
            )}
          </Card>
        </>
      ) : (
        <Card title="Próximos eventos" subtitle="De 30 días atrás a 6 meses adelante. Cada evento lleva a la pantalla donde se atiende.">
          {cargando && !datos ? (
            <p className="t-muted" style={{ margin: 0 }}>Cargando…</p>
          ) : eventos.length === 0 ? (
            <EmptyState icon="calendario" titulo="Sin eventos" mensaje="No hay eventos con estos filtros en el periodo." />
          ) : (
            <div className="stack" style={{ gap: 24 }}>
              {[...porDia.entries()].map(([fecha, delDia]) => (
                <ListaDelDia key={fecha} fecha={fecha} eventos={delDia} hoy={hoy} mostrarLicenciatura={mostrarLicenciatura} />
              ))}
            </div>
          )}
        </Card>
      )}
    </div>
  );
};
