"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { trackMetaPixelCustomEvent } from "@/lib/meta/pixel";
import s from "./vsl.module.css";

const HITOS = [25, 50, 75, 100];

type Estado = "silencio" | "reproduciendo" | "pausa" | "fin";

/**
 * VSL de la página principal, con la misma lógica que el de Sinapsis /agenda:
 * arranca solo y en silencio (los navegadores no dejan autoplay con sonido) y en
 * bucle, con un botón grande para encender el audio; al tocarlo, el video vuelve
 * al inicio con sonido. Tocar el video pausa o reanuda; abajo, barra de avance.
 * Al terminar, cierre con botón al formulario (#agenda) y "Ver de nuevo".
 *
 * A diferencia de Sinapsis, el video se sirve desde la propia página (MP4 en
 * /public), así no depende de un canal de YouTube ni muestra su marca.
 * Eventos de Meta con nombres neutros (VideoPlay, VideoProgreso).
 */
export function Vsl({ src, poster }: { src: string; poster: string }) {
  const video = useRef<HTMLVideoElement>(null);
  const hitos = useRef(new Set<number>());
  const [estado, setEstado] = useState<Estado>("silencio");
  const [avance, setAvance] = useState(0);

  // Autoplay en silencio. Si el navegador lo bloquea (ahorro de batería), se queda
  // en la portada con el botón de audio, que al tocarlo reproduce con sonido.
  useEffect(() => {
    const v = video.current;
    if (!v) return;
    v.muted = true;
    void v.play().catch(() => {});
  }, []);

  const encenderAudio = useCallback(() => {
    const v = video.current;
    if (!v) return;
    v.loop = false;
    v.currentTime = 0;
    v.muted = false;
    setAvance(0);
    setEstado("reproduciendo");
    void v.play().catch(() => setEstado("pausa"));
    trackMetaPixelCustomEvent("VideoPlay", { content_name: "Video pagina agenda" });
  }, []);

  const alternar = () => {
    const v = video.current;
    if (!v) return;
    if (estado === "silencio") encenderAudio();
    else if (estado === "reproduciendo") {
      v.pause();
      setEstado("pausa");
    } else if (estado === "pausa") {
      void v.play();
      setEstado("reproduciendo");
    }
  };

  // Avance y eventos 25/50/75/100 %, solo cuando ya lo ve con sonido.
  const alAvanzar = () => {
    const v = video.current;
    if (!v || estado === "silencio" || !v.duration) return;
    const porcentaje = (v.currentTime / v.duration) * 100;
    setAvance(porcentaje);
    for (const hito of HITOS) {
      if (porcentaje >= hito - 0.5 && !hitos.current.has(hito)) {
        hitos.current.add(hito);
        trackMetaPixelCustomEvent("VideoProgreso", { porcentaje: hito });
      }
    }
  };

  const alTerminar = () => {
    if (estado === "silencio") return; // en silencio va en bucle
    setAvance(100);
    setEstado("fin");
  };

  const verDeNuevo = () => {
    hitos.current.clear();
    encenderAudio();
  };

  return (
    <div className={s.vsl}>
      <video
        ref={video}
        className={s.video}
        src={src}
        poster={poster}
        muted
        loop
        playsInline
        autoPlay
        preload="auto"
        onTimeUpdate={alAvanzar}
        onEnded={alTerminar}
        aria-label="Video de Nicanor Álvarez sobre la sesión de consejería"
      />

      {/* Capa propia encima del video: sin controles del navegador; el clic es nuestro. */}
      {estado !== "fin" && (
        <button
          type="button"
          className={s.capa}
          onClick={alternar}
          aria-label={estado === "reproduciendo" ? "Pausar el video" : "Encender el audio y reproducir el video"}
        >
          {estado === "silencio" && (
            <span className={s.sonido}>
              <span className={s.sonidoIcono} aria-hidden>
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M4 9v6h4l5 4V5L8 9H4zm12.6 3 2.7-2.7-1.4-1.4-2.7 2.7-2.7-2.7-1.4 1.4 2.7 2.7-2.7 2.7 1.4 1.4 2.7-2.7 2.7 2.7 1.4-1.4z" />
                </svg>
              </span>
              <span className={s.sonidoTexto}>
                Toca para encender el audio <em>y conocer cómo es la sesión</em>
              </span>
            </span>
          )}

          {estado === "pausa" && (
            <span className={s.play} aria-hidden>
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M8 5v14l11-7z" />
              </svg>
            </span>
          )}
        </button>
      )}

      {(estado === "reproduciendo" || estado === "pausa") && (
        <span className={s.barra} aria-hidden>
          <span style={{ width: `${avance}%` }} />
        </span>
      )}

      {estado === "fin" && (
        <div className={s.fin}>
          <p className={s.finTitulo}>
            El siguiente paso es <em>tu sesión de orientación</em>
          </p>
          <a className={s.finCta} href="#agenda">
            Agendar mi sesión →
          </a>
          <button type="button" className={s.repetir} onClick={verDeNuevo}>
            Ver de nuevo
          </button>
        </div>
      )}
    </div>
  );
}
