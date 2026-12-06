import "server-only";
import { connection } from "next/server";
import { loadCatalog, type CatalogSource } from "./source";
import { toPublicCategory, toPublicDish, type PublicCategory, type PublicDish } from "./public";

export type PublicCatalog = { source: CatalogSource; categories: PublicCategory[]; dishes: PublicDish[] };

/** Carta pública en tiempo de solicitud: la disponibilidad nunca se sirve desde caché. */
export async function getPublicCatalog(): Promise<PublicCatalog> {
  await connection();
  const c = await loadCatalog();
  const categories = c.categories.map(toPublicCategory).sort((a, b) => a.sort_order - b.sort_order);
  const catById = new Map(c.categories.map((x) => [x.id, x]));
  const dishes = c.dishes.flatMap((d) => {
    const p = toPublicDish(d, catById.get(d.category_id));
    return p ? [p] : [];
  });
  return { source: c.source, categories, dishes };
}
