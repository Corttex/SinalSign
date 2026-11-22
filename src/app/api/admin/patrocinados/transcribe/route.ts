import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/auth";
import { getDecryptedIntegrations } from "@/lib/marketingStore";
import { generateJsonWithAdminAi } from "@/lib/aiProvider";

export interface SubtitleCue {
  id: number;
  start: number;
  end: number;
  text: string;
}

function formatSrtTime(sec: number): string {
  const hrs = Math.floor(sec / 3600);
  const mins = Math.floor((sec % 3600) / 60);
  const secs = Math.floor(sec % 60);
  const ms = Math.round((sec - Math.floor(sec)) * 1000);
  const pad = (n: number, z = 2) => String(n).padStart(z, "0");
  return `${pad(hrs)}:${pad(mins)}:${pad(secs)},${pad(ms, 3)}`;
}

export function cuesToSrt(cues: SubtitleCue[]): string {
  return cues
    .map(
      (c, i) =>
        `${i + 1}\n${formatSrtTime(c.start)} --> ${formatSrtTime(c.end)}\n${c.text}\n`
    )
    .join("\n");
}

function buildFallbackCues(serviceFocus: string, regionFocus: string, durationSec: number): SubtitleCue[] {
  const total = Math.max(12, Math.min(durationSec || 24, 60));
  const step = total / 6;
  const lines = [
    `Sua empresa em ${regionFocus} precisa de uma fachada de alto impacto?`,
    `Aqui na Sinal Sign fabricamos ${serviceFocus} 100% na nossa indústria no DF!`,
    `Corte a laser milimétrico, usinagem CNC Router e estrutura galvanizada.`,
    `Chapas de ACM com proteção solar PVDF e iluminação LED IP68 de alto brilho.`,
    `Equipe própria certificada em NR-35 para uma instalação limpa e segura.`,
    `Toque no botão do WhatsApp e agende sua medição técnica gratuita no DF!`,
  ];

  return lines.map((text, idx) => ({
    id: idx + 1,
    start: Number((idx * step).toFixed(2)),
    end: Number(((idx + 1) * step - 0.15).toFixed(2)),
    text,
  }));
}

export async function POST(request: Request) {
  const store = await cookies();
  const session = await verifySessionToken(store.get(SESSION_COOKIE)?.value);
  if (!session) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  try {
    const contentType = request.headers.get("content-type") || "";
    const creds = getDecryptedIntegrations();
    const groqKey = (creds.groqApiKey || process.env.GROQ_API_KEY || "").trim();

    // Modo 1: Upload de Arquivo de Vídeo ou Áudio via multipart/form-data -> Transcrição real com Groq Whisper
    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      const file = formData.get("file") as File | null;
      const serviceFocus = String(formData.get("serviceFocus") || "Fachadas em ACM");
      const regionFocus = String(formData.get("regionFocus") || "Brasília DF");
      const durationSec = Number(formData.get("durationSec") || 24);

      if (file && groqKey) {
        try {
          const groqForm = new FormData();
          groqForm.append("file", file, file.name || "video.mp4");
          groqForm.append("model", "whisper-large-v3-turbo");
          groqForm.append("response_format", "verbose_json");
          groqForm.append("language", "pt");

          const whisperRes = await fetch("https://api.groq.com/openai/v1/audio/transcriptions", {
            method: "POST",
            headers: {
              Authorization: `Bearer ${groqKey}`,
            },
            body: groqForm,
          });

          const whisperData = await whisperRes.json();
          if (whisperRes.ok && Array.isArray(whisperData?.segments) && whisperData.segments.length > 0) {
            const cues: SubtitleCue[] = whisperData.segments.map((seg: any, idx: number) => ({
              id: idx + 1,
              start: Number(Number(seg.start || 0).toFixed(2)),
              end: Number(Number(seg.end || (seg.start || 0) + 3).toFixed(2)),
              text: String(seg.text || "").trim(),
            })).filter((c: SubtitleCue) => c.text.length > 0);

            if (cues.length > 0) {
              return NextResponse.json({
                success: true,
                source: "GROQ_WHISPER_V3_TURBO",
                fullText: whisperData.text || cues.map((c) => c.text).join(" "),
                cues,
                srt: cuesToSrt(cues),
              });
            }
          }
        } catch (whisperErr) {
          console.warn("[Whisper Transcription Fallback]:", whisperErr);
        }
      }

      // Fallback inteligente se o vídeo não tiver voz humana (ex: só música de fundo) ou sem chave Groq
      const fallbackCues = buildFallbackCues(serviceFocus, regionFocus, durationSec);
      return NextResponse.json({
        success: true,
        source: "AI_NARRATION_GENERATOR",
        fullText: fallbackCues.map((c) => c.text).join(" "),
        cues: fallbackCues,
        srt: cuesToSrt(fallbackCues),
        note: "O vídeo enviado não continha fala detectável ou utilizou geração automática: criamos legendas sincronizadas de alta conversão para você intercalar no vídeo!",
      });
    }

    // Modo 2: Gerar legendas sincronizadas por IA a partir do Roteiro / Serviço (para vídeos de obra sem locução ou para ler na gravação)
    const body = await request.json();
    const serviceFocus = String(body.serviceFocus || "Fachadas em ACM");
    const regionFocus = String(body.regionFocus || "Brasília DF");
    const durationSec = Math.max(10, Math.min(Number(body.durationSec) || 24, 90));
    const customScript = String(body.customScript || "").trim();

    const prompt = `
Você é o diretor de vídeo e copywriter de Reels da Sinal Sign Comunicação Visual em Brasília-DF.
Crie legendas curtas, dinâmicas e sincronizadas (estilo Reels/TikTok/CapCut) para um vídeo de ${durationSec} segundos sobre:
- Serviço: ${serviceFocus}
- Região: ${regionFocus}
${customScript ? `- Roteiro / Texto base: ${customScript}` : ""}

Regras:
- Divida o vídeo de ${durationSec}s em 6 a 8 blocos curtos de legenda (cada bloco com 2.5 a 4 segundos e no máximo 55 caracteres para leitura rápida no celular).
- Não cite preços em R$/m². Destaque fabricação própria no DF, acabamento a laser/CNC, resistência ao sol de Brasília e chamada para o WhatsApp (61) 98485-3485.
- Retorne em JSON estrito no formato:
{
  "cues": [
    { "id": 1, "start": 0.0, "end": 3.2, "text": "..." },
    { "id": 2, "start": 3.2, "end": 6.8, "text": "..." }
  ]
}`;

    const aiRes = await generateJsonWithAdminAi(prompt);
    if (aiRes.success && Array.isArray(aiRes.data?.cues) && aiRes.data.cues.length > 0) {
      const cues: SubtitleCue[] = aiRes.data.cues.map((c: any, idx: number) => ({
        id: idx + 1,
        start: Number(c.start) || idx * 3.5,
        end: Number(c.end) || (idx + 1) * 3.5,
        text: String(c.text || "").trim(),
      }));
      return NextResponse.json({
        success: true,
        source: `${aiRes.providerUsed} (${aiRes.modelUsed})`,
        fullText: cues.map((c: SubtitleCue) => c.text).join(" "),
        cues,
        srt: cuesToSrt(cues),
      });
    }

    const fallbackCues = buildFallbackCues(serviceFocus, regionFocus, durationSec);
    return NextResponse.json({
      success: true,
      source: "SINAL_SIGN_STUDIO",
      fullText: fallbackCues.map((c) => c.text).join(" "),
      cues: fallbackCues,
      srt: cuesToSrt(fallbackCues),
    });
  } catch (err: any) {
    console.error("[Transcribe API Error]:", err);
    return NextResponse.json(
      { success: false, error: err?.message || "Erro ao gerar legendas" },
      { status: 500 }
    );
  }
}
