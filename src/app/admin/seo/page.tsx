import Link from "next/link";
import { ArrowLeft, Globe, Sparkles } from "lucide-react";
import { requireAdmin } from "@/lib/adminSession";
import { calculatePageSeoScore, getSeoStore } from "@/lib/seoStore";
import { getDecryptedIntegrations } from "@/lib/marketingStore";
import { SeoStructureManager } from "@/components/admin/SeoStructureManager";
import { SiteWideAiAnalyzer } from "@/components/admin/SiteWideAiAnalyzer";

export const dynamic = "force-dynamic";

export default async function AdminSeoStructurePage() {
  await requireAdmin();
  const store = getSeoStore();
  const pagesWithAudit = Object.values(store.pages).map((p) => ({
    ...p,
    audit: calculatePageSeoScore(p),
  }));
  const hasGeminiKey = Boolean(getDecryptedIntegrations().geminiApiKey);

  return (
    <div className="w-full min-h-screen p-4 sm:p-6 md:p-10 max-w-7xl mx-auto flex flex-col gap-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between pb-6 border-b border-white/10 gap-4">
        <div>
          <Link
            href="/admin"
            className="text-xs font-heading font-semibold text-[#85BCD7] hover:text-white flex items-center gap-1.5 mb-2 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Voltar ao Painel Principal
          </Link>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full liquid-pill text-xs text-[#F7E540] font-heading font-semibold mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            GERENCIADOR DINÂMICO DE ESTRUTURA DE SEO LOCAL, SCHEMA JSON-LD &amp; IA
          </div>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-black text-white tracking-tight font-heading uppercase flex items-center gap-3">
            <Globe className="w-7 h-7 text-[#85BCD7] shrink-0" />
            <span>Estrutura Completa de SEO do Site &amp; Sugestor IA</span>
          </h1>
          <p className="text-sm text-neutral-300 font-sans mt-1 max-w-3xl">
            Edite Meta Title, Meta Description, H1, Subtítulo, Palavras-Chave, FAQ Schema, Sitemap e dados globais de NAP (Google Meu Negócio) de todas as páginas do portal, com análise e sugestões via IA em 1 clique.
          </p>
        </div>

        <Link
          href="/admin/patrocinados"
          className="liquid-pill px-4 py-2.5 rounded-xl text-xs sm:text-sm font-heading font-bold text-[#85BCD7] hover:text-white shrink-0 w-fit"
        >
          Ir para Patrocinados (Meta &amp; Google Ads) →
        </Link>
      </div>

      <SiteWideAiAnalyzer
        pages={pagesWithAudit.map((p) => ({
          slug: p.slugPath,
          title: p.metaTitle,
          description: p.metaDescription,
          score: p.audit.score,
        }))}
        avgScore={Math.round(
          pagesWithAudit.reduce((acc, p) => acc + p.audit.score, 0) /
            Math.max(pagesWithAudit.length, 1)
        )}
      />

      <SeoStructureManager
        initialGlobal={store.global}
        initialPages={pagesWithAudit}
        hasGeminiKey={hasGeminiKey}
      />
    </div>
  );
}
