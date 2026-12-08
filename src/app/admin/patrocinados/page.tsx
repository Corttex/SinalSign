import Link from "next/link";
import { Globe, Plug } from "lucide-react";
import { requireAdmin } from "@/lib/adminSession";
import {
  getInternalPortalFunnelMetrics,
  getMarketingStoreForAdmin,
} from "@/lib/marketingStore";
import { SponsoredAdsManager } from "@/components/admin/SponsoredAdsManager";
import { MetaAdsLiveCenter } from "@/components/admin/MetaAdsLiveCenter";
import { GoogleAdsLiveCenter } from "@/components/admin/GoogleAdsLiveCenter";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";

export const dynamic = "force-dynamic";

export default async function AdminSponsoredAdsPage() {
  await requireAdmin();
  const store = getMarketingStoreForAdmin();
  const internalMetrics = await getInternalPortalFunnelMetrics();

  return (
    <div className="w-full py-1 sm:py-2 flex flex-col gap-6">
      <AdminPageHeader
        kicker="Sinal Sign OS • Tráfego Pago & Criativos"
        title="Gestor de Patrocinados"
        description="Crie peças patrocinadas (Reels, Feed, Status e Vídeo), gere legendas, títulos, comentários fixados, monte campanhas completas de Google Ads e sincronize pixels e métricas."
        actions={
          <>
            <Link
              href="/admin/integracoes"
              className="liquid-pill px-4 py-2.5 rounded-full text-xs font-medium text-white hover:border-[#303590]/50 flex items-center gap-1.5 transition-all shrink-0"
            >
              <Plug className="w-3.5 h-3.5 text-[#85BCD7]" />
              Integrações
            </Link>
            <Link
              href="/admin/seo"
              className="px-4 py-2.5 rounded-full bg-[#303590] hover:bg-[#1C205C] text-white text-xs font-semibold flex items-center gap-1.5 shadow-lg shadow-[#303590]/25 transition-all shrink-0"
            >
              <Globe className="w-3.5 h-3.5 text-[#85BCD7]" />
              SEO &amp; IA
            </Link>
          </>
        }
      />

      <MetaAdsLiveCenter />

      <GoogleAdsLiveCenter />

      <SponsoredAdsManager
        initialData={{
          ...store,
          internalMetrics,
        }}
      />
    </div>
  );
}
