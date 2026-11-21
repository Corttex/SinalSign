import { getDecryptedIntegrations } from "@/lib/marketingStore";

export interface AiCallResult {
  success: boolean;
  providerUsed: string;
  modelUsed: string;
  data: any;
  rawText?: string;
}

function extractFirstJsonObject(text: string): any {
  const cleaned = text
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```\s*$/i, "")
    .trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");
    if (start >= 0 && end > start) {
      return JSON.parse(cleaned.slice(start, end + 1));
    }
    throw new Error("Resposta da IA não continha JSON válido.");
  }
}

/**
 * Orquestrador Multi-LLM do Admin Sinal Sign.
 * Tenta na ordem configurada:
 * 1) Provedor preferido (Groq openai/gpt-oss-120b ou qwen/qwen3.8-27b, Gemini, OpenRouter, Anthropic)
 * 2) Demais chaves ativas configuradas no painel
 */
export async function generateJsonWithAdminAi(prompt: string): Promise<AiCallResult> {
  const creds = getDecryptedIntegrations();

  const tryGroq = async (): Promise<AiCallResult | null> => {
    const key = (creds.groqApiKey || "").trim();
    if (!key) return null;
    const models = [creds.preferredAiModel || "openai/gpt-oss-120b", "qwen/qwen3.8-27b", "openai/gpt-oss-20b"];
    for (const model of models) {
      if (!model.includes("gpt-oss") && !model.includes("qwen") && !model.includes("llama")) continue;
      try {
        const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${key}`,
          },
          body: JSON.stringify({
            model,
            messages: [
              {
                role: "system",
                content:
                  "Você é o motor agêntico sênior de Engenharia de Marketing, Tráfego Pago (Meta Ads e Google Ads) e SEO Técnico Local da Sinal Sign Comunicação Visual em Brasília - DF. Responda SEMPRE apenas com um objeto JSON válido, sem markdown ao redor.",
              },
              { role: "user", content: prompt },
            ],
            temperature: 0.45,
            max_tokens: 3200,
            response_format: { type: "json_object" },
          }),
        });
        if (res.ok) {
          const j = await res.json();
          const content = j?.choices?.[0]?.message?.content || "";
          const parsed = extractFirstJsonObject(content);
          return {
            success: true,
            providerUsed: "GROQ",
            modelUsed: model,
            data: parsed,
            rawText: content,
          };
        }
      } catch (e) {
        console.warn(`[Groq ${model} Attempt Failed]:`, e);
      }
    }
    return null;
  };

  const tryGemini = async (): Promise<AiCallResult | null> => {
    const key = (creds.geminiApiKey || "").trim();
    if (!key) return null;
    const modelsToTry = [
      "gemini-3.5-flash-lite",
      "gemini-2.5-flash-lite",
      "gemini-2.0-flash",
    ];
    for (const model of modelsToTry) {
      try {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
            key
          )}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [{ parts: [{ text: prompt }] }],
              generationConfig: {
                temperature: 0.45,
                responseMimeType: "application/json",
              },
            }),
          }
        );
        if (res.ok) {
          const j = await res.json();
          const content = j?.candidates?.[0]?.content?.parts?.[0]?.text || "";
          const parsed = extractFirstJsonObject(content);
          return {
            success: true,
            providerUsed: "GEMINI",
            modelUsed: model,
            data: parsed,
            rawText: content,
          };
        }
      } catch (e) {
        console.warn(`[Gemini Attempt Failed on ${model}]:`, e);
      }
    }
    return null;
  };

  const tryOpenRouter = async (): Promise<AiCallResult | null> => {
    const key = (creds.openrouterApiKey || "").trim();
    if (!key) return null;
    const modelsToTry = [
      "google/gemini-2.0-flash-001",
      "meta-llama/llama-3.3-70b-instruct:free",
      "qwen/qwen-2.5-72b-instruct",
    ];
    for (const model of modelsToTry) {
      try {
        const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${key}`,
          },
          body: JSON.stringify({
            model: model,
            messages: [
              {
                role: "system",
                content: "Responda estritamente com um objeto JSON válido.",
              },
              { role: "user", content: prompt },
            ],
            temperature: 0.45,
          }),
        });
        if (res.ok) {
          const j = await res.json();
          const content = j?.choices?.[0]?.message?.content || "";
          const parsed = extractFirstJsonObject(content);
          return {
            success: true,
            providerUsed: "OPENROUTER",
            modelUsed: model,
            data: parsed,
            rawText: content,
          };
        }
      } catch (e) {
        console.warn(`[OpenRouter Attempt Failed on ${model}]:`, e);
      }
    }
    return null;
  };

  const tryAnthropic = async (): Promise<AiCallResult | null> => {
    const key = (creds.anthropicApiKey || "").trim();
    if (!key) return null;
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": key,
          "anthropic-version": "2023-06-01",
        },
        body: JSON.stringify({
          model: "claude-3-5-sonnet-latest",
          max_tokens: 2500,
          messages: [
            {
              role: "user",
              content: `${prompt}\n\nIMPORTANTE: Retorne APENAS o JSON puro, começando com { e terminando com }.`,
            },
          ],
        }),
      });
      if (res.ok) {
        const j = await res.json();
        const content = j?.content?.[0]?.text || "";
        const parsed = extractFirstJsonObject(content);
        return {
          success: true,
          providerUsed: "ANTHROPIC",
          modelUsed: "claude-3-5-sonnet-latest",
          data: parsed,
          rawText: content,
        };
      }
    } catch (e) {
      console.warn("[Anthropic Attempt Failed]:", e);
    }
    return null;
  };

  const order =
    creds.preferredAiProvider === "GEMINI"
      ? [tryGemini, tryGroq, tryOpenRouter, tryAnthropic]
      : creds.preferredAiProvider === "OPENROUTER"
      ? [tryOpenRouter, tryGroq, tryGemini, tryAnthropic]
      : creds.preferredAiProvider === "ANTHROPIC"
      ? [tryAnthropic, tryGroq, tryGemini, tryOpenRouter]
      : [tryGroq, tryGemini, tryOpenRouter, tryAnthropic];

  for (const fn of order) {
    const res = await fn();
    if (res && res.success) return res;
  }

  return {
    success: false,
    providerUsed: "SPECIALIST_FALLBACK",
    modelUsed: "sinal-sign-engine",
    data: null,
  };
}
