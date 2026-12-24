// Prepara MyMichis en esta PC: escribe .env.local, crea la cuenta local y carga
// fotos de ejemplo (scripts/ejemplos). Solo toca el Supabase local de Docker, nunca el publicado.
//
//   npm run local            prepara todo (se puede repetir sin duplicar nada)
import { execSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";
import sharp from "sharp";

const status = JSON.parse(execSync("npx supabase status -o json", { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }));
const url = status.API_URL;
if (!["127.0.0.1", "localhost"].includes(new URL(url).hostname)) throw new Error(`${url} no es un Supabase local`);

const file = ".env.local";
const previous = existsSync(file) ? readFileSync(file, "utf8") : "";
const read = (key) => previous.match(new RegExp(`^${key}=(.*)$`, "m"))?.[1];
const publicUrl = read("NEXT_PUBLIC_SUPABASE_URL");
if (publicUrl && publicUrl !== url) throw new Error(`.env.local apunta a ${publicUrl}. No lo toco.`);

const username = read("LOCAL_ADMIN_USERNAME") ?? "admin";
const email = `${username}@mymichis.local`; // igual que emailFor() en src/lib/supabase/env.ts
const password = read("LOCAL_ADMIN_PASSWORD") ?? randomBytes(12).toString("base64url");
const key = status.PUBLISHABLE_KEY ?? status.ANON_KEY;
writeFileSync(
  file,
  `NEXT_PUBLIC_SUPABASE_URL=${url}
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=${key}

# Cuenta para entrar en http://localhost:3000/entrar (solo existe en esta PC)
LOCAL_ADMIN_USERNAME=${username}
LOCAL_ADMIN_PASSWORD=${password}
`,
);

const options = { auth: { persistSession: false, autoRefreshToken: false } };
const admin = createClient(url, status.SECRET_KEY ?? status.SERVICE_ROLE_KEY, options);
const created = await admin.auth.admin.createUser({ email, password, email_confirm: true });
if (created.error && created.error.code !== "email_exists") throw created.error;

// Desde acá todo se hace con la cuenta normal, así se prueban los permisos reales.
const db = createClient(url, key, options);
const check = ({ data, error }) => {
  if (error) throw error;
  return data;
};
check(await db.auth.signInWithPassword({ email, password }));

if (check(await db.from("photos").select("id").limit(1)).length) {
  console.log("Ya había fotos: no agrego ejemplos.");
  process.exit(0);
}

const cats = check(
  await db
    .from("cats")
    .upsert(
      [
        { id: "00000000-0000-4000-8000-000000000001", name: "Mandarina", coat: "naranja" },
        { id: "00000000-0000-4000-8000-000000000002", name: "Pixel", coat: "esmoquin" },
        { id: "00000000-0000-4000-8000-000000000003", name: "Humo", coat: "gris" },
        { id: "00000000-0000-4000-8000-000000000004", name: "Canela", coat: "atigrado" },
      ],
    )
    .select("id, name"),
);
const idOf = (name) => cats.find((cat) => cat.name === name).id;

// [archivo, descripción, etiquetas, gato]. La última queda primera en la galería.
const examples = [
  ["canasto", "Entró justo.", ["siesta"], "Pixel"],
  ["cama", "", ["cama", "siesta"], "Humo"],
  ["arriba", "Algo se movió ahí arriba.", ["cara"], "Mandarina"],
  ["sillon", "El sillón ahora es suyo.", ["sillón", "siesta"], "Pixel"],
  ["juntos", "Reunión de equipo.\nTema del día: el desayuno.", ["juntos", "sillón"], "Canela"],
  ["panza", "Siesta de las tres.\nNo despertar.", ["siesta", "cara"], "Pixel"],
  ["banco", "Cinco minutos más.", ["siesta"], "Mandarina"],
  ["arbol", "Subir fue fácil. Bajar es otro tema.", ["travesura"], "Canela"],
  ["caja", "La caja era de unas zapatillas.", ["caja", "siesta"], "Canela"],
  ["gris", "Esperando la comida.\nFaltan cuatro horas.", ["comida", "cara"], "Humo"],
  ["tunel", "El mejor escondite de la casa.", ["juego", "cara"], "Pixel"],
  ["ventana", "Controlando quién pasa.", ["ventana", "sol"], "Mandarina"],
];

for (const [name, description, tags, cat] of examples) {
  const id = crypto.randomUUID();
  const source = new URL(`ejemplos/${name}.webp`, import.meta.url);
  const upload = async (file, size) => {
    const { data, info } = await sharp(readFileSync(source))
      .resize({ width: size, height: size, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 85 })
      .toBuffer({ resolveWithObject: true });
    check(await db.storage.from("photos").upload(`${id}/${file}.webp`, data, { contentType: "image/webp" }));
    return info;
  };
  const full = await upload("foto", 1800);
  await upload("mini", 640);
  check(
    await db.rpc("save_photo", {
      p_id: id, p_description: description, p_tags: tags, p_cat_ids: [idOf(cat)],
      p_path: `${id}/foto.webp`, p_thumb_path: `${id}/mini.webp`, p_width: full.width, p_height: full.height,
    }),
  );
}
console.log(`Listo: ${examples.length} fotos de ejemplo. El usuario y la contraseña están en .env.local`);
