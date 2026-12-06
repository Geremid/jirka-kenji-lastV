"use server";

import { z } from "zod";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { authClient, requireAdmin, serviceClient } from "@/lib/supabase/admin-auth";

export type FormState = { error?: string; ok?: string } | null;

export async function signIn(_: FormState, form: FormData): Promise<FormState> {
  const email = String(form.get("email") ?? "").trim();
  const password = String(form.get("password") ?? "");
  if (!email || !password) return { error: "Escribe tu correo y contraseña." };
  const supa = await authClient();
  const { error } = await supa.auth.signInWithPassword({ email, password });
  if (error) return { error: "Correo o contraseña incorrectos." };
  redirect("/admin");
}

export async function signOut() {
  const supa = await authClient();
  await supa.auth.signOut();
  redirect("/admin/login");
}

const Patch = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  availability: z.enum(["disponible", "agotado", "pendiente"]).optional(),
  is_published: z.boolean().optional(),
  price_pen: z.number().positive().max(10000).optional(),
});

/** Cambia disponibilidad, publicación o precio de un plato (ADM-02), con registro de auditoría (ADM-04). */
export async function updateDish(input: z.input<typeof Patch>): Promise<{ error?: string }> {
  const admin = await requireAdmin(["owner", "editor"]);
  const p = Patch.safeParse(input);
  if (!p.success) return { error: "Datos no válidos." };
  const db = serviceClient();

  const { data: before } = await db.from("dishes").select("availability,is_published,price_pen").eq("id", p.data.id).single();
  if (!before) return { error: "El plato no existe." };

  const patch: Record<string, unknown> = { updated_by: admin.id };
  if (p.data.availability) patch.availability = p.data.availability === "pendiente" ? null : p.data.availability === "disponible";
  if (p.data.price_pen !== undefined) patch.price_pen = Math.round(p.data.price_pen * 100) / 100;
  if (p.data.is_published !== undefined) patch.is_published = p.data.is_published;

  // Un plato no se publica con disponibilidad pendiente: el administrador debe confirmarla (PRD §08).
  const finalAvail = "availability" in patch ? patch.availability : before.availability;
  const finalPub = "is_published" in patch ? patch.is_published : before.is_published;
  if (finalPub && finalAvail === null) return { error: "Confirma si está disponible o agotado antes de publicarlo." };

  const { error } = await db.from("dishes").update(patch).eq("id", p.data.id);
  if (error) return { error: "No se pudo guardar. Intenta de nuevo." };
  await db.from("audit_log").insert({ actor: admin.id, action: "update", entity: "dish", entity_id: p.data.id, diff: { before, after: patch } });
  revalidatePath("/admin");
  return {};
}

/**
 * Acciones globales:
 * - "pendientes": todos los platos pendientes pasan a disponibles y publicados.
 * - "todo": publica todo plato con disponibilidad confirmada (disponible o agotado).
 */
export async function publishAll(mode: "pendientes" | "todo"): Promise<{ error?: string }> {
  const admin = await requireAdmin(["owner", "editor"]);
  const db = serviceClient();
  const q = mode === "pendientes"
    ? db.from("dishes").update({ is_published: true, availability: true, updated_by: admin.id }).is("availability", null)
    : db.from("dishes").update({ is_published: true, updated_by: admin.id }).not("availability", "is", null).eq("is_published", false);
  const { data, error } = await q.select("id");
  if (error) return { error: "No se pudo publicar." };
  await db.from("audit_log").insert({ actor: admin.id, action: `publish_all_${mode}`, entity: "catalog", entity_id: "*", diff: { dishes: data?.map((d) => d.id) } });
  revalidatePath("/admin");
  return {};
}

/** Publica todos los platos de una categoría marcándolos disponibles (atajo para la primera carga). */
export async function publishCategory(categoryId: string): Promise<{ error?: string }> {
  const admin = await requireAdmin(["owner", "editor"]);
  if (!/^[a-z0-9-]+$/.test(categoryId)) return { error: "Categoría no válida." };
  const db = serviceClient();
  const { data, error } = await db
    .from("dishes")
    .update({ is_published: true, availability: true, updated_by: admin.id })
    .eq("category_id", categoryId)
    .is("availability", null)
    .select("id");
  if (error) return { error: "No se pudo publicar la categoría." };
  await db.from("audit_log").insert({ actor: admin.id, action: "publish_category", entity: "category", entity_id: categoryId, diff: { dishes: data?.map((d) => d.id) } });
  revalidatePath("/admin");
  return {};
}
