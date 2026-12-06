import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { requireAdmin, serviceClient } from "@/lib/supabase/admin-auth";
import { AdminCarta, type AdminDish } from "./AdminCarta";
import { signOut } from "./actions";

export const metadata: Metadata = { title: "Administración", robots: { index: false, follow: false } };

/** Panel privado (ADM-01/02): la sesión se lee en cada solicitud, detrás de Suspense. */
export default function AdminPage() {
  return (
    <Suspense fallback={<p className="p-6 text-gris">Cargando panel…</p>}>
      <Panel />
    </Suspense>
  );
}

async function Panel() {
  await connection(); // todo el panel es de solicitud: nada se prerenderiza
  const admin = await requireAdmin();
  const db = serviceClient();
  const [cats, dishes] = await Promise.all([
    db.from("categories").select("id,name,display_name,sort_order").order("sort_order"),
    db.from("dishes").select("id,category_id,name,price_pen,availability,is_published").order("name"),
  ]);
  if (cats.error || dishes.error) return <p className="p-6 text-rojo">No se pudo leer la carta. Revisa la conexión con Supabase.</p>;

  const list = (dishes.data ?? []).map((d) => ({ ...d, price_pen: Number(d.price_pen) })) as AdminDish[];
  const published = list.filter((d) => d.is_published).length;

  return (
    <div className="min-h-screen bg-crema">
      <header className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-3 border-b border-linea bg-negro px-5 py-3 text-crema">
        <div>
          <p className="text-lg font-bold">Panel de la carta</p>
          <p className="text-xs text-[#BDB4A9]">{admin.email} · {admin.role === "viewer" ? "solo lectura" : admin.role}</p>
        </div>
        <div className="flex items-center gap-4 text-sm">
          <span className="tabular-nums">{published} de {list.length} publicados</span>
          <a href="/" target="_blank" className="underline">Ver carta</a>
          <form action={signOut}><button className="rounded-full border border-[#3A3431] px-3 py-1.5">Salir</button></form>
        </div>
      </header>
      <AdminCarta categories={cats.data ?? []} dishes={list} canEdit={admin.role !== "viewer"} />
    </div>
  );
}
