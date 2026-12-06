import { z } from "zod";
import { loadCatalog } from "@/lib/catalog/source";
import { toPublicDish } from "@/lib/catalog/public";
import { recommend } from "@/lib/kenji/recommend";
import { validAnswers, type ModeId } from "@/lib/kenji/questions";

/**
 * POST /api/kenji/recommend (KENJI_LOGIC §5, API propuesta).
 * El cliente solo envía el modo, códigos de opciones y IDs ya mostrados.
 * Nunca acepta platos ni precios del cliente; devuelve un DTO proyectado.
 */
const Body = z.object({
  mode: z.enum(["m1", "m2", "m3", "m4", "m5"]),
  answers: z.record(z.string().max(32), z.string().max(32)).default({}),
  excluded_ids: z.array(z.string().max(64)).max(200).default([]),
});

const MESSAGES = {
  empty: "No encontré platos que coincidan con esas preferencias en este momento. ¿Quieres ajustar tu elección?",
  unavailable: "Las recomendaciones no están disponibles en este momento. La carta sigue disponible para explorar.",
} as const;

export async function POST(req: Request) {
  let body: z.infer<typeof Body>;
  try {
    body = Body.parse(await req.json());
  } catch {
    return Response.json({ error: "Solicitud inválida" }, { status: 400 });
  }
  if (!validAnswers(body.mode as ModeId, body.answers)) {
    return Response.json({ error: "Respuestas no válidas para esta modalidad" }, { status: 400 });
  }

  let catalog;
  try {
    catalog = await loadCatalog();
  } catch {
    return Response.json({ error: "No pudimos consultar la carta. Intenta de nuevo." }, { status: 503 });
  }

  const r = recommend(catalog, body.mode as ModeId, body.answers, body.excluded_ids);
  if (r.status !== "ok") {
    return Response.json({ status: r.status, results: [], has_more: false, message: MESSAGES[r.status] });
  }
  const byId = new Map(catalog.dishes.map((d) => [d.id, d]));
  const results = r.results.flatMap(({ dish_id, reason }) => {
    const dto = toPublicDish(byId.get(dish_id)!);
    if (!dto) return [];
    return [{
      dish_id,
      category_id: dto.category_id,
      name: dto.name,
      price_pen: dto.price_pen,
      description: dto.description,
      cover_image: dto.media.cover_image,
      reason: reason.slice(0, 240),
      detail_url: `/plato/${dish_id}`,
    }];
  });
  return Response.json(
    { status: "ok", results, has_more: r.has_more, message: null },
    { headers: { "Cache-Control": "no-store" } },
  );
}
