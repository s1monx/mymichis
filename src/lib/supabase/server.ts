import "server-only";
import { createServerClient } from "@supabase/ssr";
import { io } from "next/cache";
import { cookies } from "next/headers";
import { SUPABASE_KEY, SUPABASE_URL } from "./env";
import { sessionOptions, TEMPORARY_COOKIE } from "./session";

export async function serverSupabase() {
  const store = await cookies();
  return createServerClient(SUPABASE_URL, SUPABASE_KEY, {
    cookies: {
      getAll: () => store.getAll(),
      setAll(list) {
        // Por valor y no con has(): una cookie borrada en esta misma acción sigue figurando, vacía.
        const temporary = Boolean(store.get(TEMPORARY_COOKIE)?.value);
        try {
          for (const { name, value, options } of list)
            store.set(name, value, sessionOptions(options, temporary));
        } catch {
          // Al renderizar una página no se pueden escribir cookies; las renueva proxy.ts.
        }
      },
    },
  });
}

/** Lo decide la base de datos, no el navegador: valida la sesión y que sea quien administra. */
export async function isOwner() {
  await io(); // la sesión se comprueba en cada visita, nunca al compilar
  const supabase = await serverSupabase();
  const { data, error } = await supabase.rpc("is_owner");
  return !error && data === true;
}
