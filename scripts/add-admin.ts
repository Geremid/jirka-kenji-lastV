/**
 * Da acceso al panel a un usuario ya creado en Supabase Auth (ADM-04).
 *   npm run admin:add -- correo@ejemplo.com owner|editor|viewer
 */
import { createClient } from "@supabase/supabase-js";

const [email, role = "editor"] = process.argv.slice(2);
if (!email || !["owner", "editor", "viewer"].includes(role)) {
  console.log("Uso: npm run admin:add -- correo@ejemplo.com owner|editor|viewer");
  process.exit(1);
}
const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) { console.log("Faltan SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY en .env.local"); process.exit(1); }
const db = createClient(url, key, { auth: { persistSession: false } });

async function main() {
  for (let page = 1; page < 20; page++) {
    const { data, error } = await db.auth.admin.listUsers({ page, perPage: 200 });
    if (error) throw error;
    const user = data.users.find((u) => u.email?.toLowerCase() === email.toLowerCase());
    if (user) {
      const r = await db.from("admin_users").upsert({ user_id: user.id, role }, { onConflict: "user_id" });
      if (r.error) throw r.error;
      console.log(`Listo: ${email} ahora es ${role}.`);
      return;
    }
    if (data.users.length < 200) break;
  }
  console.log(`No existe un usuario con ${email}. Créalo primero en Supabase → Authentication → Add user.`);
  process.exit(1);
}
main().catch((e) => { console.error("Error:", e.message ?? e); process.exit(1); });
