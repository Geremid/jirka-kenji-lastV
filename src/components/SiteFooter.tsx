import Image from "next/image";
import Link from "next/link";
import { AUTOR, JIRKA, telBonito, waLink } from "@/lib/jirka";

const I = {
  wa: <svg viewBox="0 0 24 24" aria-hidden><path d="M12 3.2a8.8 8.8 0 0 0-7.6 13.2L3.2 20.8l4.5-1.2A8.8 8.8 0 1 0 12 3.2Z" strokeLinejoin="round" /><path d="M9 8.3c.3-.6.6-.6.9-.6h.6c.2 0 .4.1.5.4l.8 1.8c.1.3 0 .5-.1.7l-.5.6c-.1.2-.1.4 0 .6.6 1 1.4 1.8 2.4 2.4.2.1.4.1.6 0l.6-.6c.2-.2.4-.2.7-.1l1.8.8c.3.1.4.3.4.5v.6c0 .3 0 .6-.6.9-.6.4-1.6.6-2.9.1a10 10 0 0 1-5.1-5c-.5-1.4-.3-2.4.1-3Z" /></svg>,
  pin: <svg viewBox="0 0 24 24" aria-hidden><path d="M12 21s-6.5-5.7-6.5-11a6.5 6.5 0 0 1 13 0C18.5 15.3 12 21 12 21z" strokeLinejoin="round" /><circle cx="12" cy="10" r="2.4" /></svg>,
  clock: <svg viewBox="0 0 24 24" aria-hidden><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" strokeLinecap="round" /></svg>,
  ig: <svg viewBox="0 0 24 24" aria-hidden><rect x="4" y="4" width="16" height="16" rx="4.5" /><circle cx="12" cy="12" r="3.6" /></svg>,
  star: <svg viewBox="0 0 24 24" aria-hidden><path d="M12 3.5l2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.8l-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z" strokeLinejoin="round" /></svg>,
  in: <svg viewBox="0 0 24 24" aria-hidden><rect x="4" y="4" width="16" height="16" rx="3" /><path d="M8.5 10.5V16M8.5 8v.01M12 16v-3.2a2 2 0 0 1 4 0V16M12 10.5V16" strokeLinecap="round" /></svg>,
};

/** Pie de la carta: visitar a Jirka, accesos y créditos (de lo más útil a lo menos). */
export function SiteFooter() {
  const anio = 2026;
  return (
    <footer className="site-foot">
      <div className="sf-in">
        <div className="sf-brand">
          <Image src="/brand/logo-rojo.png" alt="Jirka Restaurant Nikkei" width={96} height={72} />
          <div className="brand-bar" aria-hidden>
            <span style={{ background: "#8FADBF" }} /><span style={{ background: "#964C33" }} /><span style={{ background: "#C11F31" }} />
          </div>
          <p>Cocina nikkei desde los Andes.</p>
          <div className="sf-social">
            <a href={JIRKA.instagram} target="_blank" rel="noopener noreferrer">{I.ig}@jirka_nikkei</a>
            <a href={JIRKA.resena} target="_blank" rel="noopener noreferrer">{I.star}Califícanos</a>
          </div>
        </div>

        <section className="sf-col" aria-labelledby="sf-visita">
          <h2 id="sf-visita" className="sf-h">Visítanos</h2>
          <a className="sf-row" href={waLink()} target="_blank" rel="noopener noreferrer">{I.wa}<span><small>WhatsApp y teléfono</small>{telBonito(JIRKA.whatsapp)}</span></a>
          <a className="sf-row" href={JIRKA.mapa} target="_blank" rel="noopener noreferrer">{I.pin}<span><small>Dirección</small>{JIRKA.direccion}</span></a>
          <div className="sf-row">{I.clock}<span><small>Horario de atención</small>
            {JIRKA.horario.map((h) => <span key={h.dias} className="sf-h-row"><b>{h.dias}</b> {h.horas}</span>)}
          </span></div>
        </section>

        <section className="sf-col" aria-labelledby="sf-acc">
          <h2 id="sf-acc" className="sf-h">Planifica tu visita</h2>
          <div className="sf-btns">
            <Link href="/reservas" className="sf-btn sf-btn-main">Reservar mesa</Link>
            <Link href="/proformas" className="sf-btn">Proformas navideñas</Link>
          </div>
        </section>

        <div className="sf-legal">
          <p>© {anio} Jirka Restaurant Nikkei · Huaraz</p>
          <p className="sf-autor">
            Web hecha por <b>{AUTOR.nombre}</b>
            <a href={AUTOR.instagram} target="_blank" rel="noopener noreferrer" aria-label={`Instagram de ${AUTOR.nombre}`}>{I.ig}</a>
            <a href={AUTOR.linkedin} target="_blank" rel="noopener noreferrer" aria-label={`LinkedIn de ${AUTOR.nombre}`}>{I.in}</a>
          </p>
        </div>
      </div>
    </footer>
  );
}

/** Franja con el WhatsApp de Jirka para enviar el comprobante (proformas y reservas). */
export function WhatsAppJirka({ texto, cuando }: { texto: string; cuando: string }) {
  return (
    <a className="wa-bar" href={waLink(texto)} target="_blank" rel="noopener noreferrer">
      <span className="wa-ic">{I.wa}</span>
      <span><small>Envía tu comprobante aquí <b>{cuando}</b></small><b>{telBonito(JIRKA.whatsapp)}</b></span>
    </a>
  );
}
