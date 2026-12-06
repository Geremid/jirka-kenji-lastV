import type { Category, Dish } from "@/lib/catalog/schema";
import type { Answers, ModeId } from "./questions";

/**
 * Motor de recomendación de Kenji (KENJI_LOGIC §5). Función pura y determinista:
 * sin azar, sin IA generativa y sin puntos por precio, margen o ventas.
 */
export type Recommendation = { dish_id: string; reason: string };
export type RecommendResult =
  | { status: "ok"; results: Recommendation[]; has_more: boolean }
  | { status: "empty"; results: []; has_more: false }
  | { status: "unavailable"; results: []; has_more: false };

const GROUPS: Record<string, string[]> = {
  pescado: ["salmon", "atun", "corvina", "trucha", "pejerrey", "pescado_no_especificado"],
  mariscos: ["langostino", "pulpo", "cangrejo", "calamar", "conchas"],
  pollo: ["pollo"],
  rescerdo: ["res", "cerdo"],
};
const M4_PICAR = ["age-mono", "sashimi", "teba", "makis"];
const M5_GROUPS: Record<string, string[]> = {
  empezar: ["age-mono", "sashimi", "nigiris"],
  fondo: ["oshokuji", "ramen", "yakimeshi", "poke", "peru-ryori"],
  makis: ["makis", "nigiris"],
  postre: ["postres"],
};
const REGIONAL_WORDS = ["cushuro", "quinua", "trucha", "tumbo", "pejerrey", "choclo", "camote"];

type Profile = { f?: string[]; t?: string[]; partial?: string[] };
const PROFILES: Record<string, Profile> = {
  light: { f: ["ligero", "refrescante"] }, crunch: { t: ["crocante"] },
  bold: { f: ["umami", "ahumado"], t: ["consistente"] }, sweet: { f: ["dulce"], partial: ["dulce_sutil"] },
  salado: { f: ["salado"] }, dulce: { f: ["dulce"], partial: ["dulce_sutil"] }, agridulce: { f: ["agridulce"] },
  acido: { f: ["acido", "citrico"] }, ahumado: { f: ["ahumado"] }, umami: { f: ["umami"] },
  crocante: { t: ["crocante"] }, ligero: { f: ["ligero", "refrescante"] },
};
const FLAVOR_WORD: Record<string, string> = {
  salado: "salado", dulce: "dulce", agridulce: "agridulce", acido: "ácido", citrico: "cítrico",
  ahumado: "ahumado", umami: "umami", ligero: "ligero", refrescante: "refrescante",
};

const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const isSalty = (d: Dish) => d.attributes.course === "salado" || d.attributes.course === "entrada";
const eligible = (d: Dish) => d.is_published === true && d.availability === true;

function proteinOk(d: Dish, g: string | undefined): boolean {
  if (!g || g === "any") return true;
  const diet = d.attributes.diet;
  if (g === "vegetal" || g === "vegetariano") return diet === "vegano_base" || diet === "vegetariano_base";
  if (g === "vegano") return diet === "vegano_base";
  return d.attributes.proteins.some((p) => GROUPS[g]?.includes(p));
}

function discoveryMatch(d: Dish, k: string): boolean {
  const a = d.attributes;
  if (k === "autor") return d.category_id === "autor";
  if (k === "regional") return a.discovery_tags.includes("regional");
  if (k === "fusion") return a.discovery_tags.includes("fusion") || a.style === "fusion";
  if (k === "japones") return a.style === "japones";
  return true;
}

/** Filtros explícitos (§5.2). Nunca se relajan automáticamente. */
export function candidates(dishes: Dish[], mode: ModeId, a: Answers): Dish[] {
  let L = dishes.filter(eligible);
  switch (mode) {
    case "m1":
      L = L.filter((d) => proteinOk(d, a.protein));
      if (a.profile === "sweet") {
        if (a.course === "postre") L = L.filter((d) => d.attributes.course === "postre");
        else if (a.course === "salado") L = L.filter(isSalty);
      } else L = L.filter((d) => d.attributes.course !== "postre");
      break;
    case "m2":
      if (a.disc && a.disc !== "any") L = L.filter((d) => discoveryMatch(d, a.disc));
      if (a.course === "salado") L = L.filter(isSalty);
      else if (a.course === "postre") L = L.filter((d) => d.attributes.course === "postre");
      break;
    case "m3":
      L = L.filter((d) => proteinOk(d, a.protein));
      if (a.spice === "ninguno") L = L.filter((d) => d.attributes.spice_level === "ninguno" && d.attributes.has_wasabi !== true);
      else if (a.spice && a.spice !== "any") L = L.filter((d) => d.attributes.spice_level === a.spice);
      break;
    case "m4":
      L = L.filter((d) => d.attributes.shareable === true || (d.category_id === "makis" && d.attributes.pieces === 10));
      if (a.kind === "picar") L = L.filter((d) => M4_PICAR.includes(d.category_id) || d.id === "piqueo-de-fronteras");
      else if (a.kind === "experiencia")
        L = L.filter((d) => d.attributes.course !== "postre" && ((d.category_id === "autor" && d.attributes.shareable === true) || d.attributes.discovery_tags.length > 0));
      else if (a.kind === "postre") L = L.filter((d) => d.attributes.course === "postre" && d.attributes.shareable === true);
      break;
    case "m5":
      if (a.what && M5_GROUPS[a.what]) L = L.filter((d) => M5_GROUPS[a.what].includes(d.category_id));
      break;
  }
  return L;
}

/** Afinidad de perfil (§5.3): +40 confirmado, +20 textura, +15 parcial, +8 inferido. */
export function profileScore(d: Dish, key: string): { score: number; why: string | null } {
  const P = PROFILES[key];
  const a = d.attributes;
  let score = 0;
  let why: string | null = null;
  if (!P) return { score, why };
  if (P.f) {
    const hit = P.f.find((x) => a.flavors.includes(x));
    if (hit) { score += 40; why = `Tiene un sabor ${FLAVOR_WORD[hit]}.`; }
    else if (P.partial?.some((x) => a.flavors.includes(x))) { score += 15; why = "Sabor salado con un toque dulce."; }
    else {
      const inf = P.f.find((x) => a.inferred_flavors.includes(x));
      if (inf) { score += 8; why = `Por sus ingredientes, podría resultarte ${FLAVOR_WORD[inf]}.`; }
    }
  }
  if (P.t) {
    const hit = P.t.find((x) => a.textures.includes(x));
    if (hit) { score += 20; why = why ?? `Tiene una textura ${hit}.`; }
    else if (!why) {
      const inf = P.t.find((x) => a.inferred_textures.includes(x));
      if (inf) { score += 8; why = `Por su preparación, suele resultar ${inf}.`; }
    }
  }
  return { score, why };
}

function discoveryReason(d: Dish, k: string): string {
  if (k === "autor") return `Una creación de Jirka. ${d.description}`;
  if (k === "regional") {
    const found = REGIONAL_WORDS.filter((w) => d.ingredients.some((i) => norm(i).includes(w)));
    return found.length ? `Con identidad regional: lleva ${found.slice(0, 2).join(" y ")}.` : `Con identidad regional. ${d.description}`;
  }
  if (k === "fusion") return `Fusión peruano-japonesa. ${d.description}`;
  return `De estilo japonés. ${d.description}`;
}

type Scored = { d: Dish; score: number; reason: string };

function scoreDish(d: Dish, mode: ModeId, a: Answers): Scored {
  let score = 0;
  const why: string[] = [];
  const at = d.attributes;
  const prof = mode === "m1" ? a.profile : mode === "m3" ? a.taste : undefined;
  if (prof && prof !== "any") {
    const r = profileScore(d, prof);
    score += r.score;
    if (r.why) why.push(r.why);
  }
  if (mode === "m3") {
    if (a.spice && ["suave", "medio", "intenso"].includes(a.spice) && at.spice_level === a.spice) {
      score += 30;
      why.push(`Picante ${a.spice}, según la cocina.`);
    }
    if (a.spice === "ninguno") why.push("Sin picante en su preparación.");
  }
  if (mode === "m2") {
    const k = a.disc && a.disc !== "any" ? a.disc
      : d.category_id === "autor" ? "autor"
      : at.discovery_tags.includes("regional") ? "regional"
      : at.discovery_tags.includes("fusion") || at.style === "fusion" ? "fusion"
      : at.style === "japones" ? "japones" : null;
    if (a.disc && a.disc !== "any") score += 25;
    if (k) why.push(discoveryReason(d, k));
  }
  if (mode === "m4") {
    const forTwo = a.people === "2" && at.serving === "dos";
    if (forTwo) { score += 20; why.push("Porción pensada para dos personas."); }
    else if (at.shareable === true && d.category_id !== "makis") why.push(at.pieces ? `Confirmado para compartir; trae ${at.pieces} piezas.` : "Confirmado para compartir.");
    else if (d.category_id === "makis") why.push("Sus 10 piezas se prestan para degustar entre varios.");
    if (at.shareable === true && d.category_id !== "makis") score += 10;
  }
  if (!why.length) {
    why.push((mode === "m1" || mode === "m3") && a.protein && a.protein !== "any"
      ? `Otra opción con el ingrediente que elegiste. ${d.description}`
      : d.description);
  }
  return { d, score, reason: why.slice(0, 2).join(" ") };
}

function sortStable(list: Scored[], order: Map<string, number>): Scored[] {
  return list.sort((x, y) =>
    y.score - x.score ||
    Number(y.d.is_featured === true) - Number(x.d.is_featured === true) ||
    (order.get(x.d.category_id) ?? 99) - (order.get(y.d.category_id) ?? 99) ||
    (x.d.id < y.d.id ? -1 : 1));
}

/** Diversifica categorías cuando la siguiente opción está a ≤10 puntos de la mejor restante (§5.4). */
function pickDiverse(rem: Scored[], n: number, out: Scored[] = []): Scored[] {
  const used = new Set(out.map((x) => x.d.category_id));
  while (out.length < n && rem.length) {
    let idx = 0;
    const best = rem[0];
    if (used.has(best.d.category_id)) {
      const alt = rem.findIndex((x) => !used.has(x.d.category_id) && best.score - x.score <= 10);
      if (alt > 0) idx = alt;
    }
    const [x] = rem.splice(idx, 1);
    out.push(x);
    used.add(x.d.category_id);
  }
  return out;
}

/**
 * Opciones con candidatos para la siguiente pregunta (§4: no mostrar chips sin candidatos).
 * Las preguntas de perfil son ranking: se muestran si al menos un candidato tiene afinidad.
 */
export function viableOptions(dishes: Dish[], mode: ModeId, answers: Answers, key: string, options: readonly string[]): string[] {
  return options.filter((v) => {
    if (v === "any") return true;
    const c = candidates(dishes, mode, { ...answers, [key]: v });
    if (!c.length) return false;
    if (key === "profile" || key === "taste") return c.some((d) => profileScore(d, v).score > 0);
    return true;
  });
}

export function recommend(
  catalog: { categories: Category[]; dishes: Dish[] },
  mode: ModeId,
  answers: Answers,
  excludedIds: string[] = [],
): RecommendResult {
  if (!catalog.dishes.some(eligible)) return { status: "unavailable", results: [], has_more: false };
  const excluded = new Set(excludedIds);
  const pool = candidates(catalog.dishes, mode, answers).filter((d) => !excluded.has(d.id));
  if (!pool.length) return { status: "empty", results: [], has_more: false };

  const order = new Map(catalog.categories.map((c) => [c.id, c.sort_order]));
  const scored = sortStable(pool.map((d) => scoreDish(d, mode, answers)), order);
  let out: Scored[] = [];
  if (mode === "m2" && (!answers.disc || answers.disc === "any")) {
    const groups: ((d: Dish) => boolean)[] = [
      (d) => d.category_id === "autor",
      (d) => d.attributes.discovery_tags.includes("regional") || d.attributes.discovery_tags.includes("fusion") || d.attributes.style === "fusion",
      (d) => d.attributes.style === "japones",
    ];
    for (const g of groups) {
      const i = scored.findIndex((x) => g(x.d) && !out.some((o) => o.d.category_id === x.d.category_id));
      if (i >= 0) out.push(scored.splice(i, 1)[0]);
    }
  }
  out = pickDiverse(scored, 3, out);
  return {
    status: "ok",
    results: out.map((x) => ({ dish_id: x.d.id, reason: x.reason })),
    has_more: scored.length > 0,
  };
}
