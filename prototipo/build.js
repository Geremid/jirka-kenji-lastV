// Genera carta-jirka.html a partir de template.html, ../menu.json y el logo.
// Solo incluye la proyección pública del catálogo (sin internal_note). Uso: node build.js
const fs = require("fs");
const path = require("path");
const here = __dirname;
const m = JSON.parse(fs.readFileSync(path.join(here, "..", "menu.json"), "utf8"));

const cats = m.categories.map(c => {
  const [n, s] = c.display_name.split(" · ");
  return { id: c.id, n, s: s || "", o: c.sort_order, pc: c.common.pieces || null, ts: c.common.table_sauces || [] };
});
const ds = m.dishes.map(d => {
  const a = d.attributes;
  return {
    id: d.id, c: d.category_id, n: d.name, p: d.price_pen, d: d.description, i: d.ingredients,
    pr: a.proteins, f: a.flavors, s: a.spice_level, t: a.textures, dt: a.diet, sv: a.serving, sh: a.shareable,
    co: a.course, tg: a.discovery_tags, st: a.style, iF: a.inferred_flavors, iT: a.inferred_textures,
    w: a.has_wasabi, pc: a.pieces, pa: a.pieces_approximate
  };
});
const logo = "data:image/png;base64," + fs.readFileSync(path.join(here, "assets", "logo-blanco.png")).toString("base64");

const out = fs.readFileSync(path.join(here, "template.html"), "utf8")
  .replace("__CATS__", JSON.stringify(cats))
  .replace("__DISHES__", JSON.stringify(ds))
  .replace("__LOGO_W__", logo);
if (out.includes("internal_note")) throw new Error("Fuga de notas internas");
fs.writeFileSync(path.join(here, "carta-jirka.html"), out);
console.log(`carta-jirka.html: ${cats.length} categorías, ${ds.length} platos, ${(out.length / 1024).toFixed(0)} KB`);
