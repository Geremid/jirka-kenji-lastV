import type { CatalogSource } from "@/lib/catalog/source";

/** Aviso visible cuando la carta no viene de la base real (datos de prueba claramente marcados). */
export function CatalogNotice({ source }: { source: CatalogSource }) {
  if (source === "supabase") return null;
  return (
    <p className="rounded-xl bg-papel px-4 py-3 text-sm text-tinta">
      {source === "demo"
        ? "Vista previa con datos de demostración: disponibilidad y fotos simuladas."
        : "La carta aún no está conectada. Configura Supabase o activa DEMO_CATALOG=1 en desarrollo."}
    </p>
  );
}
