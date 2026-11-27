import { NextRequest, NextResponse } from "next/server";
import { runAIAnalysis, AIProvider } from "@/lib/aiClients";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { prompt, provider, systemPrompt } = body as {
      prompt?: string;
      provider?: AIProvider;
      systemPrompt?: string;
    };

    if (!prompt || typeof prompt !== "string") {
      return NextResponse.json(
        { error: "Campo 'prompt' é obrigatório." },
        { status: 400 }
      );
    }

    const result = await runAIAnalysis(prompt, {
      preferredProvider: provider,
      systemPrompt:
        systemPrompt ||
        "Você é um especialista sênior em SEO local, Google Ads, Meta Ads e conversão de sites para empresas de comunicação visual em Brasília/DF (SinalSign). Responda em português do Brasil de forma objetiva e acionável.",
    });

    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Erro ao processar análise de IA." },
      { status: 500 }
    );
  }
}
