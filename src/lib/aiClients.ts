export type AIProvider = "groq" | "gemini" | "openrouter" | "mistral";

export interface AIResponse {
  provider: AIProvider;
  model: string;
  content: string;
}

async function callGroq(prompt: string, systemPrompt?: string): Promise<AIResponse> {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) throw new Error("GROQ_API_KEY não configurada");

  const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: "llama-3.1-8b-instant",
      messages: [
        ...(systemPrompt ? [{ role: "system", content: systemPrompt }] : []),
        { role: "user", content: prompt },
      ],
      temperature: 0.4,
      max_tokens: 1200,
    }),
  });

  if (!res.ok) {
    throw new Error(`Groq HTTP ${res.status}: ${await res.text()}`);
  }
  const data = await res.json();
  return {
    provider: "groq",
    model: "llama-3.1-8b-instant",
    content: data.choices?.[0]?.message?.content || "",
  };
}

async function callGemini(prompt: string, systemPrompt?: string): Promise<AIResponse> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("GEMINI_API_KEY não configurada");

  const fullPrompt = systemPrompt ? `${systemPrompt}\n\n${prompt}` : prompt;
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent?key=${apiKey}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: fullPrompt }] }],
        generationConfig: { temperature: 0.4, maxOutputTokens: 1200 },
      }),
    }
  );

  if (!res.ok) {
    throw new Error(`Gemini HTTP ${res.status}: ${await res.text()}`);
  }
  const data = await res.json();
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text || "";
  return {
    provider: "gemini",
    model: "gemini-3.8-flash",
    content: text,
  };
}

async function callOpenRouter(prompt: string, systemPrompt?: string): Promise<AIResponse> {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) throw new Error("OPENROUTER_API_KEY não configurada");

  const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: "meta-llama/llama-3.3-70b-instruct",
      messages: [
        ...(systemPrompt ? [{ role: "system", content: systemPrompt }] : []),
        { role: "user", content: prompt },
      ],
      temperature: 0.4,
      max_tokens: 1200,
    }),
  });

  if (!res.ok) {
    throw new Error(`OpenRouter HTTP ${res.status}: ${await res.text()}`);
  }
  const data = await res.json();
  return {
    provider: "openrouter",
    model: "llama-3.3-70b-instruct:free",
    content: data.choices?.[0]?.message?.content || "",
  };
}

async function callMistral(prompt: string, systemPrompt?: string): Promise<AIResponse> {
  const apiKey = process.env.MISTRAL_API_KEY;
  if (!apiKey) throw new Error("MISTRAL_API_KEY não configurada");

  const res = await fetch("https://api.mistral.ai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: "mistral-small-latest",
      messages: [
        ...(systemPrompt ? [{ role: "system", content: systemPrompt }] : []),
        { role: "user", content: prompt },
      ],
      temperature: 0.4,
      max_tokens: 1200,
    }),
  });

  if (!res.ok) {
    throw new Error(`Mistral HTTP ${res.status}: ${await res.text()}`);
  }
  const data = await res.json();
  return {
    provider: "mistral",
    model: "mistral-small-latest",
    content: data.choices?.[0]?.message?.content || "",
  };
}

/**
 * Executa análise usando o provedor preferido com fallback automático entre Groq, Gemini, OpenRouter e Mistral.
 */
export async function runAIAnalysis(
  prompt: string,
  options?: { preferredProvider?: AIProvider; systemPrompt?: string }
): Promise<AIResponse> {
  const order: AIProvider[] = ["gemini", "groq", "openrouter", "mistral"];
  if (options?.preferredProvider) {
    const idx = order.indexOf(options.preferredProvider);
    if (idx > -1) {
      order.splice(idx, 1);
      order.unshift(options.preferredProvider);
    }
  }

  const runners: Record<AIProvider, () => Promise<AIResponse>> = {
    groq: () => callGroq(prompt, options?.systemPrompt),
    gemini: () => callGemini(prompt, options?.systemPrompt),
    openrouter: () => callOpenRouter(prompt, options?.systemPrompt),
    mistral: () => callMistral(prompt, options?.systemPrompt),
  };

  const errors: string[] = [];
  for (const provider of order) {
    try {
      const result = await runners[provider]();
      if (result.content) return result;
    } catch (err) {
      errors.push(`${provider}: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  throw new Error(`Nenhum provedor de IA respondeu. Detalhes: ${errors.join(" | ")}`);
}
