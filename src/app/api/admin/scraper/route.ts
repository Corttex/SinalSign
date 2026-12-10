import { NextRequest, NextResponse } from "next/server";
import { runAIAnalysis } from "@/lib/aiClients";
import { promises as fs } from "fs";
import path from "path";

const HISTORY_FILE = path.join(process.cwd(), "data", "scraper-history.json");
const PINNED_FILE = path.join(process.cwd(), "data", "scraper-pinned.json");

export interface ScraperLead {
  id?: string;
  tradeName: string;
  niche: string;
  region: string;
  phone: string;
  email?: string;
  whatsappValid: boolean;
  hasWebsite: boolean;
  googleRating: number;
  reviews: number;
  address?: string;
  closingProbability?: number;
  opportunityReason?: string;
  pinnedAt?: string;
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

async function readJsonArray<T>(filePath: string): Promise<T[]> {
  try {
    const raw = await fs.readFile(filePath, "utf-8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function writeHistory(entries: ScraperLogEntry[]) {
  await fs.mkdir(path.dirname(HISTORY_FILE), { recursive: true });
  const trimmed = entries.slice(0, 5);
  await fs.writeFile(HISTORY_FILE, JSON.stringify(trimmed, null, 2), "utf-8");
  return trimmed;
}

async function writePinned(leads: ScraperLead[]) {
  await fs.mkdir(path.dirname(PINNED_FILE), { recursive: true });
  await fs.writeFile(PINNED_FILE, JSON.stringify(leads, null, 2), "utf-8");
  return leads;
}

function getLeadKey(lead: ScraperLead): string {
  return `${lead.tradeName || ""}|${lead.region || ""}`.toLowerCase().trim();
}

export async function GET() {
  const [history, pinned] = await Promise.all([
    readJsonArray<ScraperLogEntry>(HISTORY_FILE),
    readJsonArray<ScraperLead>(PINNED_FILE),
  ]);
  return NextResponse.json({ history, pinned });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    // Ação de fixar / desfixar lead na lista persistente
    if (body.action === "TOGGLE_PIN" && body.lead) {
      const lead = body.lead as ScraperLead;
      const existing = await readJsonArray<ScraperLead>(PINNED_FILE);
      const key = getLeadKey(lead);
      const alreadyPinned = existing.some((item) => getLeadKey(item) === key);

      const updated = alreadyPinned
        ? existing.filter((item) => getLeadKey(item) !== key)
        : [{ ...lead, pinnedAt: new Date().toISOString() }, ...existing];

      await writePinned(updated);
      return NextResponse.json({ pinned: updated, isPinned: !alreadyPinned });
    }

    const { theme, region, maxResults = 5 } = body;
    if (!theme || !region) {
      return NextResponse.json(
        { error: "Informe 'theme' e 'region'." },
        { status: 400 }
      );
    }

    // Limite máximo rígido de 5 leads por pesquisa
    const limit = Math.min(Math.max(Number(maxResults) || 5, 1), 5);

    const prompt = `Você é um especialista sênior em prospecção B2B local no Distrito Federal (Brasília - DF).
Gere uma lista em JSON puro (apenas o array JSON, sem markdown, sem crases) com exatamente ${limit} estabelecimentos comerciais reais ou altamente qualificados do nicho "${theme}" localizados em "${region} - DF" com alto potencial para contratar fachada em ACM, letra caixa 3D ou letreiro luminoso.

Cada objeto do array deve ter exatamente estas chaves:
- "tradeName": string (nome comercial do estabelecimento em ${region} - DF)
- "niche": "${theme}"
- "region": "${region} - DF"
- "address": string (endereço comercial completo em ${region}, Brasília - DF)
- "phone": string (telefone/WhatsApp no formato 55619XXXXXXXX)
- "email": string (e-mail comercial realista de contato)
- "whatsappValid": boolean
- "hasWebsite": boolean
- "googleRating": number (entre 4.1 e 5.0)
- "reviews": number (entre 3 e 45)
- "closingProbability": number (inteiro entre 60 e 96 representando o % estimado de fechar material de fachada/comunicação visual)
- "opportunityReason": string (motivo objetivo em até 10 palavras, ex: "Fachada antiga sem letra caixa iluminada")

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
        leads = parsed.slice(0, 5);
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

    const existing = await readJsonArray<ScraperLogEntry>(HISTORY_FILE);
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
