"use client";

import { useMemo, useState } from "react";
import type {
  GlobalSeoSettings,
  PageSeoAuditScore,
  PageSeoEntry,
} from "@/lib/seoStore";
import {
  Bot,
  Check,
  CheckCircle2,
  AlertTriangle,
  Globe,
  Layers,
  Loader2,
  MapPin,
  Save,
  Search,
  Sparkles,
  ExternalLink,
  ShieldCheck,
} from "lucide-react";

export interface PageSeoWithAudit extends PageSeoEntry {
  audit: PageSeoAuditScore;
}

interface AiSeoSuggestions {
  diagnosisSummary: string;
  suggestedTitles: string[];
  suggestedDescriptions: string[];
  suggestedH1: string;
  suggestedSubtitle: string;
  suggestedKeywords: string[];
  suggestedFaqQuestion: string;
  suggestedFaqAnswer: string;
}

export function SeoStructureManager({
  initialGlobal,
  initialPages,
  hasGeminiKey,
}: {
  initialGlobal: GlobalSeoSettings;
  initialPages: PageSeoWithAudit[];
  hasGeminiKey: boolean;
}) {
  const [subTab, setSubTab] = useState<"PAGES" | "GLOBAL">("PAGES");
  const [toast, setToast] = useState<string | null>(null);
  const [filterCategory, setFilterCategory] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState<string>("");

  // Lista de todas as páginas do site
  const [pages, setPages] = useState<PageSeoWithAudit[]>(initialPages);
  const [selectedSlug, setSelectedSlug] = useState<string>(initialPages[0]?.slugPath || "/");

  // Estado editável da página selecionada
  const currentPage = useMemo(
    () => pages.find((p) => p.slugPath === selectedSlug) || pages[0],
    [pages, selectedSlug]
  );

  const [metaTitle, setMetaTitle] = useState(currentPage?.metaTitle || "");
  const [metaDescription, setMetaDescription] = useState(currentPage?.metaDescription || "");
  const [h1Title, setH1Title] = useState(currentPage?.h1Title || "");
  const [subtitle, setSubtitle] = useState(currentPage?.subtitle || "");
  const [primaryKeyword, setPrimaryKeyword] = useState(currentPage?.primaryKeyword || "");
  const [keywordsText, setKeywordsText] = useState((currentPage?.keywords || []).join(", "));
  const [sitemapPriority, setSitemapPriority] = useState<number>(
    currentPage?.sitemapPriority ?? 0.9
  );
  const [changeFrequency, setChangeFrequency] = useState<"daily" | "weekly" | "monthly">(
    currentPage?.changeFrequency || "weekly"
  );
  const [indexable, setIndexable] = useState<boolean>(currentPage?.indexable !== false);
  const [extraFaqQuestion, setExtraFaqQuestion] = useState(currentPage?.extraFaqQuestion || "");
  const [extraFaqAnswer, setExtraFaqAnswer] = useState(currentPage?.extraFaqAnswer || "");

  const [isSavingPage, setIsSavingPage] = useState(false);
  const [isAnalyzingAi, setIsAnalyzingAi] = useState(false);
  const [aiSuggestions, setAiSuggestions] = useState<AiSeoSuggestions | null>(null);
  const [usedGeminiFlag, setUsedGeminiFlag] = useState<boolean>(false);

  // Estado Global NAP / Schema LocalBusiness / Search Console
  const [globalForm, setGlobalForm] = useState<GlobalSeoSettings>(initialGlobal);
  const [globalKeywordsText, setGlobalKeywordsText] = useState(
    (initialGlobal.defaultKeywords || []).join(", ")
  );
  const [serviceAreasText, setServiceAreasText] = useState(
    (initialGlobal.serviceAreas || []).join(", ")
  );
  const [isSavingGlobal, setIsSavingGlobal] = useState(false);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 4000);
  };

  const handleSelectPage = (p: PageSeoWithAudit) => {
    setSelectedSlug(p.slugPath);
    setMetaTitle(p.metaTitle);
    setMetaDescription(p.metaDescription);
    setH1Title(p.h1Title);
    setSubtitle(p.subtitle);
    setPrimaryKeyword(p.primaryKeyword);
    setKeywordsText((p.keywords || []).join(", "));
    setSitemapPriority(p.sitemapPriority ?? 0.9);
    setChangeFrequency(p.changeFrequency || "weekly");
    setIndexable(p.indexable !== false);
    setExtraFaqQuestion(p.extraFaqQuestion || "");
    setExtraFaqAnswer(p.extraFaqAnswer || "");
    setAiSuggestions(null);
  };

  const filteredPages = useMemo(() => {
    return pages.filter((p) => {
      if (filterCategory !== "ALL" && p.category !== filterCategory) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          p.slugPath.toLowerCase().includes(q) ||
          p.metaTitle.toLowerCase().includes(q) ||
          p.primaryKeyword.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [pages, filterCategory, searchQuery]);

  const handleSavePageSeo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPage) return;
    setIsSavingPage(true);
    try {
      const keywords = keywordsText
        .split(",")
        .map((k) => k.trim())
        .filter(Boolean);

      const res = await fetch("/api/admin/seo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "UPDATE_PAGE_SEO",
          slugPath: currentPage.slugPath,
          payload: {
            metaTitle,
            metaDescription,
            h1Title,
            subtitle,
            primaryKeyword,
            keywords,
            sitemapPriority: Number(sitemapPriority) || 0.9,
            changeFrequency,
            indexable,
            extraFaqQuestion,
            extraFaqAnswer,
          },
        }),
      });
      const data = await res.json();
      if (data.success && data.page) {
        setPages((prev) =>
          prev.map((item) => (item.slugPath === data.page.slugPath ? data.page : item))
        );
        notify(`SEO da página ${currentPage.slugPath} atualizado e publicado no site!`);
      }
    } finally {
      setIsSavingPage(false);
    }
  };

  const handleRunAiPageAnalysis = async () => {
    if (!currentPage) return;
    setIsAnalyzingAi(true);
    try {
      const keywords = keywordsText
        .split(",")
        .map((k) => k.trim())
        .filter(Boolean);

      const res = await fetch("/api/admin/seo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "ANALYZE_PAGE_AI",
          entry: {
            ...currentPage,
            metaTitle,
            metaDescription,
            h1Title,
            subtitle,
            primaryKeyword,
            keywords,
          },
        }),
      });
      const data = await res.json();
      if (data.success && data.suggestions) {
        setAiSuggestions(data.suggestions);
        setUsedGeminiFlag(Boolean(data.usedGemini));
        if (data.audit) {
          setPages((prev) =>
            prev.map((item) =>
              item.slugPath === currentPage.slugPath ? { ...item, audit: data.audit } : item
            )
          );
        }
        notify(
          data.usedGemini
            ? "Análise e sugestões de SEO geradas com Google Gemini!"
            : "Análise e sugestões geradas pelo Motor de SEO Técnico!"
        );
      }
    } finally {
      setIsAnalyzingAi(false);
    }
  };

  const handleSaveGlobalSeo = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingGlobal(true);
    try {
      const defaultKeywords = globalKeywordsText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      const serviceAreas = serviceAreasText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      const res = await fetch("/api/admin/seo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "UPDATE_GLOBAL_SEO",
          payload: {
            ...globalForm,
            defaultKeywords,
            serviceAreas,
          },
        }),
      });
      const data = await res.json();
      if (data.success && data.global) {
        setGlobalForm(data.global);
        notify("Estrutura Global de SEO, NAP, Schema JSON-LD e Rodapé atualizados em todo o site!");
      }
    } finally {
      setIsSavingGlobal(false);
    }
  };

  const avgScore = useMemo(() => {
    if (!pages.length) return 100;
    const sum = pages.reduce((acc, p) => acc + (p.audit?.score || 0), 0);
    return Math.round(sum / pages.length);
  }, [pages]);

  return (
    <div className="space-y-8">
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 px-5 py-3.5 rounded-2xl bg-[#303590] border border-[#85BCD7] text-white text-sm font-heading font-semibold shadow-2xl flex items-center gap-2.5">
          <CheckCircle2 className="w-5 h-5 text-[#F7E540] shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {/* Barra Superior de Status de SEO & Sub-abas */}
      <div className="liquid-glass p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setSubTab("PAGES")}
            className={`px-5 py-2.5 rounded-xl text-xs sm:text-sm font-heading font-bold flex items-center gap-2 cursor-pointer transition-all ${
              subTab === "PAGES"
                ? "bg-[#303590] text-white border border-[#85BCD7]/60 shadow-lg"
                : "liquid-pill text-neutral-300 hover:text-white"
            }`}
          >
            <Layers className="w-4 h-4 text-[#85BCD7]" />
            SEO por Página ({pages.length} URLs) + Sugestor IA
          </button>

          <button
            type="button"
            onClick={() => setSubTab("GLOBAL")}
            className={`px-5 py-2.5 rounded-xl text-xs sm:text-sm font-heading font-bold flex items-center gap-2 cursor-pointer transition-all ${
              subTab === "GLOBAL"
                ? "bg-[#303590] text-white border border-[#85BCD7]/60 shadow-lg"
                : "liquid-pill text-neutral-300 hover:text-white"
            }`}
          >
            <Globe className="w-4 h-4 text-[#F7E540]" />
            SEO Global, NAP (Google Meu Negócio), Schema &amp; Search Console
          </button>
        </div>

        <div className="flex items-center gap-4 text-xs sm:text-sm">
          <div className="px-3.5 py-2 rounded-xl bg-white/[0.04] border border-white/10 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span className="text-neutral-300">Saúde Média SEO:</span>
            <strong className="text-emerald-400 font-heading">{avgScore}/100</strong>
          </div>

          <a
            href="/sitemap.xml"
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-heading font-semibold text-[#85BCD7] hover:text-white flex items-center gap-1"
          >
            Ver Sitemap.xml <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      {/* =====================================================================
          SUB-ABA 1: EDITOR DE SEO POR PÁGINA + AUDITOR E SUGESTOR IA
         ===================================================================== */}
      {subTab === "PAGES" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Coluna Esquerda (4 cols): Seletor das 30+ Páginas com Filtro e Score */}
          <div className="lg:col-span-4 liquid-glass p-5 space-y-4">
            <div className="space-y-2">
              <h3 className="text-base font-bold text-white font-heading flex items-center justify-between">
                <span>Páginas Indexadas ({filteredPages.length})</span>
                <span className="text-xs text-[#85BCD7] font-normal">Clique para editar</span>
              </h3>

              {/* Busca rápida */}
              <div className="relative">
                <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filtrar por URL, título ou bairro..."
                  className="w-full bg-black/40 border border-white/15 rounded-xl pl-10 pr-3.5 py-2 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-[#85BCD7]"
                />
              </div>

              {/* Filtros de Categoria */}
              <div className="flex flex-wrap gap-1.5 pt-1">
                {[
                  { id: "ALL", label: "Todas" },
                  { id: "HOME", label: "Home" },
                  { id: "SERVICO_PILAR", label: "Serviços" },
                  { id: "REGIONAL_DF", label: "Regiões DF" },
                  { id: "TOPO_FUNIL", label: "Guias" },
                ].map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setFilterCategory(cat.id)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-heading font-semibold cursor-pointer ${
                      filterCategory === cat.id
                        ? "bg-[#303590] text-white border border-[#85BCD7]/50"
                        : "bg-white/[0.04] text-neutral-400 hover:text-white"
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="max-h-[680px] overflow-y-auto space-y-2 pr-1">
              {filteredPages.map((p) => {
                const isSelected = p.slugPath === selectedSlug;
                const score = p.audit?.score ?? 100;
                return (
                  <button
                    key={p.slugPath}
                    type="button"
                    onClick={() => handleSelectPage(p)}
                    className={`w-full text-left p-3.5 rounded-xl border transition-all cursor-pointer flex items-start justify-between gap-2 ${
                      isSelected
                        ? "bg-[#303590]/45 border-[#85BCD7] shadow-md"
                        : "bg-white/[0.02] border-white/10 hover:bg-white/[0.05]"
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-mono text-[#85BCD7] truncate">{p.slugPath}</div>
                      <div className="text-sm font-bold text-white font-heading truncate mt-0.5">
                        {p.primaryKeyword || p.h1Title}
                      </div>
                      <div className="text-xs text-neutral-400 truncate mt-0.5">{p.metaTitle}</div>
                    </div>

                    <span
                      className={`px-2 py-0.5 rounded-full text-xs font-heading font-bold shrink-0 ${
                        score >= 80
                          ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                          : score >= 60
                          ? "bg-amber-500/15 text-amber-300 border border-amber-500/30"
                          : "bg-rose-500/15 text-rose-300 border border-rose-500/30"
                      }`}
                    >
                      {score}%
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Coluna Direita (8 cols): Formulário Completo da Página + Preview Google + Sugestor IA */}
          <div className="lg:col-span-8 space-y-6">
            {/* Preview em Tempo Real de Como Aparece no Google */}
            <div className="liquid-glass p-6 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-heading font-bold uppercase text-[#85BCD7]">
                  Simulação em Tempo Real no Google (SERP Preview)
                </span>
                <a
                  href={currentPage?.slugPath || "/"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-heading font-semibold text-[#F7E540] hover:underline flex items-center gap-1"
                >
                  Abrir Página no Site <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>

              <div className="p-4 rounded-2xl bg-[#101218] border border-white/10 space-y-1">
                <div className="text-xs text-neutral-400 flex items-center gap-1.5">
                  <span className="w-5 h-5 rounded-full bg-[#303590] text-white flex items-center justify-center text-[10px] font-bold">
                    SS
                  </span>
                  <span>
                    {globalForm.siteUrl.replace(/\/$/, "")}
                    {currentPage?.slugPath === "/" ? "" : currentPage?.slugPath}
                  </span>
                </div>
                <div className="text-lg font-semibold text-[#8ab4f8] leading-snug line-clamp-1">
                  {metaTitle || "Título da Página"}
                </div>
                <div className="text-sm text-neutral-300 leading-relaxed line-clamp-2">
                  {metaDescription || "Descrição da página para os mecanismos de busca..."}
                </div>
              </div>
            </div>

            {/* Editor Completo dos Campos de SEO da Página */}
            <form onSubmit={handleSavePageSeo} className="liquid-glass p-6 sm:p-8 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
                <div>
                  <h3 className="text-lg font-bold text-white font-heading">
                    Editar Estrutura de SEO: <span className="text-[#85BCD7]">{currentPage?.slugPath}</span>
                  </h3>
                  <p className="text-xs sm:text-sm text-neutral-400">
                    Ao salvar, o Title, Meta Description, H1, Subtítulo, Sitemap e Schema FAQ desta página são atualizados imediatamente.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={handleRunAiPageAnalysis}
                    disabled={isAnalyzingAi}
                    className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#303590] via-[#1C205C] to-[#303590] border border-[#85BCD7]/60 text-white text-xs sm:text-sm font-heading font-bold flex items-center gap-2 cursor-pointer shadow-lg"
                  >
                    {isAnalyzingAi ? (
                      <Loader2 className="w-4 h-4 animate-spin text-[#F7E540]" />
                    ) : (
                      <Bot className="w-4 h-4 text-[#F7E540]" />
                    )}
                    Analisar &amp; Sugerir com IA
                  </button>

                  <button
                    type="submit"
                    disabled={isSavingPage}
                    className="px-5 py-2.5 rounded-xl bg-[#25D366] hover:bg-[#1fb858] text-black text-xs sm:text-sm font-heading font-bold flex items-center gap-2 cursor-pointer shadow-lg"
                  >
                    {isSavingPage ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Save className="w-4 h-4" />
                    )}
                    Salvar SEO da Página
                  </button>
                </div>
              </div>

              {/* Meta Title */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-heading font-bold uppercase text-[#85BCD7]">
                    Meta Title (Título na Aba e no Google)
                  </label>
                  <span
                    className={`text-xs font-mono ${
                      metaTitle.length > 68 || metaTitle.length < 35
                        ? "text-amber-400 font-bold"
                        : "text-emerald-400"
                    }`}
                  >
                    {metaTitle.length}/65 caracteres recomendados
                  </span>
                </div>
                <input
                  type="text"
                  value={metaTitle}
                  onChange={(e) => setMetaTitle(e.target.value)}
                  className="w-full bg-white/[0.05] border border-white/15 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#85BCD7]"
                />
              </div>

              {/* Meta Description */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-heading font-bold uppercase text-[#85BCD7]">
                    Meta Description (Resumo persuasivo na busca)
                  </label>
                  <span
                    className={`text-xs font-mono ${
                      metaDescription.length > 168 || metaDescription.length < 110
                        ? "text-amber-400 font-bold"
                        : "text-emerald-400"
                    }`}
                  >
                    {metaDescription.length}/160 caracteres recomendados
                  </span>
                </div>
                <textarea
                  rows={3}
                  value={metaDescription}
                  onChange={(e) => setMetaDescription(e.target.value)}
                  className="w-full bg-white/[0.05] border border-white/15 rounded-xl p-3.5 text-sm text-white focus:outline-none focus:border-[#85BCD7]"
                />
              </div>

              {/* H1 Principal e Palavra-chave foco */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                <div className="md:col-span-7 space-y-1.5">
                  <label className="text-xs font-heading font-bold uppercase text-[#F7E540]">
                    Título H1 Visível na Página
                  </label>
                  <input
                    type="text"
                    value={h1Title}
                    onChange={(e) => setH1Title(e.target.value)}
                    className="w-full bg-white/[0.05] border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white"
                  />
                </div>

                <div className="md:col-span-5 space-y-1.5">
                  <label className="text-xs font-heading font-bold uppercase text-[#E06196]">
                    Palavra-Chave Principal (Breadcrumb / Schema)
                  </label>
                  <input
                    type="text"
                    value={primaryKeyword}
                    onChange={(e) => setPrimaryKeyword(e.target.value)}
                    className="w-full bg-white/[0.05] border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white"
                  />
                </div>
              </div>

              {/* Subtítulo Hero */}
              <div className="space-y-1.5">
                <label className="text-xs font-heading font-bold uppercase text-neutral-300">
                  Subtítulo Técnico da Hero (Abaixo do H1)
                </label>
                <textarea
                  rows={2}
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  className="w-full bg-white/[0.05] border border-white/15 rounded-xl p-3 text-sm text-white"
                />
              </div>

              {/* Palavras-chave secundárias */}
              <div className="space-y-1.5">
                <label className="text-xs font-heading font-bold uppercase text-neutral-300">
                  Palavras-Chave Secundárias (Separadas por vírgula)
                </label>
                <input
                  type="text"
                  value={keywordsText}
                  onChange={(e) => setKeywordsText(e.target.value)}
                  className="w-full bg-white/[0.05] border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white"
                />
              </div>

              {/* FAQ Extra Estruturada (Para Rich Snippets e IAs) */}
              <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-3">
                <span className="text-xs font-heading font-bold uppercase text-emerald-400 block">
                  Pergunta &amp; Resposta Extra de FAQ (Injetada na Página e no Schema JSON-LD para IAs):
                </span>
                <input
                  type="text"
                  value={extraFaqQuestion}
                  onChange={(e) => setExtraFaqQuestion(e.target.value)}
                  placeholder="Ex: Qual o prazo de instalação e como agendar medição gratuita em Brasília?"
                  className="w-full bg-black/40 border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white"
                />
                <textarea
                  rows={2}
                  value={extraFaqAnswer}
                  onChange={(e) => setExtraFaqAnswer(e.target.value)}
                  placeholder="Resposta técnica completa que aparecerá na página e no Schema FAQPage do Google..."
                  className="w-full bg-black/40 border border-white/15 rounded-xl p-3 text-sm text-white"
                />
              </div>

              {/* Controles de Sitemap e Indexação */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-white/10">
                <div>
                  <label className="text-xs font-heading font-semibold text-neutral-300 block mb-1">
                    Prioridade no Sitemap (0.1 a 1.0)
                  </label>
                  <input
                    type="number"
                    step="0.05"
                    min="0.1"
                    max="1.0"
                    value={sitemapPriority}
                    onChange={(e) => setSitemapPriority(Number(e.target.value) || 0.85)}
                    className="w-full bg-white/[0.05] border border-white/15 rounded-xl px-3 py-2 text-sm text-white"
                  />
                </div>

                <div>
                  <label className="text-xs font-heading font-semibold text-neutral-300 block mb-1">
                    Frequência no Sitemap
                  </label>
                  <select
                    value={changeFrequency}
                    onChange={(e) => setChangeFrequency(e.target.value as any)}
                    className="w-full bg-white/[0.05] border border-white/15 rounded-xl px-3 py-2 text-sm text-white"
                  >
                    <option value="daily" className="bg-[#090B10]">Diária (daily)</option>
                    <option value="weekly" className="bg-[#090B10]">Semanal (weekly)</option>
                    <option value="monthly" className="bg-[#090B10]">Mensal (monthly)</option>
                  </select>
                </div>

                <div className="flex items-end pb-1">
                  <label className="flex items-center gap-2.5 cursor-pointer text-sm text-white font-heading font-semibold">
                    <input
                      type="checkbox"
                      checked={indexable}
                      onChange={(e) => setIndexable(e.target.checked)}
                      className="w-4 h-4 accent-[#85BCD7]"
                    />
                    Permitir Indexação (Google &amp; IAs)
                  </label>
                </div>
              </div>
            </form>

            {/* Painel de Auditoria Técnica + Sugestões via IA com Aplicação em 1 Clique */}
            <div className="liquid-glass p-6 sm:p-8 space-y-5 border border-[#85BCD7]/40">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                <h3 className="text-lg font-bold text-white font-heading flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-[#F7E540]" />
                  Diagnóstico Técnico &amp; Sugestões via IA para {currentPage?.slugPath}
                </h3>
                <span className="text-xs font-heading font-semibold px-2.5 py-1 rounded-full bg-white/10 text-[#85BCD7]">
                  {usedGeminiFlag || hasGeminiKey ? "Google Gemini 2.0 Flash" : "Motor SEO Técnico DF"}
                </span>
              </div>

              {/* Checklist Técnico da Página */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {(currentPage?.audit?.checks || []).map((chk, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-xl bg-white/[0.03] border border-white/10 flex items-start gap-2.5"
                  >
                    {chk.passed ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    )}
                    <div className="text-xs space-y-0.5">
                      <div className="font-heading font-bold text-white">{chk.label}</div>
                      <div className="text-neutral-400 font-sans">{chk.tip}</div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Sugestões Geradas pela IA com Botão "Aplicar" em 1 Clique */}
              {aiSuggestions ? (
                <div className="space-y-5 pt-3 border-t border-white/10">
                  <div className="p-4 rounded-2xl bg-[#303590]/30 border border-[#85BCD7]/40 text-sm text-neutral-100 leading-relaxed">
                    <strong className="text-[#F7E540] block font-heading text-xs uppercase mb-1">
                      Parecer da IA para Subir ao Top 1:
                    </strong>
                    {aiSuggestions.diagnosisSummary}
                  </div>

                  {/* Opções de Meta Title sugeridas */}
                  <div className="space-y-2">
                    <span className="text-xs font-heading font-bold uppercase text-[#85BCD7] block">
                      Sugestões de Meta Title (Clique em &ldquo;Usar Este&rdquo; para preencher acima):
                    </span>
                    {aiSuggestions.suggestedTitles.map((t, i) => (
                      <div
                        key={i}
                        className="p-3 rounded-xl bg-white/[0.04] border border-white/10 flex items-center justify-between gap-3"
                      >
                        <div className="text-sm text-white font-sans">
                          {t}{" "}
                          <span className="text-xs font-mono text-neutral-400">
                            ({t.length} chars)
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setMetaTitle(t);
                            notify("Meta Title aplicado no formulário! Clique em Salvar para publicar.");
                          }}
                          className="px-3 py-1.5 rounded-lg bg-[#303590] hover:bg-[#3f46b8] text-white text-xs font-heading font-bold shrink-0 cursor-pointer"
                        >
                          Usar Este
                        </button>
                      </div>
                    ))}
                  </div>

                  {/* Opções de Meta Description sugeridas */}
                  <div className="space-y-2">
                    <span className="text-xs font-heading font-bold uppercase text-[#F7E540] block">
                      Sugestões de Meta Description (Alto CTR):
                    </span>
                    {aiSuggestions.suggestedDescriptions.map((d, i) => (
                      <div
                        key={i}
                        className="p-3 rounded-xl bg-white/[0.04] border border-white/10 flex items-center justify-between gap-3"
                      >
                        <div className="text-sm text-neutral-200 font-sans">
                          {d}{" "}
                          <span className="text-xs font-mono text-neutral-400">
                            ({d.length} chars)
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setMetaDescription(d);
                            notify("Meta Description aplicada no formulário!");
                          }}
                          className="px-3 py-1.5 rounded-lg bg-[#303590] hover:bg-[#3f46b8] text-white text-xs font-heading font-bold shrink-0 cursor-pointer"
                        >
                          Usar Esta
                        </button>
                      </div>
                    ))}
                  </div>

                  {/* Sugestão de H1 + Subtítulo + Palavras-chave + FAQ */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-heading font-bold uppercase text-[#E06196]">
                          H1 &amp; Subtítulo Sugeridos
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setH1Title(aiSuggestions.suggestedH1);
                            setSubtitle(aiSuggestions.suggestedSubtitle);
                            notify("H1 e Subtítulo aplicados!");
                          }}
                          className="px-2.5 py-1 rounded bg-[#303590] text-white text-xs font-heading font-bold cursor-pointer"
                        >
                          Aplicar H1 + Subtítulo
                        </button>
                      </div>
                      <div className="text-sm font-bold text-white font-heading">
                        {aiSuggestions.suggestedH1}
                      </div>
                      <div className="text-xs text-neutral-300">{aiSuggestions.suggestedSubtitle}</div>
                    </div>

                    <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-heading font-bold uppercase text-emerald-400">
                          FAQ Extra p/ Rich Snippet &amp; IAs
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setExtraFaqQuestion(aiSuggestions.suggestedFaqQuestion);
                            setExtraFaqAnswer(aiSuggestions.suggestedFaqAnswer);
                            setKeywordsText(aiSuggestions.suggestedKeywords.join(", "));
                            notify("FAQ extra e palavras-chave aplicadas!");
                          }}
                          className="px-2.5 py-1 rounded bg-[#303590] text-white text-xs font-heading font-bold cursor-pointer"
                        >
                          Aplicar FAQ + Keywords
                        </button>
                      </div>
                      <div className="text-sm font-bold text-white font-heading">
                        {aiSuggestions.suggestedFaqQuestion}
                      </div>
                      <div className="text-xs text-neutral-300">
                        {aiSuggestions.suggestedFaqAnswer}
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="py-4 text-center text-sm text-neutral-400">
                  Clique em <strong>&ldquo;Analisar &amp; Sugerir com IA&rdquo;</strong> no topo do formulário para gerar sugestões de Title, Description, H1, Keywords e FAQ para esta página.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          SUB-ABA 2: SEO GLOBAL, NAP (GOOGLE MEU NEGÓCIO), SCHEMA & SEARCH CONSOLE
         ===================================================================== */}
      {subTab === "GLOBAL" && (
        <form onSubmit={handleSaveGlobalSeo} className="liquid-glass p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
            <div>
              <h2 className="text-xl font-bold text-white font-heading flex items-center gap-2">
                <Globe className="w-5 h-5 text-[#F7E540]" />
                Configuração Global de SEO, NAP (Google Perfil da Empresa) &amp; Schema JSON-LD
              </h2>
              <p className="text-sm text-neutral-300 mt-0.5">
                Estes dados alimentam automaticamente o Schema <code className="text-[#85BCD7]">LocalBusiness</code> lido pelo Google e pelas IAs (ChatGPT, Gemini e Perplexity), além do Rodapé e das tags de verificação do Google Search Console e Bing Webmaster Tools.
              </p>
            </div>

            <button
              type="submit"
              disabled={isSavingGlobal}
              className="px-6 py-3 rounded-xl bg-[#25D366] hover:bg-[#1fb858] text-black text-sm font-heading font-bold flex items-center gap-2 cursor-pointer shadow-lg"
            >
              {isSavingGlobal ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              Salvar Estrutura Global de SEO
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div>
              <label className="text-xs font-heading font-bold uppercase text-[#85BCD7] block mb-1">
                Nome Fantasia (Marca)
              </label>
              <input
                type="text"
                value={globalForm.siteName}
                onChange={(e) => setGlobalForm({ ...globalForm, siteName: e.target.value })}
                className="w-full bg-white/[0.05] border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white"
              />
            </div>

            <div>
              <label className="text-xs font-heading font-bold uppercase text-[#85BCD7] block mb-1">
                Razão Social (Idêntica ao CNPJ/Maps)
              </label>
              <input
                type="text"
                value={globalForm.legalName}
                onChange={(e) => setGlobalForm({ ...globalForm, legalName: e.target.value })}
                className="w-full bg-white/[0.05] border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white"
              />
            </div>

            <div>
              <label className="text-xs font-heading font-bold uppercase text-[#85BCD7] block mb-1">
                CNPJ Oficial
              </label>
              <input
                type="text"
                value={globalForm.cnpj}
                onChange={(e) => setGlobalForm({ ...globalForm, cnpj: e.target.value })}
                className="w-full bg-white/[0.05] border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="md:col-span-2">
              <label className="text-xs font-heading font-bold uppercase text-[#F7E540] block mb-1">
                Endereço Físico Completo (Unificado Google Maps + Receita/Diretórios)
              </label>
              <input
                type="text"
                value={globalForm.streetAddress}
                onChange={(e) => setGlobalForm({ ...globalForm, streetAddress: e.target.value })}
                className="w-full bg-white/[0.05] border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white"
              />
            </div>

            <div>
              <label className="text-xs font-heading font-bold uppercase text-[#F7E540] block mb-1">
                CEP Oficial
              </label>
              <input
                type="text"
                value={globalForm.postalCode}
                onChange={(e) => setGlobalForm({ ...globalForm, postalCode: e.target.value })}
                className="w-full bg-white/[0.05] border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <div>
              <label className="text-xs font-heading font-semibold text-neutral-300 block mb-1">
                Latitude (Google Maps)
              </label>
              <input
                type="number"
                step="0.0000001"
                value={globalForm.latitude}
                onChange={(e) =>
                  setGlobalForm({ ...globalForm, latitude: Number(e.target.value) || -15.9169475 })
                }
                className="w-full bg-white/[0.05] border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white"
              />
            </div>

            <div>
              <label className="text-xs font-heading font-semibold text-neutral-300 block mb-1">
                Longitude (Google Maps)
              </label>
              <input
                type="number"
                step="0.0000001"
                value={globalForm.longitude}
                onChange={(e) =>
                  setGlobalForm({ ...globalForm, longitude: Number(e.target.value) || -48.0500381 })
                }
                className="w-full bg-white/[0.05] border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white"
              />
            </div>

            <div>
              <label className="text-xs font-heading font-semibold text-neutral-300 block mb-1">
                Horário Abertura (Seg–Sex)
              </label>
              <input
                type="text"
                value={globalForm.opens}
                onChange={(e) => setGlobalForm({ ...globalForm, opens: e.target.value })}
                className="w-full bg-white/[0.05] border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white"
              />
            </div>

            <div>
              <label className="text-xs font-heading font-semibold text-neutral-300 block mb-1">
                Horário Fechamento (Seg–Sex)
              </label>
              <input
                type="text"
                value={globalForm.closes}
                onChange={(e) => setGlobalForm({ ...globalForm, closes: e.target.value })}
                className="w-full bg-white/[0.05] border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white"
              />
            </div>
          </div>

          {/* Contatos, Redes Sociais (sameAs) e Verificação de Buscadores */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-2 border-t border-white/10">
            <div>
              <label className="text-xs font-heading font-semibold text-neutral-300 block mb-1">
                E-mail Comercial Oficial
              </label>
              <input
                type="text"
                value={globalForm.email}
                onChange={(e) => setGlobalForm({ ...globalForm, email: e.target.value })}
                className="w-full bg-white/[0.05] border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white"
              />
            </div>

            <div>
              <label className="text-xs font-heading font-semibold text-neutral-300 block mb-1">
                Instagram Oficial (sameAs Schema)
              </label>
              <input
                type="text"
                value={globalForm.instagramUrl}
                onChange={(e) => setGlobalForm({ ...globalForm, instagramUrl: e.target.value })}
                className="w-full bg-white/[0.05] border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white"
              />
            </div>

            <div>
              <label className="text-xs font-heading font-semibold text-neutral-300 block mb-1">
                Facebook Oficial (sameAs Schema)
              </label>
              <input
                type="text"
                value={globalForm.facebookUrl}
                onChange={(e) => setGlobalForm({ ...globalForm, facebookUrl: e.target.value })}
                className="w-full bg-white/[0.05] border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2 border-t border-white/10">
            <div>
              <label className="text-xs font-heading font-bold uppercase text-emerald-400 block mb-1">
                Código de Verificação Google Search Console (google-site-verification)
              </label>
              <input
                type="text"
                value={globalForm.googleSiteVerification}
                onChange={(e) =>
                  setGlobalForm({ ...globalForm, googleSiteVerification: e.target.value.trim() })
                }
                placeholder="Cole apenas o código da tag HTML do Google Search Console"
                className="w-full bg-black/40 border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white"
              />
            </div>

            <div>
              <label className="text-xs font-heading font-bold uppercase text-[#85BCD7] block mb-1">
                Código de Verificação Bing Webmaster Tools / ChatGPT (msvalidate.01)
              </label>
              <input
                type="text"
                value={globalForm.bingSiteVerification}
                onChange={(e) =>
                  setGlobalForm({ ...globalForm, bingSiteVerification: e.target.value.trim() })
                }
                placeholder="Cole o código msvalidate.01 do Bing Webmaster Tools"
                className="w-full bg-black/40 border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-heading font-bold uppercase text-neutral-300 block">
              Regiões Administrativas Cobertas (areaServed no Schema LocalBusiness)
            </label>
            <input
              type="text"
              value={serviceAreasText}
              onChange={(e) => setServiceAreasText(e.target.value)}
              className="w-full bg-white/[0.05] border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-heading font-bold uppercase text-neutral-300 block">
              Palavras-Chave Globais da Marca (Separadas por vírgula)
            </label>
            <input
              type="text"
              value={globalKeywordsText}
              onChange={(e) => setGlobalKeywordsText(e.target.value)}
              className="w-full bg-white/[0.05] border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white"
            />
          </div>
        </form>
      )}
    </div>
  );
}
