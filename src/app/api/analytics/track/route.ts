import { NextResponse } from "next/server";
import { recordSiteClickEvent } from "@/lib/marketingStore";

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
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
}
