import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/adminSession";
import { logoutAction } from "@/app/admin/login/actions";
import Link from "next/link";
import { Suspense } from "react";
import {
  MessageSquare,
  LogOut,
  Megaphone,
  Globe,
  Sparkles,
  Search,
} from "lucide-react";
import AdminDashboardClient from "@/components/admin/AdminDashboardClient";

async function DashboardContent() {
  // Coleta dados das entidades
  let totalClients = 0;
  let totalProposals = 0;
  let quotingClients = 0;
  let recentLeads: any[] = [];
  let recentProposals: any[] = [];

  try {
    totalClients = await prisma.client.count();
    totalProposals = await prisma.commercialProposal.count();
    quotingClients = await prisma.client.count({
      where: { stage: "QUOTING" },
    });
    recentLeads = await prisma.client.findMany({
      take: 6,
      orderBy: { createdAt: "desc" },
    });
    recentProposals = await prisma.commercialProposal.findMany({
      take: 5,
      orderBy: { createdAt: "desc" },
      include: { client: true },
    });
  } catch (err) {
    console.error("[Admin Dashboard Query Warning]:", err);
  }

  return (
    <AdminDashboardClient
      totalClients={totalClients}
      quotingClients={quotingClients}
      totalProposals={totalProposals}
      recentLeads={recentLeads.map((l) => ({
        id: l.id,
        name: l.name,
        whatsapp: l.whatsapp,
        cityRegion: l.cityRegion,
        stage: l.stage,
      }))}
      recentProposals={recentProposals.map((p) => ({
        id: p.id,
        title: p.title,
        publicToken: p.publicToken,
        totalAmount: Number(p.totalAmount),
        clientName: p.client?.name || "Cliente",
      }))}
    />
  );
}

export default async function AdminDashboardPage() {
  await requireAdmin();
  return (
    <div className="w-full min-h-screen p-6 md:p-10 max-w-7xl mx-auto flex flex-col gap-8">
      {/* Topo do Painel — LiquidGlass */}
      <div className="rounded-3xl bg-white/[0.05] backdrop-blur-2xl border border-white/15 shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_16px_40px_rgba(0,0,0,0.35)] p-5 sm:p-6 flex flex-col gap-5">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.06] border border-white/15 text-[11px] text-[#D4AF37] font-mono mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            PAINEL INTERNO DE ENGENHARIA &amp; VENDAS
          </div>
          <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-white tracking-tight font-heading whitespace-nowrap overflow-x-auto">
            Sinal Sign OS — Controle Operacional
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/admin/integracoes"
            className="px-3.5 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 text-white text-xs font-medium flex items-center gap-2 backdrop-blur-md transition-all"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
            Integrações
          </Link>
          <Link
            href="/admin/seo"
            className="px-3.5 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 text-white text-xs font-medium flex items-center gap-2 backdrop-blur-md transition-all"
          >
            <Globe className="w-3.5 h-3.5 text-sky-400" />
            SEO &amp; IA
          </Link>
          <Link
            href="/admin/patrocinados"
            className="px-3.5 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 text-white text-xs font-medium flex items-center gap-2 backdrop-blur-md transition-all"
          >
            <Megaphone className="w-3.5 h-3.5 text-fuchsia-400" />
            Patrocinados
          </Link>
          <Link
            href="/admin/mensagens"
            className="px-3.5 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 text-white text-xs font-medium flex items-center gap-2 backdrop-blur-md transition-all"
          >
            <MessageSquare className="w-3.5 h-3.5 text-emerald-400" />
            Mensagens
          </Link>
          <Link
            href="/admin/scraper"
            className="px-3.5 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 text-white text-xs font-medium flex items-center gap-2 backdrop-blur-md transition-all"
          >
            <Search className="w-3.5 h-3.5 text-[#D4AF37]" />
            Scraper B2B
          </Link>
          <form action={logoutAction}>
            <button className="px-3.5 py-2 rounded-xl bg-white/[0.04] hover:bg-red-500/20 border border-white/10 hover:border-red-500/30 text-xs font-mono text-neutral-300 hover:text-red-200 flex items-center gap-1.5 transition-all">
              <LogOut className="w-3.5 h-3.5" />
              Sair
            </button>
          </form>
        </div>
      </div>

      <Suspense
        fallback={
          <div className="p-12 text-center text-neutral-400 font-mono text-xs">
            Carregando métricas do banco de dados...
          </div>
        }
      >
        <DashboardContent />
      </Suspense>
    </div>
  );
}

