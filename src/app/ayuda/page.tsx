"use client";

// HU-19 · Centro de ayuda: manual digital por secciones con índice lateral, adaptado al rol, y videotutoriales.
// HU-20 · Descarga del manual impreso en PDF. El contenido vive en src/lib/ayuda.ts; esta pantalla solo lo muestra.
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Alert, Card, EmptyState, PageTitle, Tag } from "@/components/ui/Display";
import { Icon } from "@/components/ui/Icon";
import { leerUsuarioSesion } from "@/lib/api";
import { manualPara, seccionesPara, urlInsertar, urlYoutube, videosPara, type Videotutorial } from "@/lib/ayuda";
import type { Rol } from "@/lib/types";

const ETIQUETA_ROL: Record<Rol, string> = { ADMINISTRADOR: "Administrador", CAPTURA: "Captura", AUXILIAR: "Auxiliar" };

/** Video insertado, con enlace a YouTube por si el reproductor no carga en la red de la oficina. */
const Video = ({ video }: { video: Videotutorial }) => (
  <figure className="stack" style={{ gap: 6, margin: 0 }}>
    <iframe
      src={urlInsertar(video)}
      title={video.titulo}
      loading="lazy"
      allow="encrypted-media; picture-in-picture; fullscreen"
      allowFullScreen
      referrerPolicy="strict-origin-when-cross-origin"
      className="ayuda-video"
    />
    <figcaption className="row row--wrap" style={{ gap: 8, justifyContent: "space-between" }}>
      <span className="t-medium">{video.clave} · {video.titulo}</span>
      <span className="t-small t-muted">
        {video.duracion} · <a href={urlYoutube(video)} target="_blank" rel="noopener noreferrer">Abrir en YouTube</a>
      </span>
    </figcaption>
  </figure>
);

const AyudaPage = () => {
  const [rol, setRol] = useState<Rol | null>(null);

  useEffect(() => {
    setRol(leerUsuarioSesion()?.rol ?? null);
  }, []);

  if (!rol) return <p className="t-muted" aria-busy="true">Cargando la ayuda…</p>;

  const secciones = seccionesPara(rol);
  const videos = videosPara(rol);
  const manual = manualPara(rol);
  const perfilManual = rol === "ADMINISTRADOR" ? "Administrador" : "Capturista";
  const temas = [...new Set(videos.map((v) => v.tema))];

  return (
    <>
      <PageTitle
        crumbs={[{ label: "Inicio", href: rol === "ADMINISTRADOR" ? "/admin/dashboard" : "/licenciatura/dashboard" }, { label: "Ayuda" }]}
        title="Centro de ayuda"
        subtitle={`Manual de usuario y videotutoriales para el perfil ${ETIQUETA_ROL[rol]}.`}
        actions={
          manual.disponible ? (
            <a className="btn btn--contorno" href={manual.ruta} download={manual.nombre}>
              <Icon name="descargar" size={20} />Descargar manual del {perfilManual} (PDF)
            </a>
          ) : (
            <Button variant="contorno" icon="descargar" disabled title="El manual impreso estará disponible pronto">Descargar manual (PDF)</Button>
          )
        }
      />

      <div className="row row--top row--responsive" style={{ gap: 24 }}>
        <nav className="card side-340 ayuda-indice" aria-label="Índice del manual">
          <div className="t-medium" style={{ padding: "4px 12px 8px" }}>Índice</div>
          {secciones.map((s, i) => (
            <a key={s.id} href={`#${s.id}`} className="ayuda-indice__item">{i + 1}. {s.titulo}</a>
          ))}
          <a href="#videotutoriales" className="ayuda-indice__item"><Icon name="video" size={18} />Videotutoriales</a>
        </nav>

        <div className="stack grow" style={{ gap: 24, minWidth: 0 }}>
          {manual.disponible ? (
            <Alert tipo="info">
              Aquí tienes el resumen de cada tema. El manual del {perfilManual} explica cada paso con imágenes:{" "}
              <a href={manual.ruta} target="_blank" rel="noopener noreferrer">ábrelo en otra pestaña</a> o descárgalo con el botón de arriba para imprimirlo.
            </Alert>
          ) : (
            <Alert tipo="info">El manual impreso se está preparando. Mientras tanto, cada sección resume lo que cubre.</Alert>
          )}

          {secciones.map((s, i) => (
            <Card key={s.id} title={`${i + 1}. ${s.titulo}`} subtitle={s.resumen}>
              <section id={s.id} className="stack ayuda-seccion" style={{ gap: 8 }}>
                {s.contenido.length ? (
                  <ol className="stack" style={{ gap: 8, margin: 0, paddingLeft: 20 }}>
                    {s.contenido.map((paso) => <li key={paso}>{paso}</li>)}
                  </ol>
                ) : (
                  <span><Tag neutral>En preparación</Tag></span>
                )}
                {manual.disponible && s.pagina && (
                  <a href={`${manual.ruta}#page=${s.pagina}`} target="_blank" rel="noopener noreferrer" className="t-small">
                    Ver con imágenes en el manual (página {s.pagina})
                  </a>
                )}
                {videos.some((v) => v.seccion === s.id) && (
                  <div className="ayuda-videos">
                    {videos.filter((v) => v.seccion === s.id).map((v) => <Video key={`${v.clave}-${v.youtubeId}`} video={v} />)}
                  </div>
                )}
              </section>
            </Card>
          ))}

          <Card title="Videotutoriales" subtitle="Cada video también aparece en la sección del manual a la que pertenece.">
            <section id="videotutoriales" className="stack ayuda-seccion" style={{ gap: 12 }}>
              {videos.length === 0 && <EmptyState titulo="Próximamente" mensaje="Aquí aparecerán los videotutoriales de cada tema." />}
              {temas.map((tema) => (
                <div key={tema} className="stack" style={{ gap: 6 }}>
                  <h3 className="t-h3" style={{ margin: 0 }}>{tema}</h3>
                  <ul className="stack" style={{ gap: 6, margin: 0, paddingLeft: 20 }}>
                    {videos.filter((v) => v.tema === tema).map((v) => (
                      <li key={`${v.clave}-${v.youtubeId}`}>
                        <a href={`#${v.seccion}`}>{v.clave} · {v.titulo}</a>
                        <span className="t-small t-muted"> · {v.duracion} · </span>
                        <a href={urlYoutube(v)} target="_blank" rel="noopener noreferrer" className="t-small">Abrir en YouTube</a>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
              <span className="t-small t-muted">Próximamente: captura del plan de mejora, informe y evidencias, recordatorios y exportación de reportes.</span>
            </section>
          </Card>
        </div>
      </div>
    </>
  );
};

export default AyudaPage;
