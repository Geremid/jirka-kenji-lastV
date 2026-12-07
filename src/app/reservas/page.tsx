import type { Metadata } from "next";
import Image from "next/image";
import { ReservasApp } from "@/components/ReservasApp";

export const metadata: Metadata = {
  title: "Reservas",
  description: "Reserva tu mesa en Jirka Restaurant Nikkei, Huaraz: individuales, citas, cumpleaños, aniversarios y grupos.",
};

/** /reservas: solicitud de reserva independiente de la carta. */
export default function ReservasPage() {
  return (
    <>
      <section className="intro rs-hero">
        <div className="intro-in">
          <Image src="/brand/logo-rojo.png" alt="Jirka Restaurant Nikkei" width={150} height={112} priority className="intro-logo" />
          <div className="brand-bar" aria-hidden>
            <span style={{ background: "#8FADBF" }} /><span style={{ background: "#964C33" }} /><span style={{ background: "#C11F31" }} />
          </div>
          <p className="eyebrow">Reservas · Huaraz</p>
          <h1 className="pf-title">Reserva tu <span>mesa</span></h1>
          <p className="lead">Una cena tranquila, una cita, un cumpleaños o la mesa para todo el grupo. Elige la ocasión y te guardamos el lugar.</p>
        </div>
      </section>
      <ReservasApp />
    </>
  );
}
