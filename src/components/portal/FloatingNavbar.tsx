"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Moon, Sun } from "lucide-react";
import { SinalSignLogo } from "@/components/brand/SinalSignLogo";

const NAV_LINKS = [
  { href: "/#solucoes", label: "Serviços" },
  { href: "/#institucional", label: "Fábrica" },
  { href: "/#portfolio", label: "Portfólio" },
  { href: "/#simulador", label: "Simulador" },
  { href: "/#faq", label: "FAQ" },
];

const EASE = [0.22, 1, 0.36, 1] as const;

interface FloatingNavbarProps {
  whatsappUrl: string;
}

export function FloatingNavbar({ whatsappUrl }: FloatingNavbarProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeHref, setActiveHref] = useState("");

  useEffect(() => {
    const handleScroll = () => {
      // Ativa o estado fosco e denso logo após começar a rolar a página
      if (window.scrollY > 30) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const toggleTheme = () => {
    const root = document.documentElement;
    const next = root.classList.contains("light") ? "dark" : "light";
    root.classList.remove("light", "dark");
    root.classList.add(next);
    try {
      localStorage.setItem("sinalsign_theme", next);
    } catch {
      // armazenamento indisponível: o tema vale só nesta visita
    }
  };

  return (
    <motion.header
      initial={{ opacity: 0, y: -22 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: EASE }}
      className="site-header fixed top-2.5 sm:top-3 md:top-4 left-0 right-0 z-50 px-2.5 sm:px-4 md:px-8 pointer-events-none transition-all duration-500"
    >
      <div
        className={`max-w-7xl mx-auto w-full gap-4 rounded-2xl md:rounded-full px-3.5 sm:px-5 md:px-8 py-2 sm:py-2.5 md:py-3 flex items-center justify-between border pointer-events-auto transition-all duration-500 ${
          isScrolled
            ? "bg-canvas/92 backdrop-blur-2xl border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.9)]"
            : "liquid-glass border-white/15 shadow-2xl shadow-black/70"
        }`}
      >
        <a href="/" className="hover:opacity-95 transition-opacity shrink-0">
          <SinalSignLogo showSubtitle={true} />
        </a>

        {/* Menu com tipografia arquitetônica, maior espaçamento e linha inferior no hover/ativo */}
        <nav className="hidden xl:flex flex-1 justify-center items-center gap-8 2xl:gap-11 mx-6 2xl:mx-10 font-heading text-sm font-semibold tracking-wide text-neutral-300 whitespace-nowrap">
          {NAV_LINKS.map((link, idx) => {
            const isActive = activeHref === link.href;
            return (
              <motion.a
                key={link.href}
                href={link.href}
                onClick={() => setActiveHref(link.href)}
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.1 + idx * 0.05, ease: EASE }}
                whileHover={{ y: -2 }}
                className={`group relative py-1.5 px-1 transition-colors ${
                  isActive ? "text-accent-cyan" : "hover:text-accent-cyan"
                }`}
              >
                <span>{link.label}</span>
                <span
                  aria-hidden="true"
                  className={`absolute left-0 right-0 -bottom-0.5 h-[2px] rounded-full bg-gradient-to-r from-[#303590] via-[#85BCD7] to-[#E06196] origin-left transition-transform duration-300 ${
                    isActive ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
                  }`}
                />
              </motion.a>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <motion.button
            type="button"
            onClick={toggleTheme}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            title="Alternar tema claro/escuro"
            aria-label="Alternar tema claro/escuro"
            className="liquid-pill w-9 h-9 rounded-full flex items-center justify-center border border-white/20 text-neutral-200 hover:text-white transition-all cursor-pointer"
          >
            <Moon className="theme-light-only w-4 h-4 text-[#303590]" />
            <Sun className="theme-dark-only w-4 h-4 text-accent-yellow" />
          </motion.button>

          <motion.a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            className="liquid-pill px-3 py-1.5 sm:px-4 sm:py-2 rounded-full text-xs font-sans font-medium tracking-tight text-neutral-200 hover:text-white flex items-center gap-1.5 sm:gap-2.5 border border-white/20 backdrop-blur-lg whitespace-nowrap shrink-0"
          >
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
            <span className="hidden sm:inline">Fábrica no DF • </span>
            <span>(61) 98485-3485</span>
          </motion.a>
        </div>
      </div>
    </motion.header>
  );
}
