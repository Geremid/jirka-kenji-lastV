import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPublicCatalog } from "@/lib/catalog/public-catalog";
import { money } from "@/components/DishCard";

export default function DishPage({ params }: PageProps<"/plato/[id]">) {
  return (
    <Suspense fallback={<div className="cover-placeholder aspect-[4/3.6] w-full" aria-hidden />}>
      <DishDetail params={params} />
    </Suspense>
  );
}

async function DishDetail({ params }: { params: PageProps<"/plato/[id]">["params"] }) {
  const { id } = await params;
  // Se revalida la disponibilidad en cada apertura del detalle (PRD §08).
  const { categories, dishes } = await getPublicCatalog();
  const dish = dishes.find((d) => d.id === id);
  if (!dish) notFound();
  const cat = categories.find((c) => c.id === dish.category_id);

  return (
    <article>
      <div className="relative bg-negro">
        <div className="cover-placeholder aspect-[4/3.6] max-h-[62vh] w-full" role="img" aria-label={`Foto de ${dish.name} (pendiente)`} />
        <Link href="/" aria-label="Volver a la carta"
          className="absolute left-3 top-3 grid size-11 place-items-center rounded-full bg-black/45 text-crema backdrop-blur">
          ←
        </Link>
      </div>
      <div className="mx-auto grid max-w-xl gap-5 px-4 pb-16 pt-6">
        <header className="grid gap-1.5">
          <p className="text-[11.5px] font-medium uppercase tracking-[.2em] text-tierra">
            {cat?.name}{cat?.subtitle ? ` · ${cat.subtitle}` : ""}
          </p>
          <div className="flex items-baseline justify-between gap-4">
            <h1 className="text-3xl font-bold leading-tight text-balance">{dish.name}</h1>
            <span className="whitespace-nowrap text-2xl font-medium tabular-nums">{money(dish.price_pen)}</span>
          </div>
          <p className={`text-sm font-medium ${dish.availability === "agotado" ? "text-rojo" : "text-[#2F6B4F]"}`}>
            {dish.availability === "agotado" ? "Agotado por hoy" : "Disponible hoy"}
          </p>
        </header>
        <p className="text-[17px] font-light leading-relaxed">{dish.description}</p>
        <section>
          <h2 className="mb-2 text-[11.5px] font-medium uppercase tracking-[.18em] text-gris">Ingredientes principales</h2>
          <ul className="flex flex-wrap gap-1.5">
            {dish.ingredients.map((i) => <li key={i} className="rounded-lg bg-papel px-3 py-1.5 text-sm">{i}</li>)}
          </ul>
        </section>
        {dish.profile.length > 0 && (
          <section>
            <h2 className="mb-2 text-[11.5px] font-medium uppercase tracking-[.18em] text-gris">Perfil</h2>
            <ul className="flex flex-wrap gap-1.5">
              {dish.profile.map((p) => <li key={p} className="rounded-lg border border-azul px-3 py-1.5 text-sm text-[#3F5966]">{p}</li>)}
            </ul>
          </section>
        )}
        <p className="text-[13.5px] font-light text-gris">
          <b className="font-medium text-tinta">¿Alergias o restricciones?</b> Nuestro personal puede confirmar los
          ingredientes y la preparación antes de que pidas.
        </p>
      </div>
    </article>
  );
}
