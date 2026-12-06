import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";

export type AdminRole = "owner" | "editor" | "viewer";
export type Admin = { id: string; email: string; role: AdminRole };

function env() {
  const url = process.env.SUPABASE_URL;
  const anon = process.env.SUPABASE_ANON_KEY;
  const service = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !anon || !service) throw new Error("Faltan SUPABASE_URL, SUPABASE_ANON_KEY o SUPABASE_SERVICE_ROLE_KEY");
  return { url, anon, service };
}

/** Cliente de sesión (Supabase Auth) con cookies httpOnly. Solo servidor. */
export async function authClient() {
  // Leer cookies primero marca la ruta como de solicitud (no se prerenderiza en el build).
  const store = await cookies();
  const { url, anon } = env();
  return createServerClient(url, anon, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        try {
          list.forEach(({ name, value, options }) => store.set(name, value, { ...options, httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production" }));
        } catch {
          /* en Server Components no se pueden escribir cookies; las Server Actions sí */
        }
      },
    },
  });
}

/** Cliente con clave de servicio para escrituras, siempre después de verificar el rol. */
export function serviceClient() {
  const { url, service } = env();
  return createClient(url, service, { auth: { persistSession: false } });
}

/** Usuario actual con rol administrativo, o null. Valida el token contra Supabase (no confía en la cookie). */
export async function currentAdmin(): Promise<Admin | null> {
  const supa = await authClient();
  const { data } = await supa.auth.getUser();
  if (!data.user) return null;
  const { data: row } = await serviceClient().from("admin_users").select("role").eq("user_id", data.user.id).maybeSingle();
  if (!row) return null;
  return { id: data.user.id, email: data.user.email ?? "", role: row.role as AdminRole };
}

/** Exige sesión con rol; redirige al login si no existe. */
export async function requireAdmin(roles: AdminRole[] = ["owner", "editor", "viewer"]): Promise<Admin> {
  const admin = await currentAdmin();
  if (!admin) redirect("/admin/login");
  if (!roles.includes(admin.role)) throw new Error("Tu rol no permite esta acción.");
  return admin;
}
