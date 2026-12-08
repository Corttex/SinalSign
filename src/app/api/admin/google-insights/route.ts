import { NextResponse } from "next/server";

function getGoogleOAuthConfig() {
  return {
    clientId: process.env.GOOGLE_OAUTH_CLIENT_ID || "",
    clientSecret: process.env.GOOGLE_OAUTH_CLIENT_SECRET || "",
    refreshToken: process.env.GOOGLE_OAUTH_REFRESH_TOKEN || "",
    ga4PropertyId: process.env.GA4_PROPERTY_ID || "375106079",
    gscSiteUrl: process.env.GSC_SITE_URL || "sc-domain:sinalsign.com.br",
  };
}

async function getAccessToken(
  clientId: string,
  clientSecret: string,
  refreshToken: string
): Promise<string> {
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
    throw new Error(
      data.error_description || data.error || "Falha ao renovar Access Token Google"
    );
  }
  return data.access_token;
}

export interface SearchQueryRow {
  query: string;
  clicks: number;
  impressions: number;
  ctr: number;
  position: number;
}

export interface OptimizationTip {
  severity: "high" | "medium" | "tip";
  title: string;
  detail: string;
}

function formatDateIso(d: Date): string {
  return d.toISOString().slice(0, 10);
}

export async function GET() {
  const cfg = getGoogleOAuthConfig();
  if (!cfg.clientId || !cfg.clientSecret || !cfg.refreshToken) {
    return NextResponse.json(
      { error: "Credenciais Google OAuth incompletas no .env" },
      { status: 400 }
    );
  }

  const warnings: string[] = [];

  try {
    const accessToken = await getAccessToken(
      cfg.clientId,
      cfg.clientSecret,
      cfg.refreshToken
    );

    const endDate = new Date();
    const startDate = new Date(endDate.getTime() - 28 * 24 * 60 * 60 * 1000);

    const [dailyRes, channelsRes, gscRes] = await Promise.all([
      fetch(
        `https://analyticsdata.googleapis.com/v1beta/properties/${cfg.ga4PropertyId}:runReport`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify({
            dateRanges: [{ startDate: "14daysAgo", endDate: "today" }],
            dimensions: [{ name: "date" }],
            metrics: [
              { name: "activeUsers" },
              { name: "sessions" },
              { name: "screenPageViews" },
            ],
            orderBys: [{ dimension: { dimensionName: "date" } }],
          }),
        }
      ).catch((e) => {
        warnings.push(`GA4 Daily: ${e.message}`);
        return null;
      }),

      fetch(
        `https://analyticsdata.googleapis.com/v1beta/properties/${cfg.ga4PropertyId}:runReport`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify({
            dateRanges: [{ startDate: "30daysAgo", endDate: "today" }],
            dimensions: [{ name: "sessionDefaultChannelGroup" }],
            metrics: [{ name: "sessions" }, { name: "activeUsers" }],
            orderBys: [{ metric: { metricName: "sessions" }, desc: true }],
          }),
        }
      ).catch((e) => {
        warnings.push(`GA4 Channels: ${e.message}`);
        return null;
      }),

      fetch(
        `https://searchconsole.googleapis.com/webmasters/v3/sites/${encodeURIComponent(
          cfg.gscSiteUrl
        )}/searchAnalytics/query`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify({
            startDate: formatDateIso(startDate),
            endDate: formatDateIso(endDate),
            dimensions: ["query"],
            rowLimit: 12,
          }),
        }
      ).catch((e) => {
        warnings.push(`Search Console: ${e.message}`);
        return null;
      }),
    ]);

    // 1) GA4 Daily
    let ga4Daily: Array<{
      date: string;
      label: string;
      activeUsers: number;
      sessions: number;
      pageViews: number;
    }> = [];
    if (dailyRes) {
      const dailyJson = await dailyRes.json();
      if (!dailyRes.ok) {
        warnings.push(
          `GA4 Daily: ${dailyJson?.error?.message || `HTTP ${dailyRes.status}`}`
        );
      } else {
        ga4Daily = (dailyJson.rows || []).map((r: any) => {
          const raw = String(r.dimensionValues?.[0]?.value || "");
          const label =
            raw.length === 8 ? `${raw.slice(6, 8)}/${raw.slice(4, 6)}` : raw;
          return {
            date: raw,
            label,
            activeUsers: Number(r.metricValues?.[0]?.value || 0),
            sessions: Number(r.metricValues?.[1]?.value || 0),
            pageViews: Number(r.metricValues?.[2]?.value || 0),
          };
        });
      }
    }

    // 2) GA4 Channels
    let ga4Channels: Array<{
      channel: string;
      sessions: number;
      users: number;
    }> = [];
    if (channelsRes) {
      const chJson = await channelsRes.json();
      if (!channelsRes.ok) {
        warnings.push(
          `GA4 Canais: ${chJson?.error?.message || `HTTP ${channelsRes.status}`}`
        );
      } else {
        ga4Channels = (chJson.rows || []).map((r: any) => ({
          channel: String(r.dimensionValues?.[0]?.value || "Outro"),
          sessions: Number(r.metricValues?.[0]?.value || 0),
          users: Number(r.metricValues?.[1]?.value || 0),
        }));
      }
    }

    const ga4Totals = ga4Daily.reduce(
      (acc, d) => ({
        activeUsers: acc.activeUsers + d.activeUsers,
        sessions: acc.sessions + d.sessions,
        pageViews: acc.pageViews + d.pageViews,
      }),
      { activeUsers: 0, sessions: 0, pageViews: 0 }
    );

    // 3) Search Console
    let queries: SearchQueryRow[] = [];
    let totalClicks = 0;
    let totalImpressions = 0;
    let avgPosition = 0;

    if (gscRes) {
      const gscJson = await gscRes.json();
      if (!gscRes.ok) {
        warnings.push(
          `Search Console: ${gscJson?.error?.message || `HTTP ${gscRes.status}`}`
        );
      } else {
        const rows = Array.isArray(gscJson.rows) ? gscJson.rows : [];
        queries = rows.map((r: any) => ({
          query: String(r.keys?.[0] || ""),
          clicks: Number(r.clicks || 0),
          impressions: Number(r.impressions || 0),
          ctr: Number(r.ctr || 0) * 100,
          position: Number(r.position || 0),
        }));
        totalClicks = queries.reduce((a, q) => a + q.clicks, 0);
        totalImpressions = queries.reduce((a, q) => a + q.impressions, 0);
        avgPosition =
          queries.length > 0
            ? queries.reduce((a, q) => a + q.position, 0) / queries.length
            : 0;
      }
    }

    const avgCtr =
      totalImpressions > 0 ? (totalClicks / totalImpressions) * 100 : 0;

    // 4) Recomendações automáticas de melhoria
    const recommendations: OptimizationTip[] = [];

    const zeroClickHighImpr = queries.filter(
      (q) => q.impressions >= 3 && q.clicks === 0
    );
    if (zeroClickHighImpr.length > 0) {
      const top = zeroClickHighImpr.slice(0, 3).map((q) => `"${q.query}"`).join(", ");
      recommendations.push({
        severity: "high",
        title: "Consultas com impressões e 0 cliques (CTR travado)",
        detail: `O Google já exibe o site para ${top}, mas o usuário não clica. Reforce Title e Meta Description com preço/prazo e "Orçamento Rápido DF" em /admin/seo.`,
      });
    }

    const quickWins = queries.filter((q) => q.position >= 4 && q.position <= 15);
    if (quickWins.length > 0) {
      const list = quickWins
        .slice(0, 3)
        .map((q) => `"${q.query}" (pos. ${q.position.toFixed(1)})`)
        .join(", ");
      recommendations.push({
        severity: "medium",
        title: "Oportunidade rápida de Top 3 no Google",
        detail: `Palavras perto do topo: ${list}. Adicione H2 específico, FAQ e link interno apontando para a página correspondente.`,
      });
    }

    if (totalImpressions > 0 && avgCtr < 3) {
      recommendations.push({
        severity: "medium",
        title: `CTR médio em ${avgCtr.toFixed(1)}% (meta > 3,5%)`,
        detail:
          "Inclua diferenciais visuais no título (ex.: 'Fábrica Própria DF', 'Entrega Rápida', 'ACM PVDF 5 Anos') e mantenha avaliações 5 estrelas para ganhar estrelas no snippet.",
      });
    }

    if (ga4Totals.sessions < 50) {
      recommendations.push({
        severity: "tip",
        title: "Acelerar volume de tráfego e indexação",
        detail:
          "Solicite indexação das 10 páginas principais no Search Console, publique a campanha de Pesquisa no Google Ads (DF + Entorno) e valide o Meta Pixel em produção.",
      });
    }

    if (recommendations.length === 0) {
      recommendations.push({
        severity: "tip",
        title: "Monitoramento contínuo ativo",
        detail:
          "Métricas saudáveis! Continue coletando avaliações 5 estrelas no Google Maps e atualizando o portfólio com obras reais no DF.",
      });
    }

    return NextResponse.json({
      connected: true,
      syncedAt: new Date().toISOString(),
      ga4PropertyId: cfg.ga4PropertyId,
      gscSiteUrl: cfg.gscSiteUrl,
      ga4Daily,
      ga4Channels,
      ga4Totals,
      searchConsole: {
        clicks: totalClicks,
        impressions: totalImpressions,
        ctr: avgCtr,
        position: avgPosition,
        queries,
      },
      recommendations,
      warnings,
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Erro ao consultar Google Analytics / Search Console",
      },
      { status: 500 }
    );
  }
}
