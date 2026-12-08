import Link from "next/link";
import { SinalSignLogo } from "@/components/brand/SinalSignLogo";
import { getDynamicSiteConfig } from "@/lib/seo";
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  ShieldCheck,
  FileText,
  Lock,
  ArrowRight,
} from "lucide-react";

export function ComprehensiveFooter() {
  const siteConfig = getDynamicSiteConfig();
  const currentYear = 2026;
  const whatsappUrl = `https://wa.me/${siteConfig.whatsapp}?text=${encodeURIComponent(
    "Olá! Gostaria de falar com o departamento comercial da Sinal Sign."
  )}`;

  return (
    <footer className="w-full mx-auto max-w-[min(100%,72rem)] px-4 sm:px-6 lg:px-8 pt-10 sm:pt-16 pb-8 sm:pb-12 border-t border-white/10 mt-10 sm:mt-16 space-y-8 sm:space-y-12">
      {/* Grid Principal com 4 Colunas Informativas */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 sm:gap-x-8 sm:gap-y-10 lg:gap-10 text-neutral-300">
        {/* Coluna 1: Identidade da Marca & Manifesto */}
        <div className="space-y-4">
          <SinalSignLogo showSubtitle={true} />
          <p className="text-sm text-neutral-400 font-sans leading-relaxed pt-2">
            Referência em engenharia visual, corte a laser de acrílicos, chapas em PS, adesivos especiais, fachadas em ACM e sinalização corporativa e viária em Brasília e Entorno. Fabricação 100% própria com precisão milimétrica.
          </p>
          <div className="pt-2 flex items-center gap-2 text-xs font-heading font-semibold uppercase tracking-wide text-accent-cyan">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            Parque Fabril Operando no DF
          </div>
        </div>

        {/* Coluna 2: Atendimento, Contatos & Horários */}
        <div className="space-y-4">
          <h4 className="text-base font-bold text-white tracking-wide uppercase font-heading border-b border-white/10 pb-2 flex items-center gap-2">
            <Phone className="w-4 h-4 text-accent-cyan" />
            Atendimento Comercial
          </h4>
          <ul className="space-y-3.5 text-sm font-sans">
            <li className="flex items-start gap-2.5">
              <Phone className="w-4 h-4 text-accent-cyan shrink-0 mt-0.5" />
              <div>
                <span className="block font-semibold text-white font-heading text-xs tracking-wide uppercase">Central WhatsApp:</span>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-neutral-300 hover:text-accent-cyan font-heading font-medium transition-colors"
                >
                  (61) 98485-3485
                </a>
              </div>
            </li>
            <li className="flex items-start gap-2.5">
              <Mail className="w-4 h-4 text-accent-pink shrink-0 mt-0.5" />
              <div>
                <span className="block font-semibold text-white font-heading text-xs tracking-wide uppercase">E-mail Comercial:</span>
                <a
                  href="mailto:contato@sinalsign.com.br"
                  className="text-neutral-300 hover:text-white font-sans transition-colors"
                >
                  contato@sinalsign.com.br
                </a>
              </div>
            </li>
            <li className="flex items-start gap-2.5">
              <Clock className="w-4 h-4 text-accent-yellow shrink-0 mt-0.5" />
              <div>
                <span className="block font-semibold text-white font-heading text-xs tracking-wide uppercase">Horário de Funcionamento:</span>
                <span className="text-neutral-300 font-sans">
                  Segunda a Sexta: 08:00 às 17:40
                </span>
                <span className="block text-xs text-neutral-400">
                  Sábado e Domingo: Fechado
                </span>
              </div>
            </li>
          </ul>
        </div>

        {/* Coluna 3: Soluções Especializadas em Brasília (Links Internos com Âncoras Descritivas) */}
        <div className="space-y-4">
          <h4 className="text-base font-bold text-white tracking-wide uppercase font-heading border-b border-white/10 pb-2 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-accent-cyan" />
            Soluções Especializadas
          </h4>
          <ul className="space-y-2.5 text-sm font-sans">
            <li>
              <Link href="/sinalizacao-em-brasilia" className="text-neutral-300 hover:text-accent-cyan transition-colors flex items-center gap-1.5 font-semibold text-white">
                • Sinalização em Brasília (Fábrica)
              </Link>
            </li>
            <li>
              <Link href="/comunicacao-visual-brasilia" className="text-neutral-300 hover:text-accent-cyan transition-colors flex items-center gap-1.5 font-medium">
                • Comunicação Visual em Brasília
              </Link>
            </li>
            <li>
              <Link href="/fachadas-em-acm-brasilia" className="text-neutral-300 hover:text-accent-cyan transition-colors flex items-center gap-1.5 font-medium">
                • Fachadas em ACM em Brasília
              </Link>
            </li>
            <li>
              <Link href="/letras-caixa-brasilia" className="text-neutral-300 hover:text-accent-cyan transition-colors flex items-center gap-1.5 font-medium">
                • Letras Caixa e Letreiros 3D
              </Link>
            </li>
            <li>
              <Link href="/letreiros-luminosos-totens-brasilia" className="text-neutral-300 hover:text-accent-cyan transition-colors flex items-center gap-1.5 font-medium">
                • Letreiros Luminosos e Totens
              </Link>
            </li>
            <li>
              <Link href="/impressao-digital-uv-dtf-brasilia" className="text-neutral-300 hover:text-accent-cyan transition-colors flex items-center gap-1.5 font-medium">
                • Impressão Digital UV e DTF
              </Link>
            </li>
            <li>
              <Link href="/adesivos-plotagem-veiculos-brasilia" className="text-neutral-300 hover:text-accent-cyan transition-colors flex items-center gap-1.5 font-medium">
                • Adesivos e Plotagem de Veículos
              </Link>
            </li>
            <li>
              <Link href="/impressao-banners-lonas-brasilia" className="text-neutral-300 hover:text-accent-cyan transition-colors flex items-center gap-1.5 font-medium">
                • Banners e Lonas Reforçadas
              </Link>
            </li>
          </ul>
        </div>

        {/* Coluna 4: Fábrica & Cobertura Regional DF */}
        <div className="space-y-4">
          <h4 className="text-base font-bold text-white tracking-wide uppercase font-heading border-b border-white/10 pb-2 flex items-center gap-2">
            <MapPin className="w-4 h-4 text-accent-pink" />
            Fábrica &amp; Cobertura DF
          </h4>
          <ul className="space-y-3.5 text-sm font-sans text-neutral-300">
            <li className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-accent-cyan shrink-0 mt-0.5" />
              <div>
                <span className="block font-semibold text-white font-heading text-xs tracking-wide uppercase">Parque Fabril &amp; Escritório:</span>
                <span>{siteConfig.address.streetAddress}, {siteConfig.address.addressLocality} - {siteConfig.address.addressRegion}, {siteConfig.address.postalCode}</span>
                <span className="flex items-center gap-2.5 pt-2">
                  <a
                    href={siteConfig.social.googleMaps}
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Ver no Google Maps"
                    aria-label="Ver no Google Maps"
                    className="w-8 h-8 rounded-lg bg-white/[0.06] hover:bg-white/[0.14] border border-white/10 text-accent-cyan hover:text-white flex items-center justify-center transition-colors"
                  >
                    <MapPin className="w-4 h-4" />
                  </a>
                  <a
                    href={siteConfig.social.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Instagram"
                    aria-label="Instagram"
                    className="w-8 h-8 rounded-lg bg-white/[0.06] hover:bg-white/[0.14] border border-white/10 text-accent-cyan hover:text-white flex items-center justify-center transition-colors"
                  >
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                    </svg>
                  </a>
                  <a
                    href={siteConfig.social.facebook}
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Facebook"
                    aria-label="Facebook"
                    className="w-8 h-8 rounded-lg bg-white/[0.06] hover:bg-white/[0.14] border border-white/10 text-accent-cyan hover:text-white flex items-center justify-center transition-colors"
                  >
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
                    </svg>
                  </a>
                  <a
                    href="https://g.page/r/CX8RYrvN9mTFEAE/review"
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Avalie-nos no Google 5 Estrelas"
                    aria-label="Avalie-nos no Google"
                    className="px-2.5 h-8 rounded-lg bg-[#F7E540]/15 hover:bg-[#F7E540]/25 border border-[#F7E540]/40 text-accent-yellow text-[11px] font-heading font-bold flex items-center gap-1 transition-colors"
                  >
                    ★ Avaliar no Google
                  </a>
                </span>
                <span className="block text-xs text-neutral-400 mt-0.5">
                  Atendimento presencial com medição técnica in loco.
                </span>
              </div>
            </li>
            <li className="pt-1">
              <span className="block font-semibold text-white font-heading text-xs tracking-wide uppercase mb-1">Cidades Atendidas:</span>
              <p className="text-xs sm:text-sm leading-relaxed text-neutral-400">
                Plano Piloto (Asa Sul/Norte), Águas Claras, Sudoeste, Noroeste, Taguatinga, Guará, Vicente Pires, SIA, Ceilândia, Recanto das Emas e Entorno do DF.
              </p>
            </li>
            <li className="pt-2 border-t border-white/10 flex flex-col gap-1.5 text-sm">
              <Link href="/termos" className="text-neutral-400 hover:text-white transition-colors flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-accent-cyan" />
                Termos de Uso e Garantia Técnica
              </Link>
              <Link href="/privacidade" className="text-neutral-400 hover:text-white transition-colors flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-accent-pink" />
                Políticas de Privacidade (LGPD)
              </Link>
            </li>
          </ul>
        </div>
      </div>

      {/* Faixa Inferior de Direitos */}
      <div className="pt-8 border-t border-white/10 flex flex-col md:flex-row items-center md:items-start justify-between gap-4 text-sm font-sans text-neutral-400 text-center md:text-left">
        <div>
          © {currentYear} <span className="font-heading font-semibold text-neutral-300">{siteConfig.legalName}</span>. Todos os direitos reservados.
          <span className="block text-xs text-neutral-500 mt-0.5">
            CNPJ {siteConfig.cnpj} • Fabricação Própria de Comunicação Visual • Brasília - DF
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs sm:text-sm font-heading font-semibold tracking-wide">
          <Link href="/termos" className="hover:text-accent-cyan transition-colors">
            Termos de Uso
          </Link>
          <span>•</span>
          <Link href="/privacidade" className="hover:text-accent-cyan transition-colors">
            Privacidade &amp; Cookies
          </Link>
        </div>
      </div>
    </footer>
  );
}
