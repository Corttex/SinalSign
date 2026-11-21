import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

// Webhook endpoint para Meta Lead Ads, Google Ads (Zapier/Make/Webhook), WhatsApp bot ou formulários externos
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  // Verificação de desafio Meta Webhook (hub.challenge)
  const mode = searchParams.get("hub.mode");
  const token = searchParams.get("hub.verify_token");
  const challenge = searchParams.get("hub.challenge");

  const expectedToken = process.env.META_WEBHOOK_VERIFY_TOKEN || "sinalsign_webhook_secret_2026";

  if (mode === "subscribe" && token === expectedToken) {
    return new NextResponse(challenge, { status: 200 });
  }

  return NextResponse.json({
    status: "active",
    endpoint: "/api/webhooks/leads",
    purpose: "Recebimento de Leads de Tráfego Pago (Meta Lead Ads, Google Ads, Zapier, Webhook)",
    timestamp: new Date().toISOString(),
  });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();

    // Extrai dados flexíveis (compatível com Meta LeadGen, Zapier, Google Ads Webhook ou custom payloads)
    let name = body.name || body.full_name || body.clientName || "Lead Webhook";
    let phone = body.phone || body.phone_number || body.whatsapp || "";
    let email = body.email || "";
    let service = body.service || body.serviceFocus || body.servico || "Comunicação Visual";
    let region = body.region || body.cidade || "Brasília - DF";
    let source = body.source || body.platform || "WEBHOOK_EXTERNAL";
    let notes = body.notes || (body.field_data ? JSON.stringify(body.field_data) : "");

    // Trata payloads específicos do Meta Leadgen
    if (body.entry && Array.isArray(body.entry)) {
      source = "META_LEAD_ADS";
      notes = `Meta LeadGen Event: ${JSON.stringify(body.entry).slice(0, 300)}`;
    }

    // Salva ou atualiza no Prisma
    const newClient = await prisma.client.create({
      data: {
        name: String(name).slice(0, 100),
        whatsapp: String(phone || "5561000000000").slice(0, 40),
        email: email ? String(email).slice(0, 100) : undefined,
        cityRegion: String(region).slice(0, 100),
        source: "META_ADS",
        stage: "QUOTING",
        notes: `Origem: ${source}. Serviço: ${service}. ${notes}`.trim(),
      },
    });

    return NextResponse.json({
      success: true,
      message: "Lead registrado com sucesso",
      clientId: newClient.id,
      timestamp: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error("[Webhook Leads Error]:", error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || "Erro ao processar webhook de lead",
      },
      { status: 500 }
    );
  }
}
