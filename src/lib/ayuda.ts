// HU-19 y HU-20 · Contenido del Centro de ayuda. Este archivo es el único que hay que editar para completar
// el manual digital, los videotutoriales y el manual impreso; la pantalla /ayuda se arma sola a partir de aquí.
// Cada perfil ve su propio manual: el Administrador el suyo y la coordinación (Captura y Auxiliar) el del Capturista.
import type { Rol } from "./types";

/** Los dos manuales: Administrador y coordinación (Captura y Auxiliar comparten el del Capturista). */
export type Perfil = "ADMINISTRADOR" | "COORDINACION";
export const perfilDe = (rol: Rol): Perfil => (rol === "ADMINISTRADOR" ? "ADMINISTRADOR" : "COORDINACION");

export type SeccionManual = {
  /** Ancla en la URL (/ayuda#inicio-de-sesion). Sin espacios ni acentos. */
  id: string;
  titulo: string;
  resumen: string;
  /** Pasos o párrafos del manual. Vacío = "En preparación". */
  contenido: readonly string[];
  /** Página del manual impreso (PDF) donde se explica con imágenes. */
  pagina?: number;
};

export type Videotutorial = {
  /** Identificador de la lista de videos del equipo (VT-01, VT-02…). */
  clave: string;
  titulo: string;
  /** Sección del manual donde también se muestra el video. */
  seccion: string;
  /** Tema con el que se agrupa en la lista de videotutoriales. */
  tema: string;
  /** Id del video de YouTube (lo que va después de youtu.be/). */
  youtubeId: string;
  /** Duración visible, p. ej. "10 min". */
  duracion: string;
  perfiles: readonly Perfil[];
};

// ---------- Manual digital: Administrador ----------

const SECCIONES_ADMINISTRADOR: readonly SeccionManual[] = [
  {
    id: "inicio-de-sesion",
    titulo: "Inicio de sesión y cuenta",
    resumen: "Entrar con tu correo institucional, cambiar la contraseña temporal y recuperar el acceso.",
    pagina: 4,
    contenido: [
      "Abre https://ssm-frontend-oe7l.vercel.app/login en Chrome, Edge u otro navegador actualizado.",
      "Escribe tu correo institucional (@acatlan.unam.mx o @pcpuma.acatlan.unam.mx) y tu contraseña, y haz clic en Iniciar sesión.",
      "La primera vez, el sistema te pide cambiar la contraseña temporal que te llegó por correo: al menos 8 caracteres, una mayúscula y un número.",
      "Si olvidaste tu contraseña, usa ¿Olvidaste tu contraseña? en la pantalla de inicio. El enlace que llega a tu correo vence en 30 minutos y solo sirve una vez.",
      "Al terminar, usa Cerrar sesión, sobre todo en computadoras compartidas.",
    ],
  },
  {
    id: "pagina-principal",
    titulo: "Página principal y dashboard global",
    resumen: "Cómo está organizada la pantalla y cómo leer el dashboard y el semáforo.",
    pagina: 8,
    contenido: [
      "El menú lateral agrupa tus opciones en GENERAL, VALIDACIÓN y REPORTES. Arriba a la derecha están las notificaciones, la ayuda y tu perfil.",
      "Las tarjetas del dashboard (planes registrados, validados, por validar y metas vencidas) son enlaces a la lista correspondiente.",
      "La gráfica de avance real contra esperado y el semáforo muestran qué licenciaturas van atrasadas. Con el selector de licenciaturas eliges una, varias o todas.",
      "Semáforo: verde = en tiempo o cumplida; amarillo = en riesgo; rojo = atrasada; gris = sin datos suficientes.",
    ],
  },
  {
    id: "usuarios-y-ciclos",
    titulo: "Usuarios y ciclos de acreditación",
    resumen: "Dar de alta cuentas, restablecer contraseñas y registrar los ciclos de cada licenciatura.",
    pagina: 11,
    contenido: [
      "Gestión de usuarios → Nuevo usuario: captura nombre, apellido, correo institucional, rol (CAPTURA o AUXILIAR) y coordinación. La contraseña temporal llega a su correo.",
      "Con el lápiz cambias la asignación, con las flechas circulares restableces la contraseña y con Desactivar quitas el acceso sin borrar información.",
      "Ciclos de acreditación → Iniciar nuevo ciclo: elige licenciatura y organismo, y captura la emisión de la constancia y la vigencia (máximo 5 años). Cada licenciatura tiene un solo ciclo activo.",
      "Para corregir o dar de baja un ciclo, el sistema pide tu contraseña. La baja no borra información y se puede reactivar.",
    ],
  },
  {
    id: "calendario-y-estado",
    titulo: "Calendario y estado del sistema",
    resumen: "Fechas importantes de todas las licenciaturas y revisión de los servicios del sistema.",
    pagina: 14,
    contenido: [
      "Calendario: vista Mes o Próximos eventos, con filtros por tipo de evento, licenciatura, ciclo y área responsable. Haz clic en un evento para abrir su plan o informe.",
      "Estado del sistema: revisa base de datos, correo, almacenamiento de evidencias, conversor a PDF, recordatorios y copias de seguridad.",
      "Si una tarjeta aparece en rojo (Falla), envía una captura de esa pantalla a soporte técnico; no muestra contraseñas ni datos privados.",
    ],
  },
  {
    id: "validacion",
    titulo: "Revisión y validación",
    resumen: "Revisar planes e informes, devolverlos con observaciones o validarlos.",
    pagina: 15,
    contenido: [
      "Planes de mejora → Revisar: lee cada recomendación (acciones, áreas responsables, fecha y metas). Puedes escribir una observación por recomendación.",
      "Usa Validar plan o Devolver con observaciones. La coordinación recibe el aviso en el sistema y por correo.",
      "Informes de seguimiento → Revisar: revisa el avance de cada meta, el total de cada recomendación, su semáforo y sus evidencias, y valida o devuelve el informe.",
      "Después de validar el informe del semestre, la coordinación puede enviar informes de seguimiento (\"2027-1 · Seguimiento 2\") solo con sus recomendaciones pendientes. Se revisan igual.",
      "Si un informe validado necesita cambios, usa Reabrir informe (solo el más reciente del semestre).",
    ],
  },
  {
    id: "reportes",
    titulo: "Consultas y reportes",
    resumen: "Incumplimiento, resumen de atención, histórico, recomendaciones transversales y bitácora.",
    pagina: 17,
    contenido: [
      "Incumplimiento: indica una fecha de corte y el % esperado para ver lo que va por debajo.",
      "Resumen de atención: recomendaciones atendidas (100 %), en proceso y no atendidas por licenciatura.",
      "Histórico por ciclo: consulta ciclos anteriores eligiendo su vigencia; es solo de consulta.",
      "Recomendaciones: marca las que se repiten en varias licenciaturas y agrúpalas como transversales.",
      "Bitácora de auditoría: quién cambió qué y cuándo. No se puede modificar ni borrar.",
    ],
  },
  {
    id: "exportacion",
    titulo: "Exportación de reportes",
    resumen: "Descargar planes, informes y reportes en PDF y Word.",
    pagina: 15,
    contenido: [
      "En cada plan, informe y reporte usa Descargar PDF o Descargar Word. Salen con el membrete institucional.",
      "En el informe, las evidencias aparecen como enlaces y cada meta muestra su avance.",
    ],
  },
  {
    id: "mi-perfil",
    titulo: "Mi perfil y preguntas frecuentes",
    resumen: "Cambiar tu contraseña, revisar tu actividad y resolver problemas comunes.",
    pagina: 19,
    contenido: [
      "Mi perfil: escribe tu contraseña actual, la nueva y su confirmación, y haz clic en Guardar contraseña. Abajo ves tus últimos 10 movimientos.",
      "Si una coordinación no puede capturar su plan, revisa que su ciclo esté Activo y vigente.",
      "Si un usuario no recibió su contraseña temporal, pídele revisar el correo no deseado o usa Restablecer contraseña.",
      "Si la pantalla se ve incompleta, recarga con F5; si continúa, cierra sesión y vuelve a entrar.",
    ],
  },
];

// ---------- Manual digital: Capturista (también Auxiliar) ----------

const SECCIONES_COORDINACION: readonly SeccionManual[] = [
  {
    id: "inicio-de-sesion",
    titulo: "Inicio de sesión y cuenta",
    resumen: "Entrar con tu correo institucional, cambiar la contraseña temporal y recuperar el acceso.",
    pagina: 4,
    contenido: [
      "Abre https://ssm-frontend-oe7l.vercel.app/login en Chrome, Edge u otro navegador actualizado.",
      "Escribe tu correo institucional (@acatlan.unam.mx o @pcpuma.acatlan.unam.mx) y tu contraseña, y haz clic en Iniciar sesión.",
      "La primera vez, el sistema te pide cambiar la contraseña temporal que te llegó por correo: al menos 8 caracteres, una mayúscula y un número.",
      "Si olvidaste tu contraseña, usa ¿Olvidaste tu contraseña? en la pantalla de inicio. El enlace que llega a tu correo vence en 30 minutos y solo sirve una vez.",
      "Al terminar, usa Cerrar sesión, sobre todo en computadoras compartidas.",
    ],
  },
  {
    id: "pagina-principal",
    titulo: "Página principal y dashboard",
    resumen: "Qué muestra tu dashboard y cómo leer el semáforo de tus recomendaciones.",
    pagina: 8,
    contenido: [
      "El menú MI LICENCIATURA tiene Dashboard, Plan de mejora, Configuración de metas, Informe de seguimiento, Calendario e Histórico.",
      "El aviso superior indica el estado de tu plan y te lleva a lo que falta (por ejemplo, ver observaciones y corregir).",
      "Las tarjetas (recomendaciones, atendidas, por vencer y vencidas) son enlaces a la pantalla donde se atienden.",
      "Semáforo (con el plan validado): verde = en tiempo o cumplida; amarillo = en riesgo; rojo = atrasada; gris = sin datos suficientes.",
    ],
  },
  {
    id: "captura-del-plan",
    titulo: "Captura del Plan de Mejora",
    resumen: "Registrar recomendaciones, acciones, áreas responsables y metas, y enviar el plan a validación.",
    pagina: 10,
    contenido: [
      "En Plan de mejora, elige la categoría y escribe el indicador y la recomendación tal como vienen en el dictamen.",
      "Escribe las acciones y elige una o varias áreas responsables con el buscador (hasta 10). Elige la fecha de cumplimiento dentro de la vigencia del ciclo.",
      "Agrega las metas con su fecha compromiso y % esperado (1 a 99). Cada meta debe incluir una cifra, por ejemplo \"Capacitar al 80 % de la planta docente\".",
      "Para guardar un borrador bastan categoría, indicador y recomendación. Cuando todas digan Completa, usa Enviar a validación.",
      "Si el plan regresa Devuelto, corrige lo indicado junto a cada recomendación y vuelve a enviarlo.",
    ],
  },
  {
    id: "metas",
    titulo: "Configuración de metas",
    resumen: "Ajustar en un solo lugar las metas de todas las recomendaciones.",
    pagina: 12,
    contenido: [
      "En Configuración de metas, corrige la descripción, la fecha compromiso y el % esperado de cada meta. Las fechas deben ir en orden.",
      "El % esperado es acumulado: por ejemplo, Meta 1 = 30 % y Meta 2 = 70 %. El 100 % corresponde a la fecha de cumplimiento.",
      "Haz clic en Guardar metas.",
    ],
  },
  {
    id: "carga-de-evidencias",
    titulo: "Informe de Seguimiento y carga de evidencias",
    resumen: "Capturar el avance de cada semestre, subir evidencias y enviar el informe.",
    pagina: 13,
    contenido: [
      "En Informe de seguimiento, haz clic en Iniciar informe del semestre (se habilita con el plan validado).",
      "Si la recomendación tiene metas, escribe el % de avance de cada meta (0 a 100) y el avance total se calcula solo. Si no tiene metas, escribe el total. Haz clic en Guardar avance.",
      "Sube evidencias en PDF, Word, Excel, PowerPoint o fotos JPG (hasta 15 MB); se guardan como PDF. También puedes agregar un enlace (https://).",
      "La evidencia es obligatoria en las recomendaciones al 100 %. Cuando el recuadro Antes de enviar diga \"Todo listo\", usa Enviar a revisión.",
      "Cuando la Unidad de Planeación valide tu informe, si alguna recomendación sigue debajo de 100 % puedes usar Iniciar informe de seguimiento para reportar su nuevo avance en el mismo semestre, sin pedir que se reabra nada.",
    ],
  },
  {
    id: "recordatorios",
    titulo: "Recordatorios, avisos y calendario",
    resumen: "Qué significan los avisos de fecha límite y de rezago, y dónde consultarlos.",
    pagina: 14,
    contenido: [
      "La campana muestra los avisos (plan o informe validado o devuelto, metas próximas o vencidas). Los importantes también llegan a tu correo.",
      "Si tienes metas vencidas o por vencer, el dashboard muestra un recordatorio con el botón Capturar avances.",
      "En Calendario ves tus metas, fechas de cumplimiento y entregas del informe; haz clic en un evento para ir a su pantalla.",
    ],
  },
  {
    id: "exportacion",
    titulo: "Exportación e histórico",
    resumen: "Descargar el Plan de Mejora y el Informe de Seguimiento, y consultar ciclos anteriores.",
    pagina: 15,
    contenido: [
      "En tu plan y en cada informe usa Descargar PDF o Descargar Word.",
      "En Informes anteriores consulta los informes previos (también los de seguimiento) con el botón Ver.",
      "En Histórico elige la vigencia de un ciclo anterior para consultarlo; es solo de consulta.",
    ],
  },
  {
    id: "mi-perfil",
    titulo: "Mi perfil y preguntas frecuentes",
    resumen: "Cambiar tu contraseña, revisar tu actividad y resolver problemas comunes.",
    pagina: 15,
    contenido: [
      "Mi perfil: escribe tu contraseña actual, la nueva y su confirmación, y haz clic en Guardar contraseña. Abajo ves tus últimos 10 movimientos.",
      "Si dice que el ciclo finalizó, comunícate con la Unidad de Planeación.",
      "Si un archivo no se pudo convertir a PDF, usa Reintentar, guárdalo como PDF desde Word o Excel, o agrégalo como enlace.",
      "Si la pantalla se ve incompleta, recarga con F5; si continúa, cierra sesión y vuelve a entrar.",
    ],
  },
];

export const SECCIONES_MANUAL: Record<Perfil, readonly SeccionManual[]> = {
  ADMINISTRADOR: SECCIONES_ADMINISTRADOR,
  COORDINACION: SECCIONES_COORDINACION,
};

// ---------- Videotutoriales ----------

/** Videotutoriales embebidos. Usen videos "no listados" y sin datos reales de personas. */
export const VIDEOTUTORIALES: readonly Videotutorial[] = [
  {
    clave: "VT-01",
    titulo: "Inicio de sesión y cuenta (Administrador)",
    seccion: "inicio-de-sesion",
    tema: "Inicio de sesión y cuenta",
    youtubeId: "uU2TLRwBHxU",
    duracion: "10 min",
    perfiles: ["ADMINISTRADOR"],
  },
  {
    clave: "VT-01",
    titulo: "Inicio de sesión y cuenta (Capturista)",
    seccion: "inicio-de-sesion",
    tema: "Inicio de sesión y cuenta",
    youtubeId: "uU2TLRwBHxU",
    duracion: "10 min",
    perfiles: ["COORDINACION"],
  },
];

/** Dirección para insertar el video sin cookies de seguimiento. */
export const urlInsertar = (v: Videotutorial) => `https://www.youtube-nocookie.com/embed/${v.youtubeId}`;
/** Dirección para abrirlo en YouTube (si el reproductor insertado no carga). */
export const urlYoutube = (v: Videotutorial) => `https://youtu.be/${v.youtubeId}`;

// ---------- HU-20 · Manual impreso ----------

/** Un PDF por perfil, en public/manual/. Para actualizarlos basta con reemplazar el archivo con el mismo nombre. */
export const MANUAL_IMPRESO: Record<Perfil, { disponible: boolean; ruta: string; nombre: string }> = {
  ADMINISTRADOR: { disponible: true, ruta: "/manual/manual-usuario-ssm-administrador.pdf", nombre: "Manual_Usuario_SSM_Administrador.pdf" },
  COORDINACION: { disponible: true, ruta: "/manual/manual-usuario-ssm-capturista.pdf", nombre: "Manual_Usuario_SSM_Capturista.pdf" },
};

export const seccionesPara = (rol: Rol) => SECCIONES_MANUAL[perfilDe(rol)];
export const videosPara = (rol: Rol) => VIDEOTUTORIALES.filter((v) => v.perfiles.includes(perfilDe(rol)));
export const manualPara = (rol: Rol) => MANUAL_IMPRESO[perfilDe(rol)];
