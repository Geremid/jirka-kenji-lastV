import type { Category, Dish } from "./schema";

/**
 * DTO público (PRD SEC-05). Solo estos campos pueden llegar al navegador.
 * Nunca incluir `attributes` completos, `internal_note` ni notas de revisión.
 */
export type PublicCategory = {
  id: string;
  name: string;
  subtitle: string | null;
  sort_order: number;
  pieces: number | null;
};

export type PublicDish = {
  id: string;
  category_id: string;
  name: string;
  price_pen: number;
  description: string;
  ingredients: string[];
  /** Perfil validado: solo atributos confirmados, nunca inferidos. */
  profile: string[];
  availability: "disponible" | "agotado";
  badges: ("nuevo" | "recomendado")[];
  media: { cover_image: string | null; cover_video: string | null; photos: string[] };
};

const FLAVOR_LABEL: Record<string, string> = {
  salado: "Salado", dulce: "Dulce", dulce_sutil: "Toque dulce", agridulce: "Agridulce", acido: "Ácido",
  citrico: "Cítrico", ahumado: "Ahumado", umami: "Umami", ligero: "Ligero", refrescante: "Refrescante",
};
const SPICE_LABEL = { ninguno: "Sin picante", suave: "Picante suave", medio: "Picante medio", intenso: "Picante intenso" } as const;

export function toPublicCategory(c: Category): PublicCategory {
  const [name, subtitle] = c.display_name.split(" · ");
  return { id: c.id, name, subtitle: subtitle ?? null, sort_order: c.sort_order, pieces: c.common.pieces ?? null };
}

export function publicProfile(d: Dish): string[] {
  const a = d.attributes;
  const out = [
    ...a.flavors.map((f) => FLAVOR_LABEL[f] ?? f),
    ...a.textures.map((t) => t.charAt(0).toUpperCase() + t.slice(1)),
  ];
  if (a.spice_level) out.push(SPICE_LABEL[a.spice_level]);
  if (a.pieces) out.push(`${a.pieces_approximate ? "Aprox. " : ""}${a.pieces} piezas`);
  if (a.serving === "dos") out.push("Porción para dos");
  return out;
}

/** Devuelve null si el plato no debe mostrarse en la carta pública. */
export function toPublicDish(d: Dish): PublicDish | null {
  if (!d.is_published || d.availability === null) return null;
  const badges: PublicDish["badges"] = [];
  if (d.is_new === true) badges.push("nuevo");
  if (d.is_featured === true) badges.push("recomendado");
  return {
    id: d.id,
    category_id: d.category_id,
    name: d.name,
    price_pen: d.price_pen,
    description: d.description,
    ingredients: d.ingredients,
    profile: publicProfile(d),
    availability: d.availability ? "disponible" : "agotado",
    badges,
    media: { cover_image: d.media.cover_image, cover_video: d.media.cover_video, photos: d.media.photos },
  };
}
