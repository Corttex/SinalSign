"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import {
  Home,
  Globe,
  Megaphone,
  MessageSquare,
  Search,
  Sparkles,
  Sun,
  Moon,
  LogOut,
  ExternalLink,
} from "lucide-react";
import { logoutAction } from "@/app/admin/login/actions";

const NAV_ITEMS = [
  { href: "/admin", label: "Dashboard", icon: Home, exact: true },
  { href: "/admin/seo", label: "SEO & IA", icon: Globe },
  { href: "/admin/patrocinados", label: "Patrocinados (Meta & Google)", icon: Megaphone },
  { href: "/admin/mensagens", label: "Mensagens & Leads", icon: MessageSquare },
  { href: "/admin/scraper", label: "Scraper B2B", icon: Search },
  { href: "/admin/integracoes", label: "Integrações", icon: Sparkles },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [theme, setTheme] = useState<"light" | "dark">("light");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("sinalsign_theme");
      if (saved === "dark" || saved === "light") {
        setTheme(saved);
      } else if (document.documentElement.classList.contains("dark")) {
        setTheme("dark");
      }
    } catch {
      // ignore
    }
  }, []);

  const toggleTheme = () => {
    const next = theme === "light" ? "dark" : "light";
    setTheme(next);
    const root = document.documentElement;
    root.classList.remove("light", "dark");
    root.classList.add(next);
    try {
      localStorage.setItem("sinalsign_theme", next);
    } catch {
      // ignore
    }
  };

  if (pathname === "/admin/login") {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen w-full flex flex-col md:flex-row gap-4 md:gap-6 p-3 sm:p-4 md:p-5 max-w-[1600px] mx-auto">
      {/* Slim Floating Icon Rail Sidebar (Desktop) */}
      <aside className="hidden md:flex flex-col items-center justify-between w-[76px] shrink-0 sticky top-5 h-[calc(100vh-2.5rem)] rounded-[28px] liquid-glass py-5 px-2 z-40">
        {/* Topo: Logo Icon */}
        <Link
          href="/admin"
          title="Sinal Sign OS"
          className="w-11 h-11 rounded-2xl bg-[#303590]/15 border border-[#303590]/25 flex items-center justify-center hover:scale-105 transition-transform"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/brand/sinal-sign-comunicacao-visual-brasilia-icon.svg"
            alt="Ícone Sinal Sign Comunicação Visual Brasília DF"
            title="Sinal Sign OS — Comunicação Visual Brasília DF"
            className="w-6 h-6 object-contain"
          />
        </Link>

        {/* Centro: Ícones de Navegação */}
        <nav className="flex flex-col items-center gap-2.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = item.exact
              ? pathname === item.href
              : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                title={item.label}
                aria-label={item.label}
                className={`group relative w-11 h-11 rounded-2xl flex items-center justify-center transition-all duration-200 ${
                  active
                    ? "bg-[#303590] text-white shadow-lg shadow-[#303590]/35"
                    : "text-neutral-400 hover:text-[#303590] [.dark_&]:hover:text-white hover:bg-[#303590]/10"
                }`}
              >
                <Icon className={`w-5 h-5 ${active ? "text-white" : ""}`} />
                <span className="pointer-events-none opacity-0 group-hover:opacity-100 translate-x-1 group-hover:translate-x-0 transition-all duration-150 absolute left-14 px-3 py-1.5 rounded-xl bg-neutral-900 text-white text-xs font-medium whitespace-nowrap shadow-xl border border-white/10 z-50">
                  {item.label}
                </span>
              </Link>
            );
          })}
        </nav>

        {/* Rodapé: Tema, Ver Site, Sair e Avatar */}
        <div className="flex flex-col items-center gap-2.5">
          <button
            type="button"
            onClick={toggleTheme}
            title={theme === "light" ? "Mudar para Dark Mode" : "Mudar para Light Mode"}
            aria-label={theme === "light" ? "Mudar para Dark Mode" : "Mudar para Light Mode"}
            className="w-10 h-10 rounded-2xl flex items-center justify-center text-neutral-400 hover:text-[#303590] [.dark_&]:hover:text-white hover:bg-[#303590]/10 transition-all cursor-pointer"
          >
            {theme === "light" ? (
              <Moon className="w-4 h-4 text-[#303590]" />
            ) : (
              <Sun className="w-4 h-4 text-[#F7E540]" />
            )}
          </button>

          <Link
            href="/"
            target="_blank"
            title="Abrir Site Público"
            aria-label="Abrir Site Público"
            className="w-10 h-10 rounded-2xl flex items-center justify-center text-neutral-400 hover:text-[#303590] [.dark_&]:hover:text-white hover:bg-[#303590]/10 transition-all"
          >
            <ExternalLink className="w-4 h-4" />
          </Link>

          <form action={logoutAction}>
            <button
              type="submit"
              title="Sair do Painel"
              aria-label="Sair do Painel"
              className="w-10 h-10 rounded-2xl flex items-center justify-center text-neutral-400 hover:text-red-400 hover:bg-red-500/10 transition-all cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </form>

          <div
            title="Master Admin — Sinal Sign"
            className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#303590] to-[#85BCD7] text-white font-bold text-xs flex items-center justify-center shadow-md mt-1"
          >
            SS
          </div>
        </div>
      </aside>

      {/* Mobile Top Nav Bar */}
      <div className="flex md:hidden items-center justify-between liquid-glass rounded-2xl px-3 py-2.5 gap-2 overflow-x-auto">
        <Link href="/admin" className="shrink-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/brand/sinal-sign-comunicacao-visual-brasilia-icon.svg"
            alt="Ícone Sinal Sign Comunicação Visual Brasília DF"
            title="Sinal Sign OS — Comunicação Visual Brasília DF"
            className="w-7 h-7 object-contain"
          />
        </Link>
        <div className="flex items-center gap-1.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = item.exact
              ? pathname === item.href
              : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                title={item.label}
                aria-label={item.label}
                className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all ${
                  active
                    ? "bg-[#303590] text-white"
                    : "text-neutral-400 hover:text-[#303590] [.dark_&]:hover:text-white hover:bg-[#303590]/10"
                }`}
              >
                <Icon className="w-4 h-4" />
              </Link>
            );
          })}
          <button
            type="button"
            onClick={toggleTheme}
            title={theme === "light" ? "Mudar para Dark Mode" : "Mudar para Light Mode"}
            aria-label={theme === "light" ? "Mudar para Dark Mode" : "Mudar para Light Mode"}
            className="w-9 h-9 rounded-xl flex items-center justify-center text-neutral-400"
          >
            {theme === "light" ? (
              <Moon className="w-4 h-4 text-[#303590]" />
            ) : (
              <Sun className="w-4 h-4 text-[#F7E540]" />
            )}
          </button>
        </div>
      </div>

      {/* Área Principal */}
      <motion.main
        key={pathname}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
        className="flex-1 min-w-0"
      >
        {children}
      </motion.main>
    </div>
  );
}
