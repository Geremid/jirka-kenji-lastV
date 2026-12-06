"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Cover } from "./Cover";

const PLACEHOLDERS = 3; // marcadores mientras el plato no tenga fotos reales

/** Carrusel de fotos con indicadores y ampliación a pantalla completa (PUB-09). */
export function DishMedia({ categoryId, name, photos = [] }: { categoryId: string; name: string; photos?: string[] }) {
  const real = photos.length > 0;
  const PHOTOS = real ? photos.length : PLACEHOLDERS;
  const tagOf = (v: number) => (real ? undefined : `Foto ${v + 1} de ${PHOTOS} · pendiente`);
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

  return (
    <div className="d-media">
      <div className="d-track" ref={track}
        onScroll={(e) => setI(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}>
        {Array.from({ length: PHOTOS }, (_, v) => (
          <Cover key={v} categoryId={categoryId} variant={v} className="d-slide" tag={tagOf(v)} image={photos[v]}
            label={`Foto ${v + 1} de ${PHOTOS} de ${name}${real ? "" : " (pendiente)"}`} />
        ))}
      </div>
      {PHOTOS > 1 && <div className="d-dots" aria-hidden>{Array.from({ length: PHOTOS }, (_, v) => <span key={v} className={v === i ? "on" : ""} />)}</div>}
      <button type="button" className="float-btn d-back" onClick={back} aria-label="Volver a la carta">
        <svg viewBox="0 0 24 24" aria-hidden><path d="M15 5 8 12l7 7" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </button>
      <button type="button" className="float-btn d-zoom" onClick={() => setZoom(true)} aria-label="Ampliar foto">
        <svg viewBox="0 0 24 24" aria-hidden><path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </button>
      {zoom && (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label="Foto ampliada">
          <Cover categoryId={categoryId} variant={i} tag={tagOf(i)} image={photos[i]} />
          <button type="button" className="float-btn" onClick={() => setZoom(false)} aria-label="Cerrar foto" autoFocus>
            <svg viewBox="0 0 24 24" aria-hidden><path d="M6 6l12 12M18 6 6 18" strokeLinecap="round" /></svg>
          </button>
        </div>
      )}
    </div>
  );
}
