import { createBrowserClient, parseCookieHeader, serializeCookieHeader } from "@supabase/ssr";
import { SUPABASE_KEY, SUPABASE_URL } from "./env";
import { sessionOptions, TEMPORARY_COOKIE } from "./session";

const readCookies = () =>
  parseCookieHeader(document.cookie).map(({ name, value }) => ({ name, value: value ?? "" }));

export const browserSupabase = () =>
  createBrowserClient(SUPABASE_URL, SUPABASE_KEY, {
    cookies: {
      getAll: readCookies,
      setAll(list) {
        const temporary = readCookies().some(({ name }) => name === TEMPORARY_COOKIE);
        for (const { name, value, options } of list)
          document.cookie = serializeCookieHeader(name, value, sessionOptions(options, temporary));
      },
    },
  });
