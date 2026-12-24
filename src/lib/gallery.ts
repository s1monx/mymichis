import "server-only";
import { createClient } from "@supabase/supabase-js";
import { cacheLife, cacheTag } from "next/cache";
import { BUCKET, SUPABASE_KEY, SUPABASE_URL } from "./supabase/env";
import { unifyTags } from "./text";
import type { Cat, Photo } from "./types";

const PAGE = 1000; // máximo de filas que devuelve Supabase por consulta

/** Todo lo público: se guarda en caché y se refresca al publicar, editar o borrar. */
export async function getGallery(): Promise<{ cats: Cat[]; photos: Photo[] }> {
  "use cache";
  cacheLife("hours");
  cacheTag("gallery");

  const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const publicUrl = (path: string) =>
    supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;

  const cats = await supabase.from("cats").select("id, name, coat").order("created_at");
  if (cats.error) throw new Error(`No se pudieron leer los gatos: ${cats.error.message}`);

  const photos: Photo[] = [];
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await supabase
      .from("photos")
      .select("id, description, tags, path, thumb_path, width, height, photo_cats(cat_id)")
      .order("created_at", { ascending: false })
      .order("id")
      .range(from, from + PAGE - 1);
    if (error) throw new Error(`No se pudieron leer las fotos: ${error.message}`);
    for (const row of data) {
      photos.push({
        id: row.id,
        description: row.description,
        tags: row.tags,
        width: row.width,
        height: row.height,
        url: publicUrl(row.path),
        thumbUrl: publicUrl(row.thumb_path),
        catIds: row.photo_cats.map((link: { cat_id: string }) => link.cat_id),
      });
    }
    if (data.length < PAGE) break;
  }

  return { cats: cats.data as Cat[], photos: unifyTags(photos) };
}
