"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/adminSession";

export async function markConversationRead(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (!id) return;
  await prisma.conversation.update({ where: { id }, data: { unreadCount: 0 } });
  revalidatePath("/admin/mensagens");
}

export async function markAllRead() {
  await requireAdmin();
  await prisma.conversation.updateMany({ data: { unreadCount: 0 } });
  revalidatePath("/admin/mensagens");
}

export async function deleteConversation(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (!id) return;
  await prisma.conversation.delete({ where: { id } });
  revalidatePath("/admin/mensagens");
}
