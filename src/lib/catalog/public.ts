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
  /** Consejo de Kenji construido solo con datos confirmados; null si no hay nada validado que decir. */
  kenji_tip: string | null;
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

const joinEs = (xs: string[]) => (xs.length > 1 ? `${xs.slice(0, -1).join(", ")} y ${xs[xs.length - 1]}` : xs[0]);

/** Consejo integrado en el detalle (KEN-02). Máximo dos frases, sin recetas ni promesas dietarias. */
export function kenjiTip(d: Dish, category?: Category): string | null {
  const a = d.attributes;
  const tips: string[] = [];
  if (a.serving === "dos") tips.push("Está pensado para dos personas; una buena forma de empezar juntos.");
  else if (a.shareable === true) tips.push("Se presta para compartir en la mesa.");
  if (a.diet === "vegano_base" || a.diet === "vegetariano_base")
    tips.push(`Su preparación base es ${a.diet === "vegano_base" ? "vegana" : "vegetariana"}. Confirma las salsas con nuestro personal.`);
  const sauces = category?.common.table_sauces ?? [];
  if (sauces.length && a.diet == null) tips.push(`Se acompaña con ${joinEs(sauces)}, que se sirven aparte.`);
  if (a.has_wasabi === true) tips.push("Lleva wasabi.");
  return tips.length ? tips.slice(0, 2).join(" ") : null;
}

/** Devuelve null si el plato no debe mostrarse en la carta pública. */
export function toPublicDish(d: Dish, category?: Category): PublicDish | null {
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
    kenji_tip: kenjiTip(d, category),
    media: { cover_image: d.media.cover_image, cover_video: d.media.cover_video, photos: d.media.photos },
  };
}
