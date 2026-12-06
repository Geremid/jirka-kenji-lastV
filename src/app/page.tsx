import { Suspense } from "react";
import Image from "next/image";
import { getPublicCatalog } from "@/lib/catalog/public-catalog";
import { CartaApp } from "@/components/CartaApp";

export default function Home() {
  return (
    <>
      <section className="intro">
        <div className="intro-in">
          {/* Logotipo original, variante de líneas rojas sobre negro (manual pág. 9). Mínimo 160 px (pág. 7). */}
          <h1 className="intro-logo">
            <Image src="/brand/logo-rojo.png" alt="Jirka Restaurant Nikkei" width={176} height={131} priority />
          </h1>
          <div className="brand-bar" aria-hidden>
            <span style={{ background: "#8FADBF" }} /><span style={{ background: "#964C33" }} /><span style={{ background: "#C11F31" }} />
          </div>
          <p className="eyebrow">Restaurant Nikkei · Huaraz</p>
          <p className="lead">Cocina nikkei desde los Andes. Recorre la carta a tu ritmo o deja que <b>Kenji</b> te sugiera algo.</p>
          <a href="#galeria" className="intro-cta">
            Ver la carta
            <svg viewBox="0 0 24 24" aria-hidden><path d="M12 5v14M6 13l6 6 6-6" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </a>
        </div>
      </section>
      <Suspense fallback={<GallerySkeleton />}>
        <Carta />
      </Suspense>
    </>
  );
}

async function Carta() {
  const { source, categories, dishes } = await getPublicCatalog();
  return <CartaApp source={source} categories={categories} dishes={dishes} />;
}

/** Esqueleto de carga (UX-01). */
function GallerySkeleton() {
  return (
    <div className="gallery" aria-hidden>
      <div className="cols" style={{ "--n": 2, paddingTop: 30 } as React.CSSProperties}>
        {[0, 1].map((c) => (
          <div key={c} className="col">
            {[0, 1, 2].map((i) => <div key={i} className="animate-pulse rounded-[14px] bg-papel" style={{ aspectRatio: c ? "4/5" : "4/4.6" }} />)}
          </div>
        ))}
      </div>
    </div>
  );
}
