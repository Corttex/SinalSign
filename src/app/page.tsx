import Link from "next/link";
import { OfficialServicesBannerGrid } from "@/components/portal/OfficialServicesBannerGrid";
import { InstitutionalAuthoritySection } from "@/components/portal/InstitutionalAuthoritySection";
import { ClientsLogoCarousel } from "@/components/portal/ClientsLogoCarousel";
import { GoogleReviewsCarousel } from "@/components/portal/GoogleReviewsCarousel";
import { PortfolioGallery } from "@/components/portal/PortfolioGallery";
import { QuoteSimulator } from "@/components/portal/QuoteSimulator";
import { FaqSection } from "@/components/portal/FaqSection";
import { TypewriterHeadline } from "@/components/portal/TypewriterHeadline";
import { FloatingNavbar } from "@/components/portal/FloatingNavbar";
import { HeroBackgroundSlider } from "@/components/portal/HeroBackgroundSlider";
import { FinalCtaConversationSection } from "@/components/portal/FinalCtaConversationSection";
import { ComprehensiveFooter } from "@/components/portal/ComprehensiveFooter";
import { SinalSignLogo } from "@/components/brand/SinalSignLogo";
import { siteConfig } from "@/lib/seo";
import { HeroStagger, HeroStaggerItem, Reveal, RevealItem } from "@/components/motion/Reveal";
import {
  ArrowUpRight,
  ShieldCheck,
  CheckCircle2,
  PhoneCall,
  Zap,
  Box,
  Cpu,
  MapPin,
} from "lucide-react";

export default function HomePage() {
  const whatsappUrl = `https://wa.me/${siteConfig.whatsapp}?text=${encodeURIComponent(
    "Olá! Acessei o portal da Sinal Sign e gostaria de solicitar um orçamento para o meu projeto."
  )}`;

  return (
    <div className="w-full min-h-screen relative overflow-x-hidden flex flex-col">
      {/* Header Fixo Flutuante Inteligente (Fosco e denso ao rolar a página) */}
      <FloatingNavbar whatsappUrl={whatsappUrl} />

      {/* 1 & 2. HERO FULL-WIDTH COM SLIDER DINÂMICO DE OBRAS REAIS DOS CLIENTES */}
      <section className="on-dark relative w-full overflow-hidden border-b border-white/10 bg-canvas pt-20 sm:pt-24 md:pt-28">
        {/* Slider de Fundo com Transição Automática Suave e Identificação dos Clientes */}
        <HeroBackgroundSlider />

        {/* Conteúdo Centralizado da Hero (Headline + CTAs) */}
        <div className="relative z-10 max-w-7xl mx-auto px-4 md:px-8 py-4 sm:py-6 flex flex-col gap-8 sm:gap-12 md:gap-16">
          {/* Bloco Hero Principal com entrada sequencial em cascata */}
          <HeroStagger className="pt-2 sm:pt-4 pb-10 sm:pb-14 md:pb-20 flex flex-col gap-6 sm:gap-8 max-w-5xl">
            <HeroStaggerItem>
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full liquid-pill text-xs text-accent-cyan w-fit font-sans font-medium tracking-wide">
                <span className="inline-flex items-center gap-1 shrink-0" aria-hidden="true">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#85BCD7]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-[#E06196]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-[#F7E540]" />
                </span>
                <span>Fabricação Própria de Comunicação Visual &amp; Sinalização no DF</span>
              </div>
            </HeroStaggerItem>

            {/* Headline Dinâmica */}
            <HeroStaggerItem>
              <TypewriterHeadline />
            </HeroStaggerItem>

            <HeroStaggerItem>
              <p className="text-sm sm:text-lg md:text-xl text-neutral-200 leading-relaxed font-sans font-normal drop-shadow-md">
                Projetamos e fabricamos Fachadas em ACM, Letras Caixa em alto relevo, Acrílicos de 2mm a 20mm, Chapas em PS, Adesivagem de Frotas e Vitrines, Totens monumentais e Sinalização Viária. Da usinagem CNC e corte laser à instalação técnica em todo o Distrito Federal.
              </p>
            </HeroStaggerItem>

            {/* CTAs em Vidro Líquido com o Azul Royal e Detalhes da Marca */}
            <HeroStaggerItem>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4 pt-1 sm:pt-2">
                <a
                  href="#simulador"
                  className="liquid-pill px-6 sm:px-8 py-3.5 sm:py-4 rounded-full text-sm font-semibold text-white hover:text-accent-cyan flex items-center justify-center gap-2.5 sm:gap-3 border border-white/25 shadow-2xl shadow-black/60 backdrop-blur-lg w-full sm:w-auto"
                >
                  Simular Projeto Ideal
                  <ArrowUpRight className="w-4 h-4 text-accent-cyan" />
                </a>

                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-6 sm:px-8 py-3.5 sm:py-4 rounded-full bg-gradient-to-r from-[#303590] via-[#1C205C] to-[#303590] text-white text-sm font-bold hover:opacity-95 transition-all flex items-center justify-center gap-2.5 sm:gap-3 border border-[#85BCD7]/40 shadow-xl shadow-[#303590]/50 w-full sm:w-auto"
                >
                  <PhoneCall className="w-4 h-4 text-accent-cyan" />
                  Falar com Especialista Técnico
                </a>
              </div>
            </HeroStaggerItem>
          </HeroStagger>
        </div>
      </section>

      {/* RESTANTE DO CONTEÚDO DENTRO DO GRID CENTRALIZADO */}
      <div className="w-full px-3.5 sm:px-6 md:px-8 py-10 sm:py-16 max-w-7xl mx-auto flex flex-col gap-14 sm:gap-20 md:gap-28">

      {/* 3. Indicadores de Engenharia */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
        {[
          {
            title: "Corte Laser & CNC Router",
            desc: "Usinagem milimétrica de acrílicos virgens até 20mm, chapas de PS, alumínio e inox.",
            icon: Cpu,
            color: "text-accent-cyan",
          },
          {
            title: "+1.500 Projetos Entregues",
            desc: "Fachadas corporativas, consultórios, sinalização predial de condomínios e vitrines.",
            icon: Box,
            color: "text-accent-pink",
          },
          {
            title: "Resistência ao Sol do DF",
            desc: "ACM com pintura PVDF e películas vinílicas com bloqueador UV contra radiação solar.",
            icon: ShieldCheck,
            color: "text-accent-yellow",
          },
          {
            title: "Instalação Própria",
            desc: "Equipe especializada equipada para montagem em altura e fixação estrutural segura.",
            icon: Zap,
            color: "text-accent-cyan",
          },
        ].map((item, idx) => (
          <RevealItem key={idx} index={idx} className="h-full"><div className="liquid-glass h-full p-3.5 sm:p-6 flex flex-col justify-start gap-2.5 sm:gap-5">
            <div className="h-6 sm:h-7 flex items-center">
              <item.icon className={`w-5 h-5 sm:w-6 sm:h-6 ${item.color}`} />
            </div>
            <div className="min-h-[36px] sm:min-h-[48px] flex items-center">
              <h4 className="text-sm sm:text-base font-bold text-white tracking-tight leading-snug font-heading">
                {item.title}
              </h4>
            </div>
            <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed font-sans pt-1 border-t border-white/5 line-clamp-3 sm:line-clamp-none">
              {item.desc}
            </p>
          </div></RevealItem>
        ))}
      </section>

      {/* 4. As 17 Categorias Oficiais dos Serviços (Blocos em Banner com Imagem de Fundo) */}
      <Reveal><OfficialServicesBannerGrid /></Reveal>

      {/* 5. Carrossel Contínuo com Logos dos Clientes Atendidos */}
      <Reveal><ClientsLogoCarousel /></Reveal>

      {/* 5.1 Prova Social: Carrossel do Google com Nota 4.9 e as 10 Últimas Avaliações */}
      <Reveal><GoogleReviewsCarousel /></Reveal>

      {/* 6. Autoridade Institucional: Nós Projetamos, Prestamos os Serviços e Gerenciamos sua Obra */}
      <div id="institucional">
        <Reveal><InstitutionalAuthoritySection /></Reveal>
      </div>

      {/* 7. Galeria dos Clientes Atendidos com Fichas Técnicas Reais */}
      <Reveal><PortfolioGallery /></Reveal>

      {/* 8. Simulador Dinâmico Seguro de Pré-Orçamento ($m²) */}
      <Reveal><QuoteSimulator /></Reveal>

      {/* 9. Guia Técnico & FAQ */}
      <div id="faq">
        <Reveal><FaqSection /></Reveal>
      </div>

      {/* 10. Bloco Final de Alta Conversão: "Tem uma ideia e quer colocar em prática? (Vamos conversar)" */}
      <Reveal><FinalCtaConversationSection /></Reveal>

      {/* 11. Cobertura Regional de Brasília e Entorno */}
      <Reveal><section className="liquid-glass p-5 sm:p-8 space-y-4 sm:space-y-6">
        <div className="flex items-center justify-between pb-3 sm:pb-4 border-b border-white/10">
          <div>
            <h3 className="text-lg sm:text-xl font-bold text-white tracking-tight flex items-center gap-2 font-heading">
              <MapPin className="w-5 h-5 text-accent-cyan shrink-0" />
              <span>Atendimento &amp; Instalação Técnica em Todo o Distrito Federal e Entorno</span>
            </h3>
            <p className="text-xs sm:text-sm text-neutral-400 font-sans mt-0.5">
              Fabricação com medição in-loco e instalação profissional nas seguintes regiões:
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5 sm:gap-2">
          {[
            { label: "Recanto das Emas (Sede & Fábrica)", href: "/comunicacao-visual-recanto-das-emas-df" },
            { label: "Plano Piloto — Asa Sul", href: "/comunicacao-visual-asa-sul-brasilia" },
            { label: "Plano Piloto — Asa Norte", href: "/comunicacao-visual-asa-norte-brasilia" },
            { label: "Águas Claras", href: "/comunicacao-visual-aguas-claras" },
            { label: "Taguatinga", href: "/comunicacao-visual-taguatinga-df" },
            { label: "Sudoeste & Noroeste", href: "/comunicacao-visual-sudoeste-noroeste-df" },
            { label: "Lago Sul & Lago Norte", href: "/comunicacao-visual-lago-sul-lago-norte-df" },
            { label: "Guará I e II & Vicente Pires", href: "/comunicacao-visual-guara-vicente-pires-df" },
            { label: "Ceilândia & Samambaia", href: "/comunicacao-visual-ceilandia-samambaia-df" },
            { label: "SIA & SOF Sul/Norte", href: "/comunicacao-visual-sia-sof-brasilia" },
            { label: "Sobradinho & Planaltina", href: "/comunicacao-visual-sobradinho-planaltina-df" },
            { label: "Gama & Santa Maria", href: "/comunicacao-visual-gama-santa-maria-df" },
            { label: "Valparaíso de Goiás & Entorno DF", href: "/comunicacao-visual-valparaiso-entorno-df" },
          ].map((region) => (
            <Link
              key={region.href}
              href={region.href}
              className="text-xs sm:text-sm font-sans font-medium px-3 py-1.5 rounded-lg bg-white/[0.03] border border-white/10 text-neutral-300 hover:text-white hover:border-[#85BCD7]/60 hover:bg-[#303590]/30 transition-colors"
            >
              • {region.label}
            </Link>
          ))}
        </div>

        {/* Diretório Rápido de Guias e Especialidades Técnicas (100% das Páginas Pilares Conectadas) */}
        <div className="pt-4 border-t border-white/10 space-y-2.5">
          <span className="text-xs font-heading font-bold uppercase tracking-wider text-accent-cyan block">
            Especialidades Técnicas &amp; Guias de Engenharia Visual no DF:
          </span>
          <div className="flex flex-wrap gap-1.5 sm:gap-2">
            {[
              { label: "Sinalização em Brasília", href: "/sinalizacao-em-brasilia" },
              { label: "Comunicação Visual no DF", href: "/comunicacao-visual-brasilia" },
              { label: "Fachadas em ACM", href: "/fachadas-em-acm-brasilia" },
              { label: "Letras Caixa 3D & LED", href: "/letras-caixa-brasilia" },
              { label: "Letreiros Luminosos & Totens", href: "/letreiros-luminosos-totens-brasilia" },
              { label: "Corte a Laser em Acrílico", href: "/corte-laser-acrilico-brasilia" },
              { label: "Logo em Acrílico p/ Recepção", href: "/logo-acrilico-recepcao-brasilia" },
              { label: "Placas em Acrílico p/ Consultórios", href: "/placas-acrilico-consultorio-brasilia" },
              { label: "Placas em PS e PVC", href: "/placas-ps-pvc-sinalizacao-brasilia" },
              { label: "Impressão Digital UV & DTF", href: "/impressao-digital-uv-dtf-brasilia" },
              { label: "Adesivos & Plotagem de Frotas", href: "/adesivos-plotagem-veiculos-brasilia" },
              { label: "Adesivos Jateados p/ Vidros", href: "/adesivos-jateados-vidros-divisorias-df" },
              { label: "Vitrines & Tapumes de Shopping", href: "/adesivacao-vitrines-tapumes-shoppings-df" },
              { label: "Banners & Lonas 440g", href: "/impressao-banners-lonas-brasilia" },
              { label: "Backdrops p/ Eventos e Congressos", href: "/backdrops-eventos-congressos-brasilia" },
              { label: "Sinalização Viária & Condomínios", href: "/sinalizacao-viaria-estacionamentos-df" },
              { label: "Como Orçar Fachada em ACM no DF", href: "/quanto-custa-fachada-acm-preco-m2-brasilia" },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-xs sm:text-sm font-sans px-3 py-1 rounded-lg bg-white/[0.02] border border-white/10 text-neutral-300 hover:text-accent-cyan hover:border-[#85BCD7]/50 transition-colors"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      </section></Reveal>

      {/* 12. Rodapé Completo */}
      <Reveal><ComprehensiveFooter /></Reveal>
      </div>
    </div>
  );
}
