import type { Metadata } from "next";
import Image from "next/image";
import { CAMPANA } from "@/lib/proformas";
import { ProformasApp } from "@/components/ProformasApp";

export const metadata: Metadata = {
  title: `${CAMPANA.titulo} ${CAMPANA.anio}`,
  description: `Proformas de ${CAMPANA.titulo.toLowerCase()} de Jirka Restaurant Nikkei, Huaraz. Pedidos hasta el ${CAMPANA.hastaTexto}.`,
};

/** /proformas: campaña de cena navideña, independiente de la carta. */
export default function ProformasPage() {
  return (
    <>
      <section className="intro pf-hero">
        <div className="intro-in">
          <Image src="/brand/logo-rojo.png" alt="Jirka Restaurant Nikkei" width={150} height={112} priority className="intro-logo" />
          <div className="brand-bar" aria-hidden>
            <span style={{ background: "#8FADBF" }} /><span style={{ background: "#964C33" }} /><span style={{ background: "#C11F31" }} />
          </div>
          <p className="eyebrow">Proformas · Hasta el {CAMPANA.hastaTexto}</p>
          <h1 className="pf-title">{CAMPANA.titulo} <span>{CAMPANA.anio}</span></h1>
          <p className="lead">Elige tu opción, indica cuántas personas serán y genera tu comprobante para enviarlo por WhatsApp.</p>
        </div>
      </section>
      <ProformasApp />
    </>
  );
}
