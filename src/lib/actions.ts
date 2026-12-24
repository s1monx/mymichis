"use server";

import { updateTag } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { BUCKET, emailFor } from "./supabase/env";
import { isOwner, serverSupabase } from "./supabase/server";
import { TEMPORARY_COOKIE } from "./supabase/session";
import type { ActionResult, Coat, PhotoInput } from "./types";

const NO_SESSION = "Tu sesión se cerró. Volvé a entrar para seguir.";

export async function signIn(_: ActionResult, form: FormData): Promise<ActionResult> {
  // Antes de entrar, para que la sesión ya se guarde con la duración elegida.
  const store = await cookies();
  if (form.get("remember")) store.delete(TEMPORARY_COOKIE);
  else store.set(TEMPORARY_COOKIE, "1", { path: "/", sameSite: "lax" });

  const supabase = await serverSupabase();
  const { error } = await supabase.auth.signInWithPassword({
    email: emailFor(String(form.get("username") ?? "")),
    password: String(form.get("password") ?? ""),
  });
  if (error) {
    if (error.status === 429) return { error: "Demasiados intentos. Esperá unos minutos y probá otra vez." };
    if (error.code === "invalid_credentials" || error.code === "validation_failed")
      return { error: "El usuario o la contraseña no coinciden." };
    return { error: "No se pudo conectar con el servidor. Probá otra vez en un momento." };
  }
  if (!(await isOwner())) {
    await supabase.auth.signOut({ scope: "local" });
    return { error: "Esta cuenta no administra MyMichis." };
  }
  redirect("/panel");
}

export async function signOut() {
  const supabase = await serverSupabase();
  await supabase.auth.signOut({ scope: "local" });
  (await cookies()).delete(TEMPORARY_COOKIE);
  redirect("/");
}

export async function savePhoto(input: PhotoInput): Promise<ActionResult> {
  if (!(await isOwner())) return { error: NO_SESSION };
  const supabase = await serverSupabase();
  const { error } = await supabase.rpc("save_photo", {
    p_id: input.id,
    p_description: input.description.trim(),
    p_tags: input.tags,
    p_cat_ids: input.catIds,
    p_path: input.file?.path ?? null,
    p_thumb_path: input.file?.thumbPath ?? null,
    p_width: input.file?.width ?? null,
    p_height: input.file?.height ?? null,
  });
  if (error) {
    console.error("save_photo", error);
    return { error: "No se pudo guardar la foto. Probá otra vez." };
  }
  updateTag("gallery");
  return {};
}

export async function deletePhoto(id: string): Promise<ActionResult> {
  if (!(await isOwner())) return { error: NO_SESSION };
  const supabase = await serverSupabase();
  const { data: photo } = await supabase
    .from("photos")
    .select("path, thumb_path")
    .eq("id", id)
    .maybeSingle();
  if (photo) {
    // Primero los archivos: si algo falla, la foto sigue en la lista y se puede reintentar.
    const files = await supabase.storage.from(BUCKET).remove([photo.path, photo.thumb_path]);
    const row = files.error ? files : await supabase.from("photos").delete().eq("id", id);
    if (row.error) {
      console.error("deletePhoto", row.error);
      return { error: "No se pudo borrar la foto. Probá otra vez." };
    }
  }
  updateTag("gallery");
  return {};
}

export async function saveCat(cat: { id?: string; name: string; coat: Coat }): Promise<ActionResult> {
  if (!(await isOwner())) return { error: NO_SESSION };
  const name = cat.name.trim();
  if (!name) return { error: "Escribí el nombre del michi." };
  const supabase = await serverSupabase();
  const values = { name, coat: cat.coat };
  const { error } = cat.id
    ? await supabase.from("cats").update(values).eq("id", cat.id)
    : await supabase.from("cats").insert(values);
  if (error) {
    if (error.code === "23505") return { error: `Ya hay un michi que se llama ${name}.` };
    console.error("saveCat", error);
    return { error: "No se pudo guardar el michi. Probá otra vez." };
  }
  updateTag("gallery");
  return {};
}

export async function deleteCat(id: string): Promise<ActionResult> {
  if (!(await isOwner())) return { error: NO_SESSION };
  const supabase = await serverSupabase();
  const { error } = await supabase.from("cats").delete().eq("id", id);
  if (error) {
    console.error("deleteCat", error);
    return { error: "No se pudo borrar el michi. Probá otra vez." };
  }
  updateTag("gallery");
  return {};
}
