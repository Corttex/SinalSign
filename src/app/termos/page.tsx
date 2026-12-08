import Link from "next/link";
import { ArrowLeft, FileText } from "lucide-react";
import { siteConfig } from "@/lib/seo";

export default function TermosPage() {
  return (
    <div className="w-full min-h-screen py-16 px-4 md:px-8 max-w-4xl mx-auto space-y-10 text-neutral-300">
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-xs font-mono text-accent-cyan hover:underline"
      >
        <ArrowLeft className="w-3.5 h-3.5" /> Voltar ao Portal
      </Link>

      <div className="space-y-3 border-b border-white/10 pb-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full liquid-pill text-xs text-accent-cyan font-heading font-semibold">
          <FileText className="w-3.5 h-3.5 text-accent-yellow" />
          DOCUMENTO JURÍDICO &amp; GARANTIA TÉCNICA
        </div>
        <h1 className="text-3xl md:text-5xl font-black text-white tracking-tight font-heading uppercase">
          Termos de Uso &amp; Garantia de Fabricação
        </h1>
        <p className="text-xs sm:text-sm text-neutral-400 font-sans">
          Última atualização: Novembro de 2026 • {siteConfig.legalName}
        </p>
      </div>

      <div className="liquid-glass p-8 md:p-12 space-y-8 text-base sm:text-lg font-sans leading-relaxed text-neutral-200">
        <section className="space-y-3">
          <h2 className="text-xl sm:text-2xl font-bold text-white">1. Objeto, Aceitação e Serviços</h2>
          <p>
            A <strong>{siteConfig.legalName}</strong> é uma indústria de comunicação visual especializada no desenvolvimento, projeto técnico, corte computadorizado a laser e router CNC, impressão digital UV e DTF, serralheria estrutural, montagem e instalação de fachadas em ACM, letras caixa tridimensionais, letreiros luminosos, totens, acrílicos, chapas em PS/PVC, adesivação comercial, plotagem de frotas e sinalização viária e corporativa no Distrito Federal e Entorno.
          </p>
          <p>
            Ao navegar por este portal, utilizar o simulador de orçamentos ou enviar solicitações de atendimento via WhatsApp ou formulário, o usuário declara ter lido, compreendido e concordado integralmente com as condições descritas neste instrumento.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl sm:text-2xl font-bold text-white">2. Orçamentos, Simulações e Medições Técnicas</h2>
          <p>
            As simulações geradas pelo simulador digital do portal representam estimativas preliminares com base nas metragens (m²), materiais e acabamentos informados pelo cliente. Valores exibidos em tela têm caráter orientativo e não constituem proposta comercial definitiva.
          </p>
          <p>
            O orçamento definitivo e vinculante está sujeito à análise de arquivo vetorial e, quando aplicável, à visita técnica in-loco realizada pela equipe de engenharia da Sinal Sign para validação estrutural de alvenaria, marquises, pontos de ancoragem, altura de instalação (NR-35), necessidade de andaimes ou plataforma elevatória e infraestrutura de cabeamento elétrico.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl sm:text-2xl font-bold text-white">3. Prazos de Produção, Aprovação de Arte e Instalação</h2>
          <p>
            A contagem do prazo de fabricação inicia-se exclusivamente após a confirmação do pagamento do sinal acordado em proposta e a aprovação formal do layout final (prova digital com medidas, cores e especificações técnicas) pelo cliente.
          </p>
          <p>
            Alterações solicitadas após a aprovação da arte ou início do corte dos materiais poderão implicar em reajuste de prazo e custos adicionais de matéria-prima. Em obras externas, a instalação está sujeita às condições climáticas (chuvas intensas ou ventos fortes que comprometam a segurança em altura).
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl sm:text-2xl font-bold text-white">4. Garantia Técnica dos Materiais e Serviços</h2>
          <p>
            • <strong>Fachadas em ACM (Alumínio Composto):</strong> Garantia estrutural de até 5 (cinco) anos contra delaminação, descolamento de película e desbotamento severo para chapas com pintura PVDF Kynar, desde que respeitadas as orientações de limpeza neutra.<br />
            • <strong>Letras Caixa e Módulos LED:</strong> Garantia de 1 (um) ano para fontes blindadas e módulos de LED com certificação IP68 contra infiltrações e queima precoce, condicionada à existência de ponto elétrico adequado e proteção contra surtos na rede do imóvel.<br />
            • <strong>Adesivos, Vinis e Plotagem:</strong> Garantia de 1 a 3 anos conforme a linha especificada (monomérico, polimérico ou jateado com proteção UV), não cobrindo danos causados por lavagem com jato de alta pressão, solventes abrasivos ou atrito mecânico.<br />
            • <strong>Estruturas Metálicas e Fixação:</strong> Garantia de 1 (um) ano sobre soldas, parafusamentos e fixação estrutural executados pela nossa equipe.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl sm:text-2xl font-bold text-white">5. Exclusões de Garantia e Manutenção</h2>
          <p>
            A garantia não abrange danos decorrentes de caso fortuito ou força maior (tempestades, granizo, descargas atmosféricas, vendavais extremos), vandalismo, colisões, infiltrações preexistentes na alvenaria do imóvel, oscilações severas da rede elétrica sem dispositivo de proteção (DPS) ou intervenções realizadas por terceiros não autorizados pela Sinal Sign.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl sm:text-2xl font-bold text-white">6. Propriedade Intelectual, Vetores e Portfólio</h2>
          <p>
            Os layouts, maquetes eletrônicas, projetos técnicos e artes simuladas desenvolvidos pela equipe da Sinal Sign são protegidos pela legislação brasileira de direitos autorais (Lei nº 9.610/1998), sendo vedada sua reprodução ou execução por terceiros sem autorização prévia.
          </p>
          <p>
            Logomarcas, manuais de identidade visual e arquivos enviados pelos clientes permanecem de titularidade exclusiva de seus respectivos detentores. Salvo solicitação expressa em contrário, o cliente autoriza o registro fotográfico e audiovisual da obra concluída para fins de portfólio institucional e redes sociais da Sinal Sign.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl sm:text-2xl font-bold text-white">7. Legislação Aplicável e Foro</h2>
          <p>
            Estes Termos de Uso são regidos integralmente pelas leis da República Federativa do Brasil. Fica eleito o Foro da Circunscrição Judiciária de Brasília - Distrito Federal para dirimir quaisquer dúvidas ou controvérsias oriundas deste documento, com renúncia a qualquer outro, por mais privilegiado que seja.
          </p>
        </section>
      </div>
    </div>
  );
}
