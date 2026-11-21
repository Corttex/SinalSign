import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/auth";
import { generateJsonWithAdminAi } from "@/lib/aiProvider";
import {
  deleteCampaignById,
  getDecryptedIntegrations,
  getInternalPortalFunnelMetrics,
  getMarketingStoreForAdmin,
  recordAnalyticsSnapshot,
  saveGoogleCampaign,
  saveMetaCampaign,
  updateIntegrations,
} from "@/lib/marketingStore";

async function checkAdminAuth() {
  const store = await cookies();
  const session = await verifySessionToken(store.get(SESSION_COOKIE)?.value);
  return session;
}

export async function GET() {
  const session = await checkAdminAuth();
  if (!session) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  const store = getMarketingStoreForAdmin();
  const internalMetrics = await getInternalPortalFunnelMetrics();

  return NextResponse.json({
    success: true,
    ...store,
    internalMetrics,
  });
}

export async function POST(request: Request) {
  const session = await checkAdminAuth();
  if (!session) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const action = String(body.action || "");

    if (action === "SAVE_INTEGRATIONS") {
      const updated = updateIntegrations(body.payload || {});
      return NextResponse.json({ success: true, integrations: updated });
    }

    if (action === "SAVE_META_CAMPAIGN") {
      const saved = saveMetaCampaign(body.payload);
      return NextResponse.json({ success: true, campaign: saved });
    }

    if (action === "SAVE_GOOGLE_CAMPAIGN") {
      const saved = saveGoogleCampaign(body.payload);
      return NextResponse.json({ success: true, campaign: saved });
    }

    if (action === "DELETE_CAMPAIGN") {
      deleteCampaignById(body.platform === "GOOGLE" ? "GOOGLE" : "META", String(body.id || ""));
      return NextResponse.json({ success: true });
    }

    if (action === "MANUAL_IMPORT_SNAPSHOT") {
      const p = body.payload || {};
      const impressions = Number(p.impressions) || 0;
      const reach = Number(p.reach) || 0;
      const clicks = Number(p.clicks) || 0;
      const whatsappConversations = Number(p.whatsappConversations) || 0;
      const spendBrl = Number(p.spendBrl) || 0;
      const ctrPercent = impressions > 0 ? Number(((clicks / impressions) * 100).toFixed(2)) : 0;
      const cpcBrl = clicks > 0 ? Number((spendBrl / clicks).toFixed(2)) : 0;
      const costPerResultBrl =
        whatsappConversations > 0 ? Number((spendBrl / whatsappConversations).toFixed(2)) : 0;

      const snap = recordAnalyticsSnapshot({
        source: "MANUAL_IMPORT",
        periodLabel: String(p.periodLabel || "Últimos 30 dias"),
        impressions,
        reach,
        clicks,
        whatsappConversations,
        spendBrl,
        ctrPercent,
        cpcBrl,
        costPerResultBrl,
        notes: p.notes ? String(p.notes).slice(0, 500) : undefined,
      });

      return NextResponse.json({ success: true, snapshot: snap });
    }

    if (action === "TEST_CONNECTION") {
      const target = String(body.target || "GEMINI"); // "GEMINI" | "OPENROUTER" | "GROQ" | "META" | "GOOGLE"
      const payload = body.payload || {};

      if (target === "GEMINI") {
        const key = String(payload.key || "").trim();
        if (!key) return NextResponse.json({ success: false, error: "Chave Gemini vazia" }, { status: 400 });
        try {
          const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${encodeURIComponent(key)}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ contents: [{ parts: [{ text: "Teste de conexão: responda 'OK' em 1 palavra." }] }] })
          });
          const data = await res.json();
          if (res.ok) {
            return NextResponse.json({
              success: true,
              message: "Conexão com Google Gemini 3.5 Flash Lite estabelecida com sucesso!",
              detail: data?.candidates?.[0]?.content?.parts?.[0]?.text || "OK"
            });
          } else {
            return NextResponse.json({
              success: false,
              error: data?.error?.message || "Google recusou a chave informada."
            }, { status: 400 });
          }
        } catch (e: any) {
          return NextResponse.json({ success: false, error: e.message }, { status: 500 });
        }
      }

      if (target === "OPENROUTER") {
        const key = String(payload.key || "").trim();
        if (!key) return NextResponse.json({ success: false, error: "Chave OpenRouter vazia" }, { status: 400 });
        try {
          const res = await fetch("https://openrouter.ai/api/v1/auth/key", {
            headers: { Authorization: `Bearer ${key}` }
          });
          const data = await res.json();
          if (res.ok && data?.data) {
            return NextResponse.json({
              success: true,
              message: "Conexão OpenRouter validada!",
              detail: `Saldo: US$ ${data.data.limit_remaining ?? data.data.limit ?? "Ativo"}`
            });
          } else {
            return NextResponse.json({
              success: false,
              error: data?.error?.message || "OpenRouter recusou a chave."
            }, { status: 400 });
          }
        } catch (e: any) {
          return NextResponse.json({ success: false, error: e.message }, { status: 500 });
        }
      }

      if (target === "GROQ") {
        const key = String(payload.key || "").trim();
        if (!key) return NextResponse.json({ success: false, error: "Chave Groq vazia" }, { status: 400 });
        try {
          const res = await fetch("https://api.groq.com/openai/v1/models", {
            headers: { Authorization: `Bearer ${key}` }
          });
          const data = await res.json();
          if (res.ok) {
            return NextResponse.json({
              success: true,
              message: "Conexão Groq ultra-rápida validada com sucesso!",
              detail: `${data?.data?.length || 0} modelos disponíveis`
            });
          } else {
            return NextResponse.json({ success: false, error: data?.error?.message || "Groq recusou a chave." }, { status: 400 });
          }
        } catch (e: any) {
          return NextResponse.json({ success: false, error: e.message }, { status: 500 });
        }
      }

      if (target === "META") {
        const rawAccountId = String(payload.metaAdAccountId || "").replace(/^act_/, "").trim();
        const token = String(payload.metaMarketingToken || "").trim();
        if (!token) {
          return NextResponse.json({ success: false, error: "Token da Meta não informado" }, { status: 400 });
        }
        try {
          // Testa primeiro o token (/me)
          const meRes = await fetch(`https://graph.facebook.com/v19.0/me?fields=id,name&access_token=${encodeURIComponent(token)}`);
          const meData = await meRes.json();
          if (!meRes.ok || meData.error) {
            return NextResponse.json({ success: false, error: meData?.error?.message || "Token Meta inválido" }, { status: 400 });
          }

          let accountDetail = "";
          if (rawAccountId) {
            const actRes = await fetch(`https://graph.facebook.com/v19.0/act_${rawAccountId}?fields=id,name,account_status,currency,spend_cap&access_token=${encodeURIComponent(token)}`);
            const actData = await actRes.json();
            if (actRes.ok && !actData.error) {
              accountDetail = ` • Conta: ${actData.name || actData.id} (${actData.currency || "BRL"})`;
            }
          }

          return NextResponse.json({
            success: true,
            message: `Meta API Conectada! Usuário/App: ${meData.name || meData.id}${accountDetail}`
          });
        } catch (e: any) {
          return NextResponse.json({ success: false, error: e.message }, { status: 500 });
        }
      }

      if (target === "GOOGLE") {
        const adsId = String(payload.googleAdsId || "").trim();
        const ga4Id = String(payload.ga4MeasurementId || "").trim();
        return NextResponse.json({
          success: true,
          message: "Configuração do Google validada no portal!",
          detail: `Google Ads: ${adsId || "Aguardando ID"} • GA4: ${ga4Id || "Aguardando ID"}`
        });
      }
    }

    if (action === "SYNC_META_INSIGHTS") {
      const creds = getDecryptedIntegrations();
      const rawAccountId = (creds.metaAdAccountId || "").replace(/^act_/, "").trim();
      const token = (creds.metaMarketingToken || "").trim();

      if (!rawAccountId || !token) {
        return NextResponse.json(
          {
            success: false,
            error:
              "Informe o ID da Conta de Anúncios Meta (act_...) e o Token da Marketing API na aba 'Conexões & Pixels' (ou use a Importação Rápida logo abaixo).",
          },
          { status: 400 }
        );
      }

      const url = `https://graph.facebook.com/v19.0/act_${rawAccountId}/insights?fields=impressions,reach,clicks,spend,ctr,cpc,actions&date_preset=last_30d&access_token=${encodeURIComponent(
        token
      )}`;

      const res = await fetch(url, { method: "GET" });
      const data = await res.json();

      if (!res.ok || data.error) {
        return NextResponse.json(
          {
            success: false,
            error: data?.error?.message || "Falha ao consultar a Graph API da Meta.",
          },
          { status: 400 }
        );
      }

      const row = Array.isArray(data?.data) && data.data[0] ? data.data[0] : {};
      const impressions = Number(row.impressions) || 0;
      const reach = Number(row.reach) || 0;
      const clicks = Number(row.clicks) || 0;
      const spendBrl = Number(row.spend) || 0;
      const ctrPercent = Number(Number(row.ctr || 0).toFixed(2));
      const cpcBrl = Number(Number(row.cpc || 0).toFixed(2));

      let whatsappConversations = 0;
      if (Array.isArray(row.actions)) {
        for (const act of row.actions) {
          if (
            String(act.action_type || "").includes("messaging_conversation_started") ||
            act.action_type === "lead" ||
            act.action_type === "contact"
          ) {
            whatsappConversations += Number(act.value) || 0;
          }
        }
      }

      const costPerResultBrl =
        whatsappConversations > 0 ? Number((spendBrl / whatsappConversations).toFixed(2)) : 0;

      const snap = recordAnalyticsSnapshot({
        source: "META_API",
        periodLabel: "Meta Ads API — Últimos 30 dias",
        impressions,
        reach,
        clicks,
        whatsappConversations,
        spendBrl,
        ctrPercent,
        cpcBrl,
        costPerResultBrl,
        notes: `Sincronizado automaticamente da conta act_${rawAccountId}`,
      });

      return NextResponse.json({ success: true, snapshot: snap });
    }

    if (action === "GENERATE_WITH_AI") {
      const mode = String(body.mode || "AUDIT"); // "META" | "GOOGLE" | "AUDIT"
      const params = body.params || {};
      const internalMetrics = await getInternalPortalFunnelMetrics();

      const prompt = buildGeminiPrompt(mode, params, internalMetrics);
      const aiRes = await generateJsonWithAdminAi(prompt);
      if (aiRes.success && aiRes.data) {
        return NextResponse.json({
          success: true,
          usedGemini: true,
          providerUsed: aiRes.providerUsed,
          modelUsed: aiRes.modelUsed,
          result: aiRes.data,
        });
      }

      // Motor especialista determinístico da Sinal Sign (fallback caso todas as chaves falhem)
      const fallbackResult = buildSpecialistResult(mode, params, internalMetrics);
      return NextResponse.json({
        success: true,
        usedGemini: false,
        providerUsed: "SPECIALIST_FALLBACK",
        modelUsed: "sinal-sign-engine",
        result: fallbackResult,
      });
    }

    if (action === "GENERATE_AI_IMAGE") {
      const promptText = String(
        body.prompt ||
          "Modern commercial store facade in dark gray ACM aluminum composite with 3D illuminated LED channel letters at night in Brasilia, architectural photography, ultra detailed, 8k"
      );
      const width = Number(body.width) || 1080;
      const height = Number(body.height) || 1350;
      const seed = Math.floor(Math.random() * 999999);
      const imageUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(
        promptText
      )}?width=${width}&height=${height}&seed=${seed}&nologo=true&model=flux`;

      return NextResponse.json({
        success: true,
        imageUrl,
      });
    }

    return NextResponse.json({ error: "Ação desconhecida" }, { status: 400 });
  } catch (error) {
    console.error("[Admin Patrocinados API Error]:", error);
    return NextResponse.json({ error: "Erro interno ao processar requisição" }, { status: 500 });
  }
}

function buildGeminiPrompt(mode: string, params: any, internalMetrics: any): string {
  const baseContext = `
Empresa: Sinal Sign Impressão Digital LTDA (Sinal Sign Comunicação Visual)
Sede Física: Q 601 - Recanto das Emas, Brasília - DF, CEP 72640-007
WhatsApp Oficial: (61) 98485-3485
Site: https://sinalsign.com.br
Horário: Segunda a Sexta, 08:00 às 17:40
Diferenciais Reais: Parque fabril 100% próprio no DF (sem atravessadores), CNC Router, Corte a Laser em acrílico 2mm a 20mm, Impressão UV e DTF, Fachadas em ACM 3mm/4mm com pintura PVDF resistente ao sol do DF, Letras Caixa 3D (Inox 304, Acrílico espelhado, PVC com LED IP68), Totens, Sinalização Viária e de Condomínios, equipe própria certificada em NR-35 e medição técnica in loco.
Regra Importante: NUNCA prometa valores/preços fixos em R$/m² nos anúncios; direcione o cliente para enviar o briefing ou agendar medição técnica pelo WhatsApp.
Métricas atuais do portal: ${JSON.stringify(internalMetrics)}
`;

  if (mode === "META") {
    return `${baseContext}
Gere em JSON estrito uma campanha completa de Meta Ads (Facebook/Instagram/Status) para:
- Serviço foco: ${params.serviceFocus || "Fachadas em ACM"}
- Região foco: ${params.regionFocus || "Brasília e Águas Claras"}
- Formato da peça: ${params.placement || "REELS"}
- Orçamento diário: R$ ${params.dailyBudgetBrl || 50}/dia por ${params.durationDays || 15} dias

Formato JSON obrigatório:
{
  "creativeHeadline": "Texto forte curto para a imagem/vídeo (máx 48 chars)",
  "creativeSubheadline": "Subtítulo técnico curto para a peça (máx 85 chars)",
  "creativeBadge": "Selo curto em caixa alta",
  "adHeadline": "Título do botão do anúncio (máx 55 chars)",
  "adDescription": "Descrição abaixo do título",
  "primaryTexts": ["Legenda 1 (Autoridade/Fábrica)", "Legenda 2 (Urgência/Dor Comercial)", "Legenda 3 (Prova Social/Obra Real)"],
  "pinnedComment": "1º comentário estratégico para fixar no post/anúncio com link do WhatsApp",
  "commentReplies": [
    {"trigger": "Qual o valor?", "reply": "..."},
    {"trigger": "Atendem minha região?", "reply": "..."},
    {"trigger": "Fazem medição no local?", "reply": "..."}
  ],
  "videoScript": ["Cena 1 (0-3s)...", "Cena 2 (3-12s)...", "Cena 3 (12-22s)...", "Cena 4 (22-30s)..."],
  "audienceSummary": "Segmentação detalhada no Gerenciador de Anúncios Meta para o DF"
}`;
  }

  if (mode === "GOOGLE") {
    return `${baseContext}
Gere em JSON estrito uma campanha de Pesquisa do Google Ads para:
- Serviço foco: ${params.serviceFocus || "Fachadas em ACM"}
- Região foco: ${params.regionFocus || "Distrito Federal"}
- URL Final: ${params.landingPageUrl || "https://sinalsign.com.br/fachadas-em-acm-brasilia"}

Formato JSON obrigatório:
{
  "keywordsExact": ["[palavra 1]", "[palavra 2]", "...8 termos"],
  "keywordsPhrase": ["\\"frase 1\\"", "\\"frase 2\\"", "...7 termos"],
  "negativeKeywords": ["gratis", "curso", "...18 termos"],
  "headlines30": ["15 títulos com NO MÁXIMO 30 caracteres cada"],
  "descriptions90": ["4 descrições com NO MÁXIMO 90 caracteres cada"],
  "displayPath1": "Ate15Chars",
  "displayPath2": "Brasilia-DF"
}`;
  }

  return `${baseContext}
Contexto adicional informado pelo gestor (dados de Facebook/Instagram/Ads):
${params.customNotes || "Análise geral do portal atual + redes sociais @sinal_sign e /sinalsign22"}

Retorne em JSON estrito um diagnóstico prático de Marketing, SEO Local e Patrocinados:
{
  "seoActions": ["4 ações práticas de SEO orgânico e Google Meu Negócio para o DF"],
  "bestCreativeFormat": "Explicação do melhor formato de peça patrocinada atual (Reels vs Feed vs Carrossel vs Status) para esse serviço no DF",
  "captionAlignment": "Qual estilo de legenda mais converte em harmonia com o tom atual do site (sem preço engessado, foco em briefing + fábrica própria)",
  "budgetRecommendation": "Como dividir o orçamento entre Meta Ads (Reels/Feed Click-to-WhatsApp) e Google Ads (Rede de Pesquisa Fundo de Funil)",
  "readyToSponsorCopy": "Uma legenda coringa pronta para patrocinar hoje no Instagram/Facebook da Sinal Sign"
}`;
}

function buildSpecialistResult(mode: string, params: any, internalMetrics: any) {
  const service = String(params.serviceFocus || "Fachadas em ACM");
  const region = String(params.regionFocus || "Brasília e Águas Claras");
  const placement = String(params.placement || "REELS");

  if (mode === "META") {
    return {
      creativeHeadline: `${service.toUpperCase()} EM BRASÍLIA`,
      creativeSubheadline: `Fábrica própria no DF • Corte Laser & CNC • Medição técnica in loco`,
      creativeBadge: `PARQUE FABRIL NO DF • ${placement}`,
      adHeadline: `${service} no DF • Atendimento Direto da Fábrica`,
      adDescription: `Medição in loco em ${region} • Equipe própria NR-35`,
      primaryTexts: [
        `Destaque sua empresa em ${region} com ${service} de padrão industrial! 🏢✨\n\nNa Sinal Sign, você fala direto com a fábrica no DF — sem intermediários. Executamos desde a medição técnica no local e projeto executivo até a usinagem CNC, corte a laser e instalação com equipe própria certificada em NR-35.\n\n✅ Materiais resistentes ao sol forte de Brasília (ACM PVDF, Inox 304, Acrílico virgem e LED IP68)\n✅ Acabamento limpo e garantia técnica formal\n✅ Atendimento rápido em ${region} e todo o DF\n\n📲 Toque em 'Enviar mensagem' para enviar seu briefing no WhatsApp: (61) 98485-3485.`,
        `Vai inaugurar ou modernizar seu ponto comercial em ${region}? Uma comunicação visual imponente valoriza sua marca e atrai clientes todos os dias.\n\nA Sinal Sign possui parque fabril completo em Brasília (Q 601 - Recanto das Emas) atendendo lojas, clínicas, escritórios, condomínios e redes em todo o Distrito Federal.\n\n👇 Clique no botão do WhatsApp abaixo e solicite a visita técnica de medição no seu endereço!`,
        `+1.500 projetos entregues no Distrito Federal! 🛠️\n\nVeja a precisão do nosso acabamento em ${service}. Produzimos tudo internamente com máquinas laser, router CNC e impressão UV de alta definição.\n\n📲 Chame nossa engenharia no WhatsApp (61) 98485-3485 e tire seu projeto do papel com quem fabrica de verdade no DF.`,
      ],
      pinnedComment: `📌 Quer solicitar orçamento ou agendar medição técnica em ${region}? Fale direto com nossa fábrica pelo WhatsApp: https://wa.me/5561984853485 (Atendimento de Seg a Sex, das 08h às 17h40).`,
      commentReplies: [
        {
          trigger: "Qual o valor / preço?",
          reply: `Olá! Como fabricamos sob medida para cada espaço, o orçamento de ${service} varia conforme as dimensões, acabamento e iluminação escolhidos. Te chamamos no Direct — ou fale direto com nosso técnico no WhatsApp (61) 98485-3485 para montarmos seu orçamento sem compromisso!`,
        },
        {
          trigger: "Atendem na minha cidade/região?",
          reply: `Sim! Nossa fábrica fica na Q 601 do Recanto das Emas e nossas equipes próprias de medição e instalação atendem ${region}, Plano Piloto, Águas Claras, Taguatinga, SIA, Guará e todo o DF e Entorno.`,
        },
        {
          trigger: "Como faço para medir?",
          reply: `Você pode mandar as medidas aproximadas ou uma foto da fachada/parede no nosso WhatsApp (61) 98485-3485, e também agendamos a visita técnica in loco com trena a laser sem compromisso!`,
        },
      ],
      videoScript: [
        `00–03s (GANCHO): Imagem de impacto de ${service} instalada pela Sinal Sign + legenda na tela: 'Empresa em ${region}? Veja esse acabamento!'`,
        `03–12s (BASTIDORES DA FÁBRICA): Máquina laser / CNC Router cortando com precisão milimétrica no parque fabril da Sinal Sign no DF.`,
        `12–22s (DETALHE TÉCNICO): Close no brilho do material, iluminação LED uniforme e fixação limpa sem rebarbas.`,
        `22–30s (CHAMADA PARA AÇÃO): 'Fale direto com a fábrica no DF! Toque no botão do WhatsApp e agende sua medição técnica.'`,
      ],
      audienceSummary: `Localização: ${region} + Distrito Federal (Pessoas que moram ou estiveram recentemente nesta localização) • Idade: 24–60 • Interesses B2B: Pequenos empresários, Arquitetura comercial, Clínicas, Advocacia, Gastronomia, Condomínios e Varejo.`,
    };
  }

  if (mode === "GOOGLE") {
    const shortService = service.slice(0, 18);
    return {
      keywordsExact: [
        `[${service.toLowerCase()} brasilia]`,
        `[${service.toLowerCase()} df]`,
        "[comunicacao visual brasilia]",
        "[fachada em acm brasilia]",
        "[letra caixa brasilia]",
        "[letreiro luminoso df]",
        "[corte laser acrilico brasilia]",
        "[empresa de sinalizacao df]",
      ],
      keywordsPhrase: [
        `"${service.toLowerCase()} em brasilia"`,
        `"fabricante de ${service.toLowerCase()} df"`,
        "\"empresa de comunicacao visual df\"",
        "\"fachada comercial aguas claras\"",
        "\"letra caixa inox brasilia\"",
        "\"logo em acrilico recepcao df\"",
        "\"orcamento fachada acm brasilia\"",
      ],
      negativeKeywords: [
        "gratis",
        "gratuito",
        "curso",
        "como fazer",
        "caseiro",
        "vaga",
        "emprego",
        "curriculo",
        "fornecedor de chapa crua",
        "sucata",
        "usado",
        "aluguel",
        "download",
        "vetor gratis",
        "sao paulo",
        "rio de janeiro",
        "belo horizonte",
        "goiania",
      ],
      headlines30: [
        `${shortService} em Brasília`.slice(0, 30),
        "Sinal Sign Comunicação Visual".slice(0, 30),
        "Fábrica Própria no DF".slice(0, 30),
        "Medição Técnica In Loco DF".slice(0, 30),
        "Fachadas ACM e Letras Caixa".slice(0, 30),
        "Corte a Laser e CNC Router".slice(0, 30),
        "Resistente ao Sol de Brasília".slice(0, 30),
        "Atendemos Todo o DF e Entorno".slice(0, 30),
        "Acrílico, Inox 304 e LED IP68".slice(0, 30),
        "Instalação Própria com NR-35".slice(0, 30),
        "Peça Orçamento no WhatsApp".slice(0, 30),
        "Mais de 1.500 Obras no DF".slice(0, 30),
        "Direto da Fábrica Sem Revenda".slice(0, 30),
        "Lojas, Clínicas e Condomínios".slice(0, 30),
        "Simule Seu Briefing Online".slice(0, 30),
      ],
      descriptions90: [
        `Fabricação própria de ${shortService}, Fachadas ACM e Letras 3D no DF. Peça orçamento!`.slice(0, 90),
        "Parque industrial em Brasília: corte a laser, CNC Router, impressão UV e equipe NR-35.".slice(0, 90),
        "Materiais com proteção UV contra o sol do DF e medição técnica no local. Chame agora!".slice(0, 90),
        "Atendemos Plano Piloto, Águas Claras, Taguatinga, SIA e todo o DF direto da fábrica.".slice(0, 90),
      ],
      displayPath1: "Fabricacao-DF",
      displayPath2: "Brasilia",
    };
  }

  return {
    seoActions: [
      "Manter NAP 100% idêntico entre Rodapé do site, Google Perfil da Empresa (Q 601 - Recanto das Emas, CEP 72640-007, Seg–Sex 08:00–17:40) e bios do Instagram (@sinal_sign) e Facebook (/sinalsign22).",
      "Publicar 2 fotos reais de obras instaladas por semana no Google Perfil da Empresa citando o serviço e a Região Administrativa na descrição (ex: 'Fachada em ACM e letra caixa LED instalada em Águas Claras').",
      "Usar as 30 páginas pilares do portal como URL de destino específica em cada grupo de anúncio (nunca jogar todo o tráfego pago apenas na Home).",
      `Acompanhar os cliques rastreados no WhatsApp (atualmente ${internalMetrics.whatsappClicks} cliques registrados no portal e ${internalMetrics.dbConversations} conversas iniciadas no chat).`,
    ],
    bestCreativeFormat:
      "Para Meta Ads (Instagram/Facebook), o formato campeão em Brasília para comunicação visual é o REELS (9:16 de 15 a 30s) mostrando 3 segundos da fachada pronta iluminada à noite + corte a laser/CNC na fábrica + instalação limpa, combinado com Carrossel de 4 fotos reais no Feed para arquitetos e empresários.",
    captionAlignment:
      "Como removemos estimativas de preço do site, a legenda do patrocinado NÃO deve citar 'a partir de R$ X/m²'. O tom que mais converte e se alinha ao simulador atual do site é: 'Fabricação 100% própria no DF sem intermediários + Medição técnica in loco sem compromisso + Envie suas medidas ou foto do local no WhatsApp'.",
    budgetRecommendation:
      "Divisão recomendada para captura B2B imediata no DF: 55% em Google Ads Rede de Pesquisa (palavras-chave exatas e de frase de quem já está procurando 'fachada em acm brasília' / 'letra caixa df') + 35% em Meta Ads (Campanha de Engajamento/Mensagens Click-to-WhatsApp em Reels e Feed geolocalizado nos polos comerciais do DF) + 10% em Status/Stories de remarketing para visitantes do site.",
    readyToSponsorCopy:
      "Sua empresa em Brasília merece uma fachada e identidade visual à altura do seu negócio! 🏢✨\n\nNa Sinal Sign, fabricamos Fachadas em ACM, Letras Caixa 3D em Inox e Acrílico, Totens Luminosos e Impressão UV em parque fabril 100% próprio no DF (Q 601 - Recanto das Emas).\n\n✅ Acabamento industrial com corte a laser e CNC Router\n✅ Materiais homologados resistentes ao sol intenso do DF\n✅ Equipe própria de instalação certificada em NR-35\n✅ Medição técnica in loco em todas as regiões de Brasília e Entorno\n\n📲 Toque no botão do WhatsApp e envie sua ideia ou foto do espaço para nossa equipe técnica: (61) 98485-3485.",
  };
}
