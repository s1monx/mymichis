"use client";

import { useActionState, useState } from "react";
import { signIn } from "@/lib/actions";
import { input, label, primary } from "./ui";

export function LoginForm() {
  const [state, action, pending] = useActionState(signIn, {});
  const [username, setUsername] = useState(""); // controlados: si falla el intento, no se borran
  const [remember, setRemember] = useState(true);
  return (
    <form action={action} className="flex flex-col gap-4">
      <label className={label}>
        Usuario
        <input name="username" value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" autoCapitalize="none" autoCorrect="off" spellCheck={false} required className={input} />
      </label>
      <label className={label}>
        Contraseña
        <input name="password" type="password" autoComplete="current-password" required className={input} />
      </label>
      <label className="flex items-center gap-2.5 self-start py-1 text-sm font-medium">
        <input name="remember" type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="size-5 accent-tinta" />
        Mantener sesión iniciada
      </label>
      {state.error && <p role="alert" className="font-medium text-alerta">{state.error}</p>}
      <button type="submit" disabled={pending} className={`${primary} mt-1`}>
        {pending ? "Entrando…" : "Entrar"}
      </button>
    </form>
  );
}
