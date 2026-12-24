// Next solo incrusta estas variables en el navegador si se leen con su nombre completo.
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
export const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!;
export const BUCKET = "photos";

/** Supabase identifica las cuentas por correo: el usuario "michis" es la cuenta michis@mymichis.local. */
export const emailFor = (username: string) => `${username.trim().toLowerCase()}@mymichis.local`;
