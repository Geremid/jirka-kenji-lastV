"use client";

import Link from "next/link";
import type { PublicDish } from "@/lib/catalog/public";
import { useUi } from "./Providers";
import { Cover } from "./Cover";

/** Resumen de favoritos (FAV-03): foto, nombre, una línea y quitar. Sin precios, cantidades ni total. */
export function FavoritesList({ dishes }: { dishes: PublicDish[] }) {
  const { favs, toggleFav } = useUi();
  const byId = new Map(dishes.map((d) => [d.id, d]));
  const list = favs.flatMap((id) => (byId.has(id) ? [byId.get(id)!] : []));

  if (!list.length) {
    return (
      <div className="empty">
        <p>Aún no guardas platos. Toca el corazón de los que te llamen la atención y los tendrás aquí mientras decides.</p>
        <Link href="/" className="btn btn-dark">Explorar la carta</Link>
      </div>
    );
  }
  return (
    <ul className="grid gap-0.5">
      {list.map((d) => (
        <li key={d.id} className="f-item">
          <Link href={`/plato/${d.id}`} className="f-thumb" aria-label={`Ver ${d.name}`}>
            <Cover categoryId={d.category_id} variant={1} image={d.media.cover_image} />
          </Link>
          <div className="grid min-w-0 gap-[3px]">
            <Link href={`/plato/${d.id}`} className="text-base font-semibold leading-tight">{d.name}</Link>
            <p className="f-desc">{d.description}</p>
            {d.availability === "agotado" && <p className="text-[13px] text-rojo">Agotado por hoy</p>}
          </div>
          <button type="button" className="f-rm" onClick={() => toggleFav(d.id)} aria-label={`Quitar ${d.name} de favoritos`}>
            Quitar
          </button>
        </li>
      ))}
    </ul>
  );
}
