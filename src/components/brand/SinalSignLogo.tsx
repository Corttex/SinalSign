import Image from "next/image";

interface SinalSignLogoProps {
  variant?: "auto" | "icon";
  className?: string;
  width?: number;
  height?: number;
  showSubtitle?: boolean;
}

export function SinalSignLogo({
  variant = "auto",
  className = "",
  width = 180,
  height = 50,
  showSubtitle = true,
}: SinalSignLogoProps) {
  if (variant === "icon") {
    return (
      <div className={`relative inline-flex items-center justify-center ${className}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/brand/sinal-sign-comunicacao-visual-brasilia-icon.svg"
          alt="Ícone oficial Sinal Sign Comunicação Visual em Brasília DF"
          title="Sinal Sign Comunicação Visual — Fachadas em ACM e Letras Caixa em Brasília DF"
          className="w-10 h-10 object-contain drop-shadow-[0_4px_16px_rgba(48,53,144,0.4)]"
          width={40}
          height={40}
        />
      </div>
    );
  }

  return (
    <div className={`flex items-center ${className}`}>
      {/* Negativa no escuro, positiva no claro (troca por CSS) */}
      <div className="flex flex-col items-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/brand/sinal-sign-comunicacao-visual-brasilia-logo-negativa-white.svg"
          alt="Logomarca Sinal Sign Comunicação Visual — Especialista em Fachadas ACM e Letras Caixa em Brasília DF"
          title="Sinal Sign Comunicação Visual — Brasília DF"
          className="theme-dark-only h-7 md:h-8 w-auto object-contain filter drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]"
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/brand/sinal-sign-comunicacao-visual-brasilia-logo-positiva.svg"
          alt="Logomarca Sinal Sign Comunicação Visual — Especialista em Fachadas ACM e Letras Caixa em Brasília DF"
          title="Sinal Sign Comunicação Visual — Brasília DF"
          className="theme-light-only h-7 md:h-8 w-auto object-contain"
        />
        {showSubtitle && (
          <div className="flex items-center justify-center gap-1.5 mt-1">
            <span className="w-1.5 h-1.5 rounded-full bg-[#85BCD7]" />
            <span className="w-1.5 h-1.5 rounded-full bg-[#E06196]" />
            <span className="w-1.5 h-1.5 rounded-full bg-[#F7E540]" />
            <span className="text-[9px] font-sans font-semibold tracking-[0.22em] text-accent-cyan uppercase ml-0.5">
              BRASÍLIA • DF
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
