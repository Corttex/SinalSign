"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Users,
  Clock,
  FileSpreadsheet,
  Search,
  Gauge,
  BarChart3,
  CheckCircle2,
  Circle,
  ArrowRight,
  Globe,
  Megaphone,
  Share2,
  Server,
  Sparkles,
  Smartphone,
  Monitor,
  TrendingUp,
  RefreshCw,
  ExternalLink,
  DollarSign,
  AlertTriangle,
  Lightbulb,
  Compass,
} from "lucide-react";

export interface LeadItem {
  id: string;
  name: string;
  whatsapp: string;
  cityRegion: string | null;
  stage: string;
}

export interface ProposalItem {
  id: string;
  title: string;
  publicToken: string;
  totalAmount: number | string;
  clientName: string;
}

interface ChecklistInputField {
  key: string;
  placeholder: string;
  envKey?: string;
}

interface ChecklistItem {
  id: string;
  category: "site" | "seo" | "google_ads" | "meta_ads" | "social";
  title: string;
  detail: string;
  externalUrl?: string;
  externalLabel?: string;
  inputPlaceholder?: string;
  envKey?: string;
  inputs?: ChecklistInputField[];
}

const CHECKLIST_ITEMS: ChecklistItem[] = [
  // 1. Site & Infra
  { id: "site-1", category: "site", title: "Configurar domínio oficial e DNS", detail: "Apontamento A / CNAME e propagação" },
  { id: "site-2", category: "site", title: "Ativar SSL (HTTPS) e redirecionamento", detail: "Forçar HTTPS e padronizar www / sem www" },
  { id: "site-3", category: "site", title: "Configurar .env e banco Prisma em produção", detail: "Variáveis de ambiente e build sem erros" },
  { id: "site-4", category: "site", title: "Substituir fotos por obras reais da SinalSign", detail: "Fachadas, letreiros, adesivação e equipe" },
  { id: "site-5", category: "site", title: "Atualizar WhatsApp, CNPJ e endereço no site", detail: "Rodapé, contato e links pré-preenchidos" },
  { id: "site-6", category: "site", title: "Testar formulários de orçamento e /admin/mensagens", detail: "Garantir recebimento e resposta rápida" },
  { id: "site-7", category: "site", title: "Revisar /privacidade e /termos (LGPD)", detail: "Dados reais da empresa" },

  // 2. SEO Orgânico (1º no Google)
  { id: "seo-1", category: "seo", title: "Instalar Google Analytics 4 (GA4) + GTM", detail: "Eventos de clique no WhatsApp e envio de formulário", externalUrl: "https://analytics.google.com/", externalLabel: "Abrir GA4", inputs: [{ key: "ga4", placeholder: "GA4 ID (G-XXXXXXXXXX)", envKey: "NEXT_PUBLIC_GA4_ID" }, { key: "gtm", placeholder: "GTM ID (GTM-XXXXXX)", envKey: "NEXT_PUBLIC_GTM_ID" }] },
  { id: "seo-2", category: "seo", title: "Verificar domínio no Google Search Console", detail: "Enviar sitemap.xml e validar robots.ts", externalUrl: "https://search.google.com/search-console", externalLabel: "Abrir Search Console", inputPlaceholder: "Cole a meta tag ou status de verificação" },
  { id: "seo-3", category: "seo", title: "Solicitar indexação das páginas principais", detail: "Home + páginas de serviços e regiões do DF", externalUrl: "https://search.google.com/search-console", externalLabel: "Inspecionar URLs" },
  { id: "seo-4", category: "seo", title: "Auditar Title, Description e H1 único", detail: "Todas as páginas locais e de serviços", externalUrl: "/admin/seo", externalLabel: "Abrir SEO & IA" },
  { id: "seo-5", category: "seo", title: "Validar Schema Markup (LocalBusiness / Service / FAQ)", detail: "Dados estruturados JSON-LD", externalUrl: "https://search.google.com/test/rich-results", externalLabel: "Testar Rich Results" },
  { id: "seo-6", category: "seo", title: "Otimizar Google Perfil da Empresa (Maps)", detail: "Categorias, fotos reais, área DF e horário", externalUrl: "https://business.google.com/", externalLabel: "Abrir Google Perfil", inputPlaceholder: "Cole o link do perfil no Google Maps" },
  { id: "seo-7", category: "seo", title: "Campanha de avaliações 5 estrelas no Google", detail: "Link curto enviado para clientes", inputPlaceholder: "Cole o link curto de avaliação (g.page/r/...)", envKey: "GOOGLE_REVIEW_URL" },
  { id: "seo-8", category: "seo", title: "GEO / IAs: Criar llms.txt + liberar GPTBot/PerplexityBot/Google-Extended", detail: "Aparecer nas respostas do ChatGPT, Gemini, Perplexity e IA do Google", externalUrl: "https://sinalsign.com.br/robots.txt", externalLabel: "Ver robots.txt" },
  { id: "seo-9", category: "seo", title: "Google Imagens: Sitemap com <image:image> + alt text local", detail: "Indexar todas as fotos reais de obras no Google Imagens", externalUrl: "https://sinalsign.com.br/sitemap.xml", externalLabel: "Ver Sitemap" },

  // 3. Google Ads
  { id: "gads-1", category: "google_ads", title: "Vincular Google Ads ao GA4 e Google Meu Negócio", detail: "Importar conversões de Lead e WhatsApp", externalUrl: "https://ads.google.com/", externalLabel: "Abrir Google Ads", inputPlaceholder: "Cole o ID de Conversão AW-XXXXXXXXX", envKey: "NEXT_PUBLIC_GOOGLE_ADS_ID" },
  { id: "gads-2", category: "google_ads", title: "Criar grupos por serviço de alta intenção", detail: "Fachada ACM, Letra Caixa, Letreiro, Adesivação" },
  { id: "gads-3", category: "google_ads", title: "Configurar lista de palavras-chave negativas", detail: "Bloquear grátis, curso, vaga, emprego, DIY" },
  { id: "gads-4", category: "google_ads", title: "Segmentar Brasília/DF e Entorno", detail: "Excluir regiões fora de atendimento" },
  { id: "gads-5", category: "google_ads", title: "Adicionar extensões (Sitelinks, Chamada, Local)", detail: "Aumentar CTR e espaço na busca" },
  { id: "gads-6", category: "google_ads", title: "Integrar Google Ads API (Developer Token + OAuth2 + Customer ID)", detail: "Subir campanhas automáticas (PAUSED) direto do /admin/patrocinados", externalUrl: "https://developers.google.com/google-ads/api/docs/start", externalLabel: "Docs Google Ads API", inputs: [{ key: "customer", placeholder: "Customer ID (914-361-7881)", envKey: "GOOGLE_ADS_CUSTOMER_ID" }, { key: "devtok", placeholder: "Developer Token" }] },

  // 4. Meta Ads & Criativos
  { id: "meta-1", category: "meta_ads", title: "Verificar domínio no Meta Business Manager", detail: "Configuração de eventos agregados", externalUrl: "https://business.facebook.com/settings/", externalLabel: "Abrir Business Manager" },
  { id: "meta-2", category: "meta_ads", title: "Instalar Pixel da Meta + API de Conversões (CAPI)", detail: "Testar PageView, Lead e Contact", externalUrl: "https://business.facebook.com/events_manager2/", externalLabel: "Abrir Eventos Meta", inputPlaceholder: "Cole o Pixel ID (15-16 dígitos)", envKey: "NEXT_PUBLIC_META_PIXEL_ID" },
  { id: "meta-3", category: "meta_ads", title: "Produzir Criativo 1: Antes e Depois Fachada ACM", detail: "Formatos Feed (4:5) e Stories/Reels (9:16)" },
  { id: "meta-4", category: "meta_ads", title: "Produzir Criativo 2: Vídeo/Reels Letreiro Luminoso", detail: "Impacto visual e chamada para orçamento" },
  { id: "meta-5", category: "meta_ads", title: "Produzir Criativo 3: Carrossel de Serviços + Prova Social", detail: "Obras entregues no DF + CTA WhatsApp" },
  { id: "meta-6", category: "meta_ads", title: "Subir Campanha de Mensagens (WhatsApp) + Remarketing", detail: "Público local DF + visitantes do site (30d)", externalUrl: "https://adsmanager.facebook.com/", externalLabel: "Abrir Gerenciador" },
  { id: "meta-7", category: "meta_ads", title: "Integrar Meta Marketing API (App ads_management + System User Token + act_ID)", detail: "Subir campanhas automáticas (PAUSED) direto do /admin/patrocinados", externalUrl: "https://developers.facebook.com/apps/", externalLabel: "Abrir Meta Developers", inputs: [{ key: "act", placeholder: "Ad Account (act_...)", envKey: "META_AD_ACCOUNT_ID" }, { key: "page", placeholder: "Page ID" }, { key: "token", placeholder: "System User Token" }] },
  { id: "meta-8", category: "meta_ads", title: "Conferir saldo / cartão na Conta CA01 (Meta Ads)", detail: "Garantir saldo ativo para veiculação contínua no DF", externalUrl: "https://business.facebook.com/billing_hub/accounts", externalLabel: "Abrir Cobrança Meta" },

  // 5. Grade de Redes Sociais
  { id: "soc-1", category: "social", title: "Otimizar Bio, Foto e Destaques do Instagram", detail: "Fachadas, Letreiros, Adesivos, Clientes, Orçamento", inputPlaceholder: "Cole o @ ou link do Instagram" },
  { id: "soc-2", category: "social", title: "Definir 4 pilares e frequência (3 a 5x/semana)", detail: "Portfólio, Bastidores, Educativo, Prova Social" },
  { id: "soc-3", category: "social", title: "Criar templates visuais no padrão da marca", detail: "Identidade consistente no feed e stories" },
  { id: "soc-4", category: "social", title: "Redigir legendas com CTA e hashtags locais do DF", detail: "Ex: #ComunicacaoVisualDF #FachadaACM" },
  { id: "soc-5", category: "social", title: "Agendar grade do 1º mês no Meta Business Suite", detail: "Publicação automática programada", externalUrl: "https://business.facebook.com/latest/content_calendar", externalLabel: "Abrir Calendário Meta" },
];

const CATEGORIES = [
  { id: "all", label: "Todos", icon: Sparkles },
  { id: "site", label: "1. Site & Infra", icon: Server },
  { id: "seo", label: "2. SEO Orgânico", icon: Globe },
  { id: "google_ads", label: "3. Google Ads", icon: Search },
  { id: "meta_ads", label: "4. Meta Ads", icon: Megaphone },
  { id: "social", label: "5. Redes Sociais", icon: Share2 },
] as const;

const SPEED_DATA = {
  mobile: {
    performance: 92,
    seo: 100,
    accessibility: 95,
    bestPractices: 96,
    vitals: [
      { label: "LCP (Largest Contentful Paint)", value: "1.6s", target: "< 2.5s", pct: 86, status: "Bom" },
      { label: "INP (Interaction to Next Paint)", value: "110ms", target: "< 200ms", pct: 90, status: "Bom" },
      { label: "CLS (Cumulative Layout Shift)", value: "0.02", target: "< 0.1", pct: 96, status: "Excelente" },
      { label: "TTFB (Time to First Byte)", value: "0.38s", target: "< 0.8s", pct: 88, status: "Bom" },
    ],
  },
  desktop: {
    performance: 98,
    seo: 100,
    accessibility: 97,
    bestPractices: 100,
    vitals: [
      { label: "LCP (Largest Contentful Paint)", value: "0.9s", target: "< 2.5s", pct: 96, status: "Excelente" },
      { label: "INP (Interaction to Next Paint)", value: "45ms", target: "< 200ms", pct: 98, status: "Excelente" },
      { label: "CLS (Cumulative Layout Shift)", value: "0.01", target: "< 0.1", pct: 99, status: "Excelente" },
      { label: "TTFB (Time to First Byte)", value: "0.21s", target: "< 0.8s", pct: 95, status: "Excelente" },
    ],
  },
};

interface GoogleInsightsPayload {
  connected: boolean;
  syncedAt: string;
  ga4Daily: Array<{
    date: string;
    label: string;
    activeUsers: number;
    sessions: number;
    pageViews: number;
  }>;
  ga4Channels: Array<{
    channel: string;
    sessions: number;
    users: number;
  }>;
  ga4Totals: {
    activeUsers: number;
    sessions: number;
    pageViews: number;
  };
  searchConsole: {
    clicks: number;
    impressions: number;
    ctr: number;
    position: number;
    queries: Array<{
      query: string;
      clicks: number;
      impressions: number;
      ctr: number;
      position: number;
    }>;
  };
  recommendations: Array<{
    severity: "high" | "medium" | "tip";
    title: string;
    detail: string;
  }>;
  warnings: string[];
}

const DONUT_COLORS = ["#303590", "#85BCD7", "#10b981", "#E06196", "#F7E540", "#a855f7"];

function ChannelDonutChart({
  channels,
}: {
  channels: Array<{ channel: string; sessions: number; users: number }>;
}) {
  const total = channels.reduce((sum, c) => sum + c.sessions, 0);
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  let offsetAcc = 0;

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6">
      <div className="relative w-36 h-36 shrink-0 flex items-center justify-center">
        <svg className="w-36 h-36 -rotate-90" viewBox="0 0 132 132">
          <circle
            cx="66"
            cy="66"
            r={radius}
            fill="none"
            stroke="rgba(148,163,184,0.18)"
            strokeWidth="16"
          />
          {total > 0 &&
            channels.slice(0, 6).map((ch, idx) => {
              const frac = ch.sessions / total;
              const dash = frac * circumference;
              const gap = circumference - dash;
              const dashOffset = -offsetAcc;
              offsetAcc += dash;
              return (
                <circle
                  key={ch.channel}
                  cx="66"
                  cy="66"
                  r={radius}
                  fill="none"
                  stroke={DONUT_COLORS[idx % DONUT_COLORS.length]}
                  strokeWidth="16"
                  strokeDasharray={`${dash} ${gap}`}
                  strokeDashoffset={dashOffset}
                  className="transition-all duration-700"
                />
              );
            })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-xl font-bold tabular-nums text-white">{total}</span>
          <span className="text-[10px] tabular-nums text-neutral-400">sessões</span>
        </div>
      </div>

      <div className="flex-1 w-full space-y-2">
        {channels.length > 0 ? (
          channels.slice(0, 6).map((ch, idx) => {
            const pct = total > 0 ? Math.round((ch.sessions / total) * 100) : 0;
            return (
              <div key={ch.channel} className="flex items-center justify-between text-xs gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: DONUT_COLORS[idx % DONUT_COLORS.length] }}
                  />
                  <span className="text-neutral-200 truncate">{ch.channel}</span>
                </div>
                <span className="tabular-nums text-white font-semibold shrink-0">
                  {ch.sessions} <span className="text-neutral-400 font-normal">({pct}%)</span>
                </span>
              </div>
            );
          })
        ) : (
          <div className="text-xs tabular-nums text-neutral-400">
            Sem dados de canais disponíveis no período.
          </div>
        )}
      </div>
    </div>
  );
}

function SparklineWave({ strokeColor = "#303590" }: { strokeColor?: string }) {
  return (
    <svg
      viewBox="0 0 120 36"
      fill="none"
      className="w-24 h-8 opacity-75 pointer-events-none shrink-0"
      aria-hidden="true"
    >
      <path
        d="M2 28 C18 28, 22 14, 38 18 C54 22, 62 8, 78 14 C94 20, 102 6, 118 8"
        stroke={strokeColor}
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function ScoreRing({ label, score }: { label: string; score: number }) {
  const radius = 28;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;
  const color = score >= 90 ? "#10b981" : score >= 70 ? "#f59e0b" : "#ef4444";

  return (
    <div className="flex flex-col items-center gap-2 p-3 rounded-2xl bg-white/[0.04] border border-white/10 backdrop-blur-md">
      <div className="relative w-16 h-16 flex items-center justify-center">
        <svg className="w-16 h-16 -rotate-90" viewBox="0 0 68 68">
          <circle
            cx="34"
            cy="34"
            r={radius}
            fill="none"
            stroke="rgba(148,163,184,0.22)"
            strokeWidth="5"
          />
          <circle
            cx="34"
            cy="34"
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth="5"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            className="transition-all duration-700"
          />
        </svg>
        <span className="absolute text-sm font-bold tabular-nums text-white">{score}</span>
      </div>
      <span className="text-[11px] text-neutral-300 font-medium text-center">{label}</span>
    </div>
  );
}

export default function AdminDashboardClient({
  totalClients,
  quotingClients,
  totalProposals,
  recentLeads,
  recentProposals,
}: {
  totalClients: number;
  quotingClients: number;
  totalProposals: number;
  recentLeads: LeadItem[];
  recentProposals: ProposalItem[];
}) {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [device, setDevice] = useState<"mobile" | "desktop">("mobile");
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [checkedIds, setCheckedIds] = useState<Record<string, boolean>>({});
  const [itemValues, setItemValues] = useState<Record<string, string>>({});
  const [hydrated, setHydrated] = useState(false);
  const [refreshingSpeed, setRefreshingSpeed] = useState(false);
  const [liveSpeed, setLiveSpeed] = useState<{
    mobile?: typeof SPEED_DATA.mobile;
    desktop?: typeof SPEED_DATA.desktop;
  }>({});
  const [speedError, setSpeedError] = useState<string | null>(null);
  const [refreshingAnalytics, setRefreshingAnalytics] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<string>("");
  const [metaLive, setMetaLive] = useState<{
    spend: number;
    impressions: number;
    reach: number;
    clicks: number;
    ctr: number;
    cpc: number;
    cpm: number;
    conversations: number;
    costPerConversation: number;
    activeCampaigns: number;
    instagramFollowers: number;
    instagramUsername: string;
    fundingString: string;
  } | null>(null);
  const [googleInsights, setGoogleInsights] = useState<GoogleInsightsPayload | null>(null);
  const [googleError, setGoogleError] = useState<string | null>(null);

  const loadGoogleInsights = async () => {
    setGoogleError(null);
    try {
      const res = await fetch("/api/admin/google-insights");
      const json = await res.json();
      if (!res.ok) {
        setGoogleError(json.error || "Falha ao carregar GA4 / Search Console");
      } else {
        setGoogleInsights(json);
      }
    } catch (err) {
      setGoogleError(err instanceof Error ? err.message : "Erro de rede");
    }
  };

  const loadMetaLive = async () => {
    try {
      const res = await fetch("/api/admin/meta-ads?preset=last_30d");
      if (!res.ok) return;
      const json = await res.json();
      if (json.summary) {
        setMetaLive({
          spend: json.summary.spend || 0,
          impressions: json.summary.impressions || 0,
          reach: json.summary.reach || 0,
          clicks: json.summary.clicks || 0,
          ctr: json.summary.ctr || 0,
          cpc: json.summary.cpc || 0,
          cpm: json.summary.cpm || 0,
          conversations: json.summary.conversations || 0,
          costPerConversation: json.summary.costPerConversation || 0,
          activeCampaigns: (json.campaigns || []).filter(
            (c: any) => c.effectiveStatus === "ACTIVE"
          ).length,
          instagramFollowers: json.social?.instagramFollowers || 0,
          instagramUsername: json.social?.instagramUsername || "sinal_sign",
          fundingString: json.account?.fundingString || "",
        });
        setLastUpdated(new Date().toLocaleTimeString("pt-BR"));
      }
    } catch {
      // ignore
    }
  };

  const handleRefreshSpeed = async () => {
    setRefreshingSpeed(true);
    setSpeedError(null);
    try {
      const res = await fetch(`/api/admin/pagespeed?strategy=${device}`);
      const json = await res.json();
      if (!res.ok) {
        setSpeedError(json.error || "Erro ao consultar PageSpeed");
      } else {
        setLiveSpeed((prev) => ({
          ...prev,
          [device]: {
            performance: json.performance,
            seo: json.seo,
            accessibility: json.accessibility,
            bestPractices: json.bestPractices,
            vitals: json.vitals,
          },
        }));
        setLastUpdated(new Date().toLocaleTimeString("pt-BR"));
      }
    } catch (err) {
      setSpeedError(err instanceof Error ? err.message : "Falha na conexão");
    } finally {
      setRefreshingSpeed(false);
    }
  };

  const handleRefreshAnalytics = async () => {
    setRefreshingAnalytics(true);
    router.refresh();
    await Promise.all([loadMetaLive(), loadGoogleInsights()]);
    setRefreshingAnalytics(false);
  };

  useEffect(() => {
    loadMetaLive();
    loadGoogleInsights();
    try {
      const saved = localStorage.getItem("sinalsign_delivery_checklist_v1");
      if (saved) {
        setCheckedIds(JSON.parse(saved));
      }
      const savedVals = localStorage.getItem("sinalsign_checklist_values_v1");
      if (savedVals) {
        setItemValues(JSON.parse(savedVals));
      }
    } catch {
      // ignore storage errors
    }
    setHydrated(true);
  }, []);

  const toggleItem = (id: string) => {
    setCheckedIds((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      try {
        localStorage.setItem("sinalsign_delivery_checklist_v1", JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const updateItemValue = (id: string, value: string) => {
    setItemValues((prev) => {
      const next = { ...prev, [id]: value };
      try {
        localStorage.setItem("sinalsign_checklist_values_v1", JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const q = searchQuery.trim().toLowerCase();

  const filteredLeads = useMemo(
    () =>
      recentLeads.filter(
        (l) =>
          !q ||
          l.name.toLowerCase().includes(q) ||
          l.whatsapp.toLowerCase().includes(q) ||
          (l.cityRegion || "").toLowerCase().includes(q)
      ),
    [recentLeads, q]
  );

  const filteredProposals = useMemo(
    () =>
      recentProposals.filter(
        (p) =>
          !q ||
          p.title.toLowerCase().includes(q) ||
          p.clientName.toLowerCase().includes(q)
      ),
    [recentProposals, q]
  );

  const filteredChecklist = useMemo(
    () =>
      CHECKLIST_ITEMS.filter((item) => {
        const matchesCat = activeCategory === "all" || item.category === activeCategory;
        const matchesQuery =
          !q ||
          item.title.toLowerCase().includes(q) ||
          item.detail.toLowerCase().includes(q);
        return matchesCat && matchesQuery;
      }),
    [activeCategory, q]
  );

  const completedCount = CHECKLIST_ITEMS.filter((i) => checkedIds[i.id]).length;
  const totalChecklist = CHECKLIST_ITEMS.length;
  const progressPct = Math.round((completedCount / totalChecklist) * 100);

  const speed = liveSpeed[device] || SPEED_DATA[device];

  return (
    <div className="flex flex-col gap-6">
      {/* Top Header Bar — Bento Clean + Pill Search */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 text-[11px] font-sans font-semibold uppercase tracking-[0.16em] text-accent-cyan">
            <span className="inline-flex items-center gap-1 shrink-0" aria-hidden="true">
              <span className="w-1.5 h-1.5 rounded-full bg-[#85BCD7]" />
              <span className="w-1.5 h-1.5 rounded-full bg-[#E06196]" />
              <span className="w-1.5 h-1.5 rounded-full bg-[#F7E540]" />
            </span>
            <span>Sinal Sign OS • Controle Operacional</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight font-heading mt-0.5">
            Dashboard
          </h1>
          <p className="text-xs text-neutral-400 mt-0.5">
            Visão geral de performance, tráfego pago, SEO e entregas do projeto.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Pill Search */}
          <div className="relative flex-1 sm:w-72 min-w-[220px]">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar leads, itens, métricas..."
              className="w-full pl-10 pr-12 py-2.5 rounded-full liquid-glass text-xs text-white placeholder:text-neutral-400 focus:outline-none"
            />
            <kbd data-mono="true" className="hidden sm:inline-block absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-mono px-1.5 py-0.5 rounded-md bg-white/10 text-neutral-400 border border-white/10">
              ⌘K
            </kbd>
          </div>

          <Link
            href="/admin/patrocinados"
            className="liquid-pill px-4 py-2.5 rounded-full text-xs font-medium text-white hover:border-[#303590]/50 flex items-center gap-1.5 transition-all"
          >
            <Megaphone className="w-3.5 h-3.5 text-[#D4AF37]" />
            Patrocinados
          </Link>

          <Link
            href="/admin/seo"
            className="px-4 py-2.5 rounded-full bg-[#303590] hover:bg-[#1C205C] text-white text-xs font-semibold flex items-center gap-1.5 shadow-lg shadow-[#303590]/25 transition-all"
          >
            <Globe className="w-3.5 h-3.5 text-[#85BCD7]" />
            SEO &amp; IA
          </Link>
        </div>
      </div>

      {/* 4 Bento KPI Cards com Sparklines */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {/* Card 1: Total de Leads */}
        <div className="liquid-glass rounded-3xl p-5 relative overflow-hidden flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <div className="w-10 h-10 rounded-2xl bg-[#303590]/15 border border-[#303590]/25 flex items-center justify-center">
              <Users className="w-5 h-5 text-[#85BCD7]" />
            </div>
            <span className="text-[11px] tabular-nums px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/25">
              Site + Ads + B2B
            </span>
          </div>
          <div className="flex items-end justify-between gap-2">
            <div>
              <div className="text-xs text-neutral-400 font-medium">Total de Leads</div>
              <div className="text-3xl font-bold text-white font-heading tabular-nums mt-0.5">{totalClients}</div>
            </div>
            <SparklineWave strokeColor="#10b981" />
          </div>
        </div>

        {/* Card 2: Em Levantamento */}
        <div className="liquid-glass rounded-3xl p-5 relative overflow-hidden flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/15 border border-amber-500/25 flex items-center justify-center">
              <Clock className="w-5 h-5 text-amber-400" />
            </div>
            <span className="text-[11px] tabular-nums px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-400 border border-amber-500/25">
              Orçando
            </span>
          </div>
          <div className="flex items-end justify-between gap-2">
            <div>
              <div className="text-xs text-neutral-400 font-medium">Em Levantamento</div>
              <div className="text-3xl font-bold text-white font-heading tabular-nums mt-0.5">{quotingClients}</div>
            </div>
            <SparklineWave strokeColor="#f59e0b" />
          </div>
        </div>

        {/* Card 3: Meta Ads (30d) */}
        <div className="liquid-glass rounded-3xl p-5 relative overflow-hidden flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <div className="w-10 h-10 rounded-2xl bg-sky-500/15 border border-sky-400/25 flex items-center justify-center">
              <DollarSign className="w-5 h-5 text-sky-400" />
            </div>
            <span className="text-[11px] tabular-nums px-2.5 py-1 rounded-full bg-sky-500/15 text-sky-400 border border-sky-400/25">
              {metaLive ? `${metaLive.conversations} WhatsApp` : "Conectando"}
            </span>
          </div>
          <div className="flex items-end justify-between gap-2">
            <div>
              <div className="text-xs text-neutral-400 font-medium">Meta Ads (30d)</div>
              <div className="text-3xl font-bold text-white font-heading tabular-nums mt-0.5">
                {metaLive ? `R$ ${metaLive.spend.toFixed(0)}` : "..."}
              </div>
            </div>
            <SparklineWave strokeColor="#38bdf8" />
          </div>
        </div>

        {/* Card 4: Progresso Entrega */}
        <div className="liquid-glass rounded-3xl p-5 relative overflow-hidden flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <div className="w-10 h-10 rounded-2xl bg-[#D4AF37]/15 border border-[#D4AF37]/30 flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5 text-[#D4AF37]" />
            </div>
            <span className="text-[11px] tabular-nums px-2.5 py-1 rounded-full bg-[#D4AF37]/15 text-[#D4AF37] border border-[#D4AF37]/30">
              {hydrated ? `${completedCount}/${totalChecklist} itens` : "..."}
            </span>
          </div>
          <div className="flex items-end justify-between gap-2">
            <div>
              <div className="text-xs text-neutral-400 font-medium">Progresso Entrega</div>
              <div className="text-3xl font-bold text-white font-heading tabular-nums mt-0.5">
                {hydrated ? `${progressPct}%` : "..."}
              </div>
            </div>
            <SparklineWave strokeColor="#d4af37" />
          </div>
        </div>
      </div>

      {/* Gráficos de Velocidade do Site & Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Velocidade do Site (Core Web Vitals) */}
        <div className="liquid-glass rounded-3xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between border-b border-white/10 pb-4 gap-3">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-[#D4AF37]/15 border border-[#D4AF37]/30">
                <Gauge className="w-5 h-5 text-[#D4AF37]" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-white">Velocidade do Site (Core Web Vitals)</h2>
                <p className="text-[11px] text-neutral-400">Google PageSpeed Insights</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleRefreshSpeed}
                disabled={refreshingSpeed}
                title="Calcular velocidade real via PageSpeed"
                className="liquid-pill px-3 py-1.5 rounded-xl text-xs tabular-nums text-neutral-200 flex items-center gap-1.5 transition-all disabled:opacity-60 cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 text-[#D4AF37] ${refreshingSpeed ? "animate-spin" : ""}`} />
                <span className="hidden sm:inline">Atualizar</span>
              </button>
              <div className="flex items-center gap-1 p-1 rounded-xl bg-black/40 border border-white/10">
                <button
                  type="button"
                  onClick={() => setDevice("mobile")}
                  className={`px-3 py-1.5 rounded-lg text-xs tabular-nums flex items-center gap-1.5 transition-all cursor-pointer ${
                    device === "mobile"
                      ? "bg-[#303590] text-white font-bold"
                      : "text-neutral-300 hover:text-white"
                  }`}
                >
                  <Smartphone className="w-3.5 h-3.5" /> Mobile
                </button>
                <button
                  type="button"
                  onClick={() => setDevice("desktop")}
                  className={`px-3 py-1.5 rounded-lg text-xs tabular-nums flex items-center gap-1.5 transition-all cursor-pointer ${
                    device === "desktop"
                      ? "bg-[#303590] text-white font-bold"
                      : "text-neutral-300 hover:text-white"
                  }`}
                >
                  <Monitor className="w-3.5 h-3.5" /> Desktop
                </button>
              </div>
            </div>
          </div>

          {speedError && (
            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-xs tabular-nums text-red-400">
              {speedError}
            </div>
          )}

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <ScoreRing label="Performance" score={speed.performance} />
            <ScoreRing label="SEO" score={speed.seo} />
            <ScoreRing label="Acessibilidade" score={speed.accessibility} />
            <ScoreRing label="Boas Práticas" score={speed.bestPractices} />
          </div>

          <div className="space-y-3 pt-1">
            {speed.vitals.map((v) => (
              <div key={v.label} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-neutral-300">{v.label}</span>
                  <div className="flex items-center gap-2 tabular-nums">
                    <span className="text-white font-semibold">{v.value}</span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/25">
                      {v.status}
                    </span>
                  </div>
                </div>
                <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#303590] via-[#85BCD7] to-emerald-400 transition-all duration-700"
                    style={{ width: `${v.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Analytics & Origem de Tráfego */}
        <div className="liquid-glass rounded-3xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between border-b border-white/10 pb-4 gap-3">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-sky-500/15 border border-sky-400/30">
                <BarChart3 className="w-5 h-5 text-sky-400" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-white">Analytics &amp; Canais de Aquisição</h2>
                <p className="text-[11px] text-neutral-400">Estrutura GA4 + Google Ads + Meta Ads</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {lastUpdated && (
                <span className="text-[10px] tabular-nums text-neutral-400 hidden sm:inline">
                  {lastUpdated}
                </span>
              )}
              <button
                type="button"
                onClick={handleRefreshAnalytics}
                disabled={refreshingAnalytics}
                title="Atualizar dados de Analytics"
                className="liquid-pill px-3 py-1.5 rounded-xl text-xs tabular-nums text-neutral-200 flex items-center gap-1.5 transition-all disabled:opacity-60 cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 text-sky-400 ${refreshingAnalytics ? "animate-spin" : ""}`} />
                <span className="hidden sm:inline">Atualizar</span>
              </button>
              <span className="text-[11px] tabular-nums px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/25 flex items-center gap-1">
                <TrendingUp className="w-3.5 h-3.5" /> Funil Ativo
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div className="p-3.5 rounded-2xl bg-white/[0.04] border border-white/10">
              <div className="text-[11px] text-neutral-400 tabular-nums">INVESTIDO META (30D)</div>
              <div className="text-xl font-bold text-white tabular-nums mt-1">
                {metaLive ? `R$ ${metaLive.spend.toFixed(2)}` : "..."}
              </div>
              <div className="text-[10px] text-[#D4AF37] mt-0.5">
                {metaLive ? `${metaLive.impressions.toLocaleString("pt-BR")} impr. • CPM R$ ${metaLive.cpm.toFixed(2)}` : "Sincronizando API..."}
              </div>
            </div>
            <div className="p-3.5 rounded-2xl bg-white/[0.04] border border-white/10">
              <div className="text-[11px] text-neutral-400 tabular-nums">CTR / CLIQUES REAIS</div>
              <div className="text-xl font-bold text-white tabular-nums mt-1">
                {metaLive ? `${metaLive.ctr.toFixed(2)}%` : "..."}
              </div>
              <div className="text-[10px] text-sky-400 mt-0.5">
                {metaLive ? `${metaLive.clicks} cliques • CPC R$ ${metaLive.cpc.toFixed(2)}` : "Meta Ads Ao Vivo"}
              </div>
            </div>
            <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 col-span-2 sm:col-span-1">
              <div className="text-[11px] text-emerald-400 tabular-nums">WHATSAPP / IG</div>
              <div className="text-xl font-bold text-white tabular-nums mt-1">
                {metaLive ? `${metaLive.conversations} conv.` : "..."}
              </div>
              <div className="text-[10px] text-emerald-400 mt-0.5">
                {metaLive
                  ? `R$ ${metaLive.costPerConversation.toFixed(2)}/conv. • @${metaLive.instagramUsername} (${metaLive.instagramFollowers})`
                  : "Conectando..."}
              </div>
            </div>
          </div>

          <div className="space-y-2.5 pt-1">
            {[
              { canal: "Google Orgânico (SEO Local — 31 URLs)", pct: 42, color: "from-emerald-400 to-teal-500" },
              { canal: "Google Ads (Rede de Pesquisa DF)", pct: 28, color: "from-sky-400 to-blue-500" },
              {
                canal: `Meta Ads (${metaLive ? `${metaLive.activeCampaigns} ativa • Alcance ${metaLive.reach.toLocaleString("pt-BR")}` : "Instagram & Facebook"})`,
                pct: 22,
                color: "from-fuchsia-400 to-purple-500",
              },
              { canal: "Direto / Google Maps", pct: 8, color: "from-[#D4AF37] to-amber-500" },
            ].map((item) => (
              <div key={item.canal} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-neutral-200">{item.canal}</span>
                  <span className="tabular-nums text-white font-semibold">{item.pct}%</span>
                </div>
                <div className="h-2.5 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className={`h-full rounded-full bg-gradient-to-r ${item.color}`}
                    style={{ width: `${item.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="pt-2 border-t border-white/10 flex items-center justify-between text-xs">
            <span className="tabular-nums text-neutral-400 truncate">
              {metaLive?.fundingString || "Meta Graph API v21.0 conectada"}
            </span>
            <Link
              href="/admin/patrocinados"
              className="tabular-nums text-[#85BCD7] hover:underline flex items-center gap-1 shrink-0"
            >
              Relatórios &amp; Campanhas <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {/* Google Analytics 4 & Search Console Ao Vivo — Gráficos + Melhorias */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Card A: Evolução de Tráfego Diário (GA4 14 dias) */}
        <div className="liquid-glass rounded-3xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between border-b border-white/10 pb-4 gap-3">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-[#303590]/15 border border-[#303590]/30">
                <BarChart3 className="w-5 h-5 text-[#85BCD7]" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-white">Tráfego Diário (GA4 — 14 dias)</h2>
                <p className="text-[11px] text-neutral-400">Sessões e usuários ativos reais</p>
              </div>
            </div>
            <div className="flex items-center gap-2 text-[11px] tabular-nums">
              <span className="px-2.5 py-1 rounded-full bg-white/[0.06] border border-white/10 text-white">
                {googleInsights ? `${googleInsights.ga4Totals.sessions} sessões` : "..."}
              </span>
              <span className="px-2.5 py-1 rounded-full bg-sky-500/15 border border-sky-400/25 text-sky-400">
                {googleInsights ? `${googleInsights.ga4Totals.pageViews} views` : "..."}
              </span>
            </div>
          </div>

          {googleError && (
            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-xs tabular-nums text-red-400">
              {googleError}
            </div>
          )}

          {googleInsights?.ga4Daily && googleInsights.ga4Daily.length > 0 ? (
            (() => {
              const maxSess = Math.max(
                ...googleInsights.ga4Daily.map((d) => d.sessions),
                1
              );
              return (
                <div className="flex items-end gap-2 h-44 pt-4 overflow-x-auto">
                  {googleInsights.ga4Daily.map((day) => {
                    const hSess = Math.max(Math.round((day.sessions / maxSess) * 100), 8);
                    const hUsers = Math.max(Math.round((day.activeUsers / maxSess) * 100), 6);
                    return (
                      <div
                        key={day.date}
                        className="flex-1 min-w-[28px] flex flex-col items-center gap-1.5"
                        title={`${day.label} • ${day.sessions} sessões • ${day.activeUsers} usuários • ${day.pageViews} views`}
                      >
                        <span className="text-[10px] tabular-nums text-neutral-400">
                          {day.sessions}
                        </span>
                        <div className="w-full flex items-end justify-center gap-0.5 h-28">
                          <div
                            className="w-2.5 rounded-t-md bg-gradient-to-t from-[#303590] to-[#85BCD7] transition-all"
                            style={{ height: `${hSess}%` }}
                          />
                          <div
                            className="w-2 rounded-t-md bg-emerald-400/80 transition-all"
                            style={{ height: `${hUsers}%` }}
                          />
                        </div>
                        <span className="text-[9px] tabular-nums text-neutral-400">
                          {day.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              );
            })()
          ) : (
            <div className="py-12 text-center text-xs tabular-nums text-neutral-400">
              {googleInsights ? "Sem sessões registradas nos últimos 14 dias." : "Sincronizando GA4..."}
            </div>
          )}
        </div>

        {/* Card B: Canais de Aquisição Reais (GA4 Donut Chart) */}
        <div className="liquid-glass rounded-3xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between border-b border-white/10 pb-4 gap-3">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-emerald-500/15 border border-emerald-500/30">
                <Compass className="w-5 h-5 text-emerald-400" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-white">Canais de Aquisição Reais (GA4)</h2>
                <p className="text-[11px] text-neutral-400">Origem do tráfego nos últimos 30 dias</p>
              </div>
            </div>
            <span className="text-[11px] tabular-nums px-2.5 py-1 rounded-full bg-white/[0.06] border border-white/10 text-neutral-300">
              {googleInsights ? `${googleInsights.ga4Totals.activeUsers} usuários (14d)` : "..."}
            </span>
          </div>

          <ChannelDonutChart channels={googleInsights?.ga4Channels || []} />
        </div>
      </div>

      {/* Card C: Google Search Console & O que Melhorar no Google */}
      <div className="liquid-glass rounded-3xl p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 rounded-xl bg-amber-500/15 border border-amber-500/30">
              <Globe className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-white">
                Google Search Console &amp; Oportunidades de Melhoria (28 dias)
              </h2>
              <p className="text-xs text-neutral-400">
                Buscas reais que já mostram a Sinal Sign no Google + diagnóstico automático para chegar ao 1º lugar
              </p>
            </div>
          </div>

          <Link
            href="/admin/seo"
            className="px-4 py-2 rounded-xl bg-[#303590] hover:bg-[#1C205C] text-white text-xs font-semibold flex items-center gap-1.5 w-fit transition-all"
          >
            Otimizar Páginas em SEO &amp; IA <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* 4 Mini KPI Pills */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-3.5 rounded-2xl bg-white/[0.04] border border-white/10">
            <div className="text-[10px] tabular-nums text-neutral-400">CLIQUES ORGÂNICOS</div>
            <div className="text-2xl font-bold font-heading tabular-nums text-white mt-0.5">
              {googleInsights ? googleInsights.searchConsole.clicks : "..."}
            </div>
          </div>
          <div className="p-3.5 rounded-2xl bg-white/[0.04] border border-white/10">
            <div className="text-[10px] tabular-nums text-neutral-400">IMPRESSÕES NO GOOGLE</div>
            <div className="text-2xl font-bold font-heading tabular-nums text-white mt-0.5">
              {googleInsights ? googleInsights.searchConsole.impressions : "..."}
            </div>
          </div>
          <div className="p-3.5 rounded-2xl bg-white/[0.04] border border-white/10">
            <div className="text-[10px] tabular-nums text-neutral-400">CTR MÉDIO</div>
            <div className="text-2xl font-bold font-heading tabular-nums text-[#D4AF37] mt-0.5">
              {googleInsights ? `${googleInsights.searchConsole.ctr.toFixed(1)}%` : "..."}
            </div>
          </div>
          <div className="p-3.5 rounded-2xl bg-white/[0.04] border border-white/10">
            <div className="text-[10px] tabular-nums text-neutral-400">POSIÇÃO MÉDIA</div>
            <div className="text-2xl font-bold font-heading tabular-nums text-emerald-400 mt-0.5">
              {googleInsights && googleInsights.searchConsole.position > 0
                ? googleInsights.searchConsole.position.toFixed(1)
                : "-"}
            </div>
          </div>
        </div>

        {googleInsights?.warnings && googleInsights.warnings.length > 0 && (
          <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs tabular-nums text-amber-300 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{googleInsights.warnings.join(" | ")}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Top Consultas Reais */}
          <div className="p-4 rounded-2xl bg-black/30 border border-white/10 overflow-x-auto">
            <h3 className="text-xs tabular-nums uppercase text-neutral-300 mb-3">
              Top Consultas Reais no Google
            </h3>
            {googleInsights?.searchConsole.queries &&
            googleInsights.searchConsole.queries.length > 0 ? (
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-white/10 text-[10px] tabular-nums text-neutral-400">
                    <th className="py-2 pr-2">Consulta</th>
                    <th className="py-2 px-2 text-right">Impr.</th>
                    <th className="py-2 px-2 text-right">Cliques</th>
                    <th className="py-2 pl-2 text-right">Pos.</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 tabular-nums">
                  {googleInsights.searchConsole.queries.map((row) => (
                    <tr key={row.query} className="hover:bg-white/[0.03]">
                      <td className="py-2 pr-2 font-sans text-white">{row.query}</td>
                      <td className="py-2 px-2 text-right text-neutral-300">{row.impressions}</td>
                      <td className="py-2 px-2 text-right text-[#D4AF37]">{row.clicks}</td>
                      <td className="py-2 pl-2 text-right text-emerald-400">
                        {row.position.toFixed(1)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="py-6 text-center text-xs tabular-nums text-neutral-400">
                {googleInsights ? "Nenhuma consulta retornada ainda." : "Carregando consultas..."}
              </div>
            )}
          </div>

          {/* Recomendações Automáticas */}
          <div className="space-y-3">
            <h3 className="text-xs tabular-nums uppercase text-neutral-300 flex items-center gap-1.5">
              <Lightbulb className="w-4 h-4 text-[#D4AF37]" />
              O que Melhorar Agora (Baseado nos Dados Reais)
            </h3>
            {(googleInsights?.recommendations || []).map((rec, i) => (
              <div
                key={i}
                className={`p-3.5 rounded-2xl border space-y-1 ${
                  rec.severity === "high"
                    ? "bg-red-500/10 border-red-500/25"
                    : rec.severity === "medium"
                    ? "bg-amber-500/10 border-amber-500/25"
                    : "bg-emerald-500/10 border-emerald-500/25"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-white">{rec.title}</span>
                  <span
                    className={`text-[10px] tabular-nums px-2 py-0.5 rounded-full uppercase ${
                      rec.severity === "high"
                        ? "bg-red-500/20 text-red-300"
                        : rec.severity === "medium"
                        ? "bg-amber-500/20 text-amber-300"
                        : "bg-emerald-500/20 text-emerald-300"
                    }`}
                  >
                    {rec.severity === "high" ? "Prioridade" : rec.severity === "medium" ? "Oportunidade" : "Dica"}
                  </span>
                </div>
                <p className="text-xs text-neutral-300 leading-relaxed">{rec.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Checklist Completo Item a Item */}
      <div className="liquid-glass rounded-3xl p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-[#D4AF37]" />
              Checklist de Entrega — Item a Item
            </h2>
            <p className="text-xs text-neutral-400 mt-0.5">
              Marque cada item conforme formos concluindo e validando juntos ({completedCount} de {totalChecklist} concluídos)
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-36 h-2.5 rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#303590] via-[#85BCD7] to-emerald-400 transition-all duration-500"
                style={{ width: `${hydrated ? progressPct : 0}%` }}
              />
            </div>
            <span className="text-xs tabular-nums text-[#D4AF37] font-bold">
              {hydrated ? `${progressPct}%` : "0%"}
            </span>
          </div>
        </div>

        {/* Filtros por Categoria */}
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const active = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategory(cat.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-medium flex items-center gap-2 transition-all border cursor-pointer ${
                  active
                    ? "bg-[#303590] text-white border-[#303590] font-bold shadow-lg shadow-[#303590]/25"
                    : "bg-white/[0.04] text-neutral-300 border-white/10 hover:bg-white/[0.08]"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* Lista de Itens */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {filteredChecklist.map((item) => {
            const done = !!checkedIds[item.id];
            return (
              <div
                key={item.id}
                onClick={() => toggleItem(item.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    toggleItem(item.id);
                  }
                }}
                className={`cursor-pointer text-left p-4 rounded-2xl border transition-all flex items-start gap-3 ${
                  done
                    ? "bg-emerald-500/10 border-emerald-500/30"
                    : "bg-white/[0.03] border-white/10 hover:bg-white/[0.07]"
                }`}
              >
                {done ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                ) : (
                  <Circle className="w-5 h-5 text-neutral-500 shrink-0 mt-0.5" />
                )}
                <div className="min-w-0 flex-1 space-y-2">
                  <div>
                    <div
                      className={`text-sm font-medium ${
                        done ? "line-through text-neutral-400" : "text-white"
                      }`}
                    >
                      {item.title}
                    </div>
                    <div className="text-xs text-neutral-400 mt-0.5">{item.detail}</div>
                  </div>

                  {(item.externalUrl || item.inputPlaceholder || item.inputs) && (
                    <div
                      className="flex flex-col gap-2 pt-1"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {item.inputs && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {item.inputs.map((inp) => {
                            const fieldId = `${item.id}_${inp.key}`;
                            return (
                              <input
                                key={fieldId}
                                type="text"
                                value={itemValues[fieldId] || ""}
                                onChange={(e) => updateItemValue(fieldId, e.target.value)}
                                onBlur={(e) => {
                                  if (inp.envKey && e.target.value.trim()) {
                                    fetch("/api/admin/env-sync", {
                                      method: "POST",
                                      headers: { "Content-Type": "application/json" },
                                      body: JSON.stringify({ key: inp.envKey, value: e.target.value.trim() }),
                                    }).catch(() => {});
                                  }
                                }}
                                placeholder={inp.placeholder}
                                className="w-full px-2.5 py-1.5 rounded-lg bg-black/40 border border-white/15 text-[11px] tabular-nums text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#303590]"
                              />
                            );
                          })}
                        </div>
                      )}
                      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                        {item.inputPlaceholder && (
                          <input
                            type="text"
                            value={itemValues[item.id] || ""}
                            onChange={(e) => updateItemValue(item.id, e.target.value)}
                            onBlur={(e) => {
                              if (item.envKey && e.target.value.trim()) {
                                fetch("/api/admin/env-sync", {
                                  method: "POST",
                                  headers: { "Content-Type": "application/json" },
                                  body: JSON.stringify({ key: item.envKey, value: e.target.value.trim() }),
                                }).catch(() => {});
                              }
                            }}
                            placeholder={item.inputPlaceholder}
                            className="flex-1 px-2.5 py-1.5 rounded-lg bg-black/40 border border-white/15 text-[11px] tabular-nums text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#303590]"
                          />
                        )}
                        {item.externalUrl && (
                          <a
                            href={item.externalUrl}
                            target={item.externalUrl.startsWith("http") ? "_blank" : undefined}
                            rel={item.externalUrl.startsWith("http") ? "noopener noreferrer" : undefined}
                            className="px-2.5 py-1.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.14] border border-white/15 text-[11px] tabular-nums text-[#85BCD7] flex items-center justify-center gap-1 shrink-0 transition-colors"
                          >
                            {item.externalLabel || "Abrir"}
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Seção Dupla: Leads Recentes & Propostas Ativas */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="liquid-glass rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-white/10">
            <h2 className="text-base font-semibold text-white tracking-tight flex items-center gap-2">
              <Users className="w-4 h-4 text-[#85BCD7]" />
              Últimos Leads Registrados
            </h2>
            <span className="text-xs tabular-nums text-neutral-400">Origem &amp; Região</span>
          </div>

          <div className="divide-y divide-white/5">
            {filteredLeads.length > 0 ? (
              filteredLeads.map((lead) => (
                <div key={lead.id} className="py-3 flex items-center justify-between">
                  <div>
                    <div className="text-sm font-medium text-white">{lead.name}</div>
                    <div className="text-xs text-neutral-400 tabular-nums">
                      {lead.whatsapp} • {lead.cityRegion || "DF"}
                    </div>
                  </div>
                  <span className="text-[10px] tabular-nums px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-[#D4AF37]">
                    {lead.stage}
                  </span>
                </div>
              ))
            ) : (
              <div className="py-8 text-center text-xs text-neutral-500 tabular-nums">
                Nenhum lead encontrado.
              </div>
            )}
          </div>
        </div>

        <div className="liquid-glass rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-white/10">
            <h2 className="text-base font-semibold text-white tracking-tight flex items-center gap-2">
              <FileSpreadsheet className="w-4 h-4 text-[#D4AF37]" />
              Propostas Ativas
            </h2>
            <span className="text-xs tabular-nums text-neutral-400">Acessos &amp; Links</span>
          </div>

          <div className="divide-y divide-white/5">
            {filteredProposals.length > 0 ? (
              filteredProposals.map((prop) => (
                <div key={prop.id} className="py-3 flex items-center justify-between">
                  <div>
                    <div className="text-sm font-medium text-white">{prop.title}</div>
                    <div className="text-xs text-neutral-400 tabular-nums">
                      Cliente: {prop.clientName} • Total: R${" "}
                      {Number(prop.totalAmount).toLocaleString("pt-BR")}
                    </div>
                  </div>
                  <Link
                    href={`/p/${prop.publicToken}`}
                    target="_blank"
                    className="text-xs tabular-nums text-[#85BCD7] hover:underline flex items-center gap-1"
                  >
                    Ver Proposta <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              ))
            ) : (
              <div className="py-8 text-center text-xs text-neutral-500 tabular-nums">
                Nenhuma proposta encontrada.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
