import Link from "next/link";
import { Suspense } from "react";
import { ArrowLeft, Bot, CheckCheck, MessageSquare, Trash2, User } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/adminSession";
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
      <div className="liquid-glass p-6 text-sm text-rose-300">
        Não foi possível ler o banco de dados. Verifique a conexão (DATABASE_URL) e rode a migração.
      </div>
    );
  }

  if (conversations.length === 0) {
    return (
      <div className="liquid-glass p-10 text-center text-sm text-neutral-400">
        Nenhuma conversa recebida ainda.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {conversations.map((c) => (
        <details key={c.id} className="liquid-glass group" open={c.unreadCount > 0}>
          <summary className="list-none cursor-pointer p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-base font-semibold text-white truncate">
                {c.clientName || "Visitante anônimo"}
                {c.unreadCount > 0 && (
                  <span className="ml-2 text-xs font-mono px-2 py-0.5 rounded-full bg-[#E06196]/20 border border-[#E06196]/40 text-[#E06196]">
                    {c.unreadCount} nova(s)
                  </span>
                )}
              </div>
              <div className="text-sm text-neutral-400">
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
                  className={`max-w-[85%] rounded-xl px-3.5 py-2.5 text-sm whitespace-pre-wrap break-words ${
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

            <div className="flex flex-wrap gap-3 pt-2">
              <form action={markConversationRead}>
                <input type="hidden" name="id" value={c.id} />
                <button className="liquid-pill px-3.5 py-2 rounded-lg text-sm text-white flex items-center gap-1.5">
                  <CheckCheck className="w-4 h-4 text-emerald-400" /> Marcar como lida
                </button>
              </form>
              <form action={deleteConversation}>
                <input type="hidden" name="id" value={c.id} />
                <button className="liquid-pill px-3.5 py-2 rounded-lg text-sm text-rose-300 flex items-center gap-1.5">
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
    <div className="w-full min-h-screen p-4 sm:p-6 md:p-10 max-w-4xl mx-auto flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/10">
        <div>
          <Link href="/admin" className="text-sm text-[#85BCD7] flex items-center gap-1.5 mb-2">
            <ArrowLeft className="w-4 h-4" /> Painel
          </Link>
          <h1 className="text-2xl font-bold text-white font-heading flex items-center gap-2">
            <MessageSquare className="w-6 h-6 text-[#85BCD7]" /> Caixa de Mensagens
          </h1>
        </div>
        <form action={markAllRead}>
          <button className="liquid-pill px-4 py-2 rounded-xl text-sm text-white flex items-center gap-2">
            <CheckCheck className="w-4 h-4 text-emerald-400" /> Marcar todas como lidas
          </button>
        </form>
      </div>

      <Suspense fallback={<div className="p-8 text-center text-sm text-neutral-400">Carregando…</div>}>
        <Inbox />
      </Suspense>
    </div>
  );
}
