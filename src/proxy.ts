import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { SUPABASE_KEY, SUPABASE_URL } from "@/lib/supabase/env";
import { sessionOptions, TEMPORARY_COOKIE } from "@/lib/supabase/session";

// Renueva la sesión y manda al login a quien no la tiene. El permiso real se comprueba
// en la página, en cada acción y en la base de datos.
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  const supabase = createServerClient(SUPABASE_URL, SUPABASE_KEY, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(list) {
        const temporary = request.cookies.has(TEMPORARY_COOKIE);
        for (const { name, value } of list) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const { name, value, options } of list)
          response.cookies.set(name, value, sessionOptions(options, temporary));
      },
    },
  });
  const { data } = await supabase.auth.getClaims();
  // Sin sesión se va directo al login, sin mostrar antes la estructura del panel.
  if (!data && request.nextUrl.pathname.startsWith("/panel")) {
    const redirect = NextResponse.redirect(new URL("/entrar", request.url));
    // Conserva la orden de borrar una sesión vencida.
    for (const cookie of response.cookies.getAll()) redirect.cookies.set(cookie);
    return redirect;
  }
  return response;
}

export const config = { matcher: ["/panel/:path*", "/entrar"] };
