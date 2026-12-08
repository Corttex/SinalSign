"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  Activity,
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  DollarSign,
  Eye,
  Loader2,
  MousePointerClick,
  Plus,
  RefreshCw,
  Rocket,
  Users,
} from "lucide-react";

export function GoogleAdsLiveCenter() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [showCreator, setShowCreator] = useState(false);
  const [campName, setCampName] = useState("SinalSign - Fachadas ACM Brasília DF");
  const [dailyBudgetBrl, setDailyBudgetBrl] = useState(30);
  const [creating, setCreating] = useState(false);
  const [createResult, setCreateResult] = useState<string | null>(null);

  const fetchGoogleLive = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/google-ads");
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Falha ao conectar na Google Ads API");
      } else {
        setData(json);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro de conexão.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchGoogleLive();
  }, [fetchGoogleLive]);

  const handleCreateCampaign = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    setCreateResult(null);
    setError(null);
    try {
      const res = await fetch("/api/admin/google-ads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: campName, dailyBudgetBrl, status: "PAUSED" }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Erro ao criar campanha no Google Ads.");
      } else {
        setCreateResult(`✓ Campanha de Pesquisa criada no Google Ads (PAUSED): ${json.name}`);
        await fetchGoogleLive();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao criar campanha.");
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="rounded-3xl bg-white/[0.05] backdrop-blur-2xl border border-white/15 shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_20px_50px_rgba(0,0,0,0.4)] p-6 space-y-5">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div className="space-y-1">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-sky-500/15 border border-sky-400/30 text-[11px] tabular-nums text-sky-300">
            <span className="w-2 h-2 rounded-full bg-sky-400 animate-pulse" />
            GOOGLE ADS API + GA4 CONECTADOS
          </span>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Activity className="w-5 h-5 text-sky-400" />
            Google Ads (914-361-7881) &amp; GA4 (375106079) Ao Vivo
          </h2>
        </div>

        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={fetchGoogleLive}
            disabled={loading}
            className="px-3.5 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 text-xs tabular-nums text-white flex items-center gap-1.5 transition-all whitespace-nowrap cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-sky-400 ${loading ? "animate-spin" : ""}`} />
            Sincronizar
          </button>
          <button
            type="button"
            onClick={() => setShowCreator((v) => !v)}
            className="px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-black font-bold text-xs flex items-center gap-1.5 transition-all whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Subir Campanha Google
          </button>
        </div>
      </div>

      {error && (
        <div className="p-3.5 rounded-2xl bg-red-500/10 border border-red-500/30 text-xs tabular-nums text-red-200 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0 text-red-400" />
          {error}
        </div>
      )}

      {data?.adsWarning && (
        <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-xs tabular-nums text-amber-200 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0 text-amber-400" />
          Google Ads API: {data.adsWarning} (Se o Developer Token ainda estiver em Acesso de Teste, aguarde a aprovação do Acesso Básico pelo Google.)
        </div>
      )}

      {createResult && (
        <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-xs tabular-nums text-emerald-200 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
          {createResult}
        </div>
      )}

      {showCreator && (
        <form
          onSubmit={handleCreateCampaign}
          className="p-4 rounded-2xl bg-black/40 border border-sky-400/30 grid grid-cols-1 md:grid-cols-3 gap-4 items-end"
        >
          <div className="md:col-span-2 space-y-1">
            <label className="text-[11px] tabular-nums text-neutral-300">Nome da Campanha (Pesquisa)</label>
            <input
              type="text"
              required
              value={campName}
              onChange={(e) => setCampName(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-white/[0.05] border border-white/15 text-sm text-white"
            />
          </div>
          <div className="flex items-end gap-2">
            <div className="flex-1 space-y-1">
              <label className="text-[11px] tabular-nums text-neutral-300">Orç./Dia (R$)</label>
              <input
                type="number"
                min={10}
                value={dailyBudgetBrl}
                onChange={(e) => setDailyBudgetBrl(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl bg-white/[0.05] border border-white/15 text-sm text-white tabular-nums"
              />
            </div>
            <button
              type="submit"
              disabled={creating}
              className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs flex items-center gap-1.5"
            >
              {creating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Rocket className="w-4 h-4" />}
              Criar (PAUSED)
            </button>
          </div>
        </form>
      )}

      {data && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
          <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 space-y-1">
            <div className="flex items-center justify-between text-[11px] tabular-nums text-neutral-400">
              <span>GA4 USUÁRIOS (30D)</span>
              <Users className="w-4 h-4 text-sky-400" />
            </div>
            <div className="text-2xl font-bold font-heading tabular-nums text-white">
              {data.ga4Summary?.activeUsers ?? 0}
            </div>
            <div className="text-[10px] text-neutral-400 tabular-nums">
              {data.ga4Summary?.sessions ?? 0} sessões • {data.ga4Summary?.pageViews ?? 0} views
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 space-y-1">
            <div className="flex items-center justify-between text-[11px] tabular-nums text-neutral-400">
              <span>GOOGLE ADS GASTO</span>
              <DollarSign className="w-4 h-4 text-[#D4AF37]" />
            </div>
            <div className="text-2xl font-bold font-heading tabular-nums text-white">
              R$ {(data.summary?.spendBrl || 0).toFixed(2)}
            </div>
            <div className="text-[10px] text-neutral-400 tabular-nums">Últimos 30 dias</div>
          </div>

          <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 space-y-1">
            <div className="flex items-center justify-between text-[11px] tabular-nums text-neutral-400">
              <span>IMPRESSÕES / CLIQUES</span>
              <Eye className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="text-2xl font-bold font-heading tabular-nums text-white">
              {data.summary?.impressions || 0} / {data.summary?.clicks || 0}
            </div>
            <div className="text-[10px] text-emerald-300 tabular-nums">
              CTR: {(data.summary?.ctr || 0).toFixed(2)}%
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 space-y-1">
            <div className="flex items-center justify-between text-[11px] tabular-nums text-neutral-400">
              <span>CONVERSÕES</span>
              <MousePointerClick className="w-4 h-4 text-amber-400" />
            </div>
            <div className="text-2xl font-bold font-heading tabular-nums text-white">
              {(data.summary?.conversions || 0) + (data.ga4Summary?.conversions || 0)}
            </div>
            <div className="text-[10px] text-amber-300 tabular-nums">
              Campanhas: {data.campaigns?.length || 0}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
