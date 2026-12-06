import Link from "next/link";
import type { PublicDish } from "@/lib/catalog/public";

export const money = (p: number) => `S/ ${Number.isInteger(p) ? p : p.toFixed(2)}`;

/** Tarjeta base (PUB-04). La galería editorial asimétrica llega en la Fase 2. */
export function DishCard({ dish, wide = false }: { dish: PublicDish; wide?: boolean }) {
  const out = dish.availability === "agotado";
  return (
    <Link
      href={`/plato/${dish.id}`}
      className={`group relative block overflow-hidden rounded-2xl bg-carbon text-crema ${wide ? "col-span-2" : ""}`}
    >
      <div className={`cover-placeholder ${wide ? "aspect-[16/10]" : "aspect-[4/5]"} ${out ? "grayscale brightness-75" : ""}`} />
      {out && (
        <span className="absolute left-3 top-3 rounded-md bg-crema px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-tinta">
          Agotado
        </span>
      )}
      <div className="absolute inset-x-0 bottom-0 flex flex-col gap-0.5 bg-gradient-to-t from-black/80 to-transparent px-3 pb-3 pt-9">
        <span className={`font-semibold leading-tight text-balance ${wide ? "text-xl" : "text-[15.5px]"}`}>{dish.name}</span>
        <span className="text-sm font-medium tabular-nums text-[#EFE8DC]">{money(dish.price_pen)}</span>
      </div>
    </Link>
  );
}
