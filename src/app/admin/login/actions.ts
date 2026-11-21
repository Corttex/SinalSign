"use server";

import bcrypt from "bcryptjs";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import {
  SESSION_COOKIE,
  SESSION_MAX_AGE_SECONDS,
  createSessionToken,
} from "@/lib/auth";

// Anti força-bruta simples em memória: 5 falhas / 15 min por IP+usuário
const attempts = new Map<string, { count: number; resetAt: number }>();
const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000;

// Hash descartável para igualar o tempo de resposta quando o usuário não existe
const DUMMY_HASH = bcrypt.hashSync("dummy-timing-equalizer", 10);

export interface LoginState {
  error?: string;
}

export async function loginAction(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const username = String(formData.get("username") ?? "").trim().toLowerCase().slice(0, 64);
  const password = String(formData.get("password") ?? "").slice(0, 200);

  if (!username || !password) return { error: "Informe usuário e senha." };

  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const key = `${ip}:${username}`;
  const now = Date.now();
  const entry = attempts.get(key);
  if (entry && entry.resetAt > now && entry.count >= MAX_ATTEMPTS) {
    return { error: "Muitas tentativas. Aguarde 15 minutos." };
  }

  let user: { id: string; username: string | null; passwordHash: string } | null = null;
  const bootUser = (process.env.ADMIN_BOOTSTRAP_USERNAME || "").trim().toLowerCase();
  const bootHash = (process.env.ADMIN_BOOTSTRAP_HASH || "").trim();

  try {
    user = await prisma.user.findUnique({ where: { username } });
    // Se o usuário de bootstrap ainda não existir no banco e o Postgres estiver ativo, sincroniza o hash
    if (!user && bootUser && bootHash && username === bootUser) {
      user = await prisma.user.upsert({
        where: { username: bootUser },
        update: { passwordHash: bootHash, role: "ADMIN" },
        create: {
          username: bootUser,
          name: "Administrador Master",
          passwordHash: bootHash,
          role: "ADMIN",
        },
      });
    }
  } catch (err) {
    console.warn("[Login DB Offline - Usando hash criptográfico de bootstrap]:", err);
    if (bootUser && bootHash && username === bootUser) {
      user = {
        id: "bootstrap-master",
        username: bootUser,
        passwordHash: bootHash,
      };
    } else {
      return { error: "Banco de dados indisponível no momento." };
    }
  }

  const ok = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);
  if (!user || !ok) {
    const current = entry && entry.resetAt > now ? entry : { count: 0, resetAt: now + WINDOW_MS };
    current.count += 1;
    attempts.set(key, current);
    return { error: "Usuário ou senha inválidos." };
  }

  attempts.delete(key);
  const token = await createSessionToken(user.id, user.username ?? username);
  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });

  redirect("/admin");
}

export async function logoutAction() {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
  redirect("/admin/login");
}
