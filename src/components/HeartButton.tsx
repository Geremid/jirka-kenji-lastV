"use client";

import { useUi } from "./Providers";

export function HeartIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <path d="M12 20.5s-7.5-4.6-9.3-9.4C1.5 7.8 3.6 4.5 7 4.5c2.1 0 3.6 1.1 5 3 1.4-1.9 2.9-3 5-3 3.4 0 5.5 3.3 4.3 6.6C19.5 15.9 12 20.5 12 20.5z" strokeLinejoin="round" />
    </svg>
  );
}

/** Corazón de favoritos (FAV-01): el mismo estado en galería, detalle, favoritos y Kenji. */
export function HeartButton({ id, name, variant = "card" }: { id: string; name: string; variant?: "card" | "light" }) {
  const { isFav, toggleFav } = useUi();
  const on = isFav(id);
  return (
    <button
      type="button"
      className={`heart heart-${variant}`}
      aria-pressed={on}
      aria-label={`${on ? "Quitar de" : "Guardar en"} favoritos: ${name}`}
      onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggleFav(id); }}
    >
      <span className="hb"><HeartIcon /></span>
    </button>
  );
}

/** Botón grande del detalle. */
export function SaveButton({ id }: { id: string }) {
  const { isFav, toggleFav } = useUi();
  const on = isFav(id);
  return (
    <button type="button" className="save-btn" aria-pressed={on} onClick={() => toggleFav(id)}>
      <HeartIcon />
      <span>{on ? "Guardado en favoritos" : "Guardar en favoritos"}</span>
    </button>
  );
}
