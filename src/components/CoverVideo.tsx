"use client";

import { useEffect, useRef } from "react";

/**
 * Video de portada (PUB-06/07): silencioso, en bucle e inline. Solo uno a la vez: el más
 * visible dentro de la mitad superior de la pantalla. Se detiene con la pestaña oculta,
 * con Kenji abierto (el fondo queda bloqueado) o con movimiento reducido.
 */
const registry = new Map<HTMLVideoElement, number>();
let raf = 0;

function pick() {
  raf = 0;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const blocked = document.visibilityState !== "visible" || document.body.style.overflow === "hidden" || reduced;
  let best: HTMLVideoElement | null = null;
  let bestScore = 0;
  const zoneBottom = innerHeight / 2;
  for (const [v] of registry) {
    const r = v.getBoundingClientRect();
    const visible = Math.max(0, Math.min(r.bottom, zoneBottom) - Math.max(r.top, 0));
    const score = visible / Math.max(1, r.height);
    if (score > bestScore + 0.01) { best = v; bestScore = score; }
  }
  for (const [v] of registry) {
    if (!blocked && v === best && bestScore > 0.35) { if (v.paused) v.play().catch(() => {}); }
    else if (!v.paused) v.pause();
  }
}
const schedule = () => { if (!raf) raf = requestAnimationFrame(pick); };

export function CoverVideo({ src, poster }: { src: string; poster?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    registry.set(v, 0);
    if (registry.size === 1) {
      addEventListener("scroll", schedule, { passive: true });
      addEventListener("resize", schedule);
      document.addEventListener("visibilitychange", schedule);
    }
    const t = setInterval(schedule, 700); // detecta apertura/cierre de Kenji
    schedule();
    return () => {
      clearInterval(t);
      registry.delete(v);
      if (!registry.size) {
        removeEventListener("scroll", schedule);
        removeEventListener("resize", schedule);
        document.removeEventListener("visibilitychange", schedule);
      }
    };
  }, []);
  return (
    <video ref={ref} src={src} poster={poster} muted loop playsInline preload="metadata" aria-hidden
      className="absolute inset-0 h-full w-full object-cover" />
  );
}
