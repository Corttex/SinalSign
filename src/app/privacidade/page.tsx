import Link from "next/link";
import { ArrowLeft, Lock } from "lucide-react";
import { siteConfig } from "@/lib/seo";

export default function PrivacidadePage() {
  return (
    <div className="w-full min-h-screen py-16 px-4 md:px-8 max-w-4xl mx-auto space-y-10 text-neutral-300">
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-xs font-mono text-accent-cyan hover:underline"
      >
        <ArrowLeft className="w-3.5 h-3.5" /> Voltar ao Portal
      </Link>

      <div className="space-y-3 border-b border-white/10 pb-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full liquid-pill text-xs text-accent-pink font-heading font-semibold">
          <Lock className="w-3.5 h-3.5" />
          PRIVACIDADE DE DADOS • LGPD (LEI Nº 13.709/2018)
        </div>
        <h1 className="text-3xl md:text-5xl font-black text-white tracking-tight font-heading uppercase">
          Políticas de Privacidade &amp; Proteção de Dados
        </h1>
        <p className="text-xs sm:text-sm text-neutral-400 font-sans">
          Compromisso de transparência, sigilo comercial e segurança de dados da {siteConfig.legalName}
        </p>
      </div>

      <div className="liquid-glass p-8 md:p-12 space-y-8 text-base sm:text-lg font-sans leading-relaxed text-neutral-200">
        <section className="space-y-3">
          <h2 className="text-xl sm:text-2xl font-bold text-white">1. Coleta, Finalidade e Base Legal dos Dados</h2>
          <p>
            A <strong>{siteConfig.legalName}</strong> coleta apenas os dados estritamente necessários para viabilizar orçamentos, visitas técnicas, emissão de propostas comerciais e atendimentos solicitados diretamente pelo usuário (tais como nome completo, telefone/WhatsApp, e-mail corporativo, nome da empresa, especificações do projeto e região do Distrito Federal onde a obra será instalada).
          </p>
          <p>
            O tratamento dessas informações ocorre com fundamento nas bases legais previstas na Lei Geral de Proteção de Dados (Lei nº 13.709/2018 — LGPD), especialmente para execução de procedimentos preliminares relacionados a contrato, legítimo interesse comercial e cumprimento de obrigações legais ou fiscais. Seus dados nunca são comercializados, alugados ou compartilhados com terceiros para fins publicitários externos.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl sm:text-2xl font-bold text-white">2. Segurança Dobrada e Blindagem Server-Side</h2>
          <p>
            Nosso portal opera com arquitetura blindada no servidor, utilizando criptografia HTTPS/TLS moderna em trânsito, Content Security Policy (CSP) estrita com nonces criptográficos e proteção ativa contra injeções e vazamentos no DOM/HTML.
          </p>
          <p>
            Nenhuma fórmula de precificação confidencial, dado sensível de cliente ou credencial administrativa fica exposto ao navegador. O acesso ao painel administrativo é protegido por autenticação criptografada e controle de sessão seguro.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl sm:text-2xl font-bold text-white">3. Cookies, Pixel e Rastreamento de Anúncios</h2>
          <p>
            Utilizamos ferramentas analíticas e de mensuração padrão da indústria (Google Tag Manager, Google Analytics 4, Google Ads e Meta Pixel / Conversions API via servidor) exclusivamente para compreender o desempenho das páginas, medir a eficácia de nossas campanhas no Distrito Federal e otimizar a experiência de navegação.
          </p>
          <p>
            Quando eventos de conversão são enviados via servidor (Meta CAPI), eventuais identificadores técnicos são tratados em conformidade com as políticas de privacidade aplicáveis e anonimizados via algoritmo criptográfico SHA-256. O usuário pode gerenciar ou bloquear cookies a qualquer momento nas configurações do seu navegador.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl sm:text-2xl font-bold text-white">4. Compartilhamento Estrito e Armazenamento</h2>
          <p>
            Os dados fornecidos podem ser armazenados em servidores seguros com acesso restrito à equipe comercial, engenharia e produção da Sinal Sign, bem como trafegar por plataformas essenciais à operação do atendimento (como provedores de hospedagem em nuvem e WhatsApp Business), sempre sob padrões adequados de segurança da informação.
          </p>
          <p>
            Mantemos os registros de contato e projetos pelo período necessário ao cumprimento das finalidades comerciais, garantia técnica dos serviços prestados e obrigações legais/tributárias vigentes.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl sm:text-2xl font-bold text-white">5. Direitos do Titular (LGPD) e Canal de Atendimento</h2>
          <p>
            Em conformidade com o art. 18 da LGPD, o titular dos dados pode, a qualquer momento e mediante requisição formal, solicitar: (a) confirmação da existência de tratamento; (b) acesso aos dados armazenados; (c) correção de dados incompletos, inexatos ou desatualizados; (d) anonimização, bloqueio ou eliminação definitiva de registros desnecessários; e (e) revogação do consentimento.
          </p>
          <p>
            Para exercer qualquer um desses direitos ou esclarecer dúvidas sobre esta Política de Privacidade, entre em contato diretamente com nosso canal oficial pelo e-mail <strong>contato@sinalsign.com.br</strong> ou pelo WhatsApp oficial <strong>(61) 98485-3485</strong>.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl sm:text-2xl font-bold text-white">6. Atualizações desta Política</h2>
          <p>
            Esta Política de Privacidade poderá ser atualizada periodicamente para refletir melhorias tecnológicas, ajustes operacionais ou alterações legislativas. A versão vigente estará sempre disponível publicamente neste endereço.
          </p>
        </section>
      </div>
    </div>
  );
}
