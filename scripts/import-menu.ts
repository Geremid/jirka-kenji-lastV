/**
 * Importación idempotente de menu.json a Supabase (PRD §08).
 *
 *   npm run import:menu            → simulación: valida y muestra qué cambiaría
 *   npm run import:menu -- --apply → aplica en la base configurada en .env.local
 *
 * Reglas: clave = ID estable; categorías se actualizan; platos nuevos se crean
 * sin publicar y con disponibilidad pendiente; los platos existentes NO se
 * sobrescriben (se respetan los cambios del administrador). Nunca imprime notas internas.
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";
import { CatalogSchema } from "../src/lib/catalog/schema";

const apply = process.argv.includes("--apply");
const seed = CatalogSchema.parse(JSON.parse(readFileSync(path.join(process.cwd(), "menu.json"), "utf8")));
console.log(`Semilla válida: ${seed.categories.length} categorías, ${seed.dishes.length} platos (catálogo ${seed.catalog_version}).`);

const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.log("Sin SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY: solo se validó la semilla.");
  process.exit(0);
}
const db = createClient(url, key, { auth: { persistSession: false } });

async function main() {
  const { data: existing, error } = await db.from("dishes").select("id");
  if (error) throw error;
  const have = new Set((existing ?? []).map((r) => r.id as string));
  const fresh = seed.dishes.filter((d) => !have.has(d.id));
  const extra = [...have].filter((id) => !seed.dishes.some((d) => d.id === id));

  console.log(`Categorías a crear/actualizar: ${seed.categories.length}`);
  console.log(`Platos nuevos: ${fresh.length} · existentes sin tocar: ${seed.dishes.length - fresh.length}`);
  if (extra.length) console.log(`En la base pero no en la semilla (no se borran): ${extra.join(", ")}`);
  if (!apply) { console.log("Simulación terminada. Usa --apply para escribir."); return; }

  const cats = await db.from("categories").upsert(
    seed.categories.map((c) => ({ id: c.id, name: c.name, display_name: c.display_name, sort_order: c.sort_order, common: c.common })),
    { onConflict: "id" },
  );
  if (cats.error) throw cats.error;
  if (fresh.length) {
    const dishes = await db.from("dishes").insert(fresh.map((d) => ({
      id: d.id, category_id: d.category_id, name: d.name, price_pen: d.price_pen, description: d.description,
      ingredients: d.ingredients, availability: null, is_published: false, is_new: d.is_new, is_featured: d.is_featured,
      seed_version: seed.catalog_version,
    })));
    if (dishes.error) throw dishes.error;
  }

  // Sin transacciones en supabase-js: atributos y notas se completan para cualquier plato
  // de la semilla que aún no los tenga, así una ejecución interrumpida se repara al repetirla.
  const [a, n] = await Promise.all([db.from("dish_attributes").select("dish_id"), db.from("dish_private_notes").select("dish_id")]);
  if (a.error) throw a.error;
  if (n.error) throw n.error;
  const hasAttr = new Set(a.data.map((r) => r.dish_id as string));
  const hasNote = new Set(n.data.map((r) => r.dish_id as string));
  const missingAttr = seed.dishes.filter((d) => !hasAttr.has(d.id));
  const missingNote = seed.dishes.filter((d) => d.internal_note && !hasNote.has(d.id));
  if (missingAttr.length) {
    const r = await db.from("dish_attributes").insert(missingAttr.map((d) => ({ dish_id: d.id, attributes: d.attributes })));
    if (r.error) throw r.error;
  }
  if (missingNote.length) {
    const r = await db.from("dish_private_notes").insert(missingNote.map((d) => ({ dish_id: d.id, internal_note: d.internal_note })));
    if (r.error) throw r.error;
  }
  console.log(`Importados ${fresh.length} platos sin publicar (${missingAttr.length} con atributos nuevos). Revísalos y publícalos desde el panel.`);
}

main().catch((e) => { console.error("Error de importación:", e.message ?? e); process.exit(1); });
