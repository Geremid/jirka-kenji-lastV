import "server-only";
import { createClient } from "@supabase/supabase-js";
import { CategorySchema, DishSchema, type Category, type Dish } from "./schema";

type Row = {
  id: string; category_id: string; name: string; price_pen: number | string; description: string;
  ingredients: string[]; availability: boolean | null; is_published: boolean; is_new: boolean | null;
  is_featured: boolean | null; dish_attributes: { attributes: unknown } | null;
};

/**
 * Lee el catálogo con la clave de servicio, solo en el servidor. Las notas internas no se consultan.
 * Los registros inválidos se descartan (KENJI_LOGIC §5.1) en vez de romper la carta.
 */
export async function loadFromSupabase(url: string, key: string): Promise<{ categories: Category[]; dishes: Dish[] }> {
  const db = createClient(url, key, { auth: { persistSession: false } });
  const [cats, dishes] = await Promise.all([
    db.from("categories").select("id,name,display_name,sort_order,common").order("sort_order"),
    db
      .from("dishes")
      .select("id,category_id,name,price_pen,description,ingredients,availability,is_published,is_new,is_featured,dish_attributes(attributes)")
      .eq("is_published", true),
  ]);
  if (cats.error) throw new Error(`Supabase categorías: ${cats.error.message}`);
  if (dishes.error) throw new Error(`Supabase platos: ${dishes.error.message}`);

  const categories = cats.data.flatMap((c) => {
    const r = CategorySchema.safeParse({ ...c, common: c.common ?? {} });
    return r.success ? [r.data] : [];
  });
  const out: Dish[] = [];
  for (const d of dishes.data as unknown as Row[]) {
    const r = DishSchema.safeParse({
      ...d,
      price_pen: Number(d.price_pen),
      attributes: d.dish_attributes?.attributes,
      media: { cover_image: null, cover_video: null, photos: [] },
      internal_note: null,
    });
    if (r.success) out.push(r.data);
  }
  return { categories, dishes: out };
}
