import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/adminSession";
import { Suspense } from "react";
import AdminDashboardClient from "@/components/admin/AdminDashboardClient";

async function DashboardContent() {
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
    <div className="w-full py-1 sm:py-2 flex flex-col gap-6">
      <Suspense
        fallback={
          <div className="p-12 text-center text-neutral-400 font-sans text-xs liquid-glass rounded-3xl">
            Carregando métricas do banco de dados...
          </div>
        }
      >
        <DashboardContent />
      </Suspense>
    </div>
  );
}
