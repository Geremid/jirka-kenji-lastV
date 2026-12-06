import { z } from "zod";

/**
 * Esquema del catálogo privado (semilla menu.json y tablas internas).
 * Null o lista vacía significa "dato desconocido", nunca un negativo confirmado.
 */
const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "ID estable en minúsculas con guiones");

export const SpiceLevel = z.enum(["ninguno", "suave", "medio", "intenso"]);
export const Diet = z.enum(["vegano_base", "vegetariano_base", "no_vegetariano"]);
export const Course = z.enum(["salado", "entrada", "postre"]);
export const RawOrSeared = z.enum(["contains_raw", "surface_seared", "cooked_confirmed"]);

export const AttributesSchema = z.object({
  proteins: z.array(z.string()),
  flavors: z.array(z.string()),
  spice_level: SpiceLevel.nullable(),
  textures: z.array(z.string()),
  temperature: z.string().nullable(),
  methods: z.array(z.string()),
  raw_or_seared_protein: RawOrSeared.nullable(),
  diet: Diet.nullable(),
  serving: z.string().nullable(),
  pieces: z.number().int().positive().nullable(),
  shareable: z.boolean().nullable(),
  course: Course.nullable(),
  discovery_tags: z.array(z.string()),
  inferred_flavors: z.array(z.string()),
  inferred_textures: z.array(z.string()),
  pieces_approximate: z.boolean(),
  has_wasabi: z.boolean().nullable(),
  style: z.string().nullable(),
});

export const MediaSchema = z.object({
  cover_image: z.string().nullable(),
  cover_video: z.string().nullable(),
  photos: z.array(z.string()),
});

export const DishSchema = z.object({
  id: slug,
  category_id: slug,
  name: z.string().min(1),
  price_pen: z.number().positive("El precio debe ser mayor que cero"),
  description: z.string().min(1),
  ingredients: z.array(z.string()),
  attributes: AttributesSchema,
  availability: z.boolean().nullable(),
  is_published: z.boolean(),
  is_new: z.boolean().nullable(),
  is_featured: z.boolean().nullable(),
  media: MediaSchema,
  internal_note: z.string().nullable(),
});

export const CategorySchema = z.object({
  id: slug,
  name: z.string().min(1),
  display_name: z.string().min(1),
  sort_order: z.number().int(),
  common: z
    .object({
      pieces: z.number().int().positive().optional(),
      table_sauces: z.array(z.string()).optional(),
      note: z.string().optional(),
    })
    .default({}),
});

export const CatalogSchema = z
  .object({
    schema_version: z.string(),
    catalog_version: z.string(),
    currency: z.literal("PEN"),
    categories: z.array(CategorySchema).min(1),
    dishes: z.array(DishSchema).min(1),
  })
  .superRefine((c, ctx) => {
    const catIds = new Set<string>();
    for (const cat of c.categories) {
      if (catIds.has(cat.id)) ctx.addIssue({ code: "custom", message: `Categoría duplicada: ${cat.id}` });
      catIds.add(cat.id);
    }
    const dishIds = new Set<string>();
    for (const d of c.dishes) {
      if (dishIds.has(d.id)) ctx.addIssue({ code: "custom", message: `Plato duplicado: ${d.id}` });
      dishIds.add(d.id);
      if (!catIds.has(d.category_id)) ctx.addIssue({ code: "custom", message: `${d.id}: categoría inexistente ${d.category_id}` });
    }
  });

export type Attributes = z.infer<typeof AttributesSchema>;
export type Dish = z.infer<typeof DishSchema>;
export type Category = z.infer<typeof CategorySchema>;
export type Catalog = z.infer<typeof CatalogSchema>;
