/**
 * Crea (o ajusta) el bucket público "media" para fotos y videos de los platos (PRD §05).
 *   npm run storage:setup
 * Supabase rechaza en el servidor archivos de otro tipo o de más tamaño que estos límites.
 */
import { createClient } from "@supabase/supabase-js";

export const MEDIA_RULES = {
  bucket: "media",
  maxBytes: 10 * 1024 * 1024,
  mimes: ["image/jpeg", "image/png", "image/webp", "video/mp4"],
};

const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) { console.log("Faltan SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY"); process.exit(1); }
const db = createClient(url, key, { auth: { persistSession: false } });

async function main() {
  const opts = { public: true, fileSizeLimit: MEDIA_RULES.maxBytes, allowedMimeTypes: MEDIA_RULES.mimes };
  const { data } = await db.storage.getBucket(MEDIA_RULES.bucket);
  const r = data ? await db.storage.updateBucket(MEDIA_RULES.bucket, opts) : await db.storage.createBucket(MEDIA_RULES.bucket, opts);
  if (r.error) throw r.error;
  console.log(`Bucket "${MEDIA_RULES.bucket}" listo: público, máx. 10 MB, JPG/PNG/WebP/MP4.`);
}
main().catch((e) => { console.error("Error:", e.message ?? e); process.exit(1); });
