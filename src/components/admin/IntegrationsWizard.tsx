"use client";

import { useState } from "react";
import {
  ExternalLink,
  CheckCircle2,
  Copy,
  Check,
  Key,
  ShieldCheck,
  AlertTriangle,
  Flame,
  Globe,
  Share2,
  BarChart3,
  Search,
  Code2,
  Terminal,
  Save,
  RefreshCw,
} from "lucide-react";

interface Props {
  initialIntegrations: any;
}

export function IntegrationsWizard({ initialIntegrations }: Props) {
  const [activeTab, setActiveTab] = useState<
    "google-cloud" | "search-console" | "google-ads" | "meta" | "webhooks" | "keys"
  >("google-cloud");

  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<string | null>(null);
  const [testingTarget, setTestingTarget] = useState<string | null>(null);
  const [testResult, setTestResult] = useState<{ target: string; success: boolean; message: string } | null>(null);

  const handleTestConnection = async (target: "GEMINI" | "OPENROUTER" | "GROQ" | "META" | "GOOGLE") => {
    setTestingTarget(target);
    setTestResult(null);
    try {
      let payload: any = {};
      if (target === "GEMINI") payload = { key: form.geminiApiKey };
      if (target === "OPENROUTER") payload = { key: form.openrouterApiKey };
      if (target === "GROQ") payload = { key: form.groqApiKey };
      if (target === "META") payload = { metaMarketingToken: form.metaCapiToken, metaAdAccountId: form.metaAdAccountId };
      if (target === "GOOGLE") payload = { googleAdsId: form.googleAdsId, ga4MeasurementId: form.ga4MeasurementId };

      const res = await fetch("/api/admin/patrocinados", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "TEST_CONNECTION",
          target,
          payload,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setTestResult({
          target,
          success: true,
          message: data.message + (data.detail ? ` (${data.detail})` : "")
        });
      } else {
        setTestResult({
          target,
          success: false,
          message: data.error || "Falha no teste"
        });
      }
    } catch (e: any) {
      setTestResult({
        target,
        success: false,
        message: e.message || "Erro ao conectar"
      });
    } finally {
      setTestingTarget(null);
    }
  };

  const [form, setForm] = useState({
    geminiApiKey: initialIntegrations?.geminiApiKey || "",
    openrouterApiKey: initialIntegrations?.openrouterApiKey || "",
    groqApiKey: initialIntegrations?.groqApiKey || "",
    metaPixelId: initialIntegrations?.metaPixelId || "",
    metaCapiToken: initialIntegrations?.metaCapiToken || "",
    metaAdAccountId: initialIntegrations?.metaAdAccountId || "",
    googleAdsId: initialIntegrations?.googleAdsId || "",
    googleAdsConversionLabel: initialIntegrations?.googleAdsConversionLabel || "",
    ga4MeasurementId: initialIntegrations?.ga4MeasurementId || "",
    preferredAiProvider: initialIntegrations?.preferredAiProvider || "GEMINI",
    preferredAiModel: initialIntegrations?.preferredAiModel || "gemini-3.5-flash-lite",
  });

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(id);
    setTimeout(() => setCopiedKey(null), 2500);
  };

  const handleSave = async () => {
    setIsSaving(true);
    setSaveStatus(null);
    try {
      const res = await fetch("/api/admin/patrocinados", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "SAVE_INTEGRATIONS",
          payload: form,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setSaveStatus("Configurações e chaves salvas com sucesso no servidor e .data!");
      } else {
        setSaveStatus("Erro ao salvar: " + (data.error || "Falha na requisição"));
      }
    } catch (err: any) {
      setSaveStatus("Erro ao conectar: " + err.message);
    } finally {
      setIsSaving(false);
      setTimeout(() => setSaveStatus(null), 6000);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Navegação em Abas do Wizard */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 p-1.5 rounded-2xl bg-white/[0.03] border border-white/10">
        <button
          onClick={() => setActiveTab("google-cloud")}
          className={`px-3 py-2.5 rounded-xl text-xs font-semibold transition-all flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer ${
            activeTab === "google-cloud"
              ? "bg-[#D4AF37] text-neutral-950 shadow-md font-bold"
              : "text-neutral-400 hover:text-white hover:bg-white/5"
          }`}
        >
          <Code2 className="w-4 h-4 shrink-0" />
          <span>1. Google Cloud</span>
        </button>

        <button
          onClick={() => setActiveTab("search-console")}
          className={`px-3 py-2.5 rounded-xl text-xs font-semibold transition-all flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer ${
            activeTab === "search-console"
              ? "bg-[#D4AF37] text-neutral-950 shadow-md font-bold"
              : "text-neutral-400 hover:text-white hover:bg-white/5"
          }`}
        >
          <Search className="w-4 h-4 shrink-0" />
          <span>2. Search Console</span>
        </button>

        <button
          onClick={() => setActiveTab("google-ads")}
          className={`px-3 py-2.5 rounded-xl text-xs font-semibold transition-all flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer ${
            activeTab === "google-ads"
              ? "bg-[#D4AF37] text-neutral-950 shadow-md font-bold"
              : "text-neutral-400 hover:text-white hover:bg-white/5"
          }`}
        >
          <Flame className="w-4 h-4 shrink-0" />
          <span>3. Google Ads &amp; GA4</span>
        </button>

        <button
          onClick={() => setActiveTab("meta")}
          className={`px-3 py-2.5 rounded-xl text-xs font-semibold transition-all flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer ${
            activeTab === "meta"
              ? "bg-[#D4AF37] text-neutral-950 shadow-md font-bold"
              : "text-neutral-400 hover:text-white hover:bg-white/5"
          }`}
        >
          <Share2 className="w-4 h-4 shrink-0" />
          <span>4. Meta &amp; CAPI</span>
        </button>

        <button
          onClick={() => setActiveTab("webhooks")}
          className={`px-3 py-2.5 rounded-xl text-xs font-semibold transition-all flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer ${
            activeTab === "webhooks"
              ? "bg-[#D4AF37] text-neutral-950 shadow-md font-bold"
              : "text-neutral-400 hover:text-white hover:bg-white/5"
          }`}
        >
          <Terminal className="w-4 h-4 shrink-0" />
          <span>5. Webhooks</span>
        </button>

        <button
          onClick={() => setActiveTab("keys")}
          className={`px-3 py-2.5 rounded-xl text-xs font-semibold transition-all flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer ${
            activeTab === "keys"
              ? "bg-[#85BCD7] text-neutral-950 shadow-md font-bold"
              : "text-[#85BCD7] hover:text-white hover:bg-[#85BCD7]/10"
          }`}
        >
          <Key className="w-4 h-4 shrink-0" />
          <span>6. Chaves Ativas</span>
        </button>
      </div>

      {saveStatus && (
        <div
          className={`p-4 rounded-xl text-xs sm:text-sm font-medium border flex items-center justify-between ${
            saveStatus.includes("sucesso")
              ? "bg-emerald-950/60 border-emerald-500/40 text-emerald-300"
              : "bg-red-950/60 border-red-500/40 text-red-300"
          }`}
        >
          <span>{saveStatus}</span>
          <button onClick={() => setSaveStatus(null)} className="underline text-xs">
            Fechar
          </button>
        </div>
      )}

      {testResult && (
        <div
          className={`p-4 rounded-xl text-xs sm:text-sm font-medium border flex items-center justify-between ${
            testResult.success
              ? "bg-emerald-950/60 border-emerald-500/40 text-emerald-300"
              : "bg-red-950/60 border-red-500/40 text-red-300"
          }`}
        >
          <div className="flex items-center gap-2">
            <span className="font-bold uppercase tabular-nums">[{testResult.target}]:</span>
            <span>{testResult.message}</span>
          </div>
          <button onClick={() => setTestResult(null)} className="underline text-xs shrink-0 ml-4">
            Fechar
          </button>
        </div>
      )}

      {/* ABA 1: Google Cloud Developers */}
      {activeTab === "google-cloud" && (
        <div className="space-y-6">
          <div className="liquid-glass p-6 sm:p-8 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
              <div>
                <span className="text-xs tabular-nums uppercase tracking-widest text-[#D4AF37]">
                  Google Cloud Console • sinalsign-webpage (1068098154989)
                </span>
                <h2 className="text-xl sm:text-2xl font-bold text-white font-heading mt-1">
                  Configuração no Google Cloud Developers
                </h2>
              </div>
              <a
                href="https://console.cloud.google.com/home/dashboard?project=sinalsign-webpage"
                target="_blank"
                rel="noreferrer"
                className="liquid-pill px-4 py-2 rounded-xl text-xs font-bold text-[#85BCD7] hover:text-white border border-[#85BCD7]/30 flex items-center gap-1.5 shrink-0"
              >
                Abrir Projeto no Google Cloud <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            <div className="p-4 rounded-xl bg-white/[0.02] border border-white/5 space-y-2">
              <div className="text-xs text-neutral-400">Dados do Projeto Vinculado:</div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
                <div>
                  <span className="text-neutral-500 text-xs block">Nome do Projeto:</span>
                  <span className="text-white font-semibold tabular-nums">SinalSign WEBpage</span>
                </div>
                <div>
                  <span className="text-neutral-500 text-xs block">Project ID:</span>
                  <span className="text-white font-semibold tabular-nums">sinalsign-webpage</span>
                </div>
                <div>
                  <span className="text-neutral-500 text-xs block">Número do Projeto:</span>
                  <span className="text-[#D4AF37] font-semibold tabular-nums">1068098154989</span>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-sm font-bold text-white font-heading uppercase tracking-wider text-neutral-300">
                O que você deve ativar dentro do Google Cloud:
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-white/[0.02] border border-white/10 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-white flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      Google Generative Language API
                    </span>
                    <a
                      href="https://console.cloud.google.com/apis/library/generativelanguage.googleapis.com?project=sinalsign-webpage"
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs text-[#85BCD7] hover:underline flex items-center gap-1"
                    >
                      Ativar <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                  <p className="text-xs text-neutral-400">
                    Permite ao sistema gerar legendas, copys, scripts de vídeo e sugestões de SEO usando a API do Gemini vinculada à sua chave de projeto.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-white/[0.02] border border-white/10 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-white flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      Google Analytics Data API
                    </span>
                    <a
                      href="https://console.cloud.google.com/apis/library/analyticsdata.googleapis.com?project=sinalsign-webpage"
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs text-[#85BCD7] hover:underline flex items-center gap-1"
                    >
                      Ativar <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                  <p className="text-xs text-neutral-400">
                    Permite que o portal puxe automaticamente os relatórios de visitantes, conversões e páginas mais acessadas do GA4 direto pro seu painel.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-white/[0.02] border border-white/10 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-white flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      Google Search Console API
                    </span>
                    <a
                      href="https://console.cloud.google.com/apis/library/searchconsole.googleapis.com?project=sinalsign-webpage"
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs text-[#85BCD7] hover:underline flex items-center gap-1"
                    >
                      Ativar <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                  <p className="text-xs text-neutral-400">
                    Permite auditar impressões orgânicas, palavras-chave indexadas e CTR das buscas em Brasília diretamente pelo admin.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-white/[0.02] border border-white/10 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-white flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      Google Ads API &amp; OAuth2 (Em Produção)
                    </span>
                    <a
                      href="https://console.cloud.google.com/apis/library/googleads.googleapis.com?project=sinalsign-webpage"
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs text-[#85BCD7] hover:underline flex items-center gap-1"
                    >
                      Abrir <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                  <p className="text-xs text-neutral-400">
                    Adicione os escopos <code className="text-amber-300">analytics.readonly</code>, <code className="text-amber-300">webmasters.readonly</code> e <code className="text-amber-300">adwords</code> em Acesso a dados e publique o app em Público-alvo para o Refresh Token não expirar em 7 dias.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ABA 2: Google Search Console */}
      {activeTab === "search-console" && (
        <div className="liquid-glass p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
            <div>
              <span className="text-xs tabular-nums uppercase tracking-widest text-[#D4AF37]">
                Indexação Orgânica &amp; Sitemap
              </span>
              <h2 className="text-xl sm:text-2xl font-bold text-white font-heading mt-1">
                Google Search Console — Passo a Passo
              </h2>
            </div>
            <a
              href="https://search.google.com/search-console?resource_id=https://sinalsign.com.br"
              target="_blank"
              rel="noreferrer"
              className="liquid-pill px-4 py-2 rounded-xl text-xs font-bold text-[#85BCD7] hover:text-white border border-[#85BCD7]/30 flex items-center gap-1.5 shrink-0"
            >
              Abrir Search Console <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-white/[0.02] border border-white/10 flex items-start gap-4">
              <div className="w-7 h-7 rounded-full bg-[#D4AF37]/20 text-[#D4AF37] font-bold flex items-center justify-center shrink-0 text-sm">
                1
              </div>
              <div className="space-y-1">
                <div className="text-sm font-semibold text-white">Cadastrar a Propriedade de Domínio</div>
                <p className="text-xs text-neutral-400 leading-relaxed">
                  No Search Console, clique em <strong>Adicionar Propriedade</strong> &gt; escolha <strong>Domínio</strong> &gt; digite <code className="text-[#85BCD7]">sinalsign.com.br</code>. Adicione a entrada TXT no DNS do seu provedor de domínio (Registro.br ou Cloudflare).
                </p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-white/[0.02] border border-white/10 flex items-start gap-4">
              <div className="w-7 h-7 rounded-full bg-[#D4AF37]/20 text-[#D4AF37] font-bold flex items-center justify-center shrink-0 text-sm">
                2
              </div>
              <div className="space-y-2 w-full">
                <div className="text-sm font-semibold text-white">Enviar o Sitemap XML</div>
                <p className="text-xs text-neutral-400 leading-relaxed">
                  No menu lateral esquerdo, clique em <strong>Sitemaps</strong>. No campo de adicionar, digite a URL abaixo e clique em Enviar:
                </p>
                <div className="flex items-center justify-between p-2.5 rounded-lg bg-black/40 border border-white/10 tabular-nums text-xs text-emerald-400">
                  <span>https://sinalsign.com.br/sitemap.xml</span>
                  <button
                    onClick={() => handleCopy("https://sinalsign.com.br/sitemap.xml", "sitemap")}
                    className="p-1 text-neutral-400 hover:text-white transition-colors"
                  >
                    {copiedKey === "sitemap" ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-white/[0.02] border border-white/10 flex items-start gap-4">
              <div className="w-7 h-7 rounded-full bg-[#D4AF37]/20 text-[#D4AF37] font-bold flex items-center justify-center shrink-0 text-sm">
                3
              </div>
              <div className="space-y-1">
                <div className="text-sm font-semibold text-white">Solicitar Indexação Prioritária</div>
                <p className="text-xs text-neutral-400 leading-relaxed">
                  Cole na barra de busca superior a URL principal <code className="text-[#85BCD7]">https://sinalsign.com.br</code> e as páginas de bairros de alto valor (como <code className="text-[#85BCD7]">/fachadas-em-acm-brasilia</code> e <code className="text-[#85BCD7]">/comunicacao-visual-recanto-das-emas-df</code>) e clique em <strong>Solicitar Indexação</strong>.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ABA 3: Google Ads & GA4 */}
      {activeTab === "google-ads" && (
        <div className="liquid-glass p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
            <div>
              <span className="text-xs tabular-nums uppercase tracking-widest text-[#D4AF37]">
                Campanhas &amp; Rastreamento
              </span>
              <h2 className="text-xl sm:text-2xl font-bold text-white font-heading mt-1">
                Google Ads &amp; Google Analytics 4 (GA4)
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <a
                href="https://ads.google.com"
                target="_blank"
                rel="noreferrer"
                className="liquid-pill px-3 py-1.5 rounded-xl text-xs font-bold text-[#85BCD7] hover:text-white border border-[#85BCD7]/30 flex items-center gap-1 shrink-0"
              >
                Google Ads <ExternalLink className="w-3 h-3" />
              </a>
              <a
                href="https://analytics.google.com"
                target="_blank"
                rel="noreferrer"
                className="liquid-pill px-3 py-1.5 rounded-xl text-xs font-bold text-[#F7E540] hover:text-white border border-[#F7E540]/30 flex items-center gap-1 shrink-0"
              >
                GA4 <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-white font-heading uppercase text-neutral-300">
                1. Configuração da Ação de Conversão no Google Ads
              </h3>
              <ol className="text-xs text-neutral-400 space-y-2.5 list-decimal pl-4 leading-relaxed">
                <li>Acesse o Google Ads &gt; <strong>Metas</strong> &gt; <strong>Conversões</strong> &gt; <strong>Resumo</strong>.</li>
                <li>Clique em <strong>+ Nova Ação de Conversão</strong> &gt; Selecione <strong>Site</strong>.</li>
                <li>Digite <code className="text-[#85BCD7]">sinalsign.com.br</code> e clique em Verificar.</li>
                <li>Adicione uma ação manual com categoria <strong>Contato (ou Enviar formulário de lead)</strong>, nomeie como <strong className="text-white">Clique WhatsApp / Orçamento</strong>.</li>
                <li>Na aba de Tag do Google, copie o <strong>ID de Conversão</strong> (formato: <code className="text-amber-300">AW-123456789</code>) e o <strong>Rótulo de Conversão (Label)</strong> (formato: <code className="text-amber-300">AbCdEfGhIjK</code>).</li>
                <li>Cole ambos na aba <em>Chaves &amp; Tokens</em> deste painel. O site já disparará o evento automaticamente a cada clique em solicitar orçamento!</li>
              </ol>
            </div>

            <div className="space-y-4">
              <h3 className="text-sm font-bold text-white font-heading uppercase text-neutral-300">
                2. Vincular GA4 com Google Ads
              </h3>
              <ol className="text-xs text-neutral-400 space-y-2.5 list-decimal pl-4 leading-relaxed">
                <li>No Google Ads, vá em <strong>Ferramentas e Configurações</strong> &gt; <strong>Contas Vinculadas</strong>.</li>
                <li>Localize <strong>Google Analytics (GA4) e Firebase</strong> &gt; Vincule sua propriedade.</li>
                <li>Ative a importação de métricas e de públicos-alvo para remarketing inteligente.</li>
                <li>Copie o seu <strong>Measurement ID do GA4</strong> (formato: <code className="text-amber-300">G-XXXXXXXXXX</code>) e salve no painel abaixo.</li>
              </ol>
            </div>
          </div>
        </div>
      )}

      {/* ABA 4: Meta Ads & CAPI */}
      {activeTab === "meta" && (
        <div className="liquid-glass p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
            <div>
              <span className="text-xs tabular-nums uppercase tracking-widest text-[#D4AF37]">
                Facebook, Instagram &amp; Conversions API
              </span>
              <h2 className="text-xl sm:text-2xl font-bold text-white font-heading mt-1">
                Meta for Developers &amp; Gerenciador de Negócios
              </h2>
            </div>
            <a
              href="https://developers.facebook.com/apps"
              target="_blank"
              rel="noreferrer"
              className="liquid-pill px-4 py-2 rounded-xl text-xs font-bold text-[#85BCD7] hover:text-white border border-[#85BCD7]/30 flex items-center gap-1.5 shrink-0"
            >
              Meta for Developers <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-white/[0.02] border border-white/10 space-y-2">
              <div className="text-sm font-bold text-white flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                Criar o App Comercial no Meta Developers
              </div>
              <p className="text-xs text-neutral-400 leading-relaxed">
                Entre em <a href="https://developers.facebook.com" target="_blank" rel="noreferrer" className="text-[#85BCD7] underline">developers.facebook.com</a> &gt; <strong>Meus Aplicativos</strong> &gt; <strong>Criar Aplicativo</strong>. Selecione o tipo <strong>Outro</strong> &gt; <strong>Empresa</strong> (Business). Vincule ao Portfólio Empresarial da Sinal Sign.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-white/[0.02] border border-white/10 space-y-2">
              <div className="text-sm font-bold text-white flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                Gerar o Token de Acesso da API de Conversões (CAPI)
              </div>
              <p className="text-xs text-neutral-400 leading-relaxed">
                No Gerenciador de Eventos da Meta &gt; selecione o <strong>Pixel / Conjunto de Dados</strong> da Sinal Sign &gt; aba <strong>Configurações</strong> &gt; desça até <strong>API de Conversões</strong> &gt; clique em <strong>Gerar token de acesso</strong>. Cole o token gerado no campo <em>Token CAPI</em> abaixo. Esse token permite rastrear conversões mesmo com bloqueadores de anúncio no Safari/iOS.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-white/[0.02] border border-white/10 space-y-2">
              <div className="text-sm font-bold text-white flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                Token da Marketing API (ads_read) para Puxar Métricas Automáticas
              </div>
              <p className="text-xs text-neutral-400 leading-relaxed">
                No painel da Meta, crie um <strong>Usuário do Sistema</strong> em Configurações do Negócio &gt; Usuários do Sistema. Atribua o papel de Administrador na sua Conta de Anúncios e gere um token com as permissões <code className="text-amber-300">ads_read</code> e <code className="text-amber-300">read_insights</code>. Esse token nunca expira e permite ao nosso painel puxar o valor gasto, cliques e CTR das campanhas.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ABA 5: Webhooks de Retorno */}
      {activeTab === "webhooks" && (
        <div className="liquid-glass p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
            <div>
              <span className="text-xs tabular-nums uppercase tracking-widest text-[#D4AF37]">
                Captura Automática em Tempo Real
              </span>
              <h2 className="text-xl sm:text-2xl font-bold text-white font-heading mt-1">
                Endpoints de Webhook para Leads e Notificações
              </h2>
            </div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-950/60 border border-emerald-500/40 text-emerald-400 text-xs tabular-nums">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              ROTA ATIVA &amp; PRONTA
            </div>
          </div>

          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-white/[0.02] border border-white/10 space-y-3">
              <div className="text-sm font-semibold text-white">URL do Webhook Receptor de Leads:</div>
              <div className="flex items-center justify-between p-3 rounded-lg bg-black/40 border border-white/10 tabular-nums text-xs text-[#85BCD7]">
                <span>https://sinalsign.com.br/api/webhooks/leads</span>
                <button
                  onClick={() => handleCopy("https://sinalsign.com.br/api/webhooks/leads", "wh-url")}
                  className="p-1 text-neutral-400 hover:text-white transition-colors"
                >
                  {copiedKey === "wh-url" ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
              <p className="text-xs text-neutral-400">
                Você pode usar este link em formulários do <strong>Meta Lead Ads</strong>, automações do <strong>Zapier / Make</strong>, ou bots de WhatsApp para inserir leads diretamente no painel do administrador da Sinal Sign com estágio <em>ORÇANDO</em>.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-white/[0.02] border border-white/10 space-y-2">
                <div className="text-xs text-neutral-400">Meta Webhook Token de Verificação:</div>
                <div className="flex items-center justify-between p-2 rounded-lg bg-black/40 border border-white/10 tabular-nums text-xs text-amber-300">
                  <span>sinalsign_webhook_secret_2026</span>
                  <button
                    onClick={() => handleCopy("sinalsign_webhook_secret_2026", "wh-tok")}
                    className="p-1 text-neutral-400 hover:text-white"
                  >
                    {copiedKey === "wh-tok" ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>
                <span className="text-[11px] text-neutral-500 block">
                  Utilize este token no campo Verify Token ao configurar webhooks no Meta for Developers.
                </span>
              </div>

              <div className="p-4 rounded-xl bg-white/[0.02] border border-white/10 space-y-2">
                <div className="text-xs text-neutral-400">Exemplo de Payload JSON (POST):</div>
                <pre className="p-2.5 rounded-lg bg-black/40 border border-white/10 font-mono text-[11px] text-neutral-300 overflow-x-auto">
{`{
  "name": "Carlos Silva",
  "phone": "61999998888",
  "service": "Fachada em ACM",
  "region": "Águas Claras - DF",
  "source": "META_LEAD_ADS"
}`}
                </pre>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ABA 6: Gerenciador de Chaves e Tokens Ativos (Visíveis e Editáveis) */}
      {activeTab === "keys" && (
        <div className="liquid-glass p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
            <div>
              <span className="text-xs tabular-nums uppercase tracking-widest text-[#D4AF37]">
                Chaves Transparentes &amp; Editáveis
              </span>
              <h2 className="text-xl sm:text-2xl font-bold text-white font-heading mt-1">
                Gerenciar Chaves de API &amp; IDs de Rastreamento
              </h2>
            </div>
            <button
              onClick={handleSave}
              disabled={isSaving}
              className="liquid-pill px-6 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-neutral-950 bg-[#D4AF37] hover:bg-[#F7E540] flex items-center gap-2 shrink-0 transition-all shadow-lg"
            >
              {isSaving ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              Salvar Alterações
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Google Gemini API Key */}
            <div className="p-4 rounded-xl bg-white/[0.02] border border-white/10 space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-white">Google API / Gemini API Key</label>
                <button
                  type="button"
                  onClick={() => handleTestConnection("GEMINI")}
                  disabled={testingTarget === "GEMINI"}
                  className="px-2.5 py-1 rounded bg-[#D4AF37]/20 hover:bg-[#D4AF37]/30 text-[#D4AF37] text-[11px] font-bold tabular-nums transition-colors flex items-center gap-1"
                >
                  {testingTarget === "GEMINI" ? <RefreshCw className="w-3 h-3 animate-spin" /> : "Testar Chave Agora"}
                </button>
              </div>
              <input
                type="text"
                value={form.geminiApiKey}
                onChange={(e) => setForm({ ...form, geminiApiKey: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-black/40 border border-white/10 text-white tabular-nums text-xs focus:outline-none focus:border-[#D4AF37]"
                placeholder="Insira sua chave Gemini..."
              />
              <span className="text-[11px] text-neutral-400 block">
                Chave da sua conta Google Cloud vinculada ao Gemini 3.5 Flash Lite para geração de copys e auditoria SEO.
              </span>
            </div>

            {/* OpenRouter API Key */}
            <div className="p-4 rounded-xl bg-white/[0.02] border border-white/10 space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-white">OpenRouter API Key</label>
                <button
                  type="button"
                  onClick={() => handleTestConnection("OPENROUTER")}
                  disabled={testingTarget === "OPENROUTER"}
                  className="px-2.5 py-1 rounded bg-[#85BCD7]/20 hover:bg-[#85BCD7]/30 text-[#85BCD7] text-[11px] font-bold tabular-nums transition-colors flex items-center gap-1"
                >
                  {testingTarget === "OPENROUTER" ? <RefreshCw className="w-3 h-3 animate-spin" /> : "Testar Chave Agora"}
                </button>
              </div>
              <input
                type="text"
                value={form.openrouterApiKey}
                onChange={(e) => setForm({ ...form, openrouterApiKey: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-black/40 border border-white/10 text-white tabular-nums text-xs focus:outline-none focus:border-[#85BCD7]"
                placeholder="Insira sua chave OpenRouter..."
              />
              <span className="text-[11px] text-neutral-400 block">
                Permite acionar modelos como Llama 3.3 70B, Qwen e Claude caso o Gemini atinja quota.
              </span>
            </div>

            {/* Groq API Key */}
            <div className="p-4 rounded-xl bg-white/[0.02] border border-white/10 space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-white">Groq API Key</label>
                <button
                  type="button"
                  onClick={() => handleTestConnection("GROQ")}
                  disabled={testingTarget === "GROQ"}
                  className="px-2.5 py-1 rounded bg-amber-400/20 hover:bg-amber-400/30 text-amber-300 text-[11px] font-bold tabular-nums transition-colors flex items-center gap-1"
                >
                  {testingTarget === "GROQ" ? <RefreshCw className="w-3 h-3 animate-spin" /> : "Testar Chave Agora"}
                </button>
              </div>
              <input
                type="text"
                value={form.groqApiKey}
                onChange={(e) => setForm({ ...form, groqApiKey: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-black/40 border border-white/10 text-white tabular-nums text-xs focus:outline-none focus:border-[#D4AF37]"
                placeholder="Insira sua chave Groq..."
              />
              <span className="text-[11px] text-neutral-400 block">
                Motor ultrarrápido (500 tokens/s) para cálculos e respostas instantâneas no portal.
              </span>
            </div>

            {/* GA4 Measurement ID */}
            <div className="p-4 rounded-xl bg-white/[0.02] border border-white/10 space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-white">Google Analytics 4 Measurement ID</label>
                <button
                  type="button"
                  onClick={() => handleTestConnection("GOOGLE")}
                  disabled={testingTarget === "GOOGLE"}
                  className="px-2.5 py-1 rounded bg-white/10 hover:bg-white/20 text-white text-[11px] font-bold tabular-nums transition-colors flex items-center gap-1"
                >
                  {testingTarget === "GOOGLE" ? <RefreshCw className="w-3 h-3 animate-spin" /> : "Validar Tag"}
                </button>
              </div>
              <input
                type="text"
                value={form.ga4MeasurementId}
                onChange={(e) => setForm({ ...form, ga4MeasurementId: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-black/40 border border-white/10 text-white tabular-nums text-xs focus:outline-none focus:border-[#D4AF37]"
                placeholder="G-XXXXXXXXXX"
              />
              <span className="text-[11px] text-neutral-400 block">
                Rastreamento de acessos do site e métricas de engajamento no DF.
              </span>
            </div>

            {/* Google Ads ID */}
            <div className="p-4 rounded-xl bg-white/[0.02] border border-white/10 space-y-2">
              <label className="text-xs font-semibold text-white">Google Ads Conversion ID</label>
              <input
                type="text"
                value={form.googleAdsId}
                onChange={(e) => setForm({ ...form, googleAdsId: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-black/40 border border-white/10 text-white tabular-nums text-xs focus:outline-none focus:border-[#D4AF37]"
                placeholder="AW-XXXXXXXXX"
              />
            </div>

            {/* Google Ads Conversion Label */}
            <div className="p-4 rounded-xl bg-white/[0.02] border border-white/10 space-y-2">
              <label className="text-xs font-semibold text-white">Google Ads Conversion Label</label>
              <input
                type="text"
                value={form.googleAdsConversionLabel}
                onChange={(e) => setForm({ ...form, googleAdsConversionLabel: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-black/40 border border-white/10 text-white tabular-nums text-xs focus:outline-none focus:border-[#D4AF37]"
                placeholder="Ex: AbCdEfGhIjK"
              />
            </div>

            {/* Meta Pixel ID */}
            <div className="p-4 rounded-xl bg-white/[0.02] border border-white/10 space-y-2">
              <label className="text-xs font-semibold text-white">Meta Pixel ID (Facebook / Instagram)</label>
              <input
                type="text"
                value={form.metaPixelId}
                onChange={(e) => setForm({ ...form, metaPixelId: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-black/40 border border-white/10 text-white tabular-nums text-xs focus:outline-none focus:border-[#D4AF37]"
                placeholder="Ex: 123456789012345"
              />
            </div>

            {/* Meta CAPI Access Token */}
            <div className="p-4 rounded-xl bg-white/[0.02] border border-white/10 space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-white">Meta Conversions API Token (CAPI)</label>
                <button
                  type="button"
                  onClick={() => handleTestConnection("META")}
                  disabled={testingTarget === "META"}
                  className="px-2.5 py-1 rounded bg-[#85BCD7]/20 hover:bg-[#85BCD7]/30 text-[#85BCD7] text-[11px] font-bold tabular-nums transition-colors flex items-center gap-1"
                >
                  {testingTarget === "META" ? <RefreshCw className="w-3 h-3 animate-spin" /> : "Testar Token Meta"}
                </button>
              </div>
              <input
                type="text"
                value={form.metaCapiToken}
                onChange={(e) => setForm({ ...form, metaCapiToken: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-black/40 border border-white/10 text-white tabular-nums text-xs focus:outline-none focus:border-[#D4AF37]"
                placeholder="EAAB..."
              />
            </div>
          </div>

          <div className="flex justify-end pt-4 border-t border-white/10">
            <button
              onClick={handleSave}
              disabled={isSaving}
              className="liquid-pill px-8 py-3 rounded-xl text-sm font-bold text-neutral-950 bg-[#D4AF37] hover:bg-[#F7E540] flex items-center gap-2 transition-all shadow-lg"
            >
              {isSaving ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              Salvar Todas as Configurações
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
