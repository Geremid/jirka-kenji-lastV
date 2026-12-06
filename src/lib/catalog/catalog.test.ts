import { describe, expect, it } from "vitest";
import menu from "../../../menu.json";
import { CatalogSchema } from "./schema";
import { toPublicDish } from "./public";

const seed = CatalogSchema.parse(menu);

describe("Semilla menu.json", () => {
  it("tiene 12 categorías y 74 platos válidos", () => {
    expect(seed.categories).toHaveLength(12);
    expect(seed.dishes).toHaveLength(74);
  });

  it("todos empiezan sin publicar y con disponibilidad pendiente", () => {
    expect(seed.dishes.every((d) => d.is_published === false && d.availability === null)).toBe(true);
  });

  it("rechaza precios no positivos e IDs duplicados", () => {
    const bad = structuredClone(menu) as typeof menu;
    bad.dishes[0].price_pen = 0;
    expect(CatalogSchema.safeParse(bad).success).toBe(false);
    const dup = structuredClone(menu) as typeof menu;
    dup.dishes[1].id = dup.dishes[0].id;
    expect(CatalogSchema.safeParse(dup).success).toBe(false);
  });
});

describe("DTO público (SEC-05)", () => {
  it("no expone atributos internos ni notas", () => {
    const d = { ...seed.dishes.find((x) => x.internal_note)!, is_published: true, availability: true };
    const dto = toPublicDish(d)!;
    const json = JSON.stringify(dto);
    expect(json).not.toContain("internal_note");
    expect(json).not.toContain(d.internal_note!);
    expect(dto).not.toHaveProperty("attributes");
  });

  it("oculta platos sin publicar o con disponibilidad pendiente", () => {
    expect(toPublicDish(seed.dishes[0])).toBeNull();
    expect(toPublicDish({ ...seed.dishes[0], is_published: true, availability: null })).toBeNull();
  });

  it("agotado publicado se muestra con aviso", () => {
    expect(toPublicDish({ ...seed.dishes[0], is_published: true, availability: false })!.availability).toBe("agotado");
  });

  it("el perfil público solo usa datos confirmados", () => {
    const maki = { ...seed.dishes.find((x) => x.id === "maki-furay")!, is_published: true, availability: true };
    expect(toPublicDish(maki)!.profile).not.toContain("Crocante"); // crocante es inferido
  });
});
