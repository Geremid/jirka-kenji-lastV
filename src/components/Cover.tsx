import type { CSSProperties } from "react";
import { CoverVideo } from "./CoverVideo";

/** Tonos de marca por categoría para la portada neutra (rojo, terracota, azul, crema). */
const TONE: Record<string, [string, string]> = {
  makis: ["193 31 49", "143 173 191"], autor: ["150 76 51", "193 31 49"], ramen: ["150 76 51", "250 247 240"],
  oshokuji: ["193 31 49", "150 76 51"], teba: ["150 76 51", "193 31 49"], poke: ["143 173 191", "150 76 51"],
  yakimeshi: ["150 76 51", "143 173 191"], nigiris: ["143 173 191", "193 31 49"], sashimi: ["143 173 191", "250 247 240"],
  "age-mono": ["150 76 51", "250 247 240"], postres: ["193 31 49", "143 173 191"], "peru-ryori": ["193 31 49", "143 173 191"],
};

/**
 * Portada de un plato: foto real si existe; si no, fondo neutro (no se inventan fotos).
 * Con `video`, reproduce el clip silencioso solo cuando le toca (PUB-06/07).
 */
export function Cover({ categoryId, variant = 0, ratio, tag, className = "", label, image, video, fit = "cover" }: {
  categoryId: string; variant?: number; ratio?: string; tag?: string; className?: string; label?: string;
  image?: string | null; video?: string | null;
  /** "contain": muestra la foto completa sin recortar, con la misma foto desenfocada de fondo (detalle). */
  fit?: "cover" | "contain";
}) {
  const [a, b] = TONE[categoryId] ?? TONE.makis;
  const style = {
    "--ta": a, "--tb": b,
    "--lx": `${[68, 28, 52][variant % 3]}%`, "--ly": `${[28, 38, 22][variant % 3]}%`,
    aspectRatio: ratio,
  } as CSSProperties;
  return (
    <span className={`cover ${className}`} style={style} role={label ? "img" : undefined} aria-label={label}>
      {image && fit === "contain" ? (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={image} alt="" aria-hidden className="absolute inset-0 h-full w-full scale-110 object-cover opacity-60 blur-2xl" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={image} alt="" decoding="async" className="absolute inset-0 h-full w-full object-contain" />
        </>
      ) : image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={image} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
      ) : (
        <>
          <span className="plate" />
          {tag && <span className="ph-tag">{tag}</span>}
        </>
      )}
      {video && <CoverVideo src={video} poster={image ?? undefined} />}
    </span>
  );
}
