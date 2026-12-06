"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin, serviceClient } from "@/lib/supabase/admin-auth";

const BUCKET = "media";
const MAX = 10 * 1024 * 1024;
const MIME: Record<string, { ext: string; kind: "image" | "video" }> = {
  "image/jpeg": { ext: "jpg", kind: "image" },
  "image/png": { ext: "png", kind: "image" },
  "image/webp": { ext: "webp", kind: "image" },
  "video/mp4": { ext: "mp4", kind: "video" },
};
const validId = (id: string) => /^[a-z0-9-]+$/.test(id);

export type MediaItem = { id: string; kind: "image" | "video"; url: string; is_cover: boolean; sort_order: number; alt_text: string };

export async function listMedia(dishId: string): Promise<MediaItem[]> {
  await requireAdmin();
  if (!validId(dishId)) return [];
  const db = serviceClient();
  const { data } = await db.from("media_assets").select("id,kind,storage_key,is_cover,sort_order,alt_text").eq("dish_id", dishId).order("sort_order");
  return (data ?? []).map((m) => ({
    id: m.id, kind: m.kind, is_cover: m.is_cover, sort_order: m.sort_order, alt_text: m.alt_text,
    url: db.storage.from(BUCKET).getPublicUrl(m.storage_key).data.publicUrl,
  }));
}

/** Paso 1: el servidor valida tipo y tamaño y entrega una URL firmada de un solo uso. */
export async function createUpload(dishId: string, mime: string, size: number): Promise<{ url?: string; path?: string; error?: string }> {
  await requireAdmin(["owner", "editor"]);
  const t = MIME[mime];
  if (!validId(dishId)) return { error: "Plato no válido." };
  if (!t) return { error: "Formato no permitido. Usa JPG, PNG, WebP o video MP4." };
  if (size <= 0 || size > MAX) return { error: "El archivo supera 10 MB. Comprímelo e intenta de nuevo." };
  const path = `${dishId}/${crypto.randomUUID()}.${t.ext}`;
  const { data, error } = await serviceClient().storage.from(BUCKET).createSignedUploadUrl(path);
  if (error || !data) return { error: "No se pudo preparar la subida." };
  return { url: data.signedUrl, path };
}

/** Paso 2: tras subir, el servidor comprueba el archivo real en el almacenamiento y lo registra. */
export async function registerMedia(dishId: string, path: string, alt: string): Promise<{ error?: string }> {
  const admin = await requireAdmin(["owner", "editor"]);
  if (!validId(dishId) || !path.startsWith(`${dishId}/`) || path.includes("..")) return { error: "Ruta no válida." };
  const db = serviceClient();
  const name = path.slice(dishId.length + 1);
  const { data: files } = await db.storage.from(BUCKET).list(dishId, { search: name });
  const file = files?.find((f) => f.name === name);
  const meta = (file?.metadata ?? {}) as { mimetype?: string; size?: number };
  const t = meta.mimetype ? MIME[meta.mimetype] : undefined;
  if (!file || !t || !meta.size || meta.size > MAX) {
    await db.storage.from(BUCKET).remove([path]);
    return { error: "El archivo no pasó la validación y se descartó." };
  }
  const { count } = await db.from("media_assets").select("id", { count: "exact", head: true }).eq("dish_id", dishId);
  const { data: covers } = await db.from("media_assets").select("id").eq("dish_id", dishId).eq("is_cover", true).eq("kind", t.kind);
  const { error } = await db.from("media_assets").insert({
    dish_id: dishId, kind: t.kind, storage_key: path, sort_order: count ?? 0,
    is_cover: !covers?.length, alt_text: alt.slice(0, 200), is_published: true,
  });
  if (error) return { error: "No se pudo guardar la foto." };
  await db.from("audit_log").insert({ actor: admin.id, action: "media_add", entity: "dish", entity_id: dishId, diff: { path, kind: t.kind } });
  revalidatePath("/admin");
  return {};
}

export async function setCover(dishId: string, mediaId: string): Promise<{ error?: string }> {
  const admin = await requireAdmin(["owner", "editor"]);
  const db = serviceClient();
  const { data: m } = await db.from("media_assets").select("kind").eq("id", mediaId).eq("dish_id", dishId).single();
  if (!m) return { error: "No existe." };
  await db.from("media_assets").update({ is_cover: false }).eq("dish_id", dishId).eq("kind", m.kind);
  await db.from("media_assets").update({ is_cover: true }).eq("id", mediaId);
  await db.from("audit_log").insert({ actor: admin.id, action: "media_cover", entity: "dish", entity_id: dishId, diff: { mediaId } });
  return {};
}

export async function deleteMedia(dishId: string, mediaId: string): Promise<{ error?: string }> {
  const admin = await requireAdmin(["owner", "editor"]);
  const db = serviceClient();
  const { data: m } = await db.from("media_assets").select("storage_key,is_cover,kind").eq("id", mediaId).eq("dish_id", dishId).single();
  if (!m) return { error: "No existe." };
  await db.storage.from(BUCKET).remove([m.storage_key]);
  await db.from("media_assets").delete().eq("id", mediaId);
  if (m.is_cover) {
    const { data: next } = await db.from("media_assets").select("id").eq("dish_id", dishId).eq("kind", m.kind).order("sort_order").limit(1);
    if (next?.[0]) await db.from("media_assets").update({ is_cover: true }).eq("id", next[0].id);
  }
  await db.from("audit_log").insert({ actor: admin.id, action: "media_delete", entity: "dish", entity_id: dishId, diff: { path: m.storage_key } });
  return {};
}
