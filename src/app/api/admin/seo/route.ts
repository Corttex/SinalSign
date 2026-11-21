import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/auth";
import { generateJsonWithAdminAi } from "@/lib/aiProvider";
import {
  calculatePageSeoScore,
  getSeoStore,
  PageSeoEntry,
  updateGlobalSeoSettings,
  updatePageSeoEntry,
} from "@/lib/seoStore";
import { getDecryptedIntegrations } from "@/lib/marketingStore";

async function checkAdmin() {
  const store = await cookies();
  return verifySessionToken(store.get(SESSION_COOKIE)?.value);
}

export async function GET() {
  const session = await checkAdmin();
  if (!session) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  const store = getSeoStore();
  const pagesList = Object.values(store.pages).map((p) => ({
    ...p,
    audit: calculatePageSeoScore(p),
  }));

  return NextResponse.json({
    success: true,
    global: store.global,
    pages: pagesList,
    hasGeminiKey: Boolean(getDecryptedIntegrations().geminiApiKey),
  });
}

export async function POST(request: Request) {
  const session = await checkAdmin();
  if (!session) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const action = String(body.action || "");

    if (action === "UPDATE_GLOBAL_SEO") {
      const updatedGlobal = updateGlobalSeoSettings(body.payload || {});
      try {
        revalidatePath("/", "layout");
        revalidatePath("/sitemap.xml");
      } catch {}
      return NextResponse.json({
        success: true,
        global: updatedGlobal,
      });
    }

    if (action === "UPDATE_PAGE_SEO") {
      const slugPath = String(body.slugPath || "/");
      const updatedPage = updatePageSeoEntry(slugPath, body.payload || {});
      const audit = calculatePageSeoScore(updatedPage);
      try {
        revalidatePath(slugPath);
        revalidatePath("/", "layout");
        revalidatePath("/sitemap.xml");
      } catch {}
      return NextResponse.json({
        success: true,
        page: { ...updatedPage, audit },
      });
    }

    if (action === "ANALYZE_PAGE_AI") {
      const entry = body.entry as PageSeoEntry;
      const store = getSeoStore();
      const audit = calculatePageSeoScore(entry);

      const prompt = `Você é um Especialista Sênior em SEO Técnico Local (Google Search, Google Meu Negócio e GEO/AI Search para ChatGPT, Gemini e Perplexity) em Brasília - DF.
Analise os dados atuais desta página da empresa Sinal Sign Impressão Digital LTDA (Sede: Área ADE 600 / Q 601, Conjunto 7, Lote 22 - Recanto das Emas, Brasília - DF, WhatsApp (61) 98485-3485):
- URL / Slug: ${entry.slugPath}
- Categoria: ${entry.category}
- Meta Title atual (${entry.metaTitle.length} chars): ${entry.metaTitle}
- Meta Description atual (${entry.metaDescription.length} chars): ${entry.metaDescription}
- H1 atual: ${entry.h1Title}
- Subtítulo atual: ${entry.subtitle}
- Palavra-chave foco: ${entry.primaryKeyword}
- Palavras-chave atuais: ${(entry.keywords || []).join(", ")}

Regras:
1. NUNCA inclua preços em R$/m² nos títulos ou descrições (foco em fabricação própria no DF, medição técnica in loco, acabamento industrial laser/CNC e orçamento rápido via WhatsApp).
2. Meta Titles sugeridos devem ter entre 48 e 62 caracteres.
3. Meta Descriptions sugeridas devem ter entre 130 e 158 caracteres.

Retorne um JSON estrito neste formato:
{
  "diagnosisSummary": "Diagnóstico direto em 2 a 3 frases sobre o que melhorar nesta página para chegar ao Top 1 orgânico no DF e ser citado pelas IAs",
  "suggestedTitles": ["Opção 1 (Foco Conversão B2B DF)", "Opção 2 (Foco Fábrica Própria Brasília)", "Opção 3 (Foco Engenharia & Especialidade)"],
  "suggestedDescriptions": ["Descrição 1 (135-158 chars com prova técnica + CTA)", "Descrição 2 (135-158 chars com cobertura DF + WhatsApp)"],
  "suggestedH1": "H1 forte, claro e semântico com a palavra-chave principal e localização",
  "suggestedSubtitle": "Subtítulo técnico persuasivo destacando parque fabril próprio no DF, materiais e instalação NR-35",
  "suggestedKeywords": ["8 palavras-chave de alta intenção comercial em Brasília/DF"],
  "suggestedFaqQuestion": "Uma pergunta estratégica frequente de cliente B2B no DF sobre este serviço",
  "suggestedFaqAnswer": "Resposta técnica completa e objetiva citando materiais homologados, sol de Brasília e medição in loco gratuita"
}`;

      const aiRes = await generateJsonWithAdminAi(prompt);
      if (aiRes.success && aiRes.data) {
        return NextResponse.json({
          success: true,
          usedGemini: true,
          providerUsed: aiRes.providerUsed,
          modelUsed: aiRes.modelUsed,
          audit,
          suggestions: aiRes.data,
        });
      }

      const suggestions = buildSpecialistSeoSuggestions(entry, store.global.siteName);
      return NextResponse.json({
        success: true,
        usedGemini: false,
        providerUsed: "SPECIALIST_FALLBACK",
        audit,
        suggestions,
      });
    }

    return NextResponse.json({ error: "Ação inválida" }, { status: 400 });
  } catch (error) {
    console.error("[Admin SEO API Error]:", error);
    return NextResponse.json({ error: "Erro ao processar SEO" }, { status: 500 });
  }
}

function buildSpecialistSeoSuggestions(entry: PageSeoEntry, siteName: string) {
  const kw = entry.primaryKeyword || "Comunicação Visual em Brasília";
  const hasDf = /bras[ií]lia|\bdf\b/i.test(kw);
  const kwWithGeo = hasDf ? kw : `${kw} em Brasília (DF)`;
  const shortKw = kw.replace(/\s+em\s+Bras[ií]lia.*$/i, "").replace(/\s*\(DF\)/i, "").trim();

  return {
    diagnosisSummary: `A página ${entry.slugPath} foca em "${kw}". Para maximizar o CTR orgânico no Google e a citação por IAs (ChatGPT, Gemini e Perplexity), mantenha o Meta Title entre 50 e 62 caracteres combinando "${shortKw} + Brasília/DF + Fábrica Própria", destaque materiais homologados (ACM PVDF, Inox 304, Acrílico Laser, LED IP68) na Meta Description e adicione uma FAQ técnica de fundo de funil.`,
    suggestedTitles: [
      `${shortKw} em Brasília (DF) | Fábrica Própria — Sinal Sign`.slice(0, 64),
      `${shortKw} no DF | Medição In Loco & Instalação — Sinal Sign`.slice(0, 64),
      `${shortKw} em Brasília | Corte Laser, CNC & ACM — Sinal Sign`.slice(0, 64),
    ],
    suggestedDescriptions: [
      `Fabricação própria de ${shortKw} em Brasília e DF. Corte a laser, CNC Router, materiais resistentes ao sol e medição in loco gratuita. Peça orçamento!`.slice(
        0,
        158
      ),
      `Projeto e instalação de ${shortKw} no Distrito Federal com equipe própria NR-35 e acabamento industrial sem intermediários. Fale no WhatsApp (61) 98485-3485!`.slice(
        0,
        158
      ),
    ],
    suggestedH1: `${kwWithGeo} — Fabricação Própria & Instalação Técnica`,
    suggestedSubtitle: `Projetos executivos de ${shortKw.toLowerCase()} produzidos 100% no parque industrial da Sinal Sign no DF, com usinagem CNC, corte a laser milimétrico e medição técnica in loco sem compromisso.`,
    suggestedKeywords: [
      `${shortKw.toLowerCase()} brasilia`,
      `${shortKw.toLowerCase()} df`,
      `empresa de ${shortKw.toLowerCase()} brasilia`,
      `fabricante de ${shortKw.toLowerCase()} df`,
      `${shortKw.toLowerCase()} aguas claras`,
      `${shortKw.toLowerCase()} asa sul asa norte`,
      `orcamento ${shortKw.toLowerCase()} brasilia`,
      "comunicacao visual brasilia sinal sign",
    ],
    suggestedFaqQuestion: `Como funciona a medição técnica e o orçamento de ${shortKw} em Brasília?`,
    suggestedFaqAnswer: `A Sinal Sign realiza o atendimento direto da nossa fábrica no DF (ADE 600 / Q 601 - Recanto das Emas). Você envia seu briefing pelo simulador ou WhatsApp (61) 98485-3485, nossa equipe agenda a medição técnica in loco com trena a laser no seu ponto comercial em qualquer região do DF e elabora a proposta executiva sob medida.`,
  };
}
