import { describe, expect, it } from "vitest";
import menu from "../../../menu.json";
import { CatalogSchema, type Dish } from "@/lib/catalog/schema";
import { candidates, recommend, viableOptions } from "./recommend";
import type { Answers, ModeId } from "./questions";
import { validAnswers } from "./questions";

/** Fixture de prueba: la semilla real con publicación y disponibilidad explícitas (KENJI_LOGIC §6). */
const seed = CatalogSchema.parse(menu);
const fixture = (patch: (d: Dish) => Partial<Dish> = () => ({})) => ({
  categories: seed.categories,
  dishes: seed.dishes.map((d) => ({ ...d, is_published: true, availability: true, ...patch(d) })),
});
const catalog = fixture();
const ids = (mode: ModeId, a: Answers) => candidates(catalog.dishes, mode, a).map((d) => d.id);
const byId = new Map(catalog.dishes.map((d) => [d.id, d]));

describe("M1 · Recomiéndame algo", () => {
  it("dulce + salado: candidatos de perfil dulce, sin postres", () => {
    const r = recommend(catalog, "m1", { profile: "sweet", course: "salado" });
    expect(r.status).toBe("ok");
    const top = r.results.map((x) => x.dish_id);
    expect(top.every((id) => ["golden-maki", "poke-tropical", "costillar-bbq", "alitas-bbq"].includes(id))).toBe(true);
    expect(ids("m1", { profile: "sweet", course: "salado" }).some((id) => byId.get(id)!.attributes.course === "postre")).toBe(false);
  });

  it("crocante + pollo: solo pollo y sin afirmar textura confirmada si es inferida", () => {
    const r = recommend(catalog, "m1", { profile: "crunch", protein: "pollo" });
    for (const x of r.results) {
      expect(byId.get(x.dish_id)!.attributes.proteins).toContain("pollo");
      if (!byId.get(x.dish_id)!.attributes.textures.includes("crocante")) expect(x.reason).not.toMatch(/Tiene una textura/);
    }
    expect(r.results.map((x) => x.dish_id)).toEqual(expect.arrayContaining(["chicken-maki", "chicken-katsu"]));
  });
});

describe("M2 · Quiero probar algo nuevo", () => {
  it("autor + salado: solo los tres platos de autor y sin decir que son recientes", () => {
    const r = recommend(catalog, "m2", { disc: "autor", course: "salado" });
    expect(r.results.map((x) => x.dish_id).sort()).toEqual(["ceviche-jirka", "piqueo-de-fronteras", "sashimi-3000"]);
    for (const x of r.results) expect(x.reason).not.toMatch(/nuevo|reciente/i);
  });

  it("regional: participan Poke Jirka, Poke Huascarán y Ceviche Jirka", () => {
    expect(ids("m2", { disc: "regional" })).toEqual(expect.arrayContaining(["poke-jirka", "poke-huascaran", "ceviche-jirka"]));
  });

  it("sorpréndeme: no repite categoría cuando hay variedad", () => {
    const r = recommend(catalog, "m2", { disc: "any", course: "any" });
    const cats = r.results.map((x) => byId.get(x.dish_id)!.category_id);
    expect(new Set(cats).size).toBe(cats.length);
  });
});

describe("M3 · Según mis gustos", () => {
  it("vegano: solo Veggie Maki y Tempura de verduras", () => {
    expect(ids("m3", { protein: "vegano" }).sort()).toEqual(["tempura-verduras", "veggie-maki"]);
  });

  it("vegetariano: incluye Veggie Ramen y Veggie Poke, excluye Veggie Teriyaki", () => {
    const v = ids("m3", { protein: "vegetariano" });
    expect(v).toEqual(expect.arrayContaining(["veggie-maki", "veggie-ramen", "veggie-poke", "tempura-verduras"]));
    expect(v).not.toContain("veggie-teriyaki");
  });

  it("sin picante: solo nivel confirmado 'ninguno', sin nigiris ni intensidad desconocida", () => {
    const v = ids("m3", { spice: "ninguno" });
    expect(v).toEqual(expect.arrayContaining(["miso-ramen", "ebi-yakimeshi", "ebi-tempura"]));
    expect(v.some((id) => id.startsWith("nigiri-"))).toBe(false);
    expect(v).not.toContain("red-maki");
    expect(v.every((id) => byId.get(id)!.attributes.spice_level === "ninguno")).toBe(true);
  });

  it("pollo + intenso: Alitas Buffalo; Alitas Picantes (medio) no coincide", () => {
    const v = ids("m3", { protein: "pollo", spice: "intenso" });
    expect(v).toEqual(["alitas-buffalo"]);
  });

  it("pescado + agridulce: Poke Jirka primero; Golden Maki no se presenta como agridulce", () => {
    const r = recommend(catalog, "m3", { protein: "pescado", taste: "agridulce" });
    expect(r.results[0].dish_id).toBe("poke-jirka");
    const golden = r.results.find((x) => x.dish_id === "golden-maki");
    if (golden) expect(golden.reason).not.toMatch(/agridulce/);
  });
});

describe("M4 · Para compartir", () => {
  it("2 + algo para picar: prioriza Piqueo de Fronteras con porción para dos", () => {
    const r = recommend(catalog, "m4", { people: "2", kind: "picar" });
    expect(r.results[0].dish_id).toBe("piqueo-de-fronteras");
    expect(r.results[0].reason).toMatch(/dos personas/);
  });

  it("3+ + postre: solo postres compartibles, sin prometer que alcanza para tres", () => {
    const r = recommend(catalog, "m4", { people: "3", kind: "postre" });
    for (const x of r.results) {
      expect(byId.get(x.dish_id)!.attributes.course).toBe("postre");
      expect(x.reason).not.toMatch(/tres|alcanza/i);
    }
  });

  it("Sashimi 3.000 no entra por defecto (no confirmado como compartible)", () => {
    expect(ids("m4", { people: "any", kind: "any" })).not.toContain("sashimi-3000");
  });
});

describe("M5 · Algo rápido", () => {
  it("fondo: solo categorías de fondo, sin minutos", () => {
    const fondo = ["oshokuji", "ramen", "yakimeshi", "poke", "peru-ryori"];
    const r = recommend(catalog, "m5", { what: "fondo" });
    for (const x of r.results) {
      expect(fondo).toContain(byId.get(x.dish_id)!.category_id);
      expect(x.reason).not.toMatch(/minuto/i);
    }
  });
  it("postre: solo postres", () => {
    expect(ids("m5", { what: "postre" }).every((id) => byId.get(id)!.category_id === "postres")).toBe(true);
  });
});

describe("Reglas universales", () => {
  it("excluye agotados, ocultos y disponibilidad null aunque sean destacados", () => {
    const cat = fixture((d) =>
      d.id === "poke-jirka" ? { availability: false, is_featured: true }
      : d.id === "golden-maki" ? { is_published: false }
      : d.id === "alitas-bbq" ? { availability: null } : {});
    const all = (["m1", "m2", "m3", "m4", "m5"] as ModeId[]).flatMap((m) => candidates(cat.dishes, m, {}).map((d) => d.id));
    expect(all).not.toContain("poke-jirka");
    expect(all).not.toContain("golden-maki");
    expect(all).not.toContain("alitas-bbq");
  });

  it("filtro incompatible: resultado vacío sin relajar restricciones", () => {
    expect(recommend(catalog, "m3", { protein: "vegano", spice: "intenso" }).status).toBe("empty");
  });

  it("la semilla real (sin publicar) no produce recomendaciones", () => {
    expect(recommend(seed, "m5", { what: "any" }).status).toBe("unavailable");
  });

  it("más opciones: no repite IDs y se agota", () => {
    const seen: string[] = [];
    for (let i = 0; i < 20; i++) {
      const r = recommend(catalog, "m5", { what: "postre" }, seen);
      if (r.status !== "ok") break;
      for (const x of r.results) { expect(seen).not.toContain(x.dish_id); seen.push(x.dish_id); }
    }
    expect(recommend(catalog, "m5", { what: "postre" }, seen).status).toBe("empty");
  });

  it("es determinista", () => {
    const a = recommend(catalog, "m1", { profile: "any", protein: "any" });
    expect(recommend(catalog, "m1", { profile: "any", protein: "any" })).toEqual(a);
  });
});

describe("Opciones viables", () => {
  it("vegano oculta sabores sin afinidad y deja Crocante", () => {
    const v = viableOptions(catalog.dishes, "m3", { protein: "vegano" }, "taste", ["salado", "ahumado", "crocante", "any"]);
    expect(v).toEqual(["crocante", "any"]);
  });
  it("picante: pollo tiene todos los niveles confirmados; vegano solo «sin picante»", () => {
    const v = viableOptions(catalog.dishes, "m3", { protein: "pollo" }, "spice", ["ninguno", "suave", "medio", "intenso", "any"]);
    expect(v).toEqual(["ninguno", "suave", "medio", "intenso", "any"]);
    const veg = viableOptions(catalog.dishes, "m3", { protein: "vegano" }, "spice", ["ninguno", "suave", "medio", "intenso", "any"]);
    expect(veg).toEqual(["ninguno", "any"]);
  });
});

describe("Validación de respuestas", () => {
  it("acepta opciones válidas y rechaza texto libre o claves ajenas", () => {
    expect(validAnswers("m3", { protein: "vegano", spice: "ninguno" })).toBe(true);
    expect(validAnswers("m3", { protein: "<script>" })).toBe(false);
    expect(validAnswers("m5", { what: "fondo", extra: "x" })).toBe(false);
  });
});
