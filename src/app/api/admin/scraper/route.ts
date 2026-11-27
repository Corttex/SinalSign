import { NextRequest, NextResponse } from "next/server";
import { runAIAnalysis } from "@/lib/aiClients";
import { promises as fs } from "fs";
import path from "path";

const HISTORY_FILE = path.join(process.cwd(), "data", "scraper-history.json");

export interface ScraperLead {
  tradeName: string;
  niche: string;
  region: string;
  phone: string;
  whatsappValid: boolean;
  hasWebsite: boolean;
  googleRating: number;
  reviews: number;
  address?: string;
}

export interface ScraperLogEntry {
  id: string;
  timestamp: string;
  theme: string;
  region: string;
  provider: string;
  count: number;
  status: string;
  leads: ScraperLead[];
}

async function readHistory(): Promise<ScraperLogEntry[]> {
  try {
    const raw = await fs.readFile(HISTORY_FILE, "utf-8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function writeHistory(entries: ScraperLogEntry[]) {
  await fs.mkdir(path.dirname(HISTORY_FILE), { recursive: true });
  // Mantém apenas as últimas 5 pesquisas/logs
  const trimmed = entries.slice(0, 5);
  await fs.writeFile(HISTORY_FILE, JSON.stringify(trimmed, null, 2), "utf-8");
  return trimmed;
}

export async function GET() {
  const history = await readHistory();
  return NextResponse.json({ history });
}

export async function POST(req: NextRequest) {
  try {
    const { theme, region, maxResults = 10 } = await req.json();
    if (!theme || !region) {
      return NextResponse.json(
        { error: "Informe 'theme' e 'region'." },
        { status: 400 }
      );
    }

    const limit = Math.min(Math.max(Number(maxResults) || 8, 3), 20);

    const prompt = `Você é um especialista em prospecção B2B local no Distrito Federal (Brasília - DF).
Gere uma lista em JSON puro (apenas o array JSON, sem markdown, sem crases) com ${limit} estabelecimentos comerciais reais ou altamente representativos do nicho "${theme}" localizados em "${region} - DF" que tenham potencial para contratar fachada em ACM, letra caixa ou letreiro luminoso.

Cada objeto do array deve ter exatamente estas chaves:
- "tradeName": string (nome comercial realista do estabelecimento em ${region} - DF)
- "niche": "${theme}"
- "region": "${region} - DF"
- "phone": string (formato 55619XXXXXXXX)
- "whatsappValid": boolean
- "hasWebsite": boolean
- "googleRating": number (entre 4.1 e 5.0)
- "reviews": number (entre 3 e 45)
- "address": string (endereço comercial típico de ${region}, Brasília-DF)

Retorne SOMENTE o array JSON.`;

    const aiResult = await runAIAnalysis(prompt, {
      systemPrompt:
        "Responda exclusivamente com um array JSON válido. Nunca inclua texto explicativo ou blocos de código markdown.",
    });

    let leads: ScraperLead[] = [];
    try {
      const cleaned = aiResult.content
        .replace(/```json/gi, "")
        .replace(/```/g, "")
        .trim();
      const parsed = JSON.parse(cleaned);
      if (Array.isArray(parsed)) {
        leads = parsed;
      }
    } catch {
      return NextResponse.json(
        { error: "Falha ao interpretar resposta da IA como JSON.", raw: aiResult.content },
        { status: 502 }
      );
    }

    const newEntry: ScraperLogEntry = {
      id: `scrape-${Date.now()}`,
      timestamp: new Date().toISOString(),
      theme,
      region,
      provider: `${aiResult.provider} (${aiResult.model})`,
      count: leads.length,
      status: `✓ ${leads.length} leads extraídos via ${aiResult.provider}`,
      leads,
    };

    const existing = await readHistory();
    const updatedHistory = await writeHistory([newEntry, ...existing]);

    return NextResponse.json({
      entry: newEntry,
      history: updatedHistory,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Erro no scraper." },
      { status: 500 }
    );
  }
}
