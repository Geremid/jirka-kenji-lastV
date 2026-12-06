import { z } from "zod";
import { loadCatalog } from "@/lib/catalog/source";
import { viableOptions } from "@/lib/kenji/recommend";
import { modeOf, validAnswers, type ModeId } from "@/lib/kenji/questions";

/**
 * POST /api/kenji/options — qué opciones de la pregunta actual tienen platos disponibles.
 * Evita mostrar chips sin candidatos (KENJI_LOGIC §4) sin exponer el catálogo al cliente.
 */
const Body = z.object({
  mode: z.enum(["m1", "m2", "m3", "m4", "m5"]),
  answers: z.record(z.string().max(32), z.string().max(32)).default({}),
});

export async function POST(req: Request) {
  let body: z.infer<typeof Body>;
  try {
    body = Body.parse(await req.json());
  } catch {
    return Response.json({ error: "Solicitud inválida" }, { status: 400 });
  }
  const mode = body.mode as ModeId;
  if (!validAnswers(mode, body.answers)) return Response.json({ error: "Respuestas no válidas" }, { status: 400 });

  const qs = modeOf(mode).questions(body.answers);
  const next = qs.find((q) => !(q.key in body.answers));
  if (!next) return Response.json({ key: null, viable: [] });

  try {
    const { dishes } = await loadCatalog();
    const viable = viableOptions(dishes, mode, body.answers, next.key, next.options.map(([v]) => v));
    return Response.json({ key: next.key, viable }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ error: "No pudimos consultar la carta. Intenta de nuevo." }, { status: 503 });
  }
}
