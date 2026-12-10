import { NextRequest, NextResponse } from "next/server";

function getGoogleConfig() {
  return {
    clientId: process.env.GOOGLE_OAUTH_CLIENT_ID || "",
    clientSecret: process.env.GOOGLE_OAUTH_CLIENT_SECRET || "",
    refreshToken: process.env.GOOGLE_OAUTH_REFRESH_TOKEN || "",
    developerToken: process.env.GOOGLE_ADS_DEVELOPER_TOKEN || "",
    loginCustomerId: (process.env.GOOGLE_ADS_LOGIN_CUSTOMER_ID || "").replace(/-/g, ""),
    customerId: (process.env.GOOGLE_ADS_CUSTOMER_ID || "9143617881").replace(/-/g, ""),
    ga4PropertyId: process.env.GA4_PROPERTY_ID || "375106079",
  };
}

async function getAccessToken(clientId: string, clientSecret: string, refreshToken: string): Promise<string> {
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      refresh_token: refreshToken,
      grant_type: "refresh_token",
    }),
  });
  const data = await res.json();
  if (!res.ok || !data.access_token) {
    throw new Error(data.error_description || data.error || "Falha ao renovar Access Token Google");
  }
  return data.access_token;
}

export async function GET() {
  const cfg = getGoogleConfig();
  if (!cfg.clientId || !cfg.clientSecret || !cfg.refreshToken || !cfg.developerToken) {
    return NextResponse.json(
      { error: "Credenciais Google Ads / OAuth incompletas no .env" },
      { status: 400 }
    );
  }

  try {
    const accessToken = await getAccessToken(cfg.clientId, cfg.clientSecret, cfg.refreshToken);

    // 1) Consulta Google Ads API (Campanhas + Métricas últimos 30 dias)
    const gaql = `
      SELECT
        campaign.id,
        campaign.name,
        campaign.status,
        campaign.advertising_channel_type,
        campaign_budget.amount_micros,
        metrics.impressions,
        metrics.clicks,
        metrics.cost_micros,
        metrics.conversions,
        metrics.ctr,
        metrics.average_cpc
      FROM campaign
      WHERE segments.date DURING LAST_30_DAYS
      ORDER BY metrics.impressions DESC
      LIMIT 20
    `;

    const adsRes = await fetch(
      `https://googleads.googleapis.com/v23/customers/${cfg.customerId}/googleAds:searchStream`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
          "developer-token": cfg.developerToken,
          ...(cfg.loginCustomerId ? { "login-customer-id": cfg.loginCustomerId } : {}),
        },
        body: JSON.stringify({ query: gaql }),
      }
    );

    const adsJson = await adsRes.json();
    let adsWarning: string | null = null;
    const campaigns: any[] = [];

    if (!adsRes.ok) {
      const errMsg =
        adsJson?.[0]?.error?.message ||
        adsJson?.error?.message ||
        `Google Ads HTTP ${adsRes.status}`;
      adsWarning = errMsg;
    } else if (Array.isArray(adsJson)) {
      for (const batch of adsJson) {
        for (const row of batch.results || []) {
          campaigns.push({
            id: row.campaign?.id,
            name: row.campaign?.name,
            status: row.campaign?.status,
            channel: row.campaign?.advertisingChannelType,
            dailyBudgetBrl: Number(row.campaignBudget?.amountMicros || 0) / 1_000_000,
            impressions: Number(row.metrics?.impressions || 0),
            clicks: Number(row.metrics?.clicks || 0),
            spendBrl: Number(row.metrics?.costMicros || 0) / 1_000_000,
            conversions: Number(row.metrics?.conversions || 0),
            ctr: Number(row.metrics?.ctr || 0) * 100,
            cpcBrl: Number(row.metrics?.averageCpc || 0) / 1_000_000,
          });
        }
      }
    }

    // 2) Consulta GA4 Data API (últimos 30 dias)
    let ga4Summary = { activeUsers: 0, sessions: 0, pageViews: 0, conversions: 0 };
    try {
      const ga4Res = await fetch(
        `https://analyticsdata.googleapis.com/v1beta/properties/${cfg.ga4PropertyId}:runReport`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify({
            dateRanges: [{ startDate: "30daysAgo", endDate: "today" }],
            metrics: [
              { name: "activeUsers" },
              { name: "sessions" },
              { name: "screenPageViews" },
              { name: "conversions" },
            ],
          }),
        }
      );
      if (ga4Res.ok) {
        const ga4Data = await ga4Res.json();
        const vals = ga4Data?.rows?.[0]?.metricValues || [];
        ga4Summary = {
          activeUsers: Number(vals[0]?.value || 0),
          sessions: Number(vals[1]?.value || 0),
          pageViews: Number(vals[2]?.value || 0),
          conversions: Number(vals[3]?.value || 0),
        };
      }
    } catch {
      // ignore GA4 non-fatal
    }

    const summary = campaigns.reduce(
      (acc, c) => ({
        impressions: acc.impressions + c.impressions,
        clicks: acc.clicks + c.clicks,
        spendBrl: acc.spendBrl + c.spendBrl,
        conversions: acc.conversions + c.conversions,
      }),
      { impressions: 0, clicks: 0, spendBrl: 0, conversions: 0 }
    );

    return NextResponse.json({
      connected: true,
      customerId: cfg.customerId,
      loginCustomerId: cfg.loginCustomerId,
      ga4PropertyId: cfg.ga4PropertyId,
      adsWarning,
      summary: {
        ...summary,
        ctr: summary.impressions > 0 ? (summary.clicks / summary.impressions) * 100 : 0,
        cpcBrl: summary.clicks > 0 ? summary.spendBrl / summary.clicks : 0,
      },
      ga4Summary,
      campaigns,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Erro ao consultar Google API" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const cfg = getGoogleConfig();
  if (!cfg.clientId || !cfg.clientSecret || !cfg.refreshToken || !cfg.developerToken) {
    return NextResponse.json(
      { error: "Credenciais Google Ads incompletas no .env" },
      { status: 400 }
    );
  }

  try {
    const body = await req.json();
    const {
      name = "SinalSign - Fachadas ACM DF",
      dailyBudgetBrl = 30,
      status = "PAUSED",
    } = body;

    const accessToken = await getAccessToken(cfg.clientId, cfg.clientSecret, cfg.refreshToken);
    const headers = {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
      "developer-token": cfg.developerToken,
      "login-customer-id": cfg.loginCustomerId,
    };

    // 1) Criar orçamento diário
    const budgetRes = await fetch(
      `https://googleads.googleapis.com/v23/customers/${cfg.customerId}/campaignBudgets:mutate`,
      {
        method: "POST",
        headers,
        body: JSON.stringify({
          operations: [
            {
              create: {
                name: `${name} Budget ${Date.now()}`,
                amountMicros: String(Math.max(Math.round(Number(dailyBudgetBrl) * 1_000_000), 10_000_000)),
                deliveryMethod: "STANDARD",
              },
            },
          ],
        }),
      }
    );
    const budgetData = await budgetRes.json();
    if (!budgetRes.ok) {
      return NextResponse.json(
        { error: budgetData?.error?.message || "Erro ao criar orçamento no Google Ads" },
        { status: 400 }
      );
    }
    const budgetResourceName = budgetData.results?.[0]?.resourceName;

    // 2) Criar campanha de Pesquisa
    const campRes = await fetch(
      `https://googleads.googleapis.com/v23/customers/${cfg.customerId}/campaigns:mutate`,
      {
        method: "POST",
        headers,
        body: JSON.stringify({
          operations: [
            {
              create: {
                name,
                advertisingChannelType: "SEARCH",
                status: status === "ENABLED" ? "ENABLED" : "PAUSED",
                manualCpc: {},
                campaignBudget: budgetResourceName,
                networkSettings: {
                  targetGoogleSearch: true,
                  targetSearchNetwork: true,
                  targetContentNetwork: false,
                },
              },
            },
          ],
        }),
      }
    );
    const campData = await campRes.json();
    if (!campRes.ok) {
      return NextResponse.json(
        { error: campData?.error?.message || "Erro ao criar campanha no Google Ads" },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      resourceName: campData.results?.[0]?.resourceName,
      name,
      status,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Erro ao criar campanha Google Ads" },
      { status: 500 }
    );
  }
}
