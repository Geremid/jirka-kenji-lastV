import type { CSSProperties } from "react";

/** Tonos de marca por categoría para la portada neutra (rojo, terracota, azul, crema). */
const TONE: Record<string, [string, string]> = {
  makis: ["193 31 49", "143 173 191"], autor: ["150 76 51", "193 31 49"], ramen: ["150 76 51", "250 247 240"],
  oshokuji: ["193 31 49", "150 76 51"], teba: ["150 76 51", "193 31 49"], poke: ["143 173 191", "150 76 51"],
  yakimeshi: ["150 76 51", "143 173 191"], nigiris: ["143 173 191", "193 31 49"], sashimi: ["143 173 191", "250 247 240"],
  "age-mono": ["150 76 51", "250 247 240"], postres: ["193 31 49", "143 173 191"], "peru-ryori": ["193 31 49", "143 173 191"],
};

/**
 * Portada neutra mientras no existan fotos reales (PRD §08: no inventar assets).
 * `variant` cambia la dirección de la luz para distinguir fotos del carrusel.
 */
export function Cover({ categoryId, variant = 0, ratio, tag, className = "", label }: {
  categoryId: string; variant?: number; ratio?: string; tag?: string; className?: string; label?: string;
}) {
  const [a, b] = TONE[categoryId] ?? TONE.makis;
  const style = {
    "--ta": a, "--tb": b,
    "--lx": `${[68, 28, 52][variant % 3]}%`, "--ly": `${[28, 38, 22][variant % 3]}%`,
    aspectRatio: ratio,
  } as CSSProperties;
  return (
    <span className={`cover ${className}`} style={style} role={label ? "img" : undefined} aria-label={label}>
      <span className="plate" />
      {tag && <span className="ph-tag">{tag}</span>}
    </span>
  );
}
