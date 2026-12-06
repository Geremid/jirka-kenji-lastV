import "server-only";

/** Variables de entorno del servidor. Ningún secreto se expone al cliente. */
export function serverEnv() {
  const isProd = process.env.NODE_ENV === "production" && process.env.VERCEL_ENV !== "preview";
  return {
    supabaseUrl: process.env.SUPABASE_URL ?? null,
    supabaseServiceKey: process.env.SUPABASE_SERVICE_ROLE_KEY ?? null,
    // El catálogo demo nunca se activa en producción, aunque la variable exista.
    demoCatalog: !isProd && process.env.DEMO_CATALOG === "1",
  };
}
