import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { getPublicCatalog } from "@/lib/catalog/public-catalog";
import { FavoritesList } from "@/components/FavoritesList";

export const metadata: Metadata = { title: "Mis favoritos" };

/** Mis favoritos (FAV-03/04): no es un carrito ni genera pedidos. */
export default function FavoritesPage() {
  return (
    <>
      <div className="sticky top-[env(safe-area-inset-top)] z-[2] flex items-center gap-1.5 border-b border-linea bg-crema px-[max(10px,env(safe-area-inset-left))] py-2">
        <Link href="/" className="icon-btn" aria-label="Volver a la carta">
          <svg viewBox="0 0 24 24" aria-hidden><path d="M15 5 8 12l7 7" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </Link>
        <h1 className="text-[19px] font-bold">Mis favoritos</h1>
      </div>
      <main className="mx-auto grid max-w-xl gap-[18px] px-[max(16px,env(safe-area-inset-left))] pb-[calc(120px+env(safe-area-inset-bottom))] pt-[22px]">
        <p className="text-[17px] font-light leading-snug">Guarda los platos que te interesan. Realiza tu pedido con nuestro personal.</p>
        <Suspense fallback={<div className="h-24 animate-pulse rounded-xl bg-papel" aria-hidden />}>
          <Favorites />
        </Suspense>
        <p className="rounded-[10px] bg-papel px-3.5 py-3 text-[13px] font-medium">Esta sección no genera pedidos.</p>
      </main>
    </>
  );
}

async function Favorites() {
  const { dishes } = await getPublicCatalog();
  return <FavoritesList dishes={dishes} />;
}
