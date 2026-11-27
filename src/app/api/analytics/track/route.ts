import { NextResponse } from "next/server";
import { getDecryptedIntegrations, recordSiteClickEvent } from "@/lib/marketingStore";

async function dispatchMetaCapiEvent({
  eventName,
  pagePath,
  label,
  request,
}: {
  eventName: string;
  pagePath: string;
  label: string;
  request: Request;
}) {
  try {
    const dec = getDecryptedIntegrations();
    const pixelId = dec.metaPixelId || process.env.NEXT_PUBLIC_META_PIXEL_ID || "";
    const capiToken = dec.metaCapiToken || process.env.META_CAPI_ACCESS_TOKEN || "";
    if (!pixelId || !capiToken) return;

    const forwardedFor = request.headers.get("x-forwarded-for") || "";
    const clientIp = forwardedFor.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "";
    const userAgent = request.headers.get("user-agent") || "Mozilla/5.0";
    const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://sinalsign.com.br").replace(/\/$/, "");

    const userData: Record<string, string> = {
      client_user_agent: userAgent,
    };
    if (clientIp && clientIp !== "::1" && clientIp !== "127.0.0.1") {
      userData.client_ip_address = clientIp;
    }

    await fetch(`https://graph.facebook.com/v21.0/${pixelId}/events?access_token=${encodeURIComponent(capiToken)}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        data: [
          {
            event_name: eventName,
            event_time: Math.floor(Date.now() / 1000),
            action_source: "website",
            event_source_url: `${siteUrl}${pagePath.startsWith("/") ? pagePath : `/${pagePath}`}`,
            user_data: userData,
            custom_data: {
              content_name: label,
              currency: "BRL",
            },
          },
        ],
      }),
    });
  } catch {
    // Nunca bloqueia o fluxo do cliente se a CAPI falhar
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const type =
      body.type === "SIMULATOR_COMPLETE" || body.type === "PROPOSAL_VIEW"
        ? body.type
        : "WHATSAPP_CLICK";
    const label = String(body.label || "Botão WhatsApp").slice(0, 140);
    const pagePath = String(body.pagePath || "/").slice(0, 140);

    recordSiteClickEvent({ type, label, pagePath });

    const metaEventName =
      type === "SIMULATOR_COMPLETE"
        ? "Lead"
        : type === "PROPOSAL_VIEW"
        ? "ViewContent"
        : "Contact";

    await dispatchMetaCapiEvent({
      eventName: metaEventName,
      pagePath,
      label,
      request,
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
}
