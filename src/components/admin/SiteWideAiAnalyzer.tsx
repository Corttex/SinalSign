"use client";

import React, { useState, useEffect } from "react";
import { Sparkles, RefreshCw, TrendingUp, History, CheckCircle2 } from "lucide-react";

interface PageSummary {
  slug: string;
  title?: string;
  description?: string;
  score: number;
}

export function SiteWideAiAnalyzer({
  pages,
  avgScore,
}: {
  pages: PageSummary[];
  avgScore: number;
}) {
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState<string>("");
  const [providerUsed, setProviderUsed] = useState<string>("");
  const [previousAnalysis, setPreviousAnalysis] = useState<string>("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("sinalsign_sitewide_ai_analysis_v1");
      if (saved) {
        const parsed = JSON.parse(saved);
        setAnalysis(parsed.analysis || "");
        setProviderUsed(parsed.providerUsed || "");
        setPreviousAnalysis(parsed.previousAnalysis || "");
      }
    } catch {
      // ignore
    }
  }, []);

  const handleAnalyzeSite = async () => {
    setLoading(true);
    setError(null);

    const samplePages = pages
      .slice(0, 15)
      .map((p) => `- ${p.slug} (Saúde: ${p.score}/100) | Title: ${p.title || "N/A"}`)
      .join("\n");

    const prompt = `Analise o site completo da SinalSign (Comunicação Visual em Brasília/DF) cruzando:
1. MÉTRICAS ATUAIS DE SEO & DESEMPENHO:
- Total de URLs indexáveis: ${pages.length}
- Saúde Média SEO atual: ${avgScore}/100
- Core Web Vitals de referência: Mobile Performance 92, SEO 100, LCP 1.6s, INP 110ms, CLS 0.02
- Amostra das páginas:
${samplePages}

2. ANÁLISE ANTERIOR (para evolução contínua, não repetir o que já foi dito, e sim aprofundar/melhorar):
${previousAnalysis ? previousAnalysis.slice(0, 1200) : "Primeira análise executada."}

3. O QUE O MERCADO DO DF QUER AGORA:
- Clientes buscando Fachada em ACM, Letra Caixa, Letreiro Luminoso, Adesivação de Vitrine e Plotagem no DF querem: preço estimado/m², prazo de entrega, fotos reais de obras, atendimento rápido no WhatsApp e prova social local.

Entregue um plano direto em tópicos:
1) Diagnóstico Geral (o que está bom e o que está travando o 1º lugar no Google)
2) Top 5 Alterações Imediatas nas Páginas/Titles/H1s
3) Oportunidades de Conversão & Mercado DF (para Google Ads + Orgânico)`;

    try {
      const res = await fetch("/api/admin/ai-analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Erro ao analisar site com IA.");
      } else {
        const newPrev = analysis || previousAnalysis;
        setPreviousAnalysis(newPrev);
        setAnalysis(data.content);
        const prov = `${data.provider} (${data.model})`;
        setProviderUsed(prov);
        try {
          localStorage.setItem(
            "sinalsign_sitewide_ai_analysis_v1",
            JSON.stringify({
              analysis: data.content,
              providerUsed: prov,
              previousAnalysis: newPrev,
            })
          );
        } catch {
          // ignore
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Falha de rede.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-3xl bg-white/[0.05] backdrop-blur-2xl border border-white/15 shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_16px_40px_rgba(0,0,0,0.35)] p-6 space-y-4">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div>
          <div className="inline-flex items-center gap-2 text-xs tabular-nums text-[#D4AF37] mb-1">
            <TrendingUp className="w-4 h-4" />
            INTELIGÊNCIA DE MERCADO + DESEMPENHO + HISTÓRICO
          </div>
          <h2 className="text-lg font-bold text-white">
            Analisador Completo do Site com IA (Groq / Gemini / OpenRouter / Mistral)
          </h2>
          <p className="text-xs text-neutral-400 mt-0.5">
            Cruza todas as {pages.length} páginas, métricas de velocidade/SEO ({avgScore}/100) e a análise anterior para sugerir melhorias alinhadas ao mercado do DF.
          </p>
        </div>

        <button
          type="button"
          onClick={handleAnalyzeSite}
          disabled={loading}
          className="px-4 py-2.5 rounded-xl bg-[#D4AF37] hover:bg-[#F7E540] text-neutral-950 font-bold text-xs flex items-center gap-2 shadow-lg shadow-[#D4AF37]/20 transition-all disabled:opacity-60 shrink-0"
        >
          {loading ? (
            <RefreshCw className="w-4 h-4 animate-spin" />
          ) : (
            <Sparkles className="w-4 h-4" />
          )}
          {loading ? "Analisando Site Completo..." : "Analisar Site Completo com IA"}
        </button>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-300 tabular-nums">
          {error}
        </div>
      )}

      {analysis ? (
        <div className="space-y-3">
          <div className="flex items-center justify-between text-[11px] tabular-nums text-neutral-400">
            <span className="flex items-center gap-1.5 text-emerald-400">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Análise gerada via {providerUsed}
            </span>
            {previousAnalysis && (
              <span className="flex items-center gap-1 text-neutral-400">
                <History className="w-3.5 h-3.5" />
                Evoluída sobre análise anterior
              </span>
            )}
          </div>
          <div className="p-4 rounded-2xl bg-black/30 border border-white/10 text-xs sm:text-sm text-neutral-200 whitespace-pre-wrap leading-relaxed max-h-96 overflow-y-auto">
            {analysis}
          </div>
        </div>
      ) : (
        <div className="text-xs text-neutral-400 tabular-nums py-2">
          Clique em &ldquo;Analisar Site Completo com IA&rdquo; para gerar o diagnóstico completo e sugestões de melhoria.
        </div>
      )}
    </div>
  );
}
