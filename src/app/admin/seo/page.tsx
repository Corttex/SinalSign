import Link from "next/link";
import { Megaphone } from "lucide-react";
import { requireAdmin } from "@/lib/adminSession";
import { calculatePageSeoScore, getSeoStore } from "@/lib/seoStore";
import { getDecryptedIntegrations } from "@/lib/marketingStore";
import { SeoStructureManager } from "@/components/admin/SeoStructureManager";
import { SiteWideAiAnalyzer } from "@/components/admin/SiteWideAiAnalyzer";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";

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
    <div className="w-full py-1 sm:py-2 flex flex-col gap-6">
      <AdminPageHeader
        kicker="Sinal Sign OS • SEO Orgânico & GEO"
        title="Estrutura de SEO & Sugestor IA"
        description="Edite Meta Title, Meta Description, H1, Subtítulo, Palavras-Chave, FAQ Schema, Sitemap e dados globais de NAP de todas as páginas do portal, com análise e sugestões via IA em 1 clique."
        actions={
          <Link
            href="/admin/patrocinados"
            className="liquid-pill px-4 py-2.5 rounded-full text-xs font-medium text-white hover:border-[#303590]/50 flex items-center gap-1.5 transition-all shrink-0"
          >
            <Megaphone className="w-3.5 h-3.5 text-[#D4AF37]" />
            Patrocinados
          </Link>
        }
      />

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
