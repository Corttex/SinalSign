import { ScraperControl } from "@/components/admin/ScraperControl";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { ShieldCheck } from "lucide-react";

export default function ScraperAdminPage() {
  return (
    <div className="w-full py-1 sm:py-2 flex flex-col gap-6">
      <AdminPageHeader
        kicker="Sinal Sign OS • Prospecção B2B"
        title="Lead Hunter B2B"
        description="Prospecção automatizada de leads comerciais por nicho e região administrativa do Distrito Federal."
        badge={
          <div className="inline-flex items-center gap-2 text-xs font-sans font-medium text-emerald-400 liquid-pill px-3.5 py-2 rounded-full w-fit">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>Extração Segura via Stealth Chromium</span>
          </div>
        }
      />

      <ScraperControl />
    </div>
  );
}
