import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { getPublicCatalog } from "@/lib/catalog/public-catalog";
import { DishCard } from "@/components/DishCard";
import { CatalogNotice } from "@/components/CatalogNotice";

export default function Home() {
  return (
    <>
      <section className="bg-negro text-crema">
        <div className="mx-auto grid max-w-5xl justify-items-start gap-3.5 px-[max(16px,env(safe-area-inset-left))] py-8">
          {/* Logotipo original, variante de líneas blancas sobre negro (manual pág. 9). Mínimo 160 px (pág. 7). */}
          <h1>
            <Image src="/brand/logo-blanco.png" alt="Jirka Restaurant Nikkei" width={168} height={125} priority />
          </h1>
          <p className="text-[11.5px] font-medium uppercase tracking-[.2em] text-azul">Carta digital · Huaraz</p>
          <p className="max-w-[32ch] text-[17px] font-light leading-relaxed text-[#E9E3D8]">
            Cocina nikkei desde Huaraz. Recorre la carta a tu ritmo o deja que Kenji te sugiera algo.
          </p>
        </div>
      </section>
      <div className="sticky top-0 z-20 flex items-center justify-end gap-2 border-b border-linea bg-crema px-4 py-2">
        <Link href="/favoritos" className="rounded-full px-3 py-2 text-sm font-medium">Mis favoritos</Link>
      </div>
      <main className="mx-auto max-w-5xl px-4 pb-32">
        <Suspense fallback={<GallerySkeleton />}>
          <Gallery />
        </Suspense>
      </main>
    </>
  );
}

async function Gallery() {
  const { source, categories, dishes } = await getPublicCatalog();
  return (
    <div className="grid gap-8 pt-6">
      <CatalogNotice source={source} />
      {categories.map((c) => {
        const list = dishes.filter((d) => d.category_id === c.id);
        if (!list.length) return null;
        return (
          <section key={c.id} id={c.id} className="grid gap-3">
            <header>
              <h2 className="text-[28px] font-bold leading-tight">{c.name}</h2>
              <p className="text-[13.5px] font-light text-gris">
                {c.subtitle ? `${c.subtitle} · ` : ""}
                <span className="tabular-nums">{list.length}</span> platos{c.pieces ? ` · ${c.pieces} piezas c/u` : ""}
              </p>
            </header>
            <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-3">
              {list.map((d, i) => <DishCard key={d.id} dish={d} wide={i === 0 && list.length > 2} />)}
            </div>
          </section>
        );
      })}
    </div>
  );
}

function GallerySkeleton() {
  return (
    <div className="grid grid-cols-2 gap-2.5 pt-6" aria-hidden>
      {Array.from({ length: 6 }, (_, i) => <div key={i} className="aspect-[4/5] animate-pulse rounded-2xl bg-papel" />)}
    </div>
  );
}
