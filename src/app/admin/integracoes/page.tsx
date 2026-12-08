import Link from "next/link";
import { Globe, Megaphone } from "lucide-react";
import { requireAdmin } from "@/lib/adminSession";
import { getMarketingStoreForAdmin } from "@/lib/marketingStore";
import { IntegrationsWizard } from "@/components/admin/IntegrationsWizard";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";

export const dynamic = "force-dynamic";

export default async function AdminIntegrationsPage() {
  await requireAdmin();
  const store = getMarketingStoreForAdmin();

  return (
    <div className="w-full py-1 sm:py-2 flex flex-col gap-6">
      <AdminPageHeader
        kicker="Sinal Sign OS • APIs & Credenciais"
        title="Central de Integrações"
        description="Passo a passo com links diretos para configurar Google Cloud Developers (Projeto sinalsign-webpage • 1068098154989), Search Console, Google Ads, Meta for Developers (Pixel e CAPI), Webhooks e Chaves de Inteligência Artificial."
        actions={
          <>
            <Link
              href="/admin/patrocinados"
              className="liquid-pill px-4 py-2.5 rounded-full text-xs font-medium text-white hover:border-[#303590]/50 flex items-center gap-1.5 transition-all shrink-0"
            >
              <Megaphone className="w-3.5 h-3.5 text-[#D4AF37]" />
              Patrocinados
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

      <IntegrationsWizard initialIntegrations={store.integrations} />
    </div>
  );
}
