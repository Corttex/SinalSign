import Link from "next/link";
import { ArrowLeft, Plug, Sparkles } from "lucide-react";
import { requireAdmin } from "@/lib/adminSession";
import { getMarketingStoreForAdmin } from "@/lib/marketingStore";
import { IntegrationsWizard } from "@/components/admin/IntegrationsWizard";

export const dynamic = "force-dynamic";

export default async function AdminIntegrationsPage() {
  await requireAdmin();
  const store = getMarketingStoreForAdmin();

  return (
    <div className="w-full min-h-screen p-4 sm:p-6 md:p-10 max-w-7xl mx-auto flex flex-col gap-8">
      {/* Cabeçalho */}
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
            PASSO A PASSO TÉCNICO • GOOGLE CLOUD, SEARCH CONSOLE, META &amp; WEBHOOKS
          </div>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-black text-white tracking-tight font-heading uppercase flex items-center gap-3">
            <Plug className="w-7 h-7 text-[#85BCD7] shrink-0" />
            <span>Central de Integrações &amp; Configurações Oficiais</span>
          </h1>
          <p className="text-sm text-neutral-300 font-sans mt-1 max-w-3xl">
            Passo a passo com links diretos para configurar o Google Cloud Developers (Projeto 753278734742), Search Console, Google Ads, Meta for Developers (Pixel e CAPI), Webhooks e Chaves de Inteligência Artificial.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/admin/patrocinados"
            className="liquid-pill px-4 py-2.5 rounded-xl text-xs sm:text-sm font-heading font-bold text-[#85BCD7] hover:text-white border border-[#85BCD7]/40 shrink-0 w-fit"
          >
            Campanhas &amp; Criativos →
          </Link>
          <Link
            href="/admin/seo"
            className="liquid-pill px-4 py-2.5 rounded-xl text-xs sm:text-sm font-heading font-bold text-[#F7E540] hover:text-white border border-[#F7E540]/40 shrink-0 w-fit"
          >
            SEO &amp; IA →
          </Link>
        </div>
      </div>

      <IntegrationsWizard initialIntegrations={store.integrations} />
    </div>
  );
}
