"use server";

import { prisma } from "@/lib/prisma";
import { sendMetaServerEvent } from "@/lib/metaCapi";
import { siteConfig } from "@/lib/seo";
import { headers } from "next/headers";

// Sem estimativas de valor: o site apenas organiza o briefing do cliente
// e o envia pronto para o WhatsApp comercial (orçamento é feito pela equipe).

interface BriefingInput {
  serviceType: "FACHADA_ACM" | "LETRA_CAIXA" | "IMPRESSAO_UV" | "TOTEM";
  widthMeters: number;
  heightMeters: number;
  materialFinish: string;
  lightingType: "NONE" | "LED_DIRECT" | "HALO_BACKLIGHT";
  clientName?: string;
  clientPhone?: string;
  niche?: string;
  region?: string;
}

interface BriefingResult {
  success: boolean;
  squareMeters: number;
  summary: string;
  whatsappDirectUrl: string;
}

const SERVICE_LABEL: Record<BriefingInput["serviceType"], string> = {
  FACHADA_ACM: "Fachada em ACM",
  LETRA_CAIXA: "Letra Caixa",
  IMPRESSAO_UV: "Impressão UV / Adesivo",
  TOTEM: "Totem",
};

const LIGHTING_LABEL: Record<BriefingInput["lightingType"], string> = {
  NONE: "Sem iluminação",
  LED_DIRECT: "LED direto",
  HALO_BACKLIGHT: "Halo / backlight",
};

export async function buildBriefingSecure(input: BriefingInput): Promise<BriefingResult> {
  const { serviceType, widthMeters, heightMeters, materialFinish, lightingType, clientName, clientPhone, niche, region } = input;

  const width = Math.min(Math.max(Number(widthMeters) || 1, 0.2), 50);
  const height = Math.min(Math.max(Number(heightMeters) || 1, 0.2), 20);
  const squareMeters = parseFloat((width * height).toFixed(2));
  const service = SERVICE_LABEL[serviceType] ?? SERVICE_LABEL.FACHADA_ACM;
  const lighting = LIGHTING_LABEL[lightingType] ?? LIGHTING_LABEL.NONE;
  const note = `Briefing: ${service} - ${squareMeters}m² (${width}x${height}m), ${materialFinish}, ${lighting}`;

  if (clientPhone && clientPhone.length >= 10) {
    const cleanPhone = clientPhone.replace(/\D/g, "");
    const formattedPhone = cleanPhone.startsWith("55") ? cleanPhone : `55${cleanPhone}`;

    try {
      await prisma.client.upsert({
        where: { whatsapp: formattedPhone },
        update: {
          name: clientName || "Lead do Simulador",
          niche: niche || "Geral",
          cityRegion: region || "Brasília - DF",
          stage: "QUOTING",
          notes: note,
        },
        create: {
          name: clientName || "Lead do Simulador",
          whatsapp: formattedPhone,
          niche: niche || "Geral",
          cityRegion: region || "Brasília - DF",
          source: "SITE_SIMULATOR",
          stage: "QUOTING",
          notes: note,
        },
      });

      const reqHeaders = await headers();
      await sendMetaServerEvent({
        eventName: "Lead",
        userData: {
          clientIpAddress: reqHeaders.get("x-forwarded-for")?.split(",")[0]?.trim(),
          clientUserAgent: reqHeaders.get("user-agent") || undefined,
          phone: formattedPhone,
        },
        customData: { contentName: `Simulador - ${serviceType}` },
      });
    } catch (e) {
      console.error("[Prisma/CAPI Lead Save Warning]:", e);
    }
  }

  const cleanName = clientName?.trim() || "Cliente (não informado)";
  const cleanRegion = region?.trim() || "Brasília - DF";
  const cleanNiche = niche?.trim() || "Comercial / Corporativo";

  const text =
    `Olá, equipe Sinal Sign! Preenchi este briefing técnico no site:\n\n` +
    `*Nome / Empresa:* ${cleanName}\n` +
    `*Região de Instalação:* ${cleanRegion}\n` +
    `*Segmento:* ${cleanNiche}\n` +
    `*Serviço:* ${service}\n` +
    `*Medida aproximada:* ${width}m x ${height}m (${squareMeters} m²)\n` +
    `*Material/Acabamento:* ${materialFinish}\n` +
    `*Iluminação:* ${lighting}\n\n` +
    `Gostaria de agendar a medição técnica no local e receber o orçamento.`;

  return {
    success: true,
    squareMeters,
    summary: `${squareMeters} m² (${width}m x ${height}m)`,
    whatsappDirectUrl: `https://wa.me/${siteConfig.whatsapp}?text=${encodeURIComponent(text)}`,
  };
}
