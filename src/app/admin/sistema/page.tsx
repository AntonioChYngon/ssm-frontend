"use client";

// Mejora 10 · Panel técnico del sistema (D21). Solo Administración. El backend revisa cada servicio sin efectos
// secundarios y nunca envía contraseñas, tokens ni rutas; aquí solo se muestran.
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { Alert, Card, DataTable, PageTitle } from "@/components/ui/Display";
import { ApiError, obtenerEstadoSistema } from "@/lib/api";
import type { EstadoServicio, EstadoSistema, NivelEstado } from "@/lib/types";

const NIVEL: Record<NivelEstado, { texto: string; clase: string }> = {
  OK: { texto: "Funcionando", clase: "verde" },
  ADVERTENCIA: { texto: "Revisar", clase: "amarillo" },
  ERROR: { texto: "Falla", clase: "rojo" },
  SIN_CONFIGURAR: { texto: "Sin configurar", clase: "gris" },
};

const GENERAL: Record<EstadoSistema["general"], { tipo: "exito" | "advertencia" | "error"; texto: string }> = {
  OK: { tipo: "exito", texto: "Todos los servicios funcionan." },
  ADVERTENCIA: { tipo: "advertencia", texto: "El sistema funciona, pero hay puntos por revisar." },
  ERROR: { tipo: "error", texto: "Hay al menos un servicio con falla: revisa las tarjetas en rojo." },
};

const fechaHora = (iso: string) => new Intl.DateTimeFormat("es-MX", { dateStyle: "medium", timeStyle: "short", timeZone: "America/Mexico_City" }).format(new Date(iso));

const Nivel = ({ estado }: { estado: NivelEstado }) => (
  // Mismos estilos que el semáforo (D19): color + palabra.
  <span className={`semaforo semaforo--${NIVEL[estado].clase}`}>
    <span className="semaforo__punto" aria-hidden="true" />
    {NIVEL[estado].texto}
  </span>
);

const Dato = ({ titulo, children }: { titulo: string; children: ReactNode }) => (
  <div className="row" style={{ gap: 8, justifyContent: "space-between" }}>
    <span className="t-small t-muted">{titulo}</span>
    <span className="t-small t-medium" style={{ textAlign: "right" }}>{children}</span>
  </div>
);

const Tarjeta = ({ titulo, servicio, children }: { titulo: string; servicio: EstadoServicio; children?: ReactNode }) => (
  <Card title={titulo} actions={<Nivel estado={servicio.estado} />} style={{ gap: 12 }}>
    <p className="t-body" style={{ margin: 0 }}>{servicio.detalle}</p>
    {children}
    {servicio.ms !== undefined && <Dato titulo="Tiempo de respuesta">{servicio.ms} ms</Dato>}
  </Card>
);

const SistemaPage = () => {
  const [datos, setDatos] = useState<EstadoSistema | null>(null);
  const [revisando, setRevisando] = useState(true);
  const [error, setError] = useState<string>();

  const revisar = useCallback(async () => {
    setRevisando(true);
    try {
      setDatos(await obtenerEstadoSistema());
      setError(undefined);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "No se pudo consultar el estado: el backend no responde.");
    } finally {
      setRevisando(false);
    }
  }, []);

  useEffect(() => {
    void revisar();
  }, [revisar]);

  return (
    <>
      <PageTitle
        crumbs={[{ label: "Inicio", href: "/admin/dashboard" }, { label: "Estado del sistema" }]}
        title="Estado del sistema"
        subtitle="Revisión técnica de los servicios del SSM. No muestra contraseñas, tokens ni rutas."
        actions={<Button icon="restablecer" onClick={() => void revisar()} disabled={revisando}>{revisando ? "Revisando…" : "Volver a revisar"}</Button>}
      />
      {error && <Alert tipo="error">{error}</Alert>}
      {!datos && revisando && <p className="t-muted">Revisando los servicios…</p>}
      {datos && (
        <>
          <Alert tipo={GENERAL[datos.general].tipo}>
            {GENERAL[datos.general].texto} Revisado el {fechaHora(datos.revisadoEn)}.
          </Alert>
          <div className="grid-3" aria-busy={revisando}>
            <Tarjeta titulo="Base de datos" servicio={datos.baseDatos}>
              <Dato titulo="Base en uso">{datos.baseDatos.nombre}</Dato>
              {datos.baseDatos.version && <Dato titulo="MariaDB">{datos.baseDatos.version}</Dato>}
            </Tarjeta>
            <Tarjeta titulo="Correo" servicio={datos.correo}>
              <Dato titulo="Tipo">{datos.correo.tipo}</Dato>
            </Tarjeta>
            <Tarjeta titulo="Almacenamiento de evidencias" servicio={datos.almacenamiento}>
              <Dato titulo="Proveedor">{datos.almacenamiento.proveedor}</Dato>
            </Tarjeta>
            <Tarjeta titulo="Conversor a PDF" servicio={datos.conversor}>
              <Dato titulo="Versión">{datos.conversor.version ?? "—"}</Dato>
            </Tarjeta>
            <Tarjeta titulo="Recordatorios automáticos" servicio={datos.recordatorios}>
              <Dato titulo="Hora programada">{String(datos.recordatorios.hora).padStart(2, "0")}:00</Dato>
              {datos.recordatorios.ultima && (
                <>
                  <Dato titulo="Última ejecución">{fechaHora(datos.recordatorios.ultima.fecha)}</Dato>
                  {datos.recordatorios.ultima.ok && (
                    <Dato titulo="Resultado">
                      {datos.recordatorios.ultima.licenciaturas ?? 0} licenciaturas · {datos.recordatorios.ultima.avisosNuevos ?? 0} avisos nuevos
                    </Dato>
                  )}
                </>
              )}
            </Tarjeta>
            <Tarjeta titulo="Copia de seguridad" servicio={datos.respaldo}>
              {datos.respaldo.ultimo ? (
                <>
                  <Dato titulo="Último respaldo">{fechaHora(datos.respaldo.ultimo.fecha)}</Dato>
                  <Dato titulo="Base · tamaño">{datos.respaldo.ultimo.base} · {datos.respaldo.ultimo.megabytes} MB</Dato>
                </>
              ) : (
                <p className="t-small t-muted" style={{ margin: 0 }}>En el servidor, dentro de ssm-backend: <code>npm run respaldo</code></p>
              )}
            </Tarjeta>
          </div>
          <Card title="Correos fallidos" subtitle="Avisos cuyo correo no se pudo enviar. El aviso dentro del sistema sí le llegó a cada persona." actions={<Nivel estado={datos.correosFallidos.estado} />}>
            <p className="t-body" style={{ margin: 0 }}>
              {datos.correosFallidos.detalle} En total: {datos.correosFallidos.total}.
            </p>
            {datos.correosFallidos.recientes.length > 0 && (
              <DataTable<EstadoSistema["correosFallidos"]["recientes"][number]>
                caption="Últimos correos fallidos"
                rows={datos.correosFallidos.recientes}
                rowKey={(f) => `${f.fecha}-${f.destinatario}-${f.tipo}`}
                columns={[
                  { header: "Fecha", width: 190, render: (f) => fechaHora(f.fecha) },
                  { header: "Aviso", render: (f) => <><div className="t-medium">{f.titulo}</div><div className="t-small t-muted">{f.tipo}</div></> },
                  { header: "Destinatario", width: 220, render: (f) => f.destinatario },
                ]}
              />
            )}
          </Card>
          <Card title="Versión">
            <div className="grid-2" style={{ gap: 8 }}>
              <Dato titulo="Backend">{datos.version.backend}{datos.version.commit ? ` (${datos.version.commit})` : ""}</Dato>
              <Dato titulo="Node.js">{datos.version.node}</Dato>
              <Dato titulo="Entorno">{datos.version.entorno}</Dato>
              <Dato titulo="En marcha desde">{fechaHora(datos.version.activoDesde)}</Dato>
            </div>
          </Card>
        </>
      )}
    </>
  );
};

export default SistemaPage;
