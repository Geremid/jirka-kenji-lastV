"use client";

import { useActionState } from "react";
import { signIn, type FormState } from "../actions";

export function LoginForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(signIn, null);
  return (
    <form action={action} className="grid gap-3">
      <label className="grid gap-1 text-sm">
        Correo
        <input name="email" type="email" autoComplete="username" required
          className="h-12 rounded-xl border border-[#3A3431] bg-carbon px-4 text-base text-crema outline-none focus:border-crema" />
      </label>
      <label className="grid gap-1 text-sm">
        Contraseña
        <input name="password" type="password" autoComplete="current-password" required
          className="h-12 rounded-xl border border-[#3A3431] bg-carbon px-4 text-base text-crema outline-none focus:border-crema" />
      </label>
      {state?.error && <p role="alert" className="text-sm text-[#F4A3AC]">{state.error}</p>}
      <button type="submit" disabled={pending} className="mt-2 h-12 rounded-full bg-rojo font-medium text-crema disabled:opacity-60">
        {pending ? "Entrando…" : "Entrar"}
      </button>
    </form>
  );
}
