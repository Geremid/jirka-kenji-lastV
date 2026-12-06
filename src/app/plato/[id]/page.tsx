import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getPublicCatalog } from "@/lib/catalog/public-catalog";
import { money } from "@/lib/format";
import { DishMedia } from "@/components/DishMedia";
import { SaveButton } from "@/components/HeartButton";
import { KenjiMascot } from "@/components/KenjiMascot";

export default function DishPage({ params }: PageProps<"/plato/[id]">) {
  return (
    <Suspense fallback={<div className="cover" style={{ aspectRatio: "4/3.6" }} aria-hidden />}>
      <DishDetail params={params} />
    </Suspense>
  );
}

async function DishDetail({ params }: { params: PageProps<"/plato/[id]">["params"] }) {
  const { id } = await params;
  // La disponibilidad se revalida en cada apertura del detalle (PRD §08).
  const { categories, dishes } = await getPublicCatalog();
  const dish = dishes.find((d) => d.id === id);
  if (!dish) notFound();
  const cat = categories.find((c) => c.id === dish.category_id);
  const out = dish.availability === "agotado";

  return (
    <article>
      <DishMedia categoryId={dish.category_id} name={dish.name} photos={dish.media.photos} />
      <div className="mx-auto grid max-w-xl gap-[18px] px-[max(16px,env(safe-area-inset-left))] pb-[calc(40px+env(safe-area-inset-bottom))] pt-[22px]">
        <header className="grid gap-1.5">
          <p className="eyebrow !text-tierra">{cat?.name}{cat?.subtitle ? ` · ${cat.subtitle}` : ""}</p>
          <div className="flex items-baseline justify-between gap-3.5">
            <h1 className="min-w-0 text-[30px] font-bold leading-[1.05] text-balance">{dish.name}</h1>
            <span className="price whitespace-nowrap !text-[22px]">{money(dish.price_pen)}</span>
          </div>
          <p className={`flex items-center gap-1.5 text-[13px] font-medium ${out ? "text-rojo" : "text-[#2F6B4F]"}`}>
            <span className="size-[7px] rounded-full bg-current" aria-hidden />
            {out ? "Agotado por hoy" : "Disponible hoy"}
          </p>
        </header>
        <p className="max-w-[60ch] text-[17px] font-light leading-normal">{dish.description}</p>
        <section>
          <h2 className="mb-2 text-[11.5px] font-medium uppercase tracking-[.18em] text-gris">Ingredientes principales</h2>
          <ul className="flex flex-wrap gap-1.5">
            {dish.ingredients.map((i) => <li key={i} className="rounded-lg bg-papel px-[11px] py-1.5 text-sm">{i}</li>)}
          </ul>
        </section>
        {dish.profile.length > 0 && (
          <section>
            <h2 className="mb-2 text-[11.5px] font-medium uppercase tracking-[.18em] text-gris">Perfil</h2>
            <ul className="flex flex-wrap gap-1.5">
              {dish.profile.map((p) => <li key={p} className="rounded-lg border border-azul px-[11px] py-1.5 text-sm text-[#3F5966]">{p}</li>)}
            </ul>
          </section>
        )}
        {dish.kenji_tip && (
          <div className="k-tip">
            <KenjiMascot state="reco" />
            <div><strong>Kenji</strong><p className="text-[15px] leading-normal">{dish.kenji_tip}</p></div>
          </div>
        )}
        <SaveButton id={dish.id} />
        <p className="note">
          <b>¿Alergias o restricciones?</b> Nuestro personal puede confirmar los ingredientes y la preparación antes de que pidas.
        </p>
      </div>
    </article>
  );
}
