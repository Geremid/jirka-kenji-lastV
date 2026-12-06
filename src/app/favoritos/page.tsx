import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Mis favoritos" };

/** Base de FAV-03/04. La lista sincronizada con sessionStorage llega en la Fase 2. */
export default function FavoritesPage() {
  return (
    <main className="mx-auto grid max-w-xl gap-5 px-4 py-6">
      <Link href="/" className="text-sm font-medium text-rojo">← Volver a la carta</Link>
      <h1 className="text-2xl font-bold">Mis favoritos</h1>
      <p className="text-[17px] font-light">Guarda los platos que te interesan. Realiza tu pedido con nuestro personal.</p>
      <p className="font-light text-gris">
        Aún no guardas platos. Toca el corazón de los que te llamen la atención y los tendrás aquí mientras decides.
      </p>
      <p className="rounded-xl bg-papel px-4 py-3 text-sm font-medium">Esta sección no genera pedidos.</p>
    </main>
  );
}
