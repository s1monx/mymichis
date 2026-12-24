import type { CookieOptions } from "@supabase/ssr";

/**
 * Marca que se guarda cuando NO se eligió "Mantener sesión iniciada". Supabase renueva la
 * sesión desde tres lugares (servidor, proxy y navegador) y siempre le pone 400 días de
 * duración; con esta marca, los tres la guardan solo hasta que se cierre el navegador.
 */
export const TEMPORARY_COOKIE = "mymichis-sesion-temporal";

export function sessionOptions(options: CookieOptions, temporary: boolean): CookieOptions {
  // maxAge 0 es la orden de borrar la cookie: esa se respeta siempre.
  if (!temporary || options.maxAge === 0) return options;
  return { ...options, maxAge: undefined, expires: undefined };
}
