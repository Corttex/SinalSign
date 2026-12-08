"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  Activity,
  AlertTriangle,
  BarChart3,
  Bot,
  CheckCircle2,
  Download,
  DollarSign,
  Eye,
  History,
  Share2,
  Layers,
  Loader2,
  Megaphone,
  MessageCircle,
  MousePointerClick,
  Pause,
  Play,
  Plus,
  RefreshCw,
  Rocket,
  Sparkles,
  TrendingUp,
  Users,
} from "lucide-react";

interface MetaLivePayload {
  connected: boolean;
  datePreset: string;
  syncedAt: string;
  account: {
    id: string;
    name: string;
    currency: string;
    status: number;
    amountSpentTotalBrl: number;
    fundingString: string;
  };
  social: {
    pageId: string;
    pageName: string;
    instagramUsername: string;
    instagramFollowers: number;
    instagramMediaCount: number;
  };
  summary: {
    impressions: number;
    reach: number;
    clicks: number;
    linkClicks: number;
    spend: number;
    ctr: number;
    cpc: number;
    cpm: number;
    frequency: number;
    conversations: number;
    costPerConversation: number;
    postEngagement: number;
    videoViews: number;
    leads: number;
    dateStart: string | null;
    dateStop: string | null;
  };
  dailySeries: Array<{
    date: string;
    impressions: number;
    reach: number;
    clicks: number;
    spend: number;
    ctr: number;
    conversations: number;
  }>;
  platformBreakdown: Array<{
    platform: string;
    impressions: number;
    reach: number;
    clicks: number;
    spend: number;
    ctr: number;
    conversations: number;
  }>;
  campaigns: Array<{
    id: string;
    name: string;
    status: string;
    effectiveStatus: string;
    objective: string;
    dailyBudgetBrl: number;
    createdTime: string;
    impressions: number;
    reach: number;
    clicks: number;
    spend: number;
    ctr: number;
    cpc: number;
    cpm: number;
    conversations: number;
    costPerConversation: number;
  }>;
  adsets: Array<{
    id: string;
    name: string;
    campaignId: string;
    status: string;
    effectiveStatus: string;
    dailyBudgetBrl: number;
    optimizationGoal: string;
  }>;
  savedReports: Array<{
    id: string;
    createdAt: string;
    datePreset: string;
    provider: string;
    spend: number;
    conversations: number;
    content: string;
  }>;
}

const PRESETS = [
  { id: "last_7d", label: "7 dias" },
  { id: "last_14d", label: "14 dias" },
  { id: "last_30d", label: "30 dias" },
  { id: "maximum", label: "Máximo" },
];

export function MetaAdsLiveCenter() {
  const [preset, setPreset] = useState("last_30d");
  const [data, setData] = useState<MetaLivePayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Campaign creator form state
  const [showCreator, setShowCreator] = useState(false);
  const [campName, setCampName] = useState("SINAL SIGN – FACHADAS ACM WHATSAPP – DF");
  const [objective, setObjective] = useState("OUTCOME_ENGAGEMENT");
  const [dailyBudgetBrl, setDailyBudgetBrl] = useState(35);
  const [radiusKm, setRadiusKm] = useState(35);
  const [ageMin, setAgeMin] = useState(25);
  const [ageMax, setAgeMax] = useState(58);
  const [initialStatus, setInitialStatus] = useState<"PAUSED" | "ACTIVE">("PAUSED");
  const [creating, setCreating] = useState(false);
  const [createResult, setCreateResult] = useState<string | null>(null);

  // Toggling status
  const [togglingId, setTogglingId] = useState<string | null>(null);

  // AI Executive Report
  const [generatingReport, setGeneratingReport] = useState(false);
  const [activeReport, setActiveReport] = useState<string>("");
  const [activeReportMeta, setActiveReportMeta] = useState<string>("");
  const [reportHistory, setReportHistory] = useState<MetaLivePayload["savedReports"]>([]);

  const fetchMetaLive = useCallback(
    async (selectedPreset: string) => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/admin/meta-ads?preset=${selectedPreset}`);
        const json = await res.json();
        if (!res.ok) {
          setError(json.error || "Falha ao conectar na Meta Marketing API");
        } else {
          setData(json);
          if (Array.isArray(json.savedReports)) {
            setReportHistory(json.savedReports);
            if (!activeReport && json.savedReports[0]) {
              setActiveReport(json.savedReports[0].content);
              setActiveReportMeta(
                `${json.savedReports[0].provider} • ${new Date(
                  json.savedReports[0].createdAt
                ).toLocaleString("pt-BR")}`
              );
            }
          }
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Erro de conexão.");
      } finally {
        setLoading(false);
      }
    },
    [activeReport]
  );

  useEffect(() => {
    fetchMetaLive(preset);
  }, [preset, fetchMetaLive]);

  const handleToggleStatus = async (campaignId: string, currentStatus: string) => {
    const nextStatus = currentStatus === "ACTIVE" ? "PAUSED" : "ACTIVE";
    setTogglingId(campaignId);
    try {
      const res = await fetch("/api/admin/meta-ads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "TOGGLE_STATUS", campaignId, status: nextStatus }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Não foi possível alterar o status da campanha.");
      } else {
        await fetchMetaLive(preset);
      }
    } finally {
      setTogglingId(null);
    }
  };

  const handleCreateCampaign = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    setCreateResult(null);
    setError(null);
    try {
      const res = await fetch("/api/admin/meta-ads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "CREATE_FULL_CAMPAIGN",
          name: campName,
          objective,
          dailyBudgetBrl,
          radiusKm,
          ageMin,
          ageMax,
          status: initialStatus,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Erro ao criar campanha na Meta.");
      } else {
        setCreateResult(
          `✓ Campanha criada na Meta! ID: ${json.campaignId}${
            json.adSetId ? ` | Conjunto DF ID: ${json.adSetId}` : ""
          } (${json.status})${json.adSetWarning ? ` — Aviso AdSet: ${json.adSetWarning}` : ""}`
        );
        await fetchMetaLive(preset);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao criar campanha.");
    } finally {
      setCreating(false);
    }
  };

  const handleGenerateAiReport = async () => {
    if (!data) return;
    setGeneratingReport(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/meta-ads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "AI_AUDIT_REPORT", metricsData: data }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Erro ao gerar relatório com IA.");
      } else {
        setActiveReport(json.report.content);
        setActiveReportMeta(
          `${json.report.provider} • ${new Date(json.report.createdAt).toLocaleString("pt-BR")}`
        );
        if (Array.isArray(json.history)) {
          setReportHistory(json.history);
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao gerar relatório.");
    } finally {
      setGeneratingReport(false);
    }
  };

  const handleExportReport = () => {
    if (!data) return;
    const s = data.summary;
    const md = `# Relatório de Performance Meta Ads — ${data.account.name}
Gerado em: ${new Date().toLocaleString("pt-BR")}
Período: ${s.dateStart || "-"} até ${s.dateStop || "-"} (${data.datePreset})
Instagram: @${data.social.instagramUsername} (${data.social.instagramFollowers} seguidores • ${data.social.instagramMediaCount} posts)

## Métricas Principais
- Investimento: R$ ${s.spend.toFixed(2)}
- Impressões: ${s.impressions.toLocaleString("pt-BR")}
- Alcance: ${s.reach.toLocaleString("pt-BR")} (Frequência: ${s.frequency.toFixed(2)})
- Cliques: ${s.clicks} (Cliques no link: ${s.linkClicks})
- CTR: ${s.ctr.toFixed(2)}% | CPC: R$ ${s.cpc.toFixed(2)} | CPM: R$ ${s.cpm.toFixed(2)}
- Conversas WhatsApp/Direct: ${s.conversations} (Custo/Conversa: R$ ${s.costPerConversation.toFixed(2)})
- Engajamento: ${s.postEngagement} | Views Vídeo: ${s.videoViews}

## Campanhas
${data.campaigns
  .map(
    (c) =>
      `- **${c.name}** [${c.effectiveStatus}] | Orçamento: R$ ${c.dailyBudgetBrl.toFixed(
        2
      )}/dia | Gasto: R$ ${c.spend.toFixed(2)} | Impressões: ${c.impressions} | Cliques: ${
        c.clicks
      } | CTR: ${c.ctr.toFixed(2)}% | Conversas: ${c.conversations}`
  )
  .join("\n")}

## Auditoria & Plano de Ação IA
${activeReport || "Nenhum relatório de IA gerado ainda."}
`;

    const blob = new Blob([md], { type: "text/markdown;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `relatorio-meta-sinalsign-${new Date().toISOString().slice(0, 10)}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const maxDailySpend = Math.max(...(data?.dailySeries.map((d) => d.spend) || [1]), 1);
  const maxDailyImpr = Math.max(...(data?.dailySeries.map((d) => d.impressions) || [1]), 1);

  return (
    <div className="space-y-6">
      {/* Cabeçalho ao vivo da Conta Meta Ads */}
      <div className="rounded-3xl bg-white/[0.05] backdrop-blur-2xl border border-white/15 shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_20px_50px_rgba(0,0,0,0.4)] p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-white/10 pb-5">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-[11px] tabular-nums text-emerald-300">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                META MARKETING API v21.0 CONECTADA
              </span>
              {data?.social && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-fuchsia-500/15 border border-fuchsia-400/30 text-[11px] tabular-nums text-fuchsia-200">
                  <Share2 className="w-3.5 h-3.5" />@{data.social.instagramUsername} •{" "}
                  {data.social.instagramFollowers.toLocaleString("pt-BR")} seguidores •{" "}
                  {data.social.instagramMediaCount} posts
                </span>
              )}
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
              <Activity className="w-5 h-5 text-[#D4AF37]" />
              {data?.account?.name || "CA01 - Sinal Sign (Meta Ads Ao Vivo)"}
            </h2>
            {data?.account && (
              <p className="text-xs tabular-nums text-neutral-400">
                Conta: {data.account.id} • Total histórico investido:{" "}
                <span className="text-white">
                  R$ {data.account.amountSpentTotalBrl.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                </span>{" "}
                • {data.account.fundingString}
              </p>
            )}
          </div>

          <div className="flex flex-wrap lg:flex-nowrap items-center gap-2 shrink-0">
            <div className="flex items-center p-1 rounded-xl bg-black/40 border border-white/10 shrink-0">
              {PRESETS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPreset(p.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs tabular-nums transition-all whitespace-nowrap cursor-pointer ${
                    preset === p.id
                      ? "bg-[#D4AF37] text-black font-bold"
                      : "text-neutral-300 hover:text-white"
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => fetchMetaLive(preset)}
              disabled={loading}
              className="px-3 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 text-xs tabular-nums text-white flex items-center gap-1.5 transition-all whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-[#D4AF37] ${loading ? "animate-spin" : ""}`} />
              Sincronizar
            </button>

            <button
              type="button"
              onClick={handleExportReport}
              disabled={!data}
              className="px-3 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 text-xs tabular-nums text-emerald-300 flex items-center gap-1.5 transition-all disabled:opacity-40 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Exportar .MD
            </button>

            <button
              type="button"
              onClick={() => setShowCreator((v) => !v)}
              className="px-3.5 py-2 rounded-xl bg-[#D4AF37] hover:bg-[#F7E540] text-neutral-950 font-bold text-xs flex items-center gap-1.5 shadow-lg shadow-[#D4AF37]/20 transition-all whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Subir Campanha
            </button>
          </div>
        </div>

        {error && (
          <div className="p-3.5 rounded-2xl bg-red-500/10 border border-red-500/30 text-xs tabular-nums text-red-200 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 text-red-400" />
            {error}
          </div>
        )}

        {createResult && (
          <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-xs tabular-nums text-emerald-200 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
            {createResult}
          </div>
        )}

        {/* Formulário: Subir Campanha 100% Direto na Meta API */}
        {showCreator && (
          <form
            onSubmit={handleCreateCampaign}
            className="p-5 rounded-2xl bg-black/40 border border-[#D4AF37]/35 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Rocket className="w-4 h-4 text-[#D4AF37]" />
                Lançar Nova Campanha + Conjunto DF Direto na Meta Ads API
              </h3>
              <span className="text-[11px] tabular-nums text-neutral-400">
                Geo: Brasília/DF (lat -15.79, lon -47.88)
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2 space-y-1">
                <label className="text-[11px] tabular-nums text-neutral-300">Nome da Campanha</label>
                <input
                  type="text"
                  required
                  value={campName}
                  onChange={(e) => setCampName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white/[0.05] border border-white/15 text-sm text-white focus:outline-none focus:border-[#D4AF37]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] tabular-nums text-neutral-300">Objetivo</label>
                <select
                  value={objective}
                  onChange={(e) => setObjective(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-neutral-900 border border-white/15 text-sm text-white focus:outline-none focus:border-[#D4AF37]"
                >
                  <option value="OUTCOME_ENGAGEMENT">Mensagens WhatsApp (Engajamento)</option>
                  <option value="OUTCOME_TRAFFIC">Tráfego para o Site (Cliques)</option>
                  <option value="OUTCOME_LEADS">Geração de Cadastros (Leads)</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] tabular-nums text-neutral-300">Orçamento Diário (R$)</label>
                <input
                  type="number"
                  min={6}
                  max={2000}
                  value={dailyBudgetBrl}
                  onChange={(e) => setDailyBudgetBrl(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl bg-white/[0.05] border border-white/15 text-sm text-white tabular-nums"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] tabular-nums text-neutral-300">Raio em Brasília/DF (km)</label>
                <input
                  type="number"
                  min={10}
                  max={80}
                  value={radiusKm}
                  onChange={(e) => setRadiusKm(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl bg-white/[0.05] border border-white/15 text-sm text-white tabular-nums"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="text-[11px] tabular-nums text-neutral-300">Idade Mín.</label>
                  <input
                    type="number"
                    min={18}
                    max={65}
                    value={ageMin}
                    onChange={(e) => setAgeMin(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-white/[0.05] border border-white/15 text-sm text-white tabular-nums"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] tabular-nums text-neutral-300">Idade Máx.</label>
                  <input
                    type="number"
                    min={18}
                    max={65}
                    value={ageMax}
                    onChange={(e) => setAgeMax(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-white/[0.05] border border-white/15 text-sm text-white tabular-nums"
                  />
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <div className="flex items-center gap-3 text-xs tabular-nums">
                <span className="text-neutral-400">Status ao publicar:</span>
                <label className="flex items-center gap-1.5 text-amber-300 cursor-pointer">
                  <input
                    type="radio"
                    checked={initialStatus === "PAUSED"}
                    onChange={() => setInitialStatus("PAUSED")}
                  />
                  PAUSED (Seguro p/ revisar criativo)
                </label>
                <label className="flex items-center gap-1.5 text-emerald-300 cursor-pointer">
                  <input
                    type="radio"
                    checked={initialStatus === "ACTIVE"}
                    onChange={() => setInitialStatus("ACTIVE")}
                  />
                  ACTIVE (Ativar imediato)
                </label>
              </div>

              <button
                type="submit"
                disabled={creating}
                className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs flex items-center gap-2 transition-all disabled:opacity-60"
              >
                {creating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Rocket className="w-4 h-4" />}
                {creating ? "Publicando na Meta..." : "Criar Campanha + Conjunto na Meta"}
              </button>
            </div>
          </form>
        )}

        {/* 8 KPIs Minuciosos */}
        {loading && !data ? (
          <div className="py-12 text-center text-xs tabular-nums text-neutral-400 flex items-center justify-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin text-[#D4AF37]" />
            Puxando dados reais da Meta Marketing API...
          </div>
        ) : data ? (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
              <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 space-y-1">
                <div className="flex items-center justify-between text-[11px] tabular-nums text-neutral-400">
                  <span>INVESTIMENTO</span>
                  <DollarSign className="w-4 h-4 text-[#D4AF37]" />
                </div>
                <div className="text-2xl font-bold font-heading tabular-nums text-white">
                  R$ {data.summary.spend.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                </div>
                <div className="text-[10px] text-neutral-400 tabular-nums">
                  {data.summary.dateStart ? `${data.summary.dateStart} → ${data.summary.dateStop}` : preset}
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 space-y-1">
                <div className="flex items-center justify-between text-[11px] tabular-nums text-neutral-400">
                  <span>IMPRESSÕES</span>
                  <Eye className="w-4 h-4 text-sky-400" />
                </div>
                <div className="text-2xl font-bold font-heading tabular-nums text-white">
                  {data.summary.impressions.toLocaleString("pt-BR")}
                </div>
                <div className="text-[10px] text-sky-300 tabular-nums">
                  CPM: R$ {data.summary.cpm.toFixed(2)}
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 space-y-1">
                <div className="flex items-center justify-between text-[11px] tabular-nums text-neutral-400">
                  <span>ALCANCE / FREQ.</span>
                  <Users className="w-4 h-4 text-indigo-400" />
                </div>
                <div className="text-2xl font-bold font-heading tabular-nums text-white">
                  {data.summary.reach.toLocaleString("pt-BR")}
                </div>
                <div className="text-[10px] text-indigo-300 tabular-nums">
                  Frequência: {data.summary.frequency.toFixed(2)}x
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 space-y-1">
                <div className="flex items-center justify-between text-[11px] tabular-nums text-neutral-400">
                  <span>CLIQUES / CTR</span>
                  <MousePointerClick className="w-4 h-4 text-amber-400" />
                </div>
                <div className="text-2xl font-bold font-heading tabular-nums text-white">
                  {data.summary.clicks}{" "}
                  <span className="text-sm text-amber-300">({data.summary.ctr.toFixed(2)}%)</span>
                </div>
                <div className="text-[10px] text-neutral-400 tabular-nums">
                  CPC: R$ {data.summary.cpc.toFixed(2)} • Link: {data.summary.linkClicks}
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 space-y-1">
                <div className="flex items-center justify-between text-[11px] tabular-nums text-emerald-300">
                  <span>CONVERSAS WHATSAPP</span>
                  <MessageCircle className="w-4 h-4 text-emerald-400" />
                </div>
                <div className="text-2xl font-bold font-heading tabular-nums text-white">
                  {data.summary.conversations}
                </div>
                <div className="text-[10px] text-emerald-300 tabular-nums">
                  Conversas iniciadas (7d)
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 space-y-1">
                <div className="flex items-center justify-between text-[11px] tabular-nums text-neutral-400">
                  <span>CUSTO / CONVERSA</span>
                  <TrendingUp className="w-4 h-4 text-[#D4AF37]" />
                </div>
                <div className="text-2xl font-bold font-heading tabular-nums text-white">
                  R$ {data.summary.costPerConversation.toFixed(2)}
                </div>
                <div className="text-[10px] text-neutral-400 tabular-nums">
                  Meta ideal DF: &lt; R$ 12,00
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 space-y-1">
                <div className="flex items-center justify-between text-[11px] tabular-nums text-neutral-400">
                  <span>ENGAJAMENTO</span>
                  <BarChart3 className="w-4 h-4 text-fuchsia-400" />
                </div>
                <div className="text-2xl font-bold font-heading tabular-nums text-white">
                  {data.summary.postEngagement}
                </div>
                <div className="text-[10px] text-fuchsia-300 tabular-nums">
                  Views vídeo: {data.summary.videoViews}
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 space-y-1">
                <div className="flex items-center justify-between text-[11px] tabular-nums text-neutral-400">
                  <span>CAMPANHAS / ADSETS</span>
                  <Layers className="w-4 h-4 text-cyan-400" />
                </div>
                <div className="text-2xl font-bold font-heading tabular-nums text-white">
                  {data.campaigns.length} / {data.adsets.length}
                </div>
                <div className="text-[10px] text-cyan-300 tabular-nums">
                  Ativas: {data.campaigns.filter((c) => c.effectiveStatus === "ACTIVE").length}
                </div>
              </div>
            </div>

            {/* Evolução Diária + Quebra por Plataforma */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 p-5 rounded-2xl bg-black/30 border border-white/10 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                    <BarChart3 className="w-4 h-4 text-[#D4AF37]" />
                    Evolução Diária (Investimento R$ &amp; Impressões)
                  </h3>
                  <span className="text-[11px] tabular-nums text-neutral-400">
                    {data.dailySeries.length} dias com veiculação
                  </span>
                </div>

                {data.dailySeries.length > 0 ? (
                  <div className="flex items-end gap-2 h-40 pt-4 overflow-x-auto">
                    {data.dailySeries.map((day) => {
                      const spendH = Math.max(Math.round((day.spend / maxDailySpend) * 100), 8);
                      const imprH = Math.max(Math.round((day.impressions / maxDailyImpr) * 100), 6);
                      return (
                        <div
                          key={day.date}
                          className="flex-1 min-w-[38px] flex flex-col items-center gap-1.5 group"
                          title={`${day.date} | R$ ${day.spend.toFixed(2)} | ${day.impressions} impr. | ${day.clicks} cliques | ${day.conversations} conv.`}
                        >
                          <div className="text-[9px] tabular-nums text-neutral-400 opacity-80">
                            R${day.spend.toFixed(0)}
                          </div>
                          <div className="w-full flex items-end justify-center gap-1 h-24">
                            <div
                              className="w-3 rounded-t-md bg-gradient-to-t from-[#D4AF37] to-[#F7E540] transition-all"
                              style={{ height: `${spendH}%` }}
                            />
                            <div
                              className="w-2.5 rounded-t-md bg-gradient-to-t from-sky-500 to-cyan-300 opacity-80 transition-all"
                              style={{ height: `${imprH}%` }}
                            />
                          </div>
                          <span className="text-[10px] tabular-nums text-neutral-400">
                            {day.date.slice(5)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="py-10 text-center text-xs tabular-nums text-neutral-500">
                    Sem veiculação diária registrada neste período.
                  </div>
                )}
              </div>

              <div className="p-5 rounded-2xl bg-black/30 border border-white/10 space-y-4">
                <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                  <Megaphone className="w-4 h-4 text-fuchsia-400" />
                  Distribuição por Plataforma
                </h3>
                {data.platformBreakdown.length > 0 ? (
                  <div className="space-y-3">
                    {data.platformBreakdown.map((p) => {
                      const pct =
                        data.summary.spend > 0
                          ? Math.round((p.spend / data.summary.spend) * 100)
                          : 0;
                      return (
                        <div key={p.platform} className="space-y-1.5">
                          <div className="flex items-center justify-between text-xs">
                            <span className="capitalize font-medium text-white">{p.platform}</span>
                            <span className="tabular-nums text-neutral-300">
                              R$ {p.spend.toFixed(2)} ({pct}%)
                            </span>
                          </div>
                          <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-fuchsia-400 to-[#D4AF37]"
                              style={{ width: `${Math.max(pct, 4)}%` }}
                            />
                          </div>
                          <div className="flex justify-between text-[10px] tabular-nums text-neutral-400">
                            <span>{p.impressions.toLocaleString("pt-BR")} impr.</span>
                            <span>{p.clicks} cliques ({p.ctr.toFixed(2)}%)</span>
                            <span>{p.conversations} conv.</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="py-10 text-center text-xs tabular-nums text-neutral-500">
                    Sem dados por plataforma neste período.
                  </div>
                )}
              </div>
            </div>

            {/* Tabela de Campanhas Reais na Meta com Controle Pausar/Ativar */}
            <div className="p-5 rounded-2xl bg-black/30 border border-white/10 space-y-3 overflow-x-auto">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-white">
                  Campanhas Reais na Conta Meta ({data.campaigns.length})
                </h3>
                <span className="text-[11px] tabular-nums text-neutral-400">
                  Controle direto via Graph API
                </span>
              </div>

              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-white/10 text-[10px] tabular-nums uppercase text-neutral-400">
                    <th className="py-2.5 pr-3">Campanha</th>
                    <th className="py-2.5 px-2">Status</th>
                    <th className="py-2.5 px-2">Orç./Dia</th>
                    <th className="py-2.5 px-2">Gasto</th>
                    <th className="py-2.5 px-2">Impr.</th>
                    <th className="py-2.5 px-2">Cliques / CTR</th>
                    <th className="py-2.5 px-2">WhatsApp</th>
                    <th className="py-2.5 pl-2 text-right">Ação</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 tabular-nums">
                  {data.campaigns.map((c) => {
                    const isActive = c.status === "ACTIVE";
                    return (
                      <tr key={c.id} className="hover:bg-white/[0.03]">
                        <td className="py-3 pr-3 font-sans">
                          <div className="font-semibold text-white">{c.name}</div>
                          <div className="text-[10px] tabular-nums text-neutral-400">
                            {c.objective} • ID {c.id}
                          </div>
                        </td>
                        <td className="py-3 px-2">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] border ${
                              isActive
                                ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
                                : "bg-amber-500/15 text-amber-300 border-amber-500/30"
                            }`}
                          >
                            {c.effectiveStatus || c.status}
                          </span>
                        </td>
                        <td className="py-3 px-2 text-white">
                          {c.dailyBudgetBrl > 0 ? `R$ ${c.dailyBudgetBrl.toFixed(2)}` : "CBO/AdSet"}
                        </td>
                        <td className="py-3 px-2 text-[#D4AF37]">R$ {c.spend.toFixed(2)}</td>
                        <td className="py-3 px-2 text-neutral-300">
                          {c.impressions.toLocaleString("pt-BR")}
                        </td>
                        <td className="py-3 px-2 text-neutral-300">
                          {c.clicks} ({c.ctr.toFixed(2)}%)
                        </td>
                        <td className="py-3 px-2 text-emerald-300">
                          {c.conversations}{" "}
                          {c.costPerConversation > 0 && (
                            <span className="text-[10px] text-neutral-400">
                              (R$ {c.costPerConversation.toFixed(2)})
                            </span>
                          )}
                        </td>
                        <td className="py-3 pl-2 text-right">
                          <button
                            type="button"
                            disabled={togglingId === c.id}
                            onClick={() => handleToggleStatus(c.id, c.status)}
                            className={`px-2.5 py-1 rounded-lg text-[11px] inline-flex items-center gap-1 border transition-colors ${
                              isActive
                                ? "bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border-amber-500/30"
                                : "bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border-emerald-500/30"
                            }`}
                          >
                            {togglingId === c.id ? (
                              <Loader2 className="w-3 h-3 animate-spin" />
                            ) : isActive ? (
                              <Pause className="w-3 h-3" />
                            ) : (
                              <Play className="w-3 h-3" />
                            )}
                            {isActive ? "Pausar" : "Ativar"}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Relatório Executivo Minucioso com IA + Histórico (últimos 5) */}
            <div className="p-5 rounded-2xl bg-gradient-to-br from-[#D4AF37]/10 via-white/[0.03] to-sky-500/10 border border-white/15 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-3">
                <div>
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    <Bot className="w-5 h-5 text-[#D4AF37]" />
                    Auditoria &amp; Relatório Executivo Minucioso com IA
                  </h3>
                  <p className="text-xs text-neutral-400">
                    Analisa seus dados reais (CPC, CPM, CTR, Conversas WhatsApp, Instagram e saldo) e monta o plano de otimização.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleGenerateAiReport}
                  disabled={generatingReport}
                  className="px-4 py-2.5 rounded-xl bg-[#D4AF37] hover:bg-[#F7E540] text-black font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-[#D4AF37]/20 transition-all disabled:opacity-60 shrink-0 whitespace-nowrap cursor-pointer"
                >
                  {generatingReport ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Sparkles className="w-4 h-4" />
                  )}
                  {generatingReport ? "Auditando Números com IA..." : "Gerar Relatório Completo IA"}
                </button>
              </div>

              {activeReport ? (
                <div className="space-y-2">
                  {activeReportMeta && (
                    <div className="text-[11px] tabular-nums text-emerald-300">
                      ✓ Gerado via {activeReportMeta}
                    </div>
                  )}
                  <div className="p-4 rounded-xl bg-black/40 border border-white/10 text-xs sm:text-sm text-neutral-200 whitespace-pre-wrap leading-relaxed max-h-[420px] overflow-y-auto">
                    {activeReport}
                  </div>
                </div>
              ) : (
                <div className="text-xs tabular-nums text-neutral-400">
                  Clique em &ldquo;Gerar Relatório Completo IA&rdquo; para auditar as campanhas atuais e gerar recomendações prontas para enviar à cliente.
                </div>
              )}

              {reportHistory.length > 0 && (
                <div className="pt-2 border-t border-white/10 space-y-2">
                  <div className="text-[11px] tabular-nums text-neutral-400 flex items-center gap-1.5">
                    <History className="w-3.5 h-3.5 text-[#D4AF37]" />
                    Últimos relatórios salvos ({reportHistory.length}/5):
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {reportHistory.map((rep) => (
                      <button
                        key={rep.id}
                        type="button"
                        onClick={() => {
                          setActiveReport(rep.content);
                          setActiveReportMeta(
                            `${rep.provider} • ${new Date(rep.createdAt).toLocaleString("pt-BR")}`
                          );
                        }}
                        className="px-3 py-1.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.12] border border-white/10 text-[11px] tabular-nums text-neutral-300 transition-colors"
                      >
                        {new Date(rep.createdAt).toLocaleDateString("pt-BR")} • R${" "}
                        {rep.spend.toFixed(2)} • {rep.conversations} conv.
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}
