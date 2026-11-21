import { Metadata } from "next";
import { applyDynamicPageMetadata } from "@/lib/seo";
import { PillarPageLayout } from "@/components/portal/PillarPageLayout";

const defaultMetadata: Metadata = {
  title: "Comunicação Visual no Recanto das Emas (DF) | Sede e Fábrica — Sinal Sign",
  description:
    "Fábrica própria de Comunicação Visual no Recanto das Emas DF (Área ADE 600 / Q 601, Conj. 7, Lote 22). Fachadas em ACM, Letras Caixa 3D, Corte a Laser em Acrílico, Lonas e Adesivos.",
  alternates: {
    canonical: "https://sinalsign.com.br/comunicacao-visual-recanto-das-emas-df",
  },
  keywords: [
    "comunicacao visual recanto das emas",
    "fachadas em acm recanto das emas df",
    "grafica e comunicacao visual ade 600 recanto das emas",
    "letra caixa recanto das emas brasilia",
    "banners e adesivos recanto das emas",
    "sinal sign recanto das emas",
  ],
  openGraph: {
    title: "Comunicação Visual no Recanto das Emas (DF) | Fábrica Sinal Sign",
    description:
      "Parque industrial próprio na ADE 600 / Q 601 do Recanto das Emas. Atendimento imediato para comércios, clínicas e indústrias da região.",
    url: "https://sinalsign.com.br/comunicacao-visual-recanto-das-emas-df",
    siteName: "Sinal Sign Comunicação Visual",
    locale: "pt_BR",
    type: "website",
  },
};

export async function generateMetadata(): Promise<Metadata> {
  return applyDynamicPageMetadata("/comunicacao-visual-recanto-das-emas-df", defaultMetadata);
}

export default function ComunicacaoVisualRecantoDasEmasPage() {
  return (
    <PillarPageLayout
      slugPath="/comunicacao-visual-recanto-das-emas-df"
      categoryBadge="SEDE & PARQUE FABRIL PRÓPRIO NO RECANTO DAS EMAS"
      h1Title="Comunicação Visual no Recanto das Emas (DF)"
      subtitle="Atendimento direto da nossa fábrica na Área ADE 600 (Q 601), Conjunto 7, Lote 22 — Recanto das Emas. Fachadas em ACM, letras caixa 3D, corte a laser em acrílico, impressão UV e lonas com máxima agilidade."
      primaryKeyword="Comunicação Visual no Recanto das Emas"
      descriptionText={[
        "O Recanto das Emas abriga a sede e o parque industrial da Sinal Sign Impressão Digital LTDA, localizada estrategicamente na Área ADE 600 (Q 601), Conjunto 7, Lote 22, CEP 72640-007. Por estarmos fisicamente instalados na região, oferecemos aos empresários do Recanto das Emas, Riacho Fundo II e Samambaia um atendimento presencial imediato, visita técnica no mesmo dia e logística sem custo adicional de deslocamento.",
        "Nossa estrutura fabril conta com máquinas de Corte a Laser para acrílicos de 2mm a 20mm, Router CNC para usinagem e dobra tupia de chapas de ACM, impressoras digitais UV e plotters de grande formato para lonas, faixas, banners e adesivação de frotas e vitrines.",
        "Atendemos supermercados, farmácias, clínicas, oficinas da ADE, academias, escolas e comércios das Avenidas Recanto das Emas e Monjolo com projetos completos de fachadas em ACM, letreiros luminosos em LED e sinalização interna e externa."
      ]}
      technicalSpecs={[
        { label: "Endereço da Fábrica", value: "Área ADE 600 (Q 601), Conj. 7, Lote 22 — Recanto das Emas, DF" },
        { label: "Horário de Atendimento", value: "Segunda a Sexta das 08:00 às 17:40" },
        { label: "Visita e Medição Local", value: "Prioritária para empresas do Recanto das Emas e ADE" },
        { label: "Maquinário Próprio", value: "CNC Router, Corte Laser, Impressão UV/DTF e Serralheria" },
        { label: "Equipe de Instalação", value: "Técnicos próprios certificados em NR-35" },
        { label: "Atendimento Direto", value: "Produção 100% própria sem intermediários" },
      ]}
      materialsUsed={[
        "Chapas de Alumínio Composto ACM 3mm e 4mm PVDF",
        "Acrílico Cristal e Espelhado (2mm a 20mm) Corte Laser",
        "Aço Inox 304 Escovado e Polido",
        "Chapas de PS e PVC Expandido",
        "Lonas Frontlight/Backlight 440g e Adesivos Vinílicos UV",
        "Módulos LED IP68 com Fontes Blindadas"
      ]}
      processSteps={[
        {
          title: "Atendimento na Fábrica ou no Seu Local",
          desc: "Você pode visitar nosso parque fabril na ADE 600 (Q 601) ou solicitar a ida imediata do nosso técnico ao seu ponto comercial."
        },
        {
          title: "Detalhamento Técnico e Layout",
          desc: "Desenvolvimento do projeto visual com definição dos materiais ideais para a fachada ou interior da sua empresa."
        },
        {
          title: "Usinagem e Impressão Interna",
          desc: "Produção completa dentro da nossa indústria no Recanto das Emas com rigoroso controle de acabamento."
        },
        {
          title: "Montagem Rápida e Garantida",
          desc: "Instalação limpa e segura com equipe própria e garantia formal de fábrica."
        }
      ]}
      cases={[
        {
          clientName: "Send Beauty Cosméticos",
          niche: "Estética & Beleza",
          location: "Distrito Federal",
          specs: "Fachada estruturada em ACM 3mm com letras caixa iluminadas em LED IP68 e blade sign lateral.",
          imageUrl: "/images/servicos-reais/letra-caixa/sinal-sign-comunicacao-letra-caixa-22.webp"
        },
        {
          clientName: "Cartório Colorado",
          niche: "Serviços Notariais",
          location: "Distrito Federal",
          specs: "Letras caixa 3D monumentais com iluminação LED frontal de alto brilho fabricadas na Sinal Sign.",
          imageUrl: "/images/servicos-reais/letra-caixa/sinal-sign-comunicacao-letra-caixa-01.webp"
        }
      ]}
      faqs={[
        {
          question: "Onde fica exatamente a fábrica da Sinal Sign no Recanto das Emas?",
          answer: "Nossa fábrica e escritório ficam na Área ADE 600 (Q 601), Conjunto 7, Lote 22, Recanto das Emas, Brasília - DF, CEP 72640-007. Funcionamos de segunda a sexta-feira, das 08:00 às 17:40."
        },
        {
          question: "Posso retirar materiais como placas em acrílico, PS, banners e adesivos direto na fábrica?",
          answer: "Sim! Para peças avulsas como placas em acrílico cortadas a laser, sinalização em PS/PVC, lonas, banners e adesivos, você pode retirar diretamente em nossa expedição no Recanto das Emas ou solicitar entrega/instalação."
        },
        {
          question: "A visita para medir fachada no Recanto das Emas tem custo?",
          answer: "Não. Como nossa sede fica no próprio Recanto das Emas, enviamos nosso técnico rapidamente ao seu comércio ou galpão na região sem nenhum custo para aferir as medidas e elaborar o orçamento."
        }
      ]}
      relatedPillars={[
        {
          title: "Fachadas em ACM",
          href: "/fachadas-em-acm-brasilia",
          anchorText: "Ver Especificações de Fachadas em ACM em Brasília"
        },
        {
          title: "Letras Caixa 3D",
          href: "/letras-caixa-brasilia",
          anchorText: "Ver Letras Caixa em Inox, Acrílico e PVC com LED"
        },
        {
          title: "Ceilândia e Samambaia",
          href: "/comunicacao-visual-ceilandia-samambaia-df",
          anchorText: "Ver Projetos em Ceilândia e Samambaia DF"
        }
      ]}
    />
  );
}
