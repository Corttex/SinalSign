"use client";

import { usePathname } from "next/navigation";
import { Layers, Images, Calculator, HelpCircle, MessageCircle } from "lucide-react";
import { siteConfig } from "@/lib/seo";

const ITEMS = [
  { href: "/#solucoes", label: "Serviços", icon: Layers },
  { href: "/#portfolio", label: "Obras", icon: Images },
  { href: "/#simulador", label: "Simular", icon: Calculator },
  { href: "/#faq", label: "Dúvidas", icon: HelpCircle },
];

/** Barra de navegação inferior (somente telas sem o menu superior: < 1280px). */
export function MobileBottomNav() {
  const pathname = usePathname();
  if (pathname.startsWith("/admin") || pathname.startsWith("/p/")) return null;

  const whatsappUrl = `https://wa.me/${siteConfig.whatsapp}?text=${encodeURIComponent(
    "Olá! Gostaria de falar com o atendimento da Sinal Sign."
  )}`;

  const itemClass =
    "flex flex-1 flex-col items-center justify-center gap-1 py-2 text-xs font-heading font-semibold text-neutral-300 active:text-accent-cyan transition-colors";

  return (
    <nav
      aria-label="Navegação rápida"
      className="xl:hidden fixed bottom-0 inset-x-0 z-50 bg-canvas/95 backdrop-blur-2xl border-t border-white/10 shadow-[0_-10px_30px_rgba(0,0,0,0.7)] pb-[env(safe-area-inset-bottom)]"
    >
      <ul className="flex items-stretch max-w-xl mx-auto h-16">
        {ITEMS.map(({ href, label, icon: Icon }) => (
          <li key={href} className="flex flex-1">
            <a href={href} className={itemClass}>
              <Icon className="w-6 h-6 text-accent-cyan" aria-hidden="true" />
              <span>{label}</span>
            </a>
          </li>
        ))}
        <li className="flex flex-1">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`${itemClass} text-emerald-300`}
          >
            <MessageCircle className="w-6 h-6 text-emerald-400" aria-hidden="true" />
            <span>WhatsApp</span>
          </a>
        </li>
      </ul>
    </nav>
  );
}
