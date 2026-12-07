"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { MODES, modeOf, type Answers, type ModeId } from "@/lib/kenji/questions";
import { KEYS, readSession, writeSession } from "@/lib/session";
import { money } from "@/lib/format";
import { useUi } from "./Providers";
import { KenjiMascot, type KenjiState } from "./KenjiMascot";
import { HeartButton } from "./HeartButton";
import { Cover } from "./Cover";

type Result = { dish_id: string; category_id: string; cover_image: string | null; name: string; price_pen: number; reason: string; detail_url: string };
type Flow = {
  step: "modes" | "q" | "results";
  mode: ModeId | null;
  answers: Answers;
  /** Claves respondidas por la persona (las omitidas automáticamente no cuentan para «Volver»). */
  picked: string[];
  viable: string[];
  excluded: string[];
  results: Result[];
  status: "ok" | "empty" | "unavailable" | "exhausted" | "error" | null;
  hasMore: boolean;
};
const fresh = (): Flow => ({ step: "modes", mode: null, answers: {}, picked: [], viable: [], excluded: [], results: [], status: null, hasMore: false });

async function post<T>(url: string, body: unknown): Promise<T> {
  const r = await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  if (!r.ok) throw new Error(String(r.status));
  return r.json() as Promise<T>;
}

const TIPS = [
  "Blub blub… ¿te ayudo a elegir?",
  "¿Primera vez en Jirka? Déjame recomendarte.",
  "¿Fresco y ligero o algo intenso? Yo te guío.",
  "Nado entre la carta para encontrarte algo rico.",
  "Soy un pez con buen gusto. Pregúntame.",
];
const TIPS_MAX = 6;

/** Kenji, anfitrión gastronómico (KEN-01…05): flujos guiados por botones, sin chat ni audio. */
export function Kenji() {
  const pathname = usePathname();
  const { kenjiOpen: open, setKenjiOpen: setOpen } = useUi();
  const [flow, setFlowState] = useState<Flow>(fresh);
  const [busy, setBusy] = useState(false);
  const [bubble, setBubble] = useState<string | null>(null);
  const [drag, setDrag] = useState(0);
  const closeRef = useRef<HTMLButtonElement>(null);
  const fabRef = useRef<HTMLButtonElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const y0 = useRef<number | null>(null);

  const setFlow = useCallback((f: Flow) => { setFlowState(f); writeSession(KEYS.kenji, f); }, []);

  useEffect(() => {
    const saved = readSession<Flow | null>(KEYS.kenji, null);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- restaura la sesión de Kenji tras montar
    if (saved?.step) setFlowState({ ...fresh(), ...saved });
  }, []);

  // Mensajes propios de Kenji en la carta: el primero a los 3 s y luego cada 12 s, 4 s visibles,
  // en el orden definido. Se detienen si la persona ya abrió a Kenji, cerró un mensaje o tras 6 por visita.
  useEffect(() => {
    if (pathname !== "/" || open) return;
    let hide: ReturnType<typeof setTimeout>;
    const say = () => {
      const shown = readSession<number>(KEYS.tips, 0);
      if (shown >= TIPS_MAX || readSession(KEYS.tipsOff, false) || document.visibilityState !== "visible") return;
      writeSession(KEYS.tips, shown + 1);
      setBubble(TIPS[shown % TIPS.length]);
      clearTimeout(hide);
      hide = setTimeout(() => setBubble(null), 4000);
    };
    let every: ReturnType<typeof setInterval>;
    const first = setTimeout(() => { say(); every = setInterval(say, 12000); }, 3000);
    return () => { clearTimeout(first); clearInterval(every); clearTimeout(hide); };
  }, [pathname, open]);

  // Panel abierto: bloquea el fondo, Escape cierra y el foco va al botón de cerrar.
  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    addEventListener("keydown", onKey);
    const t = setTimeout(() => closeRef.current?.focus({ preventScroll: true }), 80);
    return () => { document.body.style.overflow = ""; removeEventListener("keydown", onKey); clearTimeout(t); };
  }, [open, setOpen]);

  const fail = (f: Flow) => setFlow({ ...f, step: "results", status: "error", results: [], hasMore: false });

  const recommend = useCallback(async (f: Flow, excluded: string[]) => {
    setBusy(true);
    try {
      const r = await post<{ status: Flow["status"]; results: Result[]; has_more: boolean }>("/api/kenji/recommend", { mode: f.mode, answers: f.answers, excluded_ids: excluded });
      const exhausted = excluded.length > 0 && r.status === "empty";
      setFlow({ ...f, step: "results", excluded, results: r.results, hasMore: r.has_more, status: exhausted ? "exhausted" : r.status });
      bodyRef.current?.scrollTo({ top: 0 });
    } catch { fail(f); }
    finally { setBusy(false); }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [setFlow]);

  /** Avanza a la siguiente pregunta con candidatos; omite las que no ofrecen alternativas reales. */
  const advance = useCallback(async (f: Flow) => {
    setBusy(true);
    try {
      let answers = f.answers;
      for (;;) {
        const r = await post<{ key: string | null; viable: string[] }>("/api/kenji/options", { mode: f.mode, answers });
        if (!r.key) { await recommend({ ...f, answers }, []); return; }
        if (r.viable.filter((v) => v !== "any").length === 0) { answers = { ...answers, [r.key]: "any" }; continue; }
        setFlow({ ...f, answers, step: "q", viable: r.viable });
        return;
      }
    } catch { fail(f); }
    finally { setBusy(false); }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [recommend, setFlow]);

  const start = (mode: ModeId) => advance({ ...fresh(), mode, step: "q" });

  const answer = (key: string, v: string) => {
    const order = modeOf(flow.mode!).questions(flow.answers).map((q) => q.key);
    const keep = order.slice(0, order.indexOf(key));
    const answers: Answers = Object.fromEntries(Object.entries(flow.answers).filter(([k]) => keep.includes(k)));
    answers[key] = v;
    advance({ ...flow, answers, picked: [...flow.picked.filter((k) => keep.includes(k)), key] });
  };

  const back = () => {
    const last = flow.picked[flow.picked.length - 1];
    if (!last) return setFlow(fresh());
    const order = modeOf(flow.mode!).questions(flow.answers).map((q) => q.key);
    const keep = order.slice(0, order.indexOf(last));
    advance({ ...flow, answers: Object.fromEntries(Object.entries(flow.answers).filter(([k]) => keep.includes(k))), picked: flow.picked.slice(0, -1) });
  };

  const reset = () => setFlow(fresh());
  const close = () => { setOpen(false); setDrag(0); setTimeout(() => fabRef.current?.focus({ preventScroll: true }), 0); };

  const mascot: KenjiState = busy ? "think" : flow.step === "results" && flow.status === "ok" ? "reco" : flow.step === "q" ? "think" : "greet";
  const bigKenji = flow.step === "modes" || flow.step === "q" || (flow.step === "results" && flow.status === "ok");
  const hiddenFab = open || pathname.startsWith("/plato/") || pathname.startsWith("/admin") || pathname.startsWith("/proformas") || pathname.startsWith("/reservas");

  const mode = flow.mode ? modeOf(flow.mode) : null;
  const qs = mode ? mode.questions(flow.answers) : [];
  const current = qs.find((q) => !(q.key in flow.answers));
  const veg = ["vegetal", "vegetariano", "vegano"].includes(flow.answers.protein ?? "");

  return (
    <>
      <button ref={fabRef} type="button" className={`fab${hiddenFab ? " hide" : ""}`} aria-label="Abrir a Kenji, tu guía gastronómico"
        tabIndex={hiddenFab ? -1 : 0} onClick={() => { setBubble(null); writeSession(KEYS.tipsOff, true); setOpen(true); }}>
        <KenjiMascot state={bubble ? "greet" : flow.step === "results" ? "reco" : "idle"} />
      </button>
      {bubble && !hiddenFab && (
        <>
          <button type="button" className="bubble" key={bubble} aria-live="polite" onClick={() => { setBubble(null); writeSession(KEYS.tipsOff, true); setOpen(true); }}>
            {bubble}
          </button>
          <button type="button" className="bubble-x" style={{ bottom: "calc(var(--sb) + 64px)" }} aria-label="Cerrar mensaje de Kenji" onClick={() => { setBubble(null); writeSession(KEYS.tipsOff, true); }}>×</button>
        </>
      )}

      <div className={`scrim${open ? " open" : ""}`} onClick={close} aria-hidden />
      <section className={`sheet${open ? " open" : ""}${drag ? " drag" : ""}`} role="dialog" aria-modal="true" aria-label="Kenji, guía gastronómico"
        style={drag ? { transform: `translateY(${drag}px)` } : undefined} aria-hidden={!open}>
        <div className="s-top"
          onTouchStart={(e) => { y0.current = e.touches[0].clientY; }}
          onTouchMove={(e) => { if (y0.current != null) setDrag(Math.max(0, e.touches[0].clientY - y0.current)); }}
          onTouchEnd={() => { if (drag > 90) close(); else setDrag(0); y0.current = null; }}>
          <div className="grip" aria-hidden />
          <div className={`s-head${bigKenji ? " min" : ""}`}>
            {/* En el saludo y en las preguntas ya aparece Kenji grande: la cabecera solo queda con «cerrar». */}
            {bigKenji ? <div className="who" /> : (
              <>
                <KenjiMascot state={mascot} />
                <div className="who"><b>Kenji</b><span>Tu guía gastronómico en Jirka Nikkei</span></div>
              </>
            )}
            <button ref={closeRef} type="button" className="icon-btn" aria-label="Cerrar Kenji" onClick={close}>
              <svg viewBox="0 0 24 24" aria-hidden><path d="M6 6l12 12M18 6 6 18" strokeLinecap="round" /></svg>
            </button>
          </div>
        </div>

        <div className="s-body" ref={bodyRef} aria-busy={busy}>
          {flow.step === "modes" && (
            <>
              <div className="k-hello">
                {/* Estado «Saludo» (KEN-04): ilustración oficial con guiño, animada al abrir el panel. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/brand/kenji-saludo.png" alt="" aria-hidden width={400} height={281} className="k-hello-img" key={open ? "on" : "off"} />
                <div className="grid gap-1">
                  <p className="k-say">¡Hola! Soy Kenji. ¿Qué te provoca hoy?</p>
                  <p className="note">Elige cómo quieres que te ayude.</p>
                </div>
              </div>
              <ul className="k-modes">
                {MODES.map((m) => (
                  <li key={m.id}>
                    <button type="button" className="k-mode" disabled={busy} onClick={() => start(m.id)}>
                      <div><b>{m.title}</b><span>{m.subtitle}</span></div>
                      <svg viewBox="0 0 24 24" aria-hidden><path d="M9 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" /></svg>
                    </button>
                  </li>
                ))}
              </ul>
              <p className="note">Solo te sugiero platos de la carta que hoy están disponibles. Cuando elijas, nuestro personal toma tu pedido.</p>
            </>
          )}

          {flow.step === "q" && mode && current && (
            <>
              <div className="k-prog">
                <span className="tabular-nums">{qs.indexOf(current) + 1} de {qs.length}</span>
                <span className="bar-p"><i style={{ width: `${((qs.indexOf(current) + 1) / qs.length) * 100}%` }} /></span>
                <span>{mode.title}</span>
              </div>
              <div className="k-hello k-think">
                {/* Estado «Pensando» (KEN-04): ilustración oficial con mirada curiosa. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/brand/kenji-pensando.png" alt="" aria-hidden width={400} height={347} className="k-think-img" key={current.key} />
                <p className="k-say">{current.title}</p>
              </div>
              <div className="k-opts">
                {current.options.filter(([v]) => flow.viable.includes(v)).map(([v, label]) => (
                  <button key={v} type="button" className={`k-opt${v === "any" ? " any" : ""}`} disabled={busy} onClick={() => answer(current.key, v)}>
                    {label}
                  </button>
                ))}
              </div>
              {current.key === "protein" && <p className="note">Para alergias o restricciones estrictas, consulta con nuestro personal antes de pedir.</p>}
              <div className="k-nav">
                <button type="button" onClick={back} disabled={busy}>← Volver</button>
                <button type="button" onClick={reset} disabled={busy}>Empezar de nuevo</button>
              </div>
            </>
          )}

          {flow.step === "results" && (
            <>
              {flow.status === "ok" && mode && (
                <>
                  <div className="k-hello k-reco">
                    {/* Estado «Recomendando» (KEN-04): ilustración oficial con la carta en la aleta. */}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src="/brand/kenji-recomendando.png" alt="" aria-hidden width={400} height={275} className="k-reco-img" key={flow.excluded.length} />
                    <p className="k-say">{flow.excluded.length ? "Otras opciones para ti" : mode.intro}:</p>
                  </div>
                  {veg && <p className="k-warn">Opciones según su preparación base. Confirma las salsas y cualquier restricción con nuestro personal.</p>}
                  {flow.answers.people === "3" && <p className="k-warn">Para tres o más, combina varias opciones. Nuestro personal te orienta sobre las porciones.</p>}
                  <ul className="k-res">
                    {flow.results.map((r) => (
                      <li key={r.dish_id} className="k-card">
                        <Link href={r.detail_url} className="k-thumb" onClick={close} aria-label={`Ver ${r.name}`}>
                          <Cover categoryId={r.category_id} variant={2} image={r.cover_image} />
                        </Link>
                        <div className="k-info">
                          <h3>{r.name}</h3>
                          <span className="price">{money(r.price_pen)}</span>
                          <p className="k-why">{r.reason}</p>
                          <Link href={r.detail_url} className="k-see" onClick={close}>Ver plato →</Link>
                        </div>
                        <HeartButton id={r.dish_id} name={r.name} variant="light" />
                      </li>
                    ))}
                  </ul>
                  <div className="k-acts">
                    {flow.hasMore && <button type="button" className="btn btn-dark" disabled={busy} onClick={() => recommend(flow, [...flow.excluded, ...flow.results.map((r) => r.dish_id)])}>Ver otras opciones</button>}
                    <button type="button" className="btn btn-line" disabled={busy} onClick={back}>Cambiar mis preferencias</button>
                    <Link href="/" className="btn btn-line" onClick={close}>Explorar la carta</Link>
                  </div>
                </>
              )}
              {flow.status === "exhausted" && (
                <>
                  <p className="k-say">Ya te mostré todas las opciones para esa elección.</p>
                  <div className="k-acts">
                    <button type="button" className="btn btn-dark" onClick={reset}>Empezar de nuevo</button>
                    <Link href="/" className="btn btn-line" onClick={close}>Explorar la carta</Link>
                  </div>
                </>
              )}
              {(flow.status === "empty" || flow.status === "unavailable") && (
                <>
                  <p className="k-say">
                    {flow.status === "empty"
                      ? "No encontré platos que coincidan con esas preferencias en este momento. ¿Quieres ajustar tu elección?"
                      : "Las recomendaciones no están disponibles en este momento. La carta sigue abierta para explorar."}
                  </p>
                  <div className="k-acts">
                    <button type="button" className="btn btn-dark" onClick={back}>Cambiar mis preferencias</button>
                    <Link href="/" className="btn btn-line" onClick={close}>Explorar la carta</Link>
                  </div>
                </>
              )}
              {flow.status === "error" && (
                <>
                  <p className="k-say">No pude consultar la carta. Revisa tu conexión e inténtalo de nuevo.</p>
                  <div className="k-acts">
                    <button type="button" className="btn btn-dark" onClick={() => (flow.mode ? advance({ ...flow, step: "q" }) : reset())}>Reintentar</button>
                    <Link href="/" className="btn btn-line" onClick={close}>Explorar la carta</Link>
                  </div>
                </>
              )}
              <div className="k-nav"><span /><button type="button" onClick={reset}>Empezar de nuevo</button></div>
            </>
          )}
        </div>
      </section>
    </>
  );
}
