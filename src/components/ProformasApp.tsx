"use client";

import { useEffect, useRef, useState } from "react";
import { CAMPANA, PROFORMAS, soles, vigente, type Proforma } from "@/lib/proformas";
import { dibujarComprobante, nuevoCodigo } from "@/lib/voucher";
import { WhatsAppJirka } from "./SiteFooter";

type Paso = "form" | "comprobante";

const icono = {
  share: <svg viewBox="0 0 24 24" aria-hidden><path d="M12 15V4M8 8l4-4 4 4" strokeLinecap="round" strokeLinejoin="round" /><path d="M6 11H5a1 1 0 0 0-1 1v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7a1 1 0 0 0-1-1h-1" strokeLinecap="round" /></svg>,
  down: <svg viewBox="0 0 24 24" aria-hidden><path d="M12 4v11M8 11l4 4 4-4M5 20h14" strokeLinecap="round" strokeLinejoin="round" /></svg>,
  x: <svg viewBox="0 0 24 24" aria-hidden><path d="M6 6l12 12M18 6 6 18" strokeLinecap="round" /></svg>,
};

/** Normaliza un celular peruano: acepta «987 654 321» o «+51 987654321». */
const limpiarCel = (v: string) => v.replace(/\D/g, "").replace(/^51(?=9\d{8}$)/, "");

export function ProformasApp() {
  const [abierta, setAbierta] = useState(true);
  const [sel, setSel] = useState<Proforma | null>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- la fecha se evalúa en el navegador
    setAbierta(vigente());
  }, []);

  return (
    <>
      <main className="pf-main">
        <WhatsAppJirka cuando="una vez finalizada tu proforma" texto="Hola Jirka, envío mi comprobante de proforma navideña." />
        {!abierta && <p className="pf-closed">La campaña de {CAMPANA.titulo.toLowerCase()} terminó el {CAMPANA.hastaTexto}. ¡Gracias por acompañarnos!</p>}
        <ul className="pf-list">
          {PROFORMAS.map((p) => (
            <li key={p.id}>
              <button type="button" className="pf-card" onClick={() => setSel(p)} disabled={!abierta}>
                <span className="pf-num">Opción {p.numero}</span>
                <span className="pf-plato">{p.plato}</span>
                <span className="pf-det"><b>Aperitivo</b>{p.aperitivo}</span>
                <span className="pf-det"><b>Acompañamientos</b>{p.acompanamientos.join(" · ")}</span>
                <span className="pf-det"><b>Incluye</b>{p.incluye.join(" y ")}</span>
                <span className="pf-foot">
                  <span className="pf-price">{soles(p.precio)}<small> por persona</small></span>
                  <span className="pf-cta">Elegir</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
        <p className="note pf-note">Precios en soles, por persona. Pedidos hasta el {CAMPANA.hastaTexto}. Tu pedido se confirma por WhatsApp con nuestro personal.</p>
      </main>
      <Panel proforma={sel} onClose={() => setSel(null)} />
    </>
  );
}

function Panel({ proforma, onClose }: { proforma: Proforma | null; onClose: () => void }) {
  const open = !!proforma;
  const [paso, setPaso] = useState<Paso>("form");
  const [personas, setPersonasN] = useState(2);
  const [personasTxt, setPersonasTxt] = useState("2");
  const setPersonas = (n: number) => { setPersonasN(n); setPersonasTxt(String(n)); setErr(null); };
  const [nombre, setNombre] = useState("");
  const [cel, setCel] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [img, setImg] = useState<{ url: string; file: File } | null>(null);
  const [busy, setBusy] = useState(false);
  const [aviso, setAviso] = useState<string | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    addEventListener("keydown", k);
    const t = setTimeout(() => closeRef.current?.focus({ preventScroll: true }), 80);
    return () => { document.body.style.overflow = ""; removeEventListener("keydown", k); clearTimeout(t); };
  }, [open, onClose]);

  // Al abrir otra opción se vuelve al formulario (se conservan nombre y WhatsApp).
  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect -- reinicio del panel al cambiar de opción */
    setPaso("form"); setErr(null); setAviso(null);
    setImg((prev) => { if (prev) URL.revokeObjectURL(prev.url); return null; });
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [proforma]);

  async function generar(e: React.FormEvent) {
    e.preventDefault();
    if (!proforma) return;
    const c = limpiarCel(cel);
    if (!nombre.trim()) return setErr("Escribe el nombre de quien hace el pedido.");
    if (!/^9\d{8}$/.test(c)) return setErr("Escribe un celular peruano de 9 dígitos que empiece con 9.");
    if (!vigente()) return setErr(`La campaña terminó el ${CAMPANA.hastaTexto}.`);
    setBusy(true);
    try {
      const codigo = nuevoCodigo("PR", new Date().getDate(), nombre, personas);
      const blob = await dibujarComprobante({
        proforma, personas, nombre: nombre.trim(), whatsapp: `+51 ${c.replace(/(\d{3})(\d{3})(\d{3})/, "$1 $2 $3")}`, codigo, fecha: new Date(),
      });
      const file = new File([blob], `comprobante-jirka-${codigo}.png`, { type: "image/png" });
      setImg({ url: URL.createObjectURL(blob), file });
      setPaso("comprobante");
    } catch {
      setErr("No se pudo generar el comprobante. Intenta de nuevo.");
    } finally {
      setBusy(false);
    }
  }

  async function compartir() {
    if (!img || !proforma) return;
    const datos = { files: [img.file], title: "Comprobante de proforma · Jirka", text: `Hola Jirka, envío mi proforma de ${CAMPANA.titulo.toLowerCase()} (Opción ${proforma.numero}).` };
    if (navigator.canShare?.(datos)) {
      try { await navigator.share(datos); } catch { /* la persona canceló */ }
    } else {
      descargar();
      setAviso("Tu navegador no permite compartir imágenes directamente. Descargamos el comprobante: envíalo por WhatsApp a Jirka desde tu galería.");
    }
  }

  function descargar() {
    if (!img) return;
    const a = document.createElement("a");
    a.href = img.url; a.download = img.file.name; a.click();
  }

  const total = proforma ? proforma.precio * personas : 0;

  return (
    <>
      <div className={`scrim${open ? " open" : ""}`} onClick={onClose} aria-hidden />
      <section className={`sheet pf-sheet${open ? " open" : ""}`} role="dialog" aria-modal="true" aria-label="Tu proforma" aria-hidden={!open}>
        <div className="s-top">
          <div className="grip" aria-hidden />
          <div className="pf-head">
            <div>
              <p className="pf-num">{paso === "form" ? `Opción ${proforma?.numero ?? ""}` : "Comprobante listo"}</p>
              <h2>{paso === "form" ? proforma?.plato : "Envíalo a Jirka"}</h2>
            </div>
            <button ref={closeRef} type="button" className="icon-btn" aria-label="Cerrar" onClick={onClose}>{icono.x}</button>
          </div>
        </div>
        <div className="s-body">
          {proforma && paso === "form" && (
            <form className="pf-form" onSubmit={generar} noValidate>
              <div className="pf-field">
                <span>¿Para cuántas personas?</span>
                <div className="pf-stepper">
                  <button type="button" aria-label="Menos personas" disabled={personas <= 1} onClick={() => setPersonas(personas - 1)}>−</button>
                  <input type="number" inputMode="numeric" min={1} max={CAMPANA.maxPersonas} aria-label="Número de personas"
                    value={personasTxt}
                    onChange={(e) => {
                      const v = e.target.value.replace(/\D/g, "").slice(0, 3);
                      setPersonasTxt(v);
                      if (v) setPersonas(Math.min(CAMPANA.maxPersonas, Math.max(1, Number(v))));
                    }}
                    onBlur={() => setPersonasTxt(String(personas))} />
                  <button type="button" aria-label="Más personas" disabled={personas >= CAMPANA.maxPersonas} onClick={() => setPersonas(personas + 1)}>+</button>
                </div>
              </div>
              <label className="pf-field">Nombre de quien pide
                <input type="text" autoComplete="name" maxLength={40} value={nombre} placeholder="Tu nombre" onChange={(e) => { setNombre(e.target.value); setErr(null); }} />
              </label>
              <label className="pf-field">Tu WhatsApp
                <span className="pf-tel"><b>+51</b><input type="tel" inputMode="numeric" autoComplete="tel-national" maxLength={11} value={cel} placeholder="987 654 321" onChange={(e) => { setCel(e.target.value); setErr(null); }} /></span>
              </label>
              <div className="pf-sum">
                <span>{personas} × {soles(proforma.precio)}</span>
                <b>{soles(total)}</b>
              </div>
              {err && <p className="pf-err" role="alert">{err}</p>}
              <button type="submit" className="btn btn-red pf-submit" disabled={busy}>{busy ? "Generando…" : "Generar comprobante"}</button>
            </form>
          )}
          {paso === "comprobante" && img && (
            <div className="pf-voucher">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img.url} alt="Comprobante de tu proforma" />
              <button type="button" className="btn btn-red pf-submit" onClick={compartir}>{icono.share}Compartir</button>
              <button type="button" className="btn btn-line" onClick={descargar}>{icono.down}Descargar imagen</button>
              {aviso && <p className="note">{aviso}</p>}
              <WhatsAppJirka cuando="una vez finalizada tu proforma" texto="Hola Jirka, envío mi comprobante de proforma navideña." />
              <p className="note">Pulsa «Compartir», elige WhatsApp y envíalo a este número. Nuestro personal confirmará tu pedido.</p>
              <button type="button" className="k-see" onClick={() => setPaso("form")}>← Editar datos</button>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
