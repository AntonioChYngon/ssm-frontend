// Contrato de datos compartido con ssm-backend (mismos nombres que los DTO de NestJS).
// Si cambias algo aquí, actualiza también ssm-backend/src/common/enums.ts y los DTO.

export type Rol = "ADMINISTRADOR" | "CAPTURA" | "AUXILIAR";
export type EstadoEvidencia = "SUBIENDO" | "CONVIRTIENDO" | "LISTO" | "ERROR";
export type TipoNotificacion = "VENCIMIENTO" | "META" | "DEVOLUCION" | "PLAN";

export type EstadoBadge = "Completado" | "Validado" | "Pendiente" | "En revisión" | "En validación" | "Devuelto" | "Vencido" | "Borrador" | "Nuevo";

/** Estados del Plan de Mejora: mismos códigos que version_plan.estado (CHECK ck_plan_estado). */
export type EstadoPlan = "BORRADOR" | "EN_REVISION" | "APROBADO" | "DEVUELTO";

export const ESTADO_PLAN_BADGE: Record<EstadoPlan, EstadoBadge> = {
  BORRADOR: "Borrador",
  EN_REVISION: "En validación",
  APROBADO: "Validado",
  DEVUELTO: "Devuelto",
};

export const ROL_LABEL: Record<Rol, string> = {
  ADMINISTRADOR: "Administrador",
  CAPTURA: "Captura",
  AUXILIAR: "Auxiliar",
};

export type Usuario = {
  id: string;
  nombre: string;
  correo: string;
  rol: Rol;
  licenciatura: string | null;
  /** Coordinación asignada (null para el Administrador). */
  coordinacion?: string | null;
  activo: boolean;
  /** La cuenta usa una contraseña temporal: debe cambiarla antes de entrar al sistema. */
  debeCambiarContrasena?: boolean;
  /** Fecha de alta en el sistema (ISO 8601); viene de GET /auth/me. */
  creadoEn?: string;
  /** Solo en el listado de usuarios del Administrador. */
  ultimoAcceso?: string;
};

/** HU-04 · GET /planes. Una fila por ciclo con su versión más reciente. */
export type PlanResumen = {
  id: string;
  cicloId: string;
  licenciatura: string;
  organismo: string;
  ciclo: string;
  recomendaciones: number;
  avance: number;
  estado: EstadoPlan;
  actualizado: string;
};

/** Meta de una recomendación. fechaCompromiso y porcentajeEsperado se llenan en la Configuración de Metas. */
export type MetaPlan = {
  id: string;
  descripcion: string;
  /** AAAA-MM-DD */
  fechaCompromiso: string | null;
  porcentajeEsperado: number | null;
};

/** Recomendación del plan, en el orden de captura: Categoría, Indicador, Recomendación, Acciones, Metas, Área, Fecha. */
/** D19 · Semáforo de riesgo (contrato: src/common/semaforo.ts en el backend). */
export type ColorSemaforo = "VERDE" | "AMARILLO" | "ROJO" | "GRIS";
export type Semaforo = {
  color: ColorSemaforo;
  /** Explicación corta: "Faltan 12 días…", "15 puntos debajo de lo esperado (50 %)". */
  motivo: string;
  esperado: number | null;
  avance: number | null;
  diasRestantes: number | null;
};
export type ConteoSemaforo = Record<ColorSemaforo, number>;
export type RecomendacionEnRiesgo = { numero: number; recomendacion: string; color: ColorSemaforo; motivo: string };

export type RecomendacionPlan = {
  id: string;
  numero: number;
  categoriaId: string;
  categoria: string;
  indicador: string;
  descripcion: string;
  /** Acciones para atender la recomendación */
  acciones: string[];
  metas: MetaPlan[];
  /** D24: áreas en el orden elegido. Opcional: el modo demostración usa solo areaResponsable. */
  areasResponsables?: string[];
  /** Las mismas áreas unidas con "; ". */
  areaResponsable: string | null;
  /** AAAA-MM-DD */
  fechaCumplimiento: string | null;
  /** Observación del Administrador en la última devolución. */
  observacion: string | null;
  /** D19: solo en planes validados (null antes). Opcional: el modo demostración no lo calcula. */
  semaforo?: Semaforo | null;
};

export type RevisionResumen = {
  id?: string;
  decision: "APROBADO" | "DEVUELTO";
  comentario: string | null;
  revisor: string;
  fecha: string;
  observaciones?: Array<{ recomendacionId: string | null; comentario: string }>;
};

/** HU-04 · GET /planes/:id */
export type PlanDetalle = PlanResumen & {
  vigenciaInicio: string;
  vigenciaFin: string;
  /** true en BORRADOR o DEVUELTO */
  editable: boolean;
  /** Primera fecha permitida para configurar metas; debe ser superada, no igualada. */
  fechaMinimaMeta?: string;
  recomendacionesDetalle: RecomendacionPlan[];
  ultimaRevision: RevisionResumen | null;
  revisiones?: RevisionResumen[];
};

export type CicloResumen = {
  id: string;
  /** HU-18: p. ej. "2024-2029". */
  nombre: string;
  licenciatura: string;
  organismo: string;
  vigenciaInicio: string;
  vigenciaFin: string;
  /** false cuando ya pasó la fecha de fin: la captura queda bloqueada y se muestra `mensaje`. */
  activo: boolean;
  mensaje: string | null;
};

/** HU-04 · GET /planes/mio (plan null si aún no se captura nada en el ciclo vigente) */
export type MiPlan = { ciclo: CicloResumen; plan: PlanDetalle | null };

/** Meta con su avance real (seguimiento). */
export type Meta = {
  id: string;
  recomendacionId: string;
  descripcion: string;
  fechaCompromiso: string;
  porcentajeEsperado: number;
  porcentajeReal: number;
};

/** HU-07 · Archivo en la cola de subida de la pantalla del informe (estado local, no viene del servidor). */
export type SubidaEvidencia = {
  id: string;
  recomendacionId: string;
  nombreOriginal: string;
  tamano: string;
  estado: EstadoEvidencia;
  progreso: number;
  subidoEn?: string;
  mensajeError?: string;
};

// ---------------------------------------------------------------------------
// Bloque Informe de Seguimiento (HU-07, HU-08, HU-11). Debe coincidir con ssm-backend/src/modules/informes/contrato.ts.
// ---------------------------------------------------------------------------

/** Mismos códigos que version_informe.estado. */
export type EstadoInforme = "BORRADOR" | "EN_REVISION" | "APROBADO" | "DEVUELTO";

export const ESTADO_INFORME_BADGE: Record<EstadoInforme, EstadoBadge> = {
  BORRADOR: "Borrador",
  EN_REVISION: "En revisión",
  APROBADO: "Validado",
  DEVUELTO: "Devuelto",
};

/** Por qué la coordinación no puede editar. Lo calcula solo el backend. */
export type BloqueoInforme = "CICLO_CERRADO" | "EN_REVISION" | "APROBADO";

/** GET /informes. id = version_informe_id. */
export type InformeResumen = {
  id: string;
  informeId: string;
  cicloId: string;
  licenciaturaId: string;
  licenciatura: string;
  ciclo: string;
  /** Semestre: "2027-1". */
  periodo: string;
  /** D26: 1 = informe del semestre; 2, 3… = informes de seguimiento (opcional en el modo demostración). */
  numero?: number;
  /** "2027-1" o "2027-1 · Seguimiento 2". */
  titulo?: string;
  /** D26: true en los informes de seguimiento (solo traen las recomendaciones pendientes). */
  soloPendientes?: boolean;
  fechaInicio: string;
  fechaFin: string;
  fechaCorte: string;
  estado: EstadoInforme;
  /** ISO 8601 */
  enviadoEn: string | null;
  aprobadoEn: string | null;
  recomendaciones: number;
  conAvance: number;
  evidencias: number;
};

export type EvidenciaInforme = {
  id: string;
  origen: "ARCHIVO" | "URL";
  nombre: string;
  /** Bytes del PDF; null en enlaces. */
  tamano: number | null;
  /**
   * externo = true: URL que se abre directo en una pestaña nueva (enlace o Drive).
   * externo = false: ruta del API (/evidencias/:id/archivo) que se descarga con la sesión y se abre como blob:.
   */
  enlace: string;
  externo: boolean;
  cargadaPor: string;
  /** ISO 8601 */
  cargadaEn: string;
};

export type MetaInforme = {
  id: string;
  descripcion: string;
  fechaCompromiso: string | null;
  porcentajeEsperado: number | null;
  /** D25: % de avance de la meta en este informe (null = sin capturar). */
  porcentaje: number | null;
  /** D25: cuánto pesa en el avance total (los pesos de una recomendación suman 100). */
  peso: number;
};

export type AvanceDetalle = {
  recomendacionId: string;
  numero: number;
  categoria: string;
  indicador: string;
  recomendacion: string;
  fechaCumplimiento: string | null;
  metas: MetaInforme[];
  /** Mayor % esperado de las metas que vencen hasta el corte (null si ninguna). */
  esperadoAlCorte: number | null;
  /** null = aún no se captura. Con metas lo calcula el sistema (D25). */
  porcentaje: number | null;
  /** D25: true si la recomendación tiene metas: se captura el % de cada meta y el total se calcula. */
  calculadoPorMetas: boolean;
  observaciones: string | null;
  /** true al 100 %: necesita al menos una evidencia para enviar. */
  evidenciaObligatoria: boolean;
  /** Observación del Administrador en la última devolución o reapertura. */
  observacionRevision: string | null;
  evidencias: EvidenciaInforme[];
  /** D19: riesgo con el % y las evidencias de este informe. Opcional: el modo demostración no lo calcula. */
  semaforo?: Semaforo;
};

/** GET /informes/:id (y respuesta de toda acción que modifica el informe). */
export type InformeDetalle = InformeResumen & {
  organismo: string;
  vigenciaInicio: string;
  vigenciaFin: string;
  editable: boolean;
  bloqueo: BloqueoInforme | null;
  avances: AvanceDetalle[];
  ultimaRevision: RevisionResumen | null;
  revisiones: RevisionResumen[];
};

export type PeriodoActual = { nombre: string; fechaInicio: string; fechaFin: string; fechaCorte: string };

/** GET /informes/mio */
export type MiInforme = {
  ciclo: CicloResumen;
  /** Semestre en curso (null si hoy está fuera de la vigencia). */
  periodo: PeriodoActual | null;
  /** Sin plan aprobado no se puede iniciar el informe. */
  planAprobado: boolean;
  /** Informe más reciente del semestre en curso: el del semestre o su último de seguimiento (null si aún no se inicia). */
  informe: InformeDetalle | null;
  /** Los demás informes del ciclo (también los anteriores del mismo semestre), del más reciente al más antiguo. */
  anteriores: InformeResumen[];
  /** D26: si ya se puede iniciar un informe de seguimiento de las recomendaciones pendientes. */
  seguimiento?: { disponible: boolean; pendientes: number; motivo: string | null };
};

/** HU-07 · PUT /informes/:id/avances/:recomendacionId */
/** D25: con metas se manda el % de cada una (el total lo calcula el sistema); sin metas, el total. */
export type AvancePayload = { porcentaje?: number; metas?: Array<{ metaId: string; porcentaje: number }>; observaciones?: string };
/** HU-07 · POST /informes/:id/avances/:recomendacionId/enlaces */
export type EnlacePayload = { url: string; nombre?: string };

/** HU-08 · POST /informes/:id/devolver y /reabrir */
export type DevolverInformePayload = { motivo: string; observaciones?: Array<{ recomendacionId: string; comentario: string }> };

export type FiltrosInformes = {
  estado?: EstadoInforme;
  licenciaturaId?: string;
  /** HU-13: ids separados por coma. */
  licenciaturaIds?: string;
  cicloId?: string;
  periodo?: string;
};

export type Notificacion = {
  id: string;
  tipo: TipoNotificacion;
  titulo: string;
  descripcion: string;
  fecha: string;
  leida: boolean;
  enlace: string;
};

/** HU-03 · Área de la bitácora (filtro "Tipo de acción"). */
export type AreaBitacora = "SESIONES" | "CUENTAS" | "PLAN" | "INFORME" | "CICLOS";

/** HU-03 · GET /auditoria y GET /auditoria/recomendaciones/:id (debe coincidir con ssm-backend/src/modules/auditoria/bitacora.ts). */
export type EventoAuditoria = {
  id: string;
  /** ISO 8601 */
  fecha: string;
  usuario: { id: string; nombre: string; correo: string };
  rol: string;
  tipo: TipoActividad;
  accion: string;
  entidad: string;
  entidadId: string;
  campo: string;
  anterior: string | null;
  nuevo: string | null;
  /** "Economía · Recomendación: …" (null si lo modificado ya no existe). */
  contexto: string | null;
  licenciatura: string | null;
};

export type PaginaBitacora = { total: number; pagina: number; limite: number; eventos: EventoAuditoria[] };

export type FiltrosBitacora = {
  rol?: Rol;
  area?: AreaBitacora;
  /** AAAA-MM-DD */
  desde?: string;
  hasta?: string;
  q?: string;
  /** HU-13: ids separados por coma. */
  licenciaturaIds?: string;
  pagina?: number;
  limite?: number;
};

export type Incumplimiento = {
  id: string;
  licenciaturaId: string;
  licenciatura: string;
  ciclo: string;
  recomendacionId: string;
  numeroRecomendacion: number;
  indicador: string;
  recomendacion: string;
  metaId: string | null;
  meta: string;
  fechaCompromiso: string | null;
  porcentajeMeta: number | null;
  esperado: number;
  real: number;
  brecha: number;
};

export type AtencionLicenciatura = { licenciaturaId: string; licenciatura: string; atendidas: number; enProceso: number; sinAtender: number };

export type Sesion = { usuario: Usuario; token: string };

// ---------------------------------------------------------------------------
// Contratos de las historias en curso. Deben coincidir con los DTO del backend:
// ssm-backend/src/modules/{usuarios,planes,reportes}/*.module.ts
// Si cambias uno, cambia el otro en el mismo PR y avisa al equipo.
// ---------------------------------------------------------------------------

/** HU-02 · POST /usuarios */
export type CrearUsuarioPayload = {
  nombre: string;
  apellido: string;
  correo: string;
  rol: Exclude<Rol, "ADMINISTRADOR">;
  coordinacionId: string;
};

/** HU-02 · PATCH /usuarios/:id/asignacion */
export type CambiarAsignacionPayload = { rol: Exclude<Rol, "ADMINISTRADOR">; coordinacionId: string };

/** HU-02 · GET /usuarios/coordinaciones */
export type CoordinacionOpcion = {
  id: string;
  nombre: string;
  licenciaturaId: string;
  licenciatura: string;
};

/** HU-04 · GET /catalogos */
export type ItemCatalogo = { id: string; nombre: string };
export type Catalogos = { categorias: ItemCatalogo[]; areas: ItemCatalogo[]; organismos: ItemCatalogo[]; licenciaturas: ItemCatalogo[] };

/** HU-18 · GET /ciclos (Administrador): ciclos de cada licenciatura con su carpeta y el estado de su plan. */
export type CicloAdministracion = {
  id: string;
  nombre: string;
  licenciatura: ItemCatalogo;
  organismo: ItemCatalogo;
  /** AAAA-MM-DD */
  fechaEmision: string;
  vigenciaInicio: string;
  vigenciaFin: string;
  /** BAJA (D17): dado de baja por la Administración; conserva sus datos y se puede reactivar. */
  estado: "VIGENTE" | "CERRADO" | "HISTORICO" | "BAJA";
  activo: boolean;
  referenciaConstancia: string | null;
  carpeta: { ruta: string; url: string | null } | null;
  plan: { versionId: string; numero: number; estado: EstadoPlan; recomendaciones: number } | null;
};

/** HU-18 · POST /ciclos y PATCH /ciclos/:id. Sin nombre, el backend usa "AAAA-AAAA". */
export type CicloPayload = {
  licenciaturaId: string;
  organismoId: string;
  nombre?: string;
  fechaEmision: string;
  vigenciaInicio: string;
  vigenciaFin: string;
  referenciaConstancia?: string;
};

/**
 * HU-04 · Guardar borrador: POST /ciclos/:cicloId/plan/recomendaciones (nueva) · PUT /recomendaciones/:id (existente).
 * Obligatorios en borrador: categoriaId, indicador y descripcion. Los demás se exigen al enviar a validación.
 */
/** Meta capturada en la pantalla del plan. */
export type MetaPayload = { descripcion: string; fechaCompromiso: string | null; porcentajeEsperado: number | null };

export type RecomendacionPayload = {
  categoriaId: string;
  /** Texto abierto */
  indicador: string;
  descripcion: string;
  /** Acciones para atender la recomendación */
  acciones?: string[];
  /** HU-04/HU-12: fecha y % se pueden capturar aquí o después en Metas (null = sin configurar). */
  metas?: MetaPayload[];
  /** D24: una o varias áreas del catálogo (máximo 10). */
  areasResponsables?: string[];
  /** AAAA-MM-DD, dentro de la vigencia del ciclo */
  fechaCumplimiento?: string;
};

/** HU-12 · PUT /recomendaciones/:id/metas (Configuración de Metas). Sin id = meta nueva. */
export type GuardarMetasPayload = {
  metas: { id?: string; descripcion: string; fechaCompromiso: string; porcentajeEsperado: number }[];
};

/** HU-05 · POST /planes/:id/devolver */
export type DevolverPlanPayload = { motivo: string; observaciones: { recomendacionId: string; comentario: string }[] };

// HU-15 · GET /reportes/atencion?licenciaturaIds=1,2 → AtencionLicenciatura[] (definido arriba)

/** Mi perfil · GET /auth/actividad: últimos movimientos de la propia cuenta. */
export type TipoActividad = "SESION" | "SEGURIDAD" | "PLAN" | "CUENTAS" | "CICLOS" | "OTRO";
export type Actividad = { id: string; tipo: TipoActividad; descripcion: string; fecha: string };

/** HU-10 · GET /recordatorios: banner al iniciar sesión (contrato: RecordatoriosLicenciatura en el backend). */
export type TipoRecordatorio = "FECHA_LIMITE" | "VENCIDA" | "REZAGO";
export type Recordatorio = {
  clave: string;
  tipo: TipoRecordatorio;
  recomendacionId: string;
  indicador: string;
  recomendacion: string;
  meta: string;
  comprometido: number;
  actual: number;
  fechaHito: string | null;
  fechaLimite: string | null;
  /** Negativo si la fecha límite ya pasó. */
  diasRestantes: number | null;
};
export type RecordatoriosLicenciatura = { cicloActivo: boolean; diasAntes: number; recordatorios: Recordatorio[] };

/** HU-17 · Recomendaciones transversales (contrato: transversales/reglas.ts en el backend). */
export type AlcanceCiclos = "vigentes" | "historicos" | "todos";
export type RecomendacionTransversal = {
  id: string;
  licenciatura: { id: string; nombre: string };
  ciclo: { id: string; nombre: string; vigente: boolean };
  planEstado: string;
  categoria: string;
  indicador: string;
  recomendacion: string;
  transversal: boolean;
  grupo: { id: string; nombre: string } | null;
  /** % del último informe capturado; null si nunca se capturó. */
  avance: number | null;
};
export type GrupoTransversal = {
  id: string;
  nombre: string;
  descripcion: string | null;
  licenciaturas: string[];
  recomendaciones: RecomendacionTransversal[];
  /** Promedio del % de sus recomendaciones (sin captura cuenta como 0 %); null si no tiene ninguna. */
  avanceConsolidado: number | null;
};
export type FiltrosTransversales = {
  licenciaturaIds?: string;
  ciclos?: AlcanceCiclos;
  soloTransversales?: boolean;
  grupoId?: string;
  q?: string;
  /** HU-16: un ciclo concreto (vigente o histórico). */
  cicloId?: string;
};
export type GrupoTransversalPayload = { nombre: string; descripcion?: string };

/** HU-16 · Archivo histórico (contrato: historico/reglas.ts y historico.module.ts en el backend). */
export type CicloHistorico = {
  id: string;
  nombre: string;
  licenciatura: { id: string; nombre: string };
  organismo: string;
  fechaEmision: string;
  vigenciaInicio: string;
  vigenciaFin: string;
  estado: string;
  /** false = ciclo histórico: solo consulta. */
  activo: boolean;
  /** "28 de noviembre de 2019 al 28 de noviembre de 2024 · CONAED" */
  etiqueta: string;
  carpeta: string | null;
};
export type DetalleHistorico = {
  ciclo: CicloHistorico;
  plan: PlanResumen | null;
  informes: InformeResumen[];
  atencion: { atendidas: number; enProceso: number; sinAtender: number } | null;
};

/** Dashboards con datos reales (contrato: dashboard.module.ts en el backend). */
export type AlertaDashboard = Recordatorio & { licenciatura: string };
export type DashboardAdmin = {
  fecha: string;
  licenciaturas: number;
  conPlan: number;
  planesValidados: number;
  porValidar: { planes: number; informes: number };
  alertas: { vencidas: number; licenciaturas: number };
  avance: { licenciatura: string; real: number; esperado: number; semaforo: ConteoSemaforo }[];
  /** D19: recomendaciones de los planes validados por color. */
  semaforo: ConteoSemaforo;
  /** planId: plan validado de la alerta, para abrirlo desde el dashboard. */
  vencimientos: (AlertaDashboard & { planId: string | null })[];
};
export type MetaProxima = { recomendacion: string; meta: string; fecha: string; esperado: number; actual: number; estado: "CUMPLIDA" | "PENDIENTE" | "VENCIDA" };
export type DashboardLicenciatura = {
  fecha: string;
  ciclo: { nombre: string; licenciatura: string; organismo: string; vigenciaInicio: string; vigenciaFin: string } | null;
  planEstado: EstadoPlan | null;
  recomendaciones: number;
  atendidas: number;
  porVencer: number;
  vencidas: number;
  avance: { real: number; esperado: number };
  metas: MetaProxima[];
  /** D19: recomendaciones por color (solo con plan validado) y las rojas o amarillas más urgentes. */
  semaforo: ConteoSemaforo;
  enRiesgo: RecomendacionEnRiesgo[];
};

/** Mejora 5 · Calendario del ciclo (contrato: modules/calendario en el backend, D20). */
export type TipoEventoCalendario = "META" | "CUMPLIMIENTO" | "ENTREGA" | "RECORDATORIO" | "CICLO";
export type EstadoEventoCalendario = "PENDIENTE" | "CUMPLIDA" | "VENCIDA" | "ENTREGADA" | "INFORMATIVO";
export type EventoCalendario = {
  id: string;
  /** AAAA-MM-DD */
  fecha: string;
  tipo: TipoEventoCalendario;
  estado: EstadoEventoCalendario;
  titulo: string;
  detalle: string;
  licenciaturaId: string;
  licenciatura: string;
  cicloId: string;
  ciclo: string;
  area: string | null;
  numero: number | null;
  /** Pantalla donde se atiende, ya resuelta para el rol de la cuenta. */
  enlace: string;
};
export type Calendario = {
  desde: string;
  hasta: string;
  hoy: string;
  eventos: EventoCalendario[];
  ciclos: { id: string; nombre: string; licenciatura: string }[];
  areas: string[];
};
export type FiltrosCalendario = { desde: string; hasta: string; licenciaturaIds?: string; cicloId?: string; area?: string; tipos?: string };

/** Mejora 10 · Panel técnico (contrato: modules/sistema en el backend, D21). Sin datos sensibles. */
export type NivelEstado = "OK" | "ADVERTENCIA" | "ERROR" | "SIN_CONFIGURAR";
export type EstadoServicio = { estado: NivelEstado; detalle: string; ms?: number };
export type EstadoSistema = {
  revisadoEn: string;
  general: "OK" | "ADVERTENCIA" | "ERROR";
  baseDatos: EstadoServicio & { nombre: string; version: string | null };
  correo: EstadoServicio & { tipo: string };
  correosFallidos: EstadoServicio & { ultimos7Dias: number; total: number; recientes: { fecha: string; tipo: string; titulo: string; destinatario: string }[] };
  almacenamiento: EstadoServicio & { proveedor: string };
  conversor: EstadoServicio & { version: string | null };
  recordatorios: EstadoServicio & { hora: number; ultima: { fecha: string; ok: boolean; licenciaturas: number | null; avisosNuevos: number | null } | null };
  respaldo: EstadoServicio & { ultimo: { fecha: string; base: string; megabytes: number } | null };
  version: { backend: string; commit: string | null; node: string; entorno: string; activoDesde: string };
};
