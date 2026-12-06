"use client";

import { useState, useTransition } from "react";
import { publishAll, publishCategory, updateDish } from "./actions";
import { MediaManager } from "./MediaManager";

export type AdminDish = { id: string; category_id: string; name: string; price_pen: number; availability: boolean | null; is_published: boolean };
type Cat = { id: string; name: string; display_name: string; sort_order: number };

const AVAIL = [
  { v: "disponible", label: "Disponible" },
  { v: "agotado", label: "Agotado" },
  { v: "pendiente", label: "Pendiente" },
] as const;
const availOf = (a: boolean | null) => (a === null ? "pendiente" : a ? "disponible" : "agotado");

/** Gestión de la carta sin programar (ADM-02): disponibilidad, publicación y precio. */
export function AdminCarta({ categories, dishes, canEdit }: { categories: Cat[]; dishes: AdminDish[]; canEdit: boolean }) {
  const [msg, setMsg] = useState<{ text: string; bad?: boolean } | null>(null);
  const [pending, start] = useTransition();
  const [filter, setFilter] = useState("");
  const [menu, setMenu] = useState(false);
  const [media, setMedia] = useState<AdminDish | null>(null);

  const run = (fn: () => Promise<{ error?: string }>, ok: string) =>
    start(async () => {
      const r = await fn();
      setMsg(r.error ? { text: r.error, bad: true } : { text: ok });
      setTimeout(() => setMsg(null), 3500);
    });

  const q = filter.trim().toLowerCase();

  return (
    <main className="mx-auto grid max-w-5xl gap-8 px-4 py-6">
      <div className="grid gap-2 rounded-xl bg-papel p-4 text-sm">
        <p><b>Cómo funciona:</b> un plato aparece en la carta cuando está <b>publicado</b>. Los agotados se ven con aviso, pero Kenji no los recomienda. «Pendiente» nunca se muestra.</p>
        {!canEdit && <p className="text-rojo">Tu cuenta es de solo lectura.</p>}
      </div>
      {canEdit && (
        <div className="relative inline-flex w-fit">
          <button disabled={pending} onClick={() => run(() => publishAll("pendientes"), "Todas las categorías publicadas como disponibles")}
            className="rounded-l-full bg-rojo px-5 py-2.5 text-sm font-medium text-crema disabled:opacity-50">
            Publicar todas las categorías
          </button>
          <button disabled={pending} aria-label="Más opciones de publicación" aria-expanded={menu} onClick={() => setMenu(!menu)}
            className="rounded-r-full border-l border-[#8E1624] bg-rojo px-3 py-2.5 text-crema disabled:opacity-50">▾</button>
          {menu && (
            <div className="absolute left-0 top-full z-20 mt-1 w-72 rounded-xl border border-linea bg-white p-1 shadow-lg">
              <button onClick={() => { setMenu(false); run(() => publishAll("todo"), "Todo lo confirmado quedó publicado"); }}
                className="w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-papel">
                <b className="block">Aplicar a todo: publicado</b>
                <span className="text-gris">Publica cada plato con disponibilidad confirmada (incluye agotados).</span>
              </button>
            </div>
          )}
        </div>
      )}
      <input value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="Buscar plato…" aria-label="Buscar plato"
        className="h-11 rounded-full border border-linea bg-white px-4" />

      {categories.map((c) => {
        const list = dishes.filter((d) => d.category_id === c.id && (!q || d.name.toLowerCase().includes(q)));
        if (!list.length) return null;
        const pendingCount = list.filter((d) => d.availability === null).length;
        return (
          <section key={c.id} className="grid gap-2">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <h2 className="text-xl font-bold">{c.display_name}</h2>
              {canEdit && pendingCount > 0 && (
                <button disabled={pending} onClick={() => run(() => publishCategory(c.id), `${c.name}: publicados como disponibles`)}
                  className="rounded-full bg-negro px-4 py-2 text-sm text-crema disabled:opacity-50">
                  Publicar los {pendingCount} pendientes como disponibles
                </button>
              )}
            </div>
            <ul className="divide-y divide-linea overflow-hidden rounded-xl border border-linea bg-white">
              {list.map((d) => (
                <li key={d.id} className="grid grid-cols-1 items-center gap-3 px-4 py-3 sm:grid-cols-[1fr_auto_auto_auto_auto]">
                  <span className="font-medium">{d.name}</span>
                  <button onClick={() => setMedia(d)} className="h-9 rounded-lg border border-linea px-3 text-sm">📷 Fotos</button>
                  <label className="flex items-center gap-1 text-sm">
                    S/
                    <input type="number" step="0.5" min="1" defaultValue={d.price_pen} disabled={!canEdit || pending}
                      aria-label={`Precio de ${d.name}`}
                      onBlur={(e) => { const v = Number(e.target.value); if (v > 0 && v !== d.price_pen) run(() => updateDish({ id: d.id, price_pen: v }), `Precio de ${d.name} actualizado`); }}
                      className="h-9 w-20 rounded-lg border border-linea px-2 tabular-nums" />
                  </label>
                  <select value={availOf(d.availability)} disabled={!canEdit || pending} aria-label={`Disponibilidad de ${d.name}`}
                    onChange={(e) => run(() => updateDish({ id: d.id, availability: e.target.value as "disponible" }), `${d.name}: ${e.target.value}`)}
                    className={`h-9 rounded-lg border px-2 text-sm ${d.availability === false ? "border-rojo text-rojo" : d.availability === null ? "border-linea text-gris" : "border-[#2F6B4F] text-[#2F6B4F]"}`}>
                    {AVAIL.map((a) => <option key={a.v} value={a.v}>{a.label}</option>)}
                  </select>
                  <label className="flex items-center gap-2 text-sm">
                    <input type="checkbox" checked={d.is_published} disabled={!canEdit || pending}
                      onChange={(e) => run(() => updateDish({ id: d.id, is_published: e.target.checked }), `${d.name}: ${e.target.checked ? "publicado" : "oculto"}`)} />
                    Publicado
                  </label>
                </li>
              ))}
            </ul>
          </section>
        );
      })}

      {media && <MediaManager dishId={media.id} dishName={media.name} canEdit={canEdit} onClose={() => setMedia(null)} />}
      {msg && (
        <p role="status" className={`fixed bottom-4 left-1/2 -translate-x-1/2 rounded-xl px-4 py-3 text-sm shadow-lg ${msg.bad ? "bg-rojo text-crema" : "bg-negro text-crema"}`}>
          {msg.text}
        </p>
      )}
    </main>
  );
}
