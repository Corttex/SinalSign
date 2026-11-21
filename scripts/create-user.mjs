// Cria/atualiza um usuário admin NO BANCO (senha vira hash bcrypt).
// Uso (a senha NÃO fica em arquivo; é lida do ambiente na hora):
//   $env:ADMIN_USERNAME="master"; $env:ADMIN_PASSWORD="..."; node scripts/create-user.mjs
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const username = (process.env.ADMIN_USERNAME || "").trim().toLowerCase();
const password = process.env.ADMIN_PASSWORD || "";
const name = process.env.ADMIN_NAME || username;

if (!username || !password) {
  console.error("Defina ADMIN_USERNAME e ADMIN_PASSWORD no ambiente.");
  process.exit(1);
}

const prisma = new PrismaClient();
try {
  const passwordHash = await bcrypt.hash(password, 12);
  const user = await prisma.user.upsert({
    where: { username },
    update: { passwordHash, name, role: "ADMIN" },
    create: { username, name, passwordHash, role: "ADMIN" },
  });
  console.log(`Usuário '${user.username}' (${user.role}) gravado no banco.`);
} finally {
  await prisma.$disconnect();
}
