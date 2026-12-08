import { Suspense } from "react";
import { Bot, CheckCheck, Trash2, User } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/adminSession";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { deleteConversation, markAllRead, markConversationRead } from "./actions";

export const dynamic = "force-dynamic";

async function Inbox() {
  let conversations: Awaited<ReturnType<typeof loadConversations>> = [];
  let dbError = false;
  try {
    conversations = await loadConversations();
  } catch (err) {
    console.error("[Admin Inbox Error]:", err);
    dbError = true;
  }

  if (dbError) {
    return (
      <div className="liquid-glass rounded-3xl p-6 text-sm text-rose-400">
        Não foi possível ler o banco de dados. Verifique a conexão (DATABASE_URL) e rode a migração.
      </div>
    );
  }

  if (conversations.length === 0) {
    return (
      <div className="liquid-glass rounded-3xl p-10 text-center text-sm text-neutral-400">
        Nenhuma conversa recebida ainda.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {conversations.map((c) => (
        <details key={c.id} className="liquid-glass rounded-3xl group" open={c.unreadCount > 0}>
          <summary className="list-none cursor-pointer p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-base font-semibold text-white truncate">
                {c.clientName || "Visitante anônimo"}
                {c.unreadCount > 0 && (
                  <span className="ml-2 text-xs font-sans font-semibold tabular-nums px-2.5 py-0.5 rounded-full bg-[#E06196]/20 border border-[#E06196]/40 text-[#E06196]">
                    {c.unreadCount} nova(s)
                  </span>
                )}
              </div>
              <div className="text-xs sm:text-sm text-neutral-400 mt-0.5">
                {[c.niche, c.region].filter(Boolean).join(" • ") || "Sem contexto"} •{" "}
                {c._count.messages} msg •{" "}
                {c.updatedAt.toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" })}
              </div>
            </div>
          </summary>

          <div className="px-4 sm:px-5 pb-4 sm:pb-5 space-y-3 border-t border-white/10 pt-4">
            {c.messages.map((m) => (
              <div
                key={m.id}
                className={`flex gap-2.5 ${m.role === "user" ? "justify-end" : "justify-start"}`}
              >
                {m.role !== "user" && <Bot className="w-4 h-4 mt-1 text-[#85BCD7] shrink-0" />}
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm whitespace-pre-wrap break-words ${
                    m.role === "user"
                      ? "bg-[#303590]/40 border border-[#85BCD7]/30 text-white"
                      : "bg-white/5 border border-white/10 text-neutral-200"
                  }`}
                >
                  {m.content}
                </div>
                {m.role === "user" && <User className="w-4 h-4 mt-1 text-[#E06196] shrink-0" />}
              </div>
            ))}

            <div className="flex flex-wrap gap-2.5 pt-2">
              <form action={markConversationRead}>
                <input type="hidden" name="id" value={c.id} />
                <button className="liquid-pill px-4 py-2 rounded-full text-xs font-medium text-white flex items-center gap-1.5 cursor-pointer">
                  <CheckCheck className="w-4 h-4 text-emerald-400" /> Marcar como lida
                </button>
              </form>
              <form action={deleteConversation}>
                <input type="hidden" name="id" value={c.id} />
                <button className="liquid-pill px-4 py-2 rounded-full text-xs font-medium text-rose-400 flex items-center gap-1.5 cursor-pointer">
                  <Trash2 className="w-4 h-4" /> Excluir
                </button>
              </form>
            </div>
          </div>
        </details>
      ))}
    </div>
  );
}

function loadConversations() {
  return prisma.conversation.findMany({
    orderBy: { updatedAt: "desc" },
    take: 100,
    include: {
      messages: { orderBy: { createdAt: "asc" }, take: 200 },
      _count: { select: { messages: true } },
    },
  });
}

export default async function AdminMessagesPage() {
  await requireAdmin();

  return (
    <div className="w-full py-1 sm:py-2 flex flex-col gap-6">
      <AdminPageHeader
        kicker="Sinal Sign OS • Atendimento & Leads"
        title="Mensagens & Conversas"
        description="Histórico completo das conversas e leads recebidos pelo portal e atendimento inteligente."
        actions={
          <form action={markAllRead}>
            <button className="liquid-pill px-4 py-2.5 rounded-full text-xs font-medium text-white flex items-center gap-2 cursor-pointer">
              <CheckCheck className="w-4 h-4 text-emerald-400" />
              Marcar todas como lidas
            </button>
          </form>
        }
      />

      <Suspense
        fallback={
          <div className="liquid-glass rounded-3xl p-8 text-center text-sm text-neutral-400">
            Carregando conversas...
          </div>
        }
      >
        <Inbox />
      </Suspense>
    </div>
  );
}
