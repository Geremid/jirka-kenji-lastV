import type { Metadata } from "next";

export const metadata: Metadata = { title: "Administración", robots: { index: false, follow: false } };

/**
 * Panel privado (ADM-01). En la Fase 3 se protege con Supabase Auth y roles
 * (owner / editor / viewer de la tabla admin_users) antes de mostrar cualquier dato.
 */
export default function AdminPage() {
  return (
    <main className="mx-auto grid max-w-xl gap-3 px-4 py-10">
      <h1 className="text-2xl font-bold">Panel de administración</h1>
      <p className="font-light text-gris">
        Disponible en la Fase 3: gestión de carta, multimedia, categorías, Kenji y analítica, con acceso solo para el
        personal autorizado.
      </p>
    </main>
  );
}
