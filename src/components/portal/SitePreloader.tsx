"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

export function SitePreloader() {
  const pathname = usePathname();
  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState(0);
  const [fadeOut, setFadeOut] = useState(false);
  const [isDark, setIsDark] = useState(false);

  const isAdmin = pathname?.startsWith("/admin");

  useEffect(() => {
    if (isAdmin) return;

    setIsDark(document.documentElement.classList.contains("dark"));

    const fallbackTimer = setTimeout(() => {
      setFadeOut(true);
      setTimeout(() => setLoading(false), 300);
    }, 3500);

    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          clearTimeout(fallbackTimer);
          setTimeout(() => setFadeOut(true), 150);
          setTimeout(() => setLoading(false), 500);
          return 100;
        }
        const increment = prev < 50 ? 12 : prev < 85 ? 8 : 5;
        return Math.min(prev + increment, 100);
      });
    }, 35);

    return () => {
      clearInterval(interval);
      clearTimeout(fallbackTimer);
    };
  }, [isAdmin]);

  if (isAdmin || !loading) return null;

  return (
    <div
      onClick={() => {
        setFadeOut(true);
        setTimeout(() => setLoading(false), 150);
      }}
      className={`fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[var(--bg-base)] transition-opacity duration-500 ease-in-out cursor-pointer ${
        fadeOut ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
    >
      {/* Luz ambiente de fundo */}
      <div
        className="absolute w-[360px] md:w-[450px] h-[360px] md:h-[450px] rounded-full blur-[120px] pointer-events-none"
        style={{
          background: `radial-gradient(circle, rgba(48,53,144,${0.18 + (progress / 100) * 0.28}) 0%, rgba(133,188,215,${(progress / 100) * 0.2}) 60%, transparent 100%)`,
        }}
      />

      {/* Container Central com a Logo */}
      <div className="relative flex flex-col items-center justify-center pointer-events-none">
        {/* Caixa circular limpa sem artefato quadrado */}
        <div className="relative w-36 md:w-48 h-36 md:h-48 rounded-full overflow-hidden flex items-center justify-center">
          {/* Camada 1: Logo em Preto e Branco */}
          <div className="absolute inset-0 rounded-full overflow-hidden flex items-center justify-center opacity-25 grayscale">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/brand/sinal-sign-comunicacao-visual-brasilia-icon.svg"
              alt="Carregando Sinal Sign Comunicação Visual Brasília DF"
              title="Sinal Sign Comunicação Visual — Brasília DF"
              className="w-full h-full object-contain p-3"
            />
          </div>

          {/* Camada 2: Logo Oficial Revelada */}
          <div
            className="absolute inset-0 rounded-full overflow-hidden flex items-center justify-center"
            style={{
              clipPath: `inset(${100 - progress}% 0 0 0)`,
              WebkitClipPath: `inset(${100 - progress}% 0 0 0)`,
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/brand/sinal-sign-comunicacao-visual-brasilia-icon.svg"
              alt="Ícone oficial Sinal Sign Comunicação Visual em Brasília DF"
              title="Sinal Sign Comunicação Visual — Brasília DF"
              className="w-full h-full object-contain p-3"
            />
          </div>

          {/* Anel circular ao redor do Ícone */}
          <div
            className="absolute inset-0 rounded-full border border-white/10 pointer-events-none"
            style={{
              borderColor: `rgba(133, 188, 215, ${0.2 + progress / 180})`,
              boxShadow: `0 0 ${progress / 3}px rgba(48, 53, 144, 0.35)`,
            }}
          />
        </div>

        {/* Tipografia Vetorial Oficial */}
        <div className="mt-5 flex flex-col items-center">
          <div className="relative h-7 md:h-8 w-auto overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={
                isDark
                  ? "/brand/sinal-sign-comunicacao-visual-brasilia-logo-negativa-white.svg"
                  : "/brand/sinal-sign-comunicacao-visual-brasilia-logo-azul.svg"
              }
              alt="Logomarca Sinal Sign Comunicação Visual em Brasília DF"
              title="Sinal Sign Comunicação Visual — Brasília DF"
              className="h-7 md:h-8 w-auto object-contain transition-opacity duration-300"
              style={{ opacity: Math.max(0.35, progress / 100) }}
            />
          </div>

          <div className="flex items-center gap-2 mt-2">
            <span
              className="w-1.5 h-1.5 rounded-full"
              style={{ backgroundColor: progress > 30 ? "#85BCD7" : "#555" }}
            />
            <span
              className="w-1.5 h-1.5 rounded-full"
              style={{ backgroundColor: progress > 60 ? "#E06196" : "#555" }}
            />
            <span
              className="w-1.5 h-1.5 rounded-full"
              style={{ backgroundColor: progress > 85 ? "#F7E540" : "#555" }}
            />
            <span className="text-xs font-mono tracking-widest text-[#303590] dark:text-[#85BCD7] uppercase ml-1">
              BRASÍLIA • DF
            </span>
          </div>
        </div>

        {/* Barra de Progresso */}
        <div className="mt-6 w-44 md:w-52 h-[2px] bg-white/10 rounded-full overflow-hidden relative">
          <div
            className="h-full bg-gradient-to-r from-[#303590] via-[#85BCD7] to-[#F7E540] transition-all duration-100 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* Indicador Numérico Monospaçado */}
        <div className="mt-3 text-xs font-mono text-neutral-400 tracking-wider">
          CARREGANDO ENGENHARIA VISUAL • {progress}%
        </div>
      </div>
    </div>
  );
}
