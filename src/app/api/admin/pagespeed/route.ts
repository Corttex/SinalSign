import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const strategy =
    req.nextUrl.searchParams.get("strategy") === "desktop" ? "desktop" : "mobile";
  const targetUrl =
    req.nextUrl.searchParams.get("url") ||
    process.env.NEXT_PUBLIC_SITE_URL ||
    "https://sinalsign.com.br";

  const apiKey =
    process.env.GOOGLE_PAGESPEED_API_KEY || process.env.GOOGLE_API_KEY || "";

  const params = new URLSearchParams({
    url: targetUrl,
    strategy,
  });
  params.append("category", "performance");
  params.append("category", "seo");
  params.append("category", "accessibility");
  params.append("category", "best-practices");
  if (apiKey) {
    params.set("key", apiKey);
  }

  try {
    const res = await fetch(
      `https://www.googleapis.com/pagespeedonline/v5/runPagespeed?${params.toString()}`,
      { cache: "no-store" }
    );
    const data = await res.json();

    if (!res.ok || data.error) {
      return NextResponse.json(
        { error: data.error?.message || `PageSpeed HTTP ${res.status}` },
        { status: res.status || 400 }
      );
    }

    const cats = data.lighthouseResult?.categories || {};
    const audits = data.lighthouseResult?.audits || {};

    const lcpMs = audits["largest-contentful-paint"]?.numericValue || 0;
    const inpMs =
      audits["interaction-to-next-paint"]?.numericValue ||
      audits["max-potential-fid"]?.numericValue ||
      0;
    const clsVal = audits["cumulative-layout-shift"]?.numericValue || 0;
    const ttfbMs = audits["server-response-time"]?.numericValue || 0;

    return NextResponse.json({
      url: targetUrl,
      strategy,
      fetchedAt: new Date().toISOString(),
      performance: Math.round((cats.performance?.score || 0) * 100),
      seo: Math.round((cats.seo?.score || 0) * 100),
      accessibility: Math.round((cats.accessibility?.score || 0) * 100),
      bestPractices: Math.round((cats["best-practices"]?.score || 0) * 100),
      vitals: [
        {
          label: "LCP (Largest Contentful Paint)",
          value: `${(lcpMs / 1000).toFixed(2)}s`,
          target: "< 2.5s",
          pct: Math.max(10, Math.min(100, Math.round(100 - (lcpMs / 4000) * 100))),
          status: lcpMs <= 2500 ? "Bom" : lcpMs <= 4000 ? "Médio" : "Lento",
        },
        {
          label: "INP / TBT (Interatividade)",
          value: `${Math.round(inpMs)}ms`,
          target: "< 200ms",
          pct: Math.max(10, Math.min(100, Math.round(100 - (inpMs / 600) * 100))),
          status: inpMs <= 200 ? "Bom" : inpMs <= 500 ? "Médio" : "Lento",
        },
        {
          label: "CLS (Cumulative Layout Shift)",
          value: clsVal.toFixed(2),
          target: "< 0.1",
          pct: Math.max(10, Math.min(100, Math.round(100 - (clsVal / 0.25) * 100))),
          status: clsVal <= 0.1 ? "Excelente" : clsVal <= 0.25 ? "Médio" : "Alto",
        },
        {
          label: "TTFB (Time to First Byte)",
          value: `${(ttfbMs / 1000).toFixed(2)}s`,
          target: "< 0.8s",
          pct: Math.max(10, Math.min(100, Math.round(100 - (ttfbMs / 1800) * 100))),
          status: ttfbMs <= 800 ? "Bom" : ttfbMs <= 1800 ? "Médio" : "Lento",
        },
      ],
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Erro ao consultar PageSpeed" },
      { status: 500 }
    );
  }
}
