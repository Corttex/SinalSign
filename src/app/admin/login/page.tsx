"use client";

import { useActionState } from "react";
import { Lock, Loader2 } from "lucide-react";
import { loginAction, type LoginState } from "./actions";

export default function AdminLoginPage() {
  const [state, action, pending] = useActionState<LoginState, FormData>(loginAction, {});

  return (
    <main className="w-full min-h-screen flex items-center justify-center px-4 py-10">
      <form
        action={action}
        className="liquid-glass w-full max-w-sm p-6 sm:p-8 space-y-5"
        autoComplete="off"
      >
        <div className="space-y-1.5 text-center">
          <div className="mx-auto w-11 h-11 rounded-full liquid-pill flex items-center justify-center">
            <Lock className="w-5 h-5 text-[#85BCD7]" />
          </div>
          <h1 className="text-xl font-bold text-white font-heading">Acesso restrito</h1>
          <p className="text-sm text-neutral-400">Painel interno Sinal Sign</p>
        </div>

        <label className="block space-y-1.5">
          <span className="text-sm text-neutral-300">Usuário</span>
          <input
            name="username"
            type="text"
            required
            autoCapitalize="none"
            autoComplete="username"
            className="w-full rounded-xl bg-white/5 border border-white/15 px-3.5 py-3 text-base text-white outline-none focus:border-[#85BCD7]/70"
          />
        </label>

        <label className="block space-y-1.5">
          <span className="text-sm text-neutral-300">Senha</span>
          <input
            name="password"
            type="password"
            required
            autoComplete="current-password"
            className="w-full rounded-xl bg-white/5 border border-white/15 px-3.5 py-3 text-base text-white outline-none focus:border-[#85BCD7]/70"
          />
        </label>

        {state.error && (
          <p role="alert" className="text-sm text-rose-300 bg-rose-500/10 border border-rose-500/30 rounded-lg px-3 py-2">
            {state.error}
          </p>
        )}

        <button
          type="submit"
          disabled={pending}
          className="w-full rounded-xl py-3 text-sm font-bold text-white bg-gradient-to-r from-[#303590] via-[#1C205C] to-[#303590] border border-[#85BCD7]/40 flex items-center justify-center gap-2 disabled:opacity-60"
        >
          {pending && <Loader2 className="w-4 h-4 animate-spin" />}
          Entrar
        </button>
      </form>
    </main>
  );
}
