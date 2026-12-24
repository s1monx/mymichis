import type { Cat, Photo } from "./types";

const list = new Intl.ListFormat("es", { type: "conjunction" });

export function catsOf(photo: Photo, cats: Cat[]) {
  return cats.filter((cat) => photo.catIds.includes(cat.id));
}

/** Primera línea de la descripción, para donde no entra completa. */
export function firstLine(photo: Photo) {
  const line = photo.description.split("\n")[0].trim();
  return line.length > 120 ? `${line.slice(0, 119).trimEnd()}…` : line;
}

export function altText(photo: Photo, cats: Cat[]) {
  const names = catsOf(photo, cats).map((cat) => cat.name);
  const line = firstLine(photo);
  if (line) return names.length ? `${line} (${list.format(names)})` : line;
  return names.length ? `Foto de ${list.format(names)}` : "Foto de un michi";
}

/** Etiquetas de base que se ofrecen al subir una foto. Van en minúsculas. */
const BASE_TAGS = [
  "siesta", "sol", "ventana", "juego", "comida", "sillón", "cama", "caja",
  "panza", "cara", "patitas", "mimos", "travesura", "juntos", "noche", "bebé",
];

/** Lo que identifica a una etiqueta: "sillón" y "sillon" son la misma. La ñ sí cuenta. */
export function tagKey(tag: string) {
  return tag.normalize("NFD").replace(/[\u0300\u0301\u0308]/g, "").normalize("NFC").toLowerCase();
}

const accents = (tag: string) => tag.normalize("NFD").length - tagKey(tag).normalize("NFD").length;

/** Cómo se escribe cada etiqueta: manda la lista de base y, si no está ahí, la versión con tilde. */
function spellings(tags: string[]) {
  const best = new Map(BASE_TAGS.map((tag) => [tagKey(tag), tag]));
  for (const tag of tags) {
    const current = best.get(tagKey(tag));
    if (!current || (!BASE_TAGS.includes(current) && accents(tag) > accents(current))) best.set(tagKey(tag), tag);
  }
  return best;
}

const spell = (tags: string[], best: Map<string, string>) => [...new Set(tags.map((tag) => best.get(tagKey(tag)) ?? tag))];

/** "Siesta, #sol , sillon" -> ["siesta", "sol", "sillón"]. `known`: etiquetas que ya existen. */
export function parseTags(text: string, known: string[] = []) {
  const tags = text
    .normalize("NFC")
    .split(",")
    .map((tag) => tag.trim().replace(/^#+\s*/, "").replace(/\s+/g, " ").toLowerCase().slice(0, 30).trim())
    .filter(Boolean);
  return spell(tags, spellings([...known, ...tags])).slice(0, 12);
}

/** Une en todas las fotos las etiquetas que solo cambian en las tildes. */
export function unifyTags(photos: Photo[]): Photo[] {
  const best = spellings(photos.flatMap((photo) => photo.tags));
  return photos.map((photo) => ({ ...photo, tags: spell(photo.tags, best) }));
}

/** Etiquetas en uso, de la más a la menos repetida. */
export function usedTags(photos: Photo[]) {
  const counts = new Map<string, number>();
  for (const tag of photos.flatMap((photo) => photo.tags)) counts.set(tag, (counts.get(tag) ?? 0) + 1);
  return [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "es")).map(([tag]) => tag);
}

/** Lo que se ofrece para tocar: primero lo que ya se usa, después la lista de base. */
export function suggestedTags(photos: Photo[]) {
  return [...new Set([...usedTags(photos).slice(0, 12), ...BASE_TAGS])];
}
