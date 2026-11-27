import { NextRequest, NextResponse } from "next/server";
import { runAIAnalysis } from "@/lib/aiClients";
import { promises as fs } from "fs";
import path from "path";

const GRAPH_VERSION = "v21.0";
const REPORTS_FILE = path.join(process.cwd(), "data", "meta-reports-history.json");

function getMetaConfig() {
  const token = process.env.META_ACCESS_TOKEN || "";
  const adAccountId = process.env.META_AD_ACCOUNT_ID || "act_1616428349722368";
  const pageId = process.env.META_PAGE_ID || "681429678560997";
  const igAccountId = process.env.META_IG_ACCOUNT_ID || "17841414390985688";
  return { token, adAccountId, pageId, igAccountId };
}

function extractActionValue(
  actions: Array<{ action_type: string; value: string }> | undefined,
  types: string[]
): number {
  if (!Array.isArray(actions)) return 0;
  for (const t of types) {
    const found = actions.find((a) => a.action_type === t);
    if (found) return Number(found.value) || 0;
  }
  return 0;
}

async function readReports(): Promise<any[]> {
  try {
    const raw = await fs.readFile(REPORTS_FILE, "utf-8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function saveReport(entry: any) {
  await fs.mkdir(path.dirname(REPORTS_FILE), { recursive: true });
  const existing = await readReports();
  const next = [entry, ...existing].slice(0, 5);
  await fs.writeFile(REPORTS_FILE, JSON.stringify(next, null, 2), "utf-8");
  return next;
}

export async function GET(req: NextRequest) {
  const { token, adAccountId, pageId } = getMetaConfig();
  if (!token) {
    return NextResponse.json(
      { error: "META_ACCESS_TOKEN não configurado no .env" },
      { status: 400 }
    );
  }

  const presetParam = req.nextUrl.searchParams.get("preset") || "last_30d";
  const allowedPresets = ["last_7d", "last_14d", "last_30d", "maximum"];
  const datePreset = allowedPresets.includes(presetParam) ? presetParam : "last_30d";

  try {
    const base = `https://graph.facebook.com/${GRAPH_VERSION}`;
    const [
      accountRes,
      pageRes,
      summaryRes,
      dailyRes,
      platformRes,
      campaignsRes,
      adsetsRes,
      savedReports,
    ] = await Promise.all([
      fetch(
        `${base}/${adAccountId}?fields=id,name,account_status,currency,amount_spent,balance,spend_cap,funding_source_details&access_token=${token}`
      ),
      fetch(
        `${base}/${pageId}?fields=id,name,fan_count,instagram_business_account{id,username,followers_count,media_count}&access_token=${token}`
      ),
      fetch(
        `${base}/${adAccountId}/insights?fields=impressions,reach,clicks,spend,ctr,cpc,cpm,frequency,actions,cost_per_action_type&date_preset=${datePreset}&access_token=${token}`
      ),
      fetch(
        `${base}/${adAccountId}/insights?fields=impressions,reach,clicks,spend,ctr,actions&date_preset=${datePreset}&time_increment=1&limit=31&access_token=${token}`
      ),
      fetch(
        `${base}/${adAccountId}/insights?fields=impressions,reach,clicks,spend,ctr,actions&date_preset=${datePreset}&breakdowns=publisher_platform&access_token=${token}`
      ),
      fetch(
        `${base}/${adAccountId}/campaigns?fields=id,name,status,effective_status,objective,daily_budget,lifetime_budget,created_time,insights.date_preset(${datePreset}){impressions,reach,clicks,spend,ctr,cpc,cpm,actions}&limit=25&access_token=${token}`
      ),
      fetch(
        `${base}/${adAccountId}/adsets?fields=id,name,campaign_id,status,effective_status,daily_budget,optimization_goal,billing_event&limit=25&access_token=${token}`
      ),
      readReports(),
    ]);

    const [account, page, summaryJson, dailyJson, platformJson, campaignsJson, adsetsJson] =
      await Promise.all([
        accountRes.json(),
        pageRes.json(),
        summaryRes.json(),
        dailyRes.json(),
        platformRes.json(),
        campaignsRes.json(),
        adsetsRes.json(),
      ]);

    if (account.error) {
      return NextResponse.json({ error: account.error.message }, { status: 400 });
    }

    const rawSummary = summaryJson.data?.[0] || {};
    const impressions = Number(rawSummary.impressions || 0);
    const reach = Number(rawSummary.reach || 0);
    const clicks = Number(rawSummary.clicks || 0);
    const spend = Number(rawSummary.spend || 0);
    const ctr = Number(rawSummary.ctr || 0);
    const cpc = Number(rawSummary.cpc || 0);
    const cpm = Number(rawSummary.cpm || 0);
    const frequency = Number(rawSummary.frequency || 0);

    const linkClicks = extractActionValue(rawSummary.actions, ["link_click"]);
    const conversations = extractActionValue(rawSummary.actions, [
      "onsite_conversion.messaging_conversation_started_7d",
      "onsite_conversion.total_messaging_connection",
      "onsite_conversion.messaging_first_reply",
    ]);
    const postEngagement = extractActionValue(rawSummary.actions, ["post_engagement"]);
    const videoViews = extractActionValue(rawSummary.actions, ["video_view"]);
    const leads = extractActionValue(rawSummary.actions, ["lead", "onsite_conversion.lead_grouped"]);
    const costPerConversation = conversations > 0 ? spend / conversations : 0;

    const dailySeries = (dailyJson.data || []).map((d: any) => ({
      date: d.date_start,
      impressions: Number(d.impressions || 0),
      reach: Number(d.reach || 0),
      clicks: Number(d.clicks || 0),
      spend: Number(d.spend || 0),
      ctr: Number(d.ctr || 0),
      conversations: extractActionValue(d.actions, [
        "onsite_conversion.messaging_conversation_started_7d",
        "onsite_conversion.total_messaging_connection",
      ]),
    }));

    const platformBreakdown = (platformJson.data || []).map((p: any) => ({
      platform: p.publisher_platform || "outro",
      impressions: Number(p.impressions || 0),
      reach: Number(p.reach || 0),
      clicks: Number(p.clicks || 0),
      spend: Number(p.spend || 0),
      ctr: Number(p.ctr || 0),
      conversations: extractActionValue(p.actions, [
        "onsite_conversion.messaging_conversation_started_7d",
        "onsite_conversion.total_messaging_connection",
      ]),
    }));

    const campaigns = (campaignsJson.data || []).map((c: any) => {
      const ci = c.insights?.data?.[0] || {};
      const cSpend = Number(ci.spend || 0);
      const cConv = extractActionValue(ci.actions, [
        "onsite_conversion.messaging_conversation_started_7d",
        "onsite_conversion.total_messaging_connection",
      ]);
      return {
        id: c.id,
        name: c.name,
        status: c.status,
        effectiveStatus: c.effective_status,
        objective: c.objective,
        dailyBudgetBrl: c.daily_budget ? Number(c.daily_budget) / 100 : 0,
        createdTime: c.created_time,
        impressions: Number(ci.impressions || 0),
        reach: Number(ci.reach || 0),
        clicks: Number(ci.clicks || 0),
        spend: cSpend,
        ctr: Number(ci.ctr || 0),
        cpc: Number(ci.cpc || 0),
        cpm: Number(ci.cpm || 0),
        conversations: cConv,
        costPerConversation: cConv > 0 ? cSpend / cConv : 0,
      };
    });

    const adsets = (adsetsJson.data || []).map((a: any) => ({
      id: a.id,
      name: a.name,
      campaignId: a.campaign_id,
      status: a.status,
      effectiveStatus: a.effective_status,
      dailyBudgetBrl: a.daily_budget ? Number(a.daily_budget) / 100 : 0,
      optimizationGoal: a.optimization_goal,
    }));

    return NextResponse.json({
      connected: true,
      datePreset,
      syncedAt: new Date().toISOString(),
      account: {
        id: account.id,
        name: account.name,
        currency: account.currency || "BRL",
        status: account.account_status,
        amountSpentTotalBrl: Number(account.amount_spent || 0) / 100,
        fundingString: account.funding_source_details?.display_string || "Configurado",
      },
      social: {
        pageId: page.id || pageId,
        pageName: page.name || "SINAL SIGN comunicação visual",
        instagramUsername: page.instagram_business_account?.username || "sinal_sign",
        instagramFollowers: page.instagram_business_account?.followers_count || 0,
        instagramMediaCount: page.instagram_business_account?.media_count || 0,
      },
      summary: {
        impressions,
        reach,
        clicks,
        linkClicks,
        spend,
        ctr,
        cpc,
        cpm,
        frequency,
        conversations,
        costPerConversation,
        postEngagement,
        videoViews,
        leads,
        dateStart: rawSummary.date_start || null,
        dateStop: rawSummary.date_stop || null,
      },
      dailySeries,
      platformBreakdown,
      campaigns,
      adsets,
      savedReports,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Erro ao consultar Meta API" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const { token, adAccountId, pageId } = getMetaConfig();
  if (!token) {
    return NextResponse.json(
      { error: "META_ACCESS_TOKEN não configurado no .env" },
      { status: 400 }
    );
  }

  try {
    const body = await req.json();
    const action = String(body.action || "CREATE_FULL_CAMPAIGN");
    const base = `https://graph.facebook.com/${GRAPH_VERSION}`;

    // 1) Pausar ou Ativar campanha existente
    if (action === "TOGGLE_STATUS") {
      const { campaignId, status } = body;
      if (!campaignId || !["ACTIVE", "PAUSED"].includes(status)) {
        return NextResponse.json({ error: "Parâmetros inválidos." }, { status: 400 });
      }
      const params = new URLSearchParams({ status, access_token: token });
      const res = await fetch(`${base}/${campaignId}`, { method: "POST", body: params });
      const data = await res.json();
      if (data.error) {
        return NextResponse.json({ error: data.error.message }, { status: 400 });
      }
      return NextResponse.json({ success: true, campaignId, status });
    }

    // 2) Gerar Relatório Executivo Minucioso com IA baseado nos dados reais da Meta
    if (action === "AI_AUDIT_REPORT") {
      const { metricsData } = body;
      const prompt = `Você é um Gestor de Tráfego Sênior e Analista de BI especializado em empresas de Comunicação Visual em Brasília/DF (Sinal Sign).
Analise estes DADOS REAIS puxados agora da Meta Marketing API da conta "${metricsData?.account?.name || "Sinal Sign"}":

RESUMO DO PERÍODO (${metricsData?.datePreset || "last_30d"}):
- Investimento: R$ ${Number(metricsData?.summary?.spend || 0).toFixed(2)}
- Impressões: ${metricsData?.summary?.impressions || 0} | Alcance: ${metricsData?.summary?.reach || 0} | Frequência: ${Number(metricsData?.summary?.frequency || 0).toFixed(2)}
- Cliques totais: ${metricsData?.summary?.clicks || 0} | Cliques no link: ${metricsData?.summary?.linkClicks || 0}
- CTR: ${Number(metricsData?.summary?.ctr || 0).toFixed(2)}% | CPC: R$ ${Number(metricsData?.summary?.cpc || 0).toFixed(2)} | CPM: R$ ${Number(metricsData?.summary?.cpm || 0).toFixed(2)}
- Conversas iniciadas (WhatsApp/Direct): ${metricsData?.summary?.conversations || 0} | Custo por conversa: R$ ${Number(metricsData?.summary?.costPerConversation || 0).toFixed(2)}
- Engajamento: ${metricsData?.summary?.postEngagement || 0} | Visualizações de vídeo: ${metricsData?.summary?.videoViews || 0}
- Instagram @${metricsData?.social?.instagramUsername || "sinal_sign"}: ${metricsData?.social?.instagramFollowers || 0} seguidores, ${metricsData?.social?.instagramMediaCount || 0} posts
- Saldo / Faturamento: ${metricsData?.account?.fundingString || "N/A"}

CAMPANHAS ATUAIS:
${JSON.stringify(metricsData?.campaigns || [], null, 2)}

QUEBRA POR PLATAFORMA:
${JSON.stringify(metricsData?.platformBreakdown || [], null, 2)}

Entregue um RELATÓRIO MINUCIOSO E ACIONÁVEL em Markdown com:
1. **Diagnóstico Executivo dos Números** (avaliando CTR, CPM, CPC, Frequência e Custo por Conversa comparado ao benchmark de Comunicação Visual B2B no DF).
2. **Alertas Críticos** (ex: saldo, fadiga de criativo, CTR baixo, concentração de verba).
3. **Plano de Otimização Imediata** (3 ações práticas para reduzir o custo por conversa no WhatsApp abaixo de R$ 10,00).
4. **Sugestão da Próxima Campanha Vencedora** (público, orçamento diário, gancho de criativo e copy pronta para Fachada em ACM / Letra Caixa no DF).`;

      const ai = await runAIAnalysis(prompt, {
        systemPrompt:
          "Você é um diretor de performance e tráfego pago B2B. Seja cirúrgico, cite os números exatos fornecidos e entregue recomendações práticas em português do Brasil.",
      });

      const reportEntry = {
        id: `rep-${Date.now()}`,
        createdAt: new Date().toISOString(),
        datePreset: metricsData?.datePreset || "last_30d",
        provider: `${ai.provider} (${ai.model})`,
        spend: Number(metricsData?.summary?.spend || 0),
        conversations: Number(metricsData?.summary?.conversations || 0),
        content: ai.content,
      };

      const history = await saveReport(reportEntry);
      return NextResponse.json({ success: true, report: reportEntry, history });
    }

    // 3) Criar Campanha + Conjunto de Anúncios (AdSet) completo no DF
    const {
      name = "SINAL SIGN - CAMPANHA DF",
      objective = "OUTCOME_ENGAGEMENT",
      dailyBudgetBrl = 35,
      status = "PAUSED",
      ageMin = 24,
      ageMax = 60,
      radiusKm = 35,
      adSetName,
    } = body;

    const campaignParams = new URLSearchParams({
      name,
      objective,
      status,
      special_ad_categories: "[]",
      is_adset_budget_sharing_enabled: "false",
      access_token: token,
    });

    const campRes = await fetch(`${base}/${adAccountId}/campaigns`, {
      method: "POST",
      body: campaignParams,
    });
    const campData = await campRes.json();
    if (campData.error) {
      return NextResponse.json(
        { error: `Erro ao criar Campanha: ${campData.error.message}` },
        { status: 400 }
      );
    }

    const campaignId = campData.id;
    const budgetCents = Math.max(Math.round(Number(dailyBudgetBrl) * 100), 600);

    // Targeting geográfico em Brasília / Distrito Federal (lat -15.7939, lon -47.8828)
    const targeting = {
      age_min: Number(ageMin) || 24,
      age_max: Number(ageMax) || 60,
      geo_locations: {
        custom_locations: [
          {
            latitude: -15.7939,
            longitude: -47.8828,
            radius: Math.min(Math.max(Number(radiusKm) || 35, 10), 80),
            distance_unit: "kilometer",
          },
        ],
      },
      publisher_platforms: ["facebook", "instagram"],
    };

    const optimizationGoal =
      objective === "OUTCOME_TRAFFIC"
        ? "LINK_CLICKS"
        : objective === "OUTCOME_LEADS"
        ? "LEAD_GENERATION"
        : "CONVERSATIONS";

    const adSetParams = new URLSearchParams({
      name: adSetName || `${name} - Conjunto DF (${radiusKm}km)`,
      campaign_id: campaignId,
      daily_budget: String(budgetCents),
      billing_event: "IMPRESSIONS",
      optimization_goal: optimizationGoal,
      bid_strategy: "LOWEST_COST_WITHOUT_CAP",
      targeting: JSON.stringify(targeting),
      status,
      access_token: token,
    });

    if (optimizationGoal === "CONVERSATIONS") {
      adSetParams.set("destination_type", "WHATSAPP");
      adSetParams.set("promoted_object", JSON.stringify({ page_id: pageId }));
    }

    const adSetRes = await fetch(`${base}/${adAccountId}/adsets`, {
      method: "POST",
      body: adSetParams,
    });
    const adSetData = await adSetRes.json();

    return NextResponse.json({
      success: true,
      campaignId,
      adSetId: adSetData.id || null,
      adSetWarning: adSetData.error ? adSetData.error.message : null,
      status,
      name,
      dailyBudgetBrl: budgetCents / 100,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Erro na operação Meta API" },
      { status: 500 }
    );
  }
}
