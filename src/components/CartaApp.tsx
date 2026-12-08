"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { PublicCategory, PublicDish } from "@/lib/catalog/public";
import type { CatalogSource } from "@/lib/catalog/source";
import { KEYS, readSession, writeSession } from "@/lib/session";
import { useUi } from "./Providers";
import { Cover } from "./Cover";
import { HeartButton, HeartIcon } from "./HeartButton";
import { SiteFooter } from "./SiteFooter";

import { money } from "@/lib/format";
const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
/** Enlaces públicos del restaurante (confirmados por Jirka). */
const LINKS = {
  resena: "https://search.google.com/local/writereview?placeid=ChIJ8diVzgsNqZER7YWsQ5GNGrs",
  instagram: "https://www.instagram.com/jirka_nikkei/",
  mapa: "https://maps.app.goo.gl/d8ka6mHZ4YocnNHW7",
};
const AR = ["4/5.4", "4/4.5", "4/5", "4/4.3", "4/5.6", "4/4.8"];
const IDLE_MS = 5000; // PUB-05: valor inicial ajustable en el piloto
const SPEED = 0.022; // px por ms ≈ 22 px/s

type Saved = { cat?: string; q?: string; y?: number };

export function CartaApp({ categories, dishes, source }: { categories: PublicCategory[]; dishes: PublicDish[]; source: CatalogSource }) {
  const { favs, kenjiOpen, setKenjiOpen } = useUi();
  const [cat, setCat] = useState("all");
  const [q, setQ] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  // Los accesos flotantes se esconden cuando aparece el pie (ya trae esos datos).
  const [pieVisible, setPieVisible] = useState(false);
  useEffect(() => {
    const el = document.querySelector(".site-foot");
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setPieVisible(e.isIntersecting), { rootMargin: "0px 0px -80px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const [cols, setCols] = useState(2);
  const [auto, setAuto] = useState(true);
  const [reduced, setReduced] = useState(false);
  const [ready, setReady] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const catById = useMemo(() => new Map(categories.map((c) => [c.id, c])), [categories]);

  // Restaurar filtros y posición al volver del detalle (PUB-09).
  useEffect(() => {
    const s = readSession<Saved>(KEYS.carta, {});
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    const wide = matchMedia("(min-width: 900px)");
    /* eslint-disable react-hooks/set-state-in-effect -- estado del navegador disponible solo tras montar */
    setReduced(mq.matches);
    setAuto(readSession(KEYS.auto, !mq.matches));
    setCols(wide.matches ? 3 : 2);
    if (s.cat && (s.cat === "all" || catById.has(s.cat))) setCat(s.cat);
    if (s.q) { setQ(s.q); setSearchOpen(true); }
    setReady(true);
    /* eslint-enable react-hooks/set-state-in-effect */
    if (s.y) requestAnimationFrame(() => requestAnimationFrame(() => scrollTo(0, s.y!)));
    const onWide = () => setCols(wide.matches ? 3 : 2);
    wide.addEventListener("change", onWide);
    return () => wide.removeEventListener("change", onWide);
  }, [catById]);

  useEffect(() => { if (ready) writeSession(KEYS.carta, { cat, q }); }, [cat, q, ready]);
  const rememberPosition = useCallback(() => writeSession(KEYS.carta, { cat, q, y: scrollY }), [cat, q]);

  // ---------- Recorrido automático contemplativo (PUB-05) ----------
  const autoRef = useRef({ on: false, raf: 0, idle: 0 as unknown as ReturnType<typeof setTimeout>, acc: 0, last: 0 });
  const canAuto = useCallback(
    () => auto && !reduced && !kenjiOpen && document.visibilityState === "visible" && document.activeElement !== searchRef.current,
    [auto, reduced, kenjiOpen],
  );
  const stop = useCallback(() => {
    const a = autoRef.current;
    a.on = false;
    cancelAnimationFrame(a.raf);
  }, []);
  const arm = useCallback(() => {
    const a = autoRef.current;
    stop();
    clearTimeout(a.idle);
    if (!auto || reduced) return;
    a.idle = setTimeout(() => {
      if (!canAuto()) return;
      a.on = true; a.acc = 0; a.last = 0;
      const step = (ts: number) => {
        if (!a.on) return;
        if (!canAuto()) return stop();
        if (a.last) {
          a.acc += (ts - a.last) * SPEED;
          const px = Math.floor(a.acc);
          if (px >= 1) { a.acc -= px; scrollBy(0, px); }
        }
        a.last = ts;
        // Al final de la galería se detiene, sin volver bruscamente al inicio.
        if (innerHeight + scrollY >= document.documentElement.scrollHeight - 2) return stop();
        a.raf = requestAnimationFrame(step);
      };
      a.raf = requestAnimationFrame(step);
    }, IDLE_MS);
  }, [auto, reduced, canAuto, stop]);

  useEffect(() => {
    if (!ready) return;
    const events = ["pointerdown", "touchstart", "wheel", "keydown"] as const;
    events.forEach((e) => addEventListener(e, arm, { passive: true }));
    const vis = () => (document.visibilityState === "visible" ? arm() : stop());
    document.addEventListener("visibilitychange", vis);
    arm();
    const a = autoRef.current;
    return () => {
      events.forEach((e) => removeEventListener(e, arm));
      document.removeEventListener("visibilitychange", vis);
      clearTimeout(a.idle);
      stop();
    };
  }, [arm, stop, ready]);

  // ---------- Filtros ----------
  const term = norm(q.trim());
  const results = useMemo(
    () => (term ? dishes.filter((d) => norm(d.name).includes(term) || d.ingredients.some((i) => norm(i).includes(term)) || norm(catById.get(d.category_id)?.name ?? "").includes(term)) : []),
    [term, dishes, catById],
  );
  const chooseCat = (id: string) => {
    setCat(id); setQ("");
    const g = document.getElementById("galeria");
    const top = document.querySelector<HTMLElement>(".top");
    if (g && top) {
      const y = g.getBoundingClientRect().top + scrollY - top.offsetHeight;
      if (scrollY > y) scrollTo({ top: y });
    }
  };
  const closeSearch = () => { setSearchOpen(false); setQ(""); };

  const card = (d: PublicDish, ratio: string, wide: boolean) => {
    const out = d.availability === "agotado";
    return (
      <article key={d.id} className={`card${wide ? " wide" : ""}${out ? " out" : ""}`}>
        <Link href={`/plato/${d.id}`} className="card-open" onClick={rememberPosition} aria-label={`${d.name}, ${money(d.price_pen)}${out ? ", agotado" : ""}`}>
          <Cover categoryId={d.category_id} ratio={ratio} tag={wide && !out ? "Foto pendiente" : undefined} image={d.media.cover_image} video={out ? null : d.media.cover_video} />
          <span className="card-meta">
            <span className="card-name">{d.name}</span>
            <span className="price">{money(d.price_pen)}</span>
          </span>
        </Link>
        {out ? <span className="badge">Agotado</span> : d.badges[0] && <span className="badge">{d.badges[0] === "nuevo" ? "Nuevo" : "Recomendado"}</span>}
        <HeartButton id={d.id} name={d.name} />
      </article>
    );
  };

  // Galería editorial asimétrica (PUB-03): un destacado ancho y columnas equilibradas.
  const masonry = (list: PublicDish[]) => {
    const blocks: React.ReactNode[] = [];
    let i = 0, k = 0;
    while (i < list.length) {
      if (list.length - i >= 3 || i === 0) { blocks.push(card(list[i], "16/10", true)); i++; }
      const chunk = list.slice(i, i + 6); i += chunk.length;
      if (!chunk.length) break;
      const h = Array(cols).fill(0) as number[];
      const colItems: React.ReactNode[][] = Array.from({ length: cols }, () => []);
      for (const d of chunk) {
        const ratio = AR[k++ % AR.length];
        const [w, hh] = ratio.split("/").map(Number);
        const c = h.indexOf(Math.min(...h));
        h[c] += hh / w;
        colItems[c].push(card(d, ratio, false));
      }
      blocks.push(
        <div key={`c${i}`} className="cols" style={{ "--n": cols } as React.CSSProperties}>
          {colItems.map((items, j) => <div key={j} className="col">{items}</div>)}
        </div>,
      );
    }
    return blocks;
  };

  const shownCats = cat === "all" ? categories : categories.filter((c) => c.id === cat);

  return (
    <>
      <header className="top">
        <div className="bar">
          <nav className="cats" aria-label="Categorías de la carta">
            {[{ id: "all", name: "Todo" }, ...categories].map((c) => (
              <button key={c.id} type="button" className="chip" aria-pressed={!term && cat === c.id} onClick={() => chooseCat(c.id)}>
                {c.name}
              </button>
            ))}
          </nav>
          <div className="top-act">
            <button type="button" className="icon-btn" aria-label="Buscar platos" aria-expanded={searchOpen}
              onClick={() => (searchOpen ? closeSearch() : (setSearchOpen(true), setTimeout(() => searchRef.current?.focus(), 0)))}>
              <svg viewBox="0 0 24 24" aria-hidden><circle cx="10.5" cy="10.5" r="6.5" /><path d="M15.5 15.5 21 21" strokeLinecap="round" /></svg>
            </button>
            <Link href="/favoritos" className={`icon-btn${favs.length ? " fav-on" : ""}`} aria-label={`Mis favoritos (${favs.length})`}>
              <HeartIcon />
              <span className={`count${favs.length ? "" : " zero"}`}>{favs.length}</span>
            </Link>
          </div>
        </div>
        {searchOpen && (
          <div className="search-row">
            <label htmlFor="q" className="sr-only">Buscar por plato o ingrediente</label>
            <input id="q" ref={searchRef} type="search" autoComplete="off" enterKeyHint="search" value={q}
              placeholder="Plato o ingrediente: salmón, quinua…" onChange={(e) => setQ(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()} />
            <button type="button" className="link-btn" onClick={closeSearch}>Cancelar</button>
          </div>
        )}
      </header>

      <main className="gallery" id="galeria" aria-live="polite">
        {source !== "supabase" && (
          <p className="notice">
            {source === "demo"
              ? "Vista previa con datos de demostración: disponibilidad y fotos simuladas."
              : "La carta aún no está conectada. Configura Supabase o activa DEMO_CATALOG=1 en desarrollo."}
          </p>
        )}
        <div className="auto-row">
          <button type="button" className="switch" aria-pressed={auto && !reduced} disabled={reduced}
            title={reduced ? "Desactivado por tu preferencia de movimiento reducido" : undefined}
            onClick={() => { const v = !auto; setAuto(v); writeSession(KEYS.auto, v); }}>
            <span className="knob" aria-hidden />Recorrido automático
          </button>
        </div>

        {term ? (
          <section className="sec">
            <header className="sec-h">
              <h2>Resultados</h2>
              <p className="sec-sub"><span className="tabular-nums">{results.length}</span> {results.length === 1 ? "plato" : "platos"} para «{q.trim()}»</p>
            </header>
            {results.length ? masonry(results) : (
              <div className="empty">
                <p>No encontramos platos con «{q.trim()}». Prueba con otro ingrediente:</p>
                <div className="chips">
                  {["salmón", "langostino", "quinua", "pollo", "maki"].map((x) => (
                    <button key={x} type="button" className="chip" onClick={() => setQ(x)}>{x}</button>
                  ))}
                </div>
                <button type="button" className="btn btn-dark" onClick={() => setKenjiOpen(true)}>Pedir una sugerencia a Kenji</button>
              </div>
            )}
          </section>
        ) : (
          <>
            {shownCats.map((c) => {
              const list = dishes.filter((d) => d.category_id === c.id);
              if (!list.length) return null;
              return (
                <section key={c.id} className="sec" id={`sec-${c.id}`}>
                  <header className="sec-h">
                    <h2>{c.name}</h2>
                    <p className="sec-sub">
                      {c.subtitle ? `${c.subtitle} · ` : ""}<span className="tabular-nums">{list.length}</span> platos{c.pieces ? ` · ${c.pieces} piezas c/u` : ""}
                    </p>
                  </header>
                  {masonry(list)}
                </section>
              );
            })}
            {dishes.length > 0 && (
              <p className="end">
                {cat === "all" ? "Llegaste al final de la carta." : `Eso es todo en ${catById.get(cat)?.name}.`} Cuando elijas, nuestro personal toma tu pedido.
              </p>
            )}
          </>
        )}
      </main>
      <SiteFooter />

      <Link href="/favoritos" className={`fav-cta${favs.length && !kenjiOpen && !pieVisible ? "" : " hide"}`} tabIndex={favs.length ? 0 : -1}>
        <HeartIcon /><span>Ver favoritos ({favs.length})</span>
      </Link>

      {/* Accesos externos del restaurante (solo en la carta). */}
      <nav className={`social-dock${kenjiOpen || pieVisible ? " hide" : ""}`} aria-label="Jirka en Google e Instagram">
        <a href={LINKS.resena} target="_blank" rel="noopener noreferrer" className="sd-btn sd-star" aria-label="Califícanos en Google" data-tip="Califícanos">
          <svg viewBox="0 0 24 24" aria-hidden><path d="M12 3.5l2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.8l-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z" strokeLinejoin="round" /></svg>
        </a>
        <a href={LINKS.instagram} target="_blank" rel="noopener noreferrer" className="sd-btn" aria-label="Instagram de Jirka" data-tip="Instagram">
          <svg viewBox="0 0 24 24" aria-hidden><rect x="4" y="4" width="16" height="16" rx="4.5" /><circle cx="12" cy="12" r="3.6" /><circle cx="17" cy="7" r=".7" /></svg>
        </a>
        <a href={LINKS.mapa} target="_blank" rel="noopener noreferrer" className="sd-btn" aria-label="Ubicación en Google Maps" data-tip="Ubicación">
          <svg viewBox="0 0 24 24" aria-hidden><path d="M12 21s-6.5-5.7-6.5-11a6.5 6.5 0 0 1 13 0C18.5 15.3 12 21 12 21z" strokeLinejoin="round" /><circle cx="12" cy="10" r="2.4" /></svg>
        </a>
      </nav>
    </>
  );
}
