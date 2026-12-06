import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { CatalogSchema, type Category, type Dish } from "./schema";
import { serverEnv } from "@/lib/env";

export type CatalogSource = "supabase" | "demo" | "unconfigured";
export type LoadedCatalog = { source: CatalogSource; categories: Category[]; dishes: Dish[] };

/**
 * Carga el catálogo vigente en el servidor. Se lee en cada solicitud (sin caché)
 * para que disponibilidad y retiros se reflejen sin recompilar (PRD §08).
 *
 * - supabase: catálogo publicado real (requiere variables de entorno).
 * - demo: semilla local marcada como publicada y disponible. Solo fuera de producción
 *   y con DEMO_CATALOG=1; sirve para previsualizar, nunca para datos reales.
 * - unconfigured: sin fuente; la UI muestra un estado vacío.
 */
export async function loadCatalog(): Promise<LoadedCatalog> {
  const env = serverEnv();
  if (env.supabaseUrl && env.supabaseServiceKey) {
    const { loadFromSupabase } = await import("./supabase-source");
    return { source: "supabase", ...(await loadFromSupabase(env.supabaseUrl, env.supabaseServiceKey)) };
  }
  if (env.demoCatalog) {
    const raw = JSON.parse(await readFile(path.join(process.cwd(), "menu.json"), "utf8"));
    const seed = CatalogSchema.parse(raw);
    const dishes = seed.dishes.map((d) => ({ ...d, is_published: true, availability: true }));
    return { source: "demo", categories: seed.categories, dishes };
  }
  return { source: "unconfigured", categories: [], dishes: [] };
}
