"use client";

import { useEffect, useRef, useState } from "react";
import { OCASIONES, RESERVAS, ocasionPorId, type Ocasion } from "@/lib/reservas";
import { dibujarReserva, nuevoCodigo } from "@/lib/voucher";
import { WhatsAppJirka } from "./SiteFooter";

const ICONOS: Record<Ocasion["icono"], React.ReactNode> = {
  uno: <svg viewBox="0 0 24 24" aria-hidden><circle cx="12" cy="8" r="3.5" /><path d="M5 20c.8-3.6 3.6-5.5 7-5.5s6.2 1.9 7 5.5" strokeLinecap="round" /></svg>,
  cita: <svg viewBox="0 0 24 24" aria-hidden><path d="M12 20s-7-4.4-8.7-8.8C2.1 8.2 4.1 5 7.3 5c1.9 0 3.4 1 4.7 2.8C13.3 6 14.8 5 16.7 5c3.2 0 5.2 3.2 4 6.2C19 15.6 12 20 12 20z" strokeLinejoin="round" /></svg>,
  torta: <svg viewBox="0 0 24 24" aria-hidden><path d="M4 20h16M5 20v-7h14v7M5 16.5c1.5 1 2.5 1 3.5 0s2 1 3.5 0 2 1 3.5 0 2-1 3.5 0" strokeLinecap="round" strokeLinejoin="round" /><path d="M12 13V9M12 6.5c-.9-.8-.9-1.8 0-3 .9 1.2.9 2.2 0 3z" strokeLinecap="round" strokeLinejoin="round" /></svg>,
  anillo: <svg viewBox="0 0 24 24" aria-hidden><circle cx="12" cy="14.5" r="5.5" /><path d="M9.5 6.5 12 9l2.5-2.5L13 4h-2z" strokeLinejoin="round" /></svg>,
  grupo: <svg viewBox="0 0 24 24" aria-hidden><circle cx="9" cy="8.5" r="3" /><circle cx="16.5" cy="9.5" r="2.4" /><path d="M3.5 19.5c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5M14.5 14.6c.6-.2 1.3-.3 2-.3 2.2 0 3.8 1.5 4.3 4.2" strokeLinecap="round" /></svg>,
};
const share = <svg viewBox="0 0 24 24" aria-hidden><path d="M12 15V4M8 8l4-4 4 4" strokeLinecap="round" strokeLinejoin="round" /><path d="M6 11H5a1 1 0 0 0-1 1v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7a1 1 0 0 0-1-1h-1" strokeLinecap="round" /></svg>;
const down = <svg viewBox="0 0 24 24" aria-hidden><path d="M12 4v11M8 11l4 4 4-4M5 20h14" strokeLinecap="round" strokeLinejoin="round" /></svg>;
const cerrar = <svg viewBox="0 0 24 24" aria-hidden><path d="M6 6l12 12M18 6 6 18" strokeLinecap="round" /></svg>;

const limpiarCel = (v: string) => v.replace(/\D/g, "").replace(/^51(?=9\d{8}$)/, "");
const hoy = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };

/** Portada de reservas: tipos de reserva, cómo funciona y el botón principal. */
export function ReservasApp() {
  const [abierto, setAbierto] = useState(false);
  const [ocasion, setOcasion] = useState<string | null>(null);
  const abrir = (id: string | null) => { setOcasion(id); setAbierto(true); };

  return (
    <>
      <main className="rs-main">
        <WhatsAppJirka cuando="una vez finalizada tu reserva" texto="Hola Jirka, envío mi comprobante de reserva." />
        <section className="rs-sec">
          <h2 className="rs-h2">¿Qué celebras?</h2>
          <ul className="rs-grid">
            {OCASIONES.map((o) => (
              <li key={o.id}>
                <button type="button" className="rs-card" onClick={() => abrir(o.id)}>
                  <span className="rs-ico">{ICONOS[o.icono]}</span>
                  <span className="rs-tit">{o.titulo}</span>
                  <span className="rs-txt">{o.texto}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>

        <section className="rs-sec">
          <h2 className="rs-h2">Cómo funciona</h2>
          <ol className="rs-steps">
            <li><b>Elige</b><span>La ocasión, el día, la hora y cuántos serán.</span></li>
            <li><b>Genera</b><span>Tu comprobante de reserva con todos los datos.</span></li>
            <li><b>Envía</b><span>Compártelo por WhatsApp a Jirka y te confirmamos la mesa.</span></li>
          </ol>
        </section>
        <p className="note rs-note">La reserva queda confirmada cuando nuestro personal te responde por WhatsApp. No guardamos tus datos en la plataforma.</p>
      </main>

      <div className="rs-cta-bar">
        <button type="button" className="rs-cta" onClick={() => abrir(null)}>Reservar</button>
      </div>

      <Panel abierto={abierto} ocasionInicial={ocasion} onClose={() => setAbierto(false)} />
    </>
  );
}

function Panel({ abierto, ocasionInicial, onClose }: { abierto: boolean; ocasionInicial: string | null; onClose: () => void }) {
  const [paso, setPaso] = useState<"form" | "comprobante">("form");
  const [ocasion, setOcasion] = useState<string | null>(null);
  const [fecha, setFecha] = useState("");
  const [minDia, setMinDia] = useState<string | undefined>(undefined);
  const [hora, setHora] = useState("20:00");
  const [personas, setPersonasN] = useState(2);
  const [personasTxt, setPersonasTxt] = useState("2");
  const [nombre, setNombre] = useState("");
  const [cel, setCel] = useState("");
  const [nota, setNota] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [img, setImg] = useState<{ url: string; file: File } | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const setPersonas = (n: number) => { setPersonasN(n); setPersonasTxt(String(n)); setErr(null); };

  useEffect(() => {
    if (!abierto) return;
    /* eslint-disable react-hooks/set-state-in-effect -- al abrir, se aplica la ocasión elegida */
    setPaso("form"); setErr(null); setAviso(null);
    const dia = hoy(); setMinDia(dia); setFecha((f) => (f && f >= dia ? f : dia));
    if (ocasionInicial) {
      setOcasion(ocasionInicial);
      const o = ocasionPorId(ocasionInicial);
      if (o) { setPersonasN(o.personasSugeridas); setPersonasTxt(String(o.personasSugeridas)); }
    }
    /* eslint-enable react-hooks/set-state-in-effect */
    document.body.style.overflow = "hidden";
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    addEventListener("keydown", k);
    const t = setTimeout(() => closeRef.current?.focus({ preventScroll: true }), 80);
    return () => { document.body.style.overflow = ""; removeEventListener("keydown", k); clearTimeout(t); };
  }, [abierto, ocasionInicial, onClose]);

  async function generar(e: React.FormEvent) {
    e.preventDefault();
    const o = ocasionPorId(ocasion);
    const c = limpiarCel(cel);
    if (!o) return setErr("Elige el tipo de reserva.");
    if (!fecha || fecha < hoy()) return setErr("Elige una fecha de hoy en adelante.");
    if (!hora) return setErr("Elige la hora.");
    if (!nombre.trim()) return setErr("Escribe el nombre de quien reserva.");
    if (!/^9\d{8}$/.test(c)) return setErr("Escribe un celular peruano de 9 dígitos que empiece con 9.");
    setBusy(true);
    try {
      const codigo = nuevoCodigo("RS", Number(fecha.slice(8, 10)), nombre, personas);
      const fechaTexto = new Date(`${fecha}T12:00`).toLocaleDateString("es-PE", { weekday: "long", day: "numeric", month: "long" });
      const blob = await dibujarReserva({
        ocasion: o.titulo, fechaTexto: fechaTexto.charAt(0).toUpperCase() + fechaTexto.slice(1), hora, personas,
        nombre: nombre.trim(), whatsapp: `+51 ${c.replace(/(\d{3})(\d{3})(\d{3})/, "$1 $2 $3")}`,
        comentario: nota.trim(), codigo, emitido: new Date(),
      });
      setImg((prev) => { if (prev) URL.revokeObjectURL(prev.url); return { url: URL.createObjectURL(blob), file: new File([blob], `reserva-jirka-${codigo}.png`, { type: "image/png" }) }; });
      setPaso("comprobante");
    } catch {
      setErr("No se pudo generar el comprobante. Intenta de nuevo.");
    } finally {
      setBusy(false);
    }
  }

  function descargar() {
    if (!img) return;
    const a = document.createElement("a"); a.href = img.url; a.download = img.file.name; a.click();
  }
  async function compartir() {
    if (!img) return;
    const datos = { files: [img.file], title: "Solicitud de reserva · Jirka", text: "Hola Jirka, envío mi solicitud de reserva." };
    if (navigator.canShare?.(datos)) { try { await navigator.share(datos); } catch { /* cancelado */ } }
    else { descargar(); setAviso("Tu navegador no permite compartir imágenes directamente. Descargamos el comprobante: envíalo por WhatsApp a Jirka desde tu galería."); }
  }

  return (
    <>
      <div className={`scrim${abierto ? " open" : ""}`} onClick={onClose} aria-hidden />
      <section className={`sheet pf-sheet${abierto ? " open" : ""}`} role="dialog" aria-modal="true" aria-label="Reserva tu mesa" aria-hidden={!abierto}>
        <div className="s-top">
          <div className="grip" aria-hidden />
          <div className="pf-head">
            <div>
              <p className="pf-num">{paso === "form" ? "Reserva" : "Comprobante listo"}</p>
              <h2>{paso === "form" ? "Reserva tu mesa" : "Envíalo a Jirka"}</h2>
            </div>
            <button ref={closeRef} type="button" className="icon-btn" aria-label="Cerrar" onClick={onClose}>{cerrar}</button>
          </div>
        </div>
        <div className="s-body">
          {paso === "form" && (
            <form className="pf-form" onSubmit={generar} noValidate>
              <div className="rs-info" role="note">
                <svg viewBox="0 0 24 24" aria-hidden><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" strokeLinecap="round" /></svg>
                <p><b>Esta solicitud es solo para separar tu mesa.</b> Si quieres hacer tu pedido por adelantado o elegir tus platos antes de llegar, lo coordinamos contigo por WhatsApp.</p>
              </div>
              <div className="pf-field">
                <span>Tipo de reserva</span>
                <div className="rs-chips" role="radiogroup" aria-label="Tipo de reserva">
                  {OCASIONES.map((o) => (
                    <button key={o.id} type="button" role="radio" aria-checked={ocasion === o.id} className="rs-chip"
                      onClick={() => { setOcasion(o.id); setErr(null); }}>{ICONOS[o.icono]}{o.titulo}</button>
                  ))}
                </div>
              </div>
              <div className="rs-row">
                <label className="pf-field">Fecha<input type="date" min={minDia} value={fecha} onChange={(e) => { setFecha(e.target.value); setErr(null); }} /></label>
                <label className="pf-field">Hora<input type="time" step={900} value={hora} onChange={(e) => { setHora(e.target.value); setErr(null); }} /></label>
              </div>
              <div className="pf-field">
                <span>¿Cuántas personas?</span>
                <div className="pf-stepper">
                  <button type="button" aria-label="Menos personas" disabled={personas <= 1} onClick={() => setPersonas(personas - 1)}>−</button>
                  <input type="number" inputMode="numeric" min={1} max={RESERVAS.maxPersonas} aria-label="Número de personas" value={personasTxt}
                    onChange={(e) => { const v = e.target.value.replace(/\D/g, "").slice(0, 3); setPersonasTxt(v); if (v) setPersonasN(Math.min(RESERVAS.maxPersonas, Math.max(1, Number(v)))); }}
                    onBlur={() => setPersonasTxt(String(personas))} />
                  <button type="button" aria-label="Más personas" disabled={personas >= RESERVAS.maxPersonas} onClick={() => setPersonas(personas + 1)}>+</button>
                </div>
              </div>
              <label className="pf-field">Nombre de quien reserva
                <input type="text" autoComplete="name" maxLength={40} value={nombre} placeholder="Tu nombre" onChange={(e) => { setNombre(e.target.value); setErr(null); }} />
              </label>
              <label className="pf-field">Tu WhatsApp
                <span className="pf-tel"><b>+51</b><input type="tel" inputMode="numeric" autoComplete="tel-national" maxLength={11} value={cel} placeholder="987 654 321" onChange={(e) => { setCel(e.target.value); setErr(null); }} /></span>
              </label>
              <label className="pf-field">Comentario <i className="rs-opt">(opcional)</i>
                <input type="text" maxLength={120} value={nota} placeholder="Sorpresa, decoración, silla de bebé…" onChange={(e) => setNota(e.target.value)} />
              </label>
              {err && <p className="pf-err" role="alert">{err}</p>}
              <button type="submit" className="btn btn-red pf-submit" disabled={busy}>{busy ? "Generando…" : "Generar comprobante"}</button>
            </form>
          )}
          {paso === "comprobante" && img && (
            <div className="pf-voucher">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img.url} alt="Comprobante de tu solicitud de reserva" />
              <button type="button" className="btn btn-red pf-submit" onClick={compartir}>{share}Compartir</button>
              <button type="button" className="btn btn-line" onClick={descargar}>{down}Descargar imagen</button>
              {aviso && <p className="note">{aviso}</p>}
              <WhatsAppJirka cuando="una vez finalizada tu reserva" texto="Hola Jirka, envío mi comprobante de reserva." />
              <p className="note">Pulsa «Compartir», elige WhatsApp y envíalo a este número. Tu mesa queda confirmada cuando te respondamos.</p>
              <button type="button" className="k-see" onClick={() => setPaso("form")}>← Editar datos</button>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
