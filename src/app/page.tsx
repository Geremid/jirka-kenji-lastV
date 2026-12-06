import { Suspense } from "react";
import Image from "next/image";
import { getPublicCatalog } from "@/lib/catalog/public-catalog";
import { CartaApp } from "@/components/CartaApp";

export default function Home() {
  return (
    <>
      <section className="intro">
        <div className="intro-in">
          {/* Logotipo original, variante de líneas blancas sobre negro (manual pág. 9). Mínimo 160 px (pág. 7). */}
          <h1>
            <Image src="/brand/logo-blanco.png" alt="Jirka Restaurant Nikkei" width={168} height={125} priority style={{ margin: "6px 0 10px" }} />
          </h1>
          <p className="eyebrow">Carta digital · Huaraz</p>
          <p className="lead">Cocina nikkei desde Huaraz. Recorre la carta a tu ritmo o deja que Kenji te sugiera algo.</p>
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
