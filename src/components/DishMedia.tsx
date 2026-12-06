"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Cover } from "./Cover";

const PLACEHOLDERS = 3; // marcadores mientras el plato no tenga fotos reales
const isVideo = (url: string) => /\.mp4(\?|$)/i.test(url);

/**
 * Video del carrusel: silencioso y en bucle; solo se reproduce el que está a la vista.
 * Se muestra completo; detrás, una copia ampliada y desenfocada del mismo video rellena los lados.
 */
function SlideVideo({ src, active, label }: { src: string; active: boolean; label: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const bg = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const vids = [ref.current, bg.current].filter((v): v is HTMLVideoElement => !!v);
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    for (const v of vids) {
      if (active && !reduced) v.play().catch(() => {});
      else v.pause();
    }
    // Mantiene el fondo alineado con el video principal al reiniciar el bucle.
    const main = ref.current;
    const sync = () => { if (bg.current && main && Math.abs(bg.current.currentTime - main.currentTime) > 0.3) bg.current.currentTime = main.currentTime; };
    main?.addEventListener("seeked", sync);
    main?.addEventListener("playing", sync);
    return () => { main?.removeEventListener("seeked", sync); main?.removeEventListener("playing", sync); };
  }, [active]);
  return (
    <span className="cover d-slide" role="img" aria-label={label}>
      <video ref={bg} src={src} muted loop playsInline preload="metadata" aria-hidden
        className="absolute inset-0 h-full w-full scale-125 object-cover opacity-70 blur-2xl" />
      <video ref={ref} src={src} muted loop playsInline preload="metadata" className="absolute inset-0 h-full w-full object-contain" />
    </span>
  );
}

/** Carrusel de fotos y videos con indicadores y ampliación a pantalla completa (PUB-09). */
export function DishMedia({ categoryId, name, photos = [] }: { categoryId: string; name: string; photos?: string[] }) {
  const real = photos.length > 0;
  const COUNT = real ? photos.length : PLACEHOLDERS;
  const tagOf = (v: number) => (real ? undefined : `Foto ${v + 1} de ${COUNT} · pendiente`);
  const router = useRouter();
  const track = useRef<HTMLDivElement>(null);
  const [i, setI] = useState(0);
  const [zoom, setZoom] = useState(false);

  useEffect(() => {
    if (!zoom) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setZoom(false);
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [zoom]);

  // Volver conserva filtros y posición: se regresa en el historial si se vino desde la carta.
  const back = () => (history.length > 1 ? router.back() : router.push("/"));
  const current = photos[i];
  const go = (n: number) => {
    const t = track.current;
    if (!t) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    t.scrollTo({ left: n * t.clientWidth, behavior: reduced ? "auto" : "smooth" });
    setI(n);
  };

  return (
    <div className="d-media">
      <div className="d-track" ref={track}
        onScroll={(e) => setI(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}>
        {Array.from({ length: COUNT }, (_, v) => {
          const label = `${real && isVideo(photos[v]) ? "Video" : "Foto"} ${v + 1} de ${COUNT} de ${name}${real ? "" : " (pendiente)"}`;
          return real && isVideo(photos[v])
            ? <SlideVideo key={v} src={photos[v]} active={v === i && !zoom} label={label} />
            : <Cover key={v} categoryId={categoryId} variant={v} className="d-slide" tag={tagOf(v)} image={photos[v]} label={label} fit="contain" />;
        })}
      </div>
      {COUNT > 1 && (
        <>
          {i > 0 && (
            <button type="button" className="float-btn d-prev" onClick={() => go(i - 1)} aria-label="Anterior">
              <svg viewBox="0 0 24 24" aria-hidden><path d="M15 5 8 12l7 7" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </button>
          )}
          {i < COUNT - 1 && (
            <button type="button" className="float-btn d-next" onClick={() => go(i + 1)} aria-label="Siguiente">
              <svg viewBox="0 0 24 24" aria-hidden><path d="M9 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </button>
          )}
        </>
      )}
      {COUNT > 1 && <div className="d-dots" aria-hidden>{Array.from({ length: COUNT }, (_, v) => <span key={v} className={v === i ? "on" : ""} />)}</div>}
      <button type="button" className="float-btn d-back" onClick={back} aria-label="Volver a la carta">
        <svg viewBox="0 0 24 24" aria-hidden><path d="M15 5 8 12l7 7" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </button>
      <button type="button" className="float-btn d-zoom" onClick={() => setZoom(true)} aria-label="Ampliar">
        <svg viewBox="0 0 24 24" aria-hidden><path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </button>
      {zoom && (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label="Vista ampliada">
          {current && isVideo(current)
            ? <video src={current} muted loop playsInline autoPlay controls className="max-h-full w-full object-contain" />
            : <Cover categoryId={categoryId} variant={i} tag={tagOf(i)} image={current} fit="contain" />}
          <button type="button" className="float-btn" onClick={() => setZoom(false)} aria-label="Cerrar" autoFocus>
            <svg viewBox="0 0 24 24" aria-hidden><path d="M6 6l12 12M18 6 6 18" strokeLinecap="round" /></svg>
          </button>
        </div>
      )}
    </div>
  );
}
