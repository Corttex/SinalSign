import { NextRequest, NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";

const ALLOWED_ENV_KEYS = new Set([
  "NEXT_PUBLIC_GA4_ID",
  "NEXT_PUBLIC_GTM_ID",
  "NEXT_PUBLIC_GOOGLE_ADS_ID",
  "NEXT_PUBLIC_META_PIXEL_ID",
  "META_AD_ACCOUNT_ID",
  "GOOGLE_ADS_CUSTOMER_ID",
  "GOOGLE_REVIEW_URL",
]);

export async function POST(req: NextRequest) {
  try {
    const { key, value } = (await req.json()) as { key?: string; value?: string };
    if (!key || !ALLOWED_ENV_KEYS.has(key)) {
      return NextResponse.json(
        { error: "Chave não permitida para gravação automática no .env." },
        { status: 400 }
      );
    }

    const cleanVal = String(value || "").trim().replace(/[\r\n]/g, "");
    const envPath = path.join(process.cwd(), ".env");
    let content = "";
    try {
      content = await fs.readFile(envPath, "utf-8");
    } catch {
      content = "";
    }

    const regex = new RegExp(`^${key}=.*$`, "m");
    if (regex.test(content)) {
      content = content.replace(regex, `${key}=${cleanVal}`);
    } else {
      content = content.trimEnd() + `\n${key}=${cleanVal}\n`;
    }

    await fs.writeFile(envPath, content, "utf-8");
    return NextResponse.json({ ok: true, key, value: cleanVal });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Erro ao salvar no .env" },
      { status: 500 }
    );
  }
}
