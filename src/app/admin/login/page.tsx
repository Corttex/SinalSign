"use client";

import { useActionState } from "react";
import { Loader2 } from "lucide-react";
import { SinalSignLogo } from "@/components/brand/SinalSignLogo";
import { loginAction, type LoginState } from "./actions";

export default function AdminLoginPage() {
  const [state, action, pending] = useActionState<LoginState, FormData>(loginAction, {});

  return (
    <main className="w-full min-h-screen flex items-center justify-center px-4 py-10">
      <form
        action={action}
        className="liquid-glass rounded-[28px] w-full max-w-sm p-7 sm:p-8 space-y-6"
        autoComplete="off"
      >
        <div className="space-y-3 flex flex-col items-center text-center">
          <SinalSignLogo showSubtitle={true} />
          <div className="space-y-1 pt-1">
            <h1 className="text-xl font-bold text-white font-heading">Acesso restrito</h1>
            <p className="text-xs text-neutral-400">Painel operacional Sinal Sign OS</p>
          </div>
        </div>

        <div className="space-y-4">
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-neutral-300">Usuário</span>
            <input
              name="username"
              type="text"
              required
              autoCapitalize="none"
              autoComplete="username"
              className="w-full rounded-2xl bg-white/5 border border-white/15 px-3.5 py-3 text-sm text-white outline-none focus:border-[#85BCD7]/70 transition-colors"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-neutral-300">Senha</span>
            <input
              name="password"
              type="password"
              required
              autoComplete="current-password"
              className="w-full rounded-2xl bg-white/5 border border-white/15 px-3.5 py-3 text-sm text-white outline-none focus:border-[#85BCD7]/70 transition-colors"
            />
          </label>
        </div>

        {state.error && (
          <p role="alert" className="text-xs text-rose-400 bg-rose-500/10 border border-rose-500/30 rounded-2xl px-3.5 py-2.5">
            {state.error}
          </p>
        )}

        <button
          type="submit"
          disabled={pending}
          className="w-full rounded-full py-3.5 text-sm font-semibold text-white bg-gradient-to-r from-[#303590] via-[#1C205C] to-[#303590] border border-[#85BCD7]/40 shadow-lg shadow-[#303590]/25 flex items-center justify-center gap-2 disabled:opacity-60 hover:opacity-95 transition-all cursor-pointer"
        >
          {pending && <Loader2 className="w-4 h-4 animate-spin" />}
          Entrar
        </button>
      </form>
    </main>
  );
}
