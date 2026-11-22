"use client";

import { useEffect, useRef, useState } from "react";
import { OFFICIAL_SERVICES_18 } from "@/lib/officialServicesData";
import type {
  ImportedAnalyticsSnapshot,
  SavedGoogleCampaign,
  SavedMetaCampaign,
  SiteClickEvent,
} from "@/lib/marketingStore";
import {
  BarChart3,
  Bot,
  Check,
  CheckCircle2,
  Copy,
  Download,
  FileSpreadsheet,
  Image as ImageIcon,
  KeyRound,
  Layers,
  Loader2,
  Megaphone,
  MessageCircle,
  MessageSquarePlus,
  Plus,
  RefreshCw,
  Save,
  Search,
  Sparkles,
  Target,
  Trash2,
  TrendingUp,
  Upload,
  Video,
} from "lucide-react";

interface AdminMarketingInitialData {
  integrations: {
    metaPixelId: string;
    metaCapiToken?: string;
    metaCapiTokenMasked: string;
    hasMetaCapiToken: boolean;
    metaAdAccountId: string;
    metaMarketingToken?: string;
    metaMarketingTokenMasked: string;
    hasMetaMarketingToken: boolean;
    googleAdsId: string;
    googleAdsConversionLabel: string;
    ga4MeasurementId: string;
    gtmId: string;
    preferredAiProvider?: "GROQ" | "GEMINI" | "OPENROUTER" | "ANTHROPIC";
    preferredAiModel?: string;
    groqApiKey?: string;
    geminiApiKey?: string;
    openrouterApiKey?: string;
    anthropicApiKey?: string;
    flatkeyApiKey?: string;
    qwenApiKey?: string;
    huggingfaceApiKey?: string;
    geminiApiKeyMasked: string;
    hasGeminiApiKey: boolean;
    updatedAt: string;
  };
  metaCampaigns: SavedMetaCampaign[];
  googleCampaigns: SavedGoogleCampaign[];
  analyticsSnapshots: ImportedAnalyticsSnapshot[];
  siteEvents: SiteClickEvent[];
  internalMetrics: {
    whatsappClicks: number;
    simulatorEvents: number;
    topConvertingPages: { pagePath: string; count: number }[];
    dbLeadsTotal: number;
    dbMetaLeads: number;
    dbGoogleLeads: number;
    dbSimulatorLeads: number;
    dbConversations: number;
  };
}

const DF_REGIONS = [
  "Todo o Distrito Federal e Entorno",
  "Águas Claras, Taguatinga & Vicente Pires",
  "Plano Piloto (Asa Sul & Asa Norte)",
  "Sudoeste, Noroeste & Octogonal",
  "SIA, SOF Sul & Setores Comerciais",
  "Recanto das Emas, Riacho Fundo & Samambaia",
  "Ceilândia & Taguatinga Centro",
  "Guará I e II & ParkSul",
  "Lago Sul & Lago Norte",
  "Gama, Santa Maria & Valparaíso (BR-040)",
];

const LANDING_PAGES = [
  { label: "Fachadas em ACM (/fachadas-em-acm-brasilia)", url: "https://sinalsign.com.br/fachadas-em-acm-brasilia" },
  { label: "Letras Caixa 3D (/letras-caixa-brasilia)", url: "https://sinalsign.com.br/letras-caixa-brasilia" },
  { label: "Letreiros Luminosos e Totens (/letreiros-luminosos-totens-brasilia)", url: "https://sinalsign.com.br/letreiros-luminosos-totens-brasilia" },
  { label: "Corte a Laser em Acrílico (/corte-laser-acrilico-brasilia)", url: "https://sinalsign.com.br/corte-laser-acrilico-brasilia" },
  { label: "Logo em Acrílico Recepção (/logo-acrilico-recepcao-brasilia)", url: "https://sinalsign.com.br/logo-acrilico-recepcao-brasilia" },
  { label: "Impressão Digital UV e DTF (/impressao-digital-uv-dtf-brasilia)", url: "https://sinalsign.com.br/impressao-digital-uv-dtf-brasilia" },
  { label: "Adesivos e Plotagem de Veículos (/adesivos-plotagem-veiculos-brasilia)", url: "https://sinalsign.com.br/adesivos-plotagem-veiculos-brasilia" },
  { label: "Adesivos Jateados Vidros (/adesivos-jateados-vidros-divisorias-df)", url: "https://sinalsign.com.br/adesivos-jateados-vidros-divisorias-df" },
  { label: "Vitrines e Tapumes Shoppings (/adesivacao-vitrines-tapumes-shoppings-df)", url: "https://sinalsign.com.br/adesivacao-vitrines-tapumes-shoppings-df" },
  { label: "Banners e Lonas (/impressao-banners-lonas-brasilia)", url: "https://sinalsign.com.br/impressao-banners-lonas-brasilia" },
  { label: "Placas PS e PVC Sinalização (/placas-ps-pvc-sinalizacao-brasilia)", url: "https://sinalsign.com.br/placas-ps-pvc-sinalizacao-brasilia" },
  { label: "Sinalização Viária e Condomínios (/sinalizacao-viaria-estacionamentos-df)", url: "https://sinalsign.com.br/sinalizacao-viaria-estacionamentos-df" },
  { label: "Comunicação Visual Águas Claras (/comunicacao-visual-aguas-claras)", url: "https://sinalsign.com.br/comunicacao-visual-aguas-claras" },
  { label: "Guia Como Orçar Fachada ACM (/quanto-custa-fachada-acm-preco-m2-brasilia)", url: "https://sinalsign.com.br/quanto-custa-fachada-acm-preco-m2-brasilia" },
  { label: "Home Principal com Simulador (/)", url: "https://sinalsign.com.br/" },
];

export type CreativeStyleId =
  | "ENGENHARIA_ROYAL"
  | "NEON_GLASS_CYAN"
  | "IMPACTO_DOURADO"
  | "MINIMAL_ARQUITETURA"
  | "TECH_BLUEPRINT"
  | "VITRINE_LUXO"
  | "BOLD_INDUSTRIAL"
  | "EDITORIAL_REVISTA"
  | "STORY_NATIVO_REELS"
  | "SPLIT_CATALOGO";

export const CREATIVE_STYLE_TEMPLATES: {
  id: CreativeStyleId;
  name: string;
  tag: string;
  accent: string;
}[] = [
  { id: "ENGENHARIA_ROYAL", name: "1. Engenharia Royal", tag: "Clássico Sinal Sign", accent: "#303590" },
  { id: "NEON_GLASS_CYAN", name: "2. Glass & Neon LED", tag: "Moderno / Noturno", accent: "#85BCD7" },
  { id: "IMPACTO_DOURADO", name: "3. Impacto Dourado", tag: "Alta Conversão B2B", accent: "#F7E540" },
  { id: "MINIMAL_ARQUITETURA", name: "4. Minimal Arquitetura", tag: "Clínicas & Escritórios", accent: "#FFFFFF" },
  { id: "TECH_BLUEPRINT", name: "5. Blueprint CNC/Laser", tag: "Precisão Industrial", accent: "#38BDF8" },
  { id: "VITRINE_LUXO", name: "6. Vitrine Luxo Gold", tag: "Acrílico & Inox", accent: "#EAB308" },
  { id: "BOLD_INDUSTRIAL", name: "7. Bold Fábrica DF", tag: "Obras & Totens", accent: "#FACC15" },
  { id: "EDITORIAL_REVISTA", name: "8. Editorial Showcase", tag: "Portfólio Limpo", accent: "#E06196" },
  { id: "STORY_NATIVO_REELS", name: "9. Reels/Story Nativo", tag: "Orgânico & Rápido", accent: "#25D366" },
  { id: "SPLIT_CATALOGO", name: "10. Catálogo Executivo", tag: "Ficha Técnica", accent: "#85BCD7" },
];

export interface SubtitleCueItem {
  id: number;
  start: number;
  end: number;
  text: string;
}

export function SponsoredAdsManager({
  initialData,
}: {
  initialData: AdminMarketingInitialData;
}) {
  const [activeTab, setActiveTab] = useState<"META" | "GOOGLE" | "DATA_AI" | "CONNECTIONS">("META");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [statusToast, setStatusToast] = useState<string | null>(null);
  const [isGeneratingAi, setIsGeneratingAi] = useState(false);

  // Listas salvas
  const [metaCampaigns, setMetaCampaigns] = useState<SavedMetaCampaign[]>(initialData.metaCampaigns);
  const [googleCampaigns, setGoogleCampaigns] = useState<SavedGoogleCampaign[]>(initialData.googleCampaigns);
  const [snapshots, setSnapshots] = useState<ImportedAnalyticsSnapshot[]>(initialData.analyticsSnapshots);
  const [integrations, setIntegrations] = useState(initialData.integrations);

  // =========================================================================
  // ESTADO: CRIADOR DE CAMPANHA & PEÇA META ADS (Reels, Feed, Status, Vídeo)
  // =========================================================================
  const firstMeta = initialData.metaCampaigns[0];
  const [metaName, setMetaName] = useState(firstMeta?.name || "[META] Fachadas em ACM & Letras 3D — Brasília DF");
  const [metaService, setMetaService] = useState(firstMeta?.serviceFocus || OFFICIAL_SERVICES_18[0].name);
  const [metaRegion, setMetaRegion] = useState(firstMeta?.regionFocus || DF_REGIONS[1]);
  const [metaPlacement, setMetaPlacement] = useState<"REELS" | "FEED" | "STATUS_STORIES" | "VIDEO">(
    firstMeta?.placement || "REELS"
  );
  const [metaObjective, setMetaObjective] = useState<
    "WHATSAPP_MESSAGES" | "LEADS" | "REACH_AUTHORITY" | "REMARKETING"
  >(firstMeta?.objective || "WHATSAPP_MESSAGES");
  const [metaDailyBudget, setMetaDailyBudget] = useState<number>(firstMeta?.dailyBudgetBrl || 50);
  const [metaDurationDays, setMetaDurationDays] = useState<number>(firstMeta?.durationDays || 15);
  const [creativeImageUrl, setCreativeImageUrl] = useState(
    firstMeta?.creativeImageUrl || OFFICIAL_SERVICES_18[0].imageUrl
  );
  const [creativeHeadline, setCreativeHeadline] = useState(
    firstMeta?.creativeHeadline || "FACHADAS EM ACM & LETRAS 3D EM BRASÍLIA"
  );
  const [creativeSubheadline, setCreativeSubheadline] = useState(
    firstMeta?.creativeSubheadline ||
      "Fabricação 100% própria • Corte Laser & CNC • Medição técnica in loco no DF"
  );
  const [creativeBadge, setCreativeBadge] = useState(
    firstMeta?.creativeBadge || "FÁBRICA PRÓPRIA NO DF • NR-35"
  );
  const [creativeFormatRatio, setCreativeFormatRatio] = useState<"9:16" | "1:1" | "4:5">("9:16");
  const [creativeStyle, setCreativeStyle] = useState<CreativeStyleId>("ENGENHARIA_ROYAL");
  const [selectedGalleryCategory, setSelectedGalleryCategory] = useState<string>("ALL");

  // Estado do Gerador de Legendas para Vídeo com Áudio (Reels / TikTok / Status)
  const [uploadedVideoUrl, setUploadedVideoUrl] = useState<string | null>(null);
  const [uploadedVideoName, setUploadedVideoName] = useState<string>("");
  const [isTranscribingVideo, setIsTranscribingVideo] = useState<boolean>(false);
  const [subtitleStyle, setSubtitleStyle] = useState<"HORMOZI_YELLOW" | "GLASS_CYAN" | "NETFLIX_CLEAN" | "ROYAL_BADGE">("HORMOZI_YELLOW");
  const [currentVideoTime, setCurrentVideoTime] = useState<number>(0);
  const [subtitleCues, setSubtitleCues] = useState<SubtitleCueItem[]>([
    { id: 1, start: 0, end: 3.5, text: "Sua empresa em Brasília precisa de uma fachada imponente?" },
    { id: 2, start: 3.5, end: 7.5, text: "Na Sinal Sign fabricamos Fachadas em ACM e Letras 3D na nossa própria indústria no DF!" },
    { id: 3, start: 7.5, end: 11.5, text: "Corte a laser milimétrico, usinagem CNC Router e pintura PVDF resistente ao sol." },
    { id: 4, start: 11.5, end: 15.5, text: "Instalação limpa com equipe própria certificada em NR-35 em todo o Distrito Federal." },
    { id: 5, start: 15.5, end: 20.0, text: "Toque no botão do WhatsApp (61) 98485-3485 e agende sua medição técnica gratuita!" },
  ]);
  const videoPreviewRef = useRef<HTMLVideoElement | null>(null);

  const [primaryTexts, setPrimaryTexts] = useState<string[]>(firstMeta?.primaryTexts || [""]);
  const [adHeadline, setAdHeadline] = useState(firstMeta?.adHeadline || "");
  const [adDescription, setAdDescription] = useState(firstMeta?.adDescription || "");
  const [pinnedComment, setPinnedComment] = useState(firstMeta?.pinnedComment || "");
  const [commentReplies, setCommentReplies] = useState<{ trigger: string; reply: string }[]>(
    firstMeta?.commentReplies || []
  );
  const [videoScript, setVideoScript] = useState<string[]>(firstMeta?.videoScript || []);
  const [audienceSummary, setAudienceSummary] = useState(firstMeta?.audienceSummary || "");

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Sincroniza proporção do Canvas com o formato da peça selecionado
  useEffect(() => {
    if (metaPlacement === "REELS" || metaPlacement === "STATUS_STORIES") {
      setCreativeFormatRatio("9:16");
    } else if (metaPlacement === "FEED") {
      setCreativeFormatRatio("4:5");
    } else {
      setCreativeFormatRatio("1:1");
    }
  }, [metaPlacement]);

  // Renderiza a peça patrocinada no Canvas com os 10 Modelos Diferentes de Estilo de Arte
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const W = 1080;
    const H = creativeFormatRatio === "9:16" ? 1920 : creativeFormatRatio === "4:5" ? 1350 : 1080;
    canvas.width = W;
    canvas.height = H;

    let cancelled = false;
    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.src = creativeImageUrl;

    const wrapLines = (text: string, maxWidth: number, maxLines: number) => {
      const words = text.split(" ");
      const lines: string[] = [];
      let current = "";
      for (const w of words) {
        const test = current ? `${current} ${w}` : w;
        if (ctx.measureText(test).width > maxWidth) {
          if (current) lines.push(current);
          current = w;
        } else {
          current = test;
        }
      }
      if (current) lines.push(current);
      return lines.slice(0, maxLines);
    };

    const drawCoverImage = (loadedImg?: HTMLImageElement, targetY = 0, targetH = H) => {
      if (loadedImg && loadedImg.naturalWidth > 0) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, targetY, W, targetH);
        ctx.clip();
        const scale = Math.max(W / loadedImg.naturalWidth, targetH / loadedImg.naturalHeight);
        const sw = loadedImg.naturalWidth * scale;
        const sh = loadedImg.naturalHeight * scale;
        const sx = (W - sw) / 2;
        const sy = targetY + (targetH - sh) / 2;
        ctx.drawImage(loadedImg, sx, sy, sw, sh);
        ctx.restore();
      }
    };

    const drawCmykStrip = (yPos: number, height = 14) => {
      const barGrad = ctx.createLinearGradient(0, 0, W, 0);
      barGrad.addColorStop(0, "#303590");
      barGrad.addColorStop(0.35, "#85BCD7");
      barGrad.addColorStop(0.7, "#E06196");
      barGrad.addColorStop(1, "#F7E540");
      ctx.fillStyle = barGrad;
      ctx.fillRect(0, yPos, W, height);
    };

    const drawScene = (loadedImg?: HTMLImageElement) => {
      if (cancelled) return;
      ctx.fillStyle = "#06070A";
      ctx.fillRect(0, 0, W, H);

      const badgeText = (creativeBadge || "FÁBRICA PRÓPRIA DF").toUpperCase().slice(0, 36);
      const rawHeadline = (creativeHeadline || "FACHADAS EM ACM EM BRASÍLIA").toUpperCase();
      const rawSub = creativeSubheadline || "Fabricação 100% própria • Corte Laser & CNC • Medição técnica in loco no DF";
      const ctaText = "ORÇAMENTO & MEDIÇÃO: (61) 98485-3485";

      // =======================================================================
      // ESTILO 1: ENGENHARIA ROYAL (Clássico Sinal Sign)
      // =======================================================================
      if (creativeStyle === "ENGENHARIA_ROYAL") {
        drawCoverImage(loadedImg, 0, H);
        const grad = ctx.createLinearGradient(0, 0, 0, H);
        grad.addColorStop(0, "rgba(6, 7, 10, 0.72)");
        grad.addColorStop(0.38, "rgba(6, 7, 10, 0.20)");
        grad.addColorStop(0.68, "rgba(6, 7, 10, 0.80)");
        grad.addColorStop(1, "rgba(6, 7, 10, 0.97)");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, W, H);

        ctx.fillStyle = "rgba(48, 53, 144, 0.88)";
        ctx.beginPath();
        ctx.roundRect(64, 68, W - 128, 86, 22);
        ctx.fill();
        ctx.strokeStyle = "rgba(133, 188, 215, 0.6)";
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.fillStyle = "#FFFFFF";
        ctx.font = "900 32px Montserrat, Arial, sans-serif";
        ctx.fillText("SINAL SIGN", 96, 122);

        ctx.fillStyle = "#F7E540";
        ctx.font = "700 22px Montserrat, Arial, sans-serif";
        const bw = ctx.measureText(badgeText).width;
        ctx.fillText(badgeText, W - 96 - bw, 120);

        const bottomBase = H - 170;
        ctx.font = "900 62px Montserrat, Arial, sans-serif";
        const displayLines = wrapLines(rawHeadline, W - 140, 3);
        const headlineStartY = bottomBase - 220 - displayLines.length * 72;
        displayLines.forEach((line, idx) => {
          ctx.fillStyle = idx === displayLines.length - 1 ? "#85BCD7" : "#FFFFFF";
          ctx.fillText(line, 70, headlineStartY + idx * 72);
        });

        ctx.fillStyle = "#E5E7EB";
        ctx.font = "600 30px Arial, sans-serif";
        const subLines = wrapLines(rawSub, W - 140, 2);
        subLines.forEach((l, i) => ctx.fillText(l, 70, bottomBase - 140 + i * 42));

        ctx.fillStyle = "#25D366";
        ctx.beginPath();
        ctx.roundRect(70, bottomBase - 45, W - 140, 104, 26);
        ctx.fill();

        ctx.fillStyle = "#06070A";
        ctx.font = "900 33px Montserrat, Arial, sans-serif";
        const cw = ctx.measureText(ctaText).width;
        ctx.fillText(ctaText, (W - cw) / 2, bottomBase + 18);
        drawCmykStrip(H - 14, 14);
        return;
      }

      // =======================================================================
      // ESTILO 2: NEON GLASS CYAN (Card Flutuante Translúcido + Brilho LED)
      // =======================================================================
      if (creativeStyle === "NEON_GLASS_CYAN") {
        drawCoverImage(loadedImg, 0, H);
        const grad = ctx.createLinearGradient(0, 0, 0, H);
        grad.addColorStop(0, "rgba(6, 12, 24, 0.55)");
        grad.addColorStop(0.5, "rgba(6, 12, 24, 0.15)");
        grad.addColorStop(1, "rgba(6, 12, 24, 0.92)");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, W, H);

        // Moldura Neon perimetral
        ctx.strokeStyle = "rgba(133, 188, 215, 0.55)";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.roundRect(36, 36, W - 72, H - 72, 36);
        ctx.stroke();

        // Pill superior centralizada
        ctx.fillStyle = "rgba(6, 7, 10, 0.82)";
        ctx.beginPath();
        ctx.roundRect(120, 74, W - 240, 76, 38);
        ctx.fill();
        ctx.strokeStyle = "#85BCD7";
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.fillStyle = "#85BCD7";
        ctx.font = "800 24px Montserrat, Arial, sans-serif";
        const topLabel = `✦ SINAL SIGN • ${badgeText}`;
        const tw = ctx.measureText(topLabel).width;
        ctx.fillText(topLabel, (W - tw) / 2, 121);

        // Caixa Glass Inferior
        const cardH = 520;
        const cardY = H - cardH - 64;
        ctx.fillStyle = "rgba(8, 11, 18, 0.84)";
        ctx.beginPath();
        ctx.roundRect(64, cardY, W - 128, cardH, 34);
        ctx.fill();
        ctx.strokeStyle = "rgba(133, 188, 215, 0.7)";
        ctx.lineWidth = 3;
        ctx.stroke();

        ctx.font = "900 56px Montserrat, Arial, sans-serif";
        const hLines = wrapLines(rawHeadline, W - 210, 3);
        hLines.forEach((line, idx) => {
          ctx.fillStyle = idx === 0 ? "#FFFFFF" : "#85BCD7";
          ctx.fillText(line, 104, cardY + 95 + idx * 66);
        });

        ctx.fillStyle = "#D1D5DB";
        ctx.font = "500 28px Arial, sans-serif";
        const sLines = wrapLines(rawSub, W - 210, 2);
        sLines.forEach((l, i) => ctx.fillText(l, 104, cardY + 305 + i * 38));

        ctx.fillStyle = "#85BCD7";
        ctx.beginPath();
        ctx.roundRect(104, cardY + cardH - 128, W - 208, 94, 24);
        ctx.fill();

        ctx.fillStyle = "#06070A";
        ctx.font = "900 31px Montserrat, Arial, sans-serif";
        const cw = ctx.measureText(ctaText).width;
        ctx.fillText(ctaText, (W - cw) / 2, cardY + cardH - 70);
        return;
      }

      // =======================================================================
      // ESTILO 3: IMPACTO DOURADO (Alta Conversão B2B • Faixas Amarelo/Preto)
      // =======================================================================
      if (creativeStyle === "IMPACTO_DOURADO") {
        drawCoverImage(loadedImg, 0, H);
        const grad = ctx.createLinearGradient(0, 0, 0, H);
        grad.addColorStop(0, "rgba(0,0,0,0.75)");
        grad.addColorStop(0.4, "rgba(0,0,0,0.18)");
        grad.addColorStop(0.7, "rgba(0,0,0,0.85)");
        grad.addColorStop(1, "rgba(0,0,0,0.98)");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, W, H);

        // Faixa topo Amarelo Ouro
        ctx.fillStyle = "#F7E540";
        ctx.fillRect(0, 0, W, 110);
        ctx.fillStyle = "#06070A";
        ctx.font = "900 30px Montserrat, Arial, sans-serif";
        const headStrip = `SINAL SIGN BRASÍLIA  •  ${badgeText}`;
        const hsw = ctx.measureText(headStrip).width;
        ctx.fillText(headStrip, (W - hsw) / 2, 68);

        const bottomBase = H - 165;
        ctx.font = "900 64px Montserrat, Arial, sans-serif";
        const hLines = wrapLines(rawHeadline, W - 140, 3);
        const startY = bottomBase - 230 - hLines.length * 78;

        hLines.forEach((line, idx) => {
          const lw = ctx.measureText(line).width;
          if (idx === hLines.length - 1) {
            ctx.fillStyle = "#F7E540";
            ctx.fillRect(64, startY + idx * 78 - 58, lw + 32, 74);
            ctx.fillStyle = "#06070A";
            ctx.fillText(line, 80, startY + idx * 78);
          } else {
            ctx.fillStyle = "#FFFFFF";
            ctx.fillText(line, 70, startY + idx * 78);
          }
        });

        ctx.fillStyle = "#F3F4F6";
        ctx.font = "600 30px Arial, sans-serif";
        const sLines = wrapLines(rawSub, W - 140, 2);
        sLines.forEach((l, i) => ctx.fillText(l, 70, bottomBase - 135 + i * 42));

        ctx.fillStyle = "#25D366";
        ctx.beginPath();
        ctx.roundRect(70, bottomBase - 40, W - 140, 106, 20);
        ctx.fill();
        ctx.fillStyle = "#06070A";
        ctx.font = "900 33px Montserrat, Arial, sans-serif";
        const cw = ctx.measureText(ctaText).width;
        ctx.fillText(ctaText, (W - cw) / 2, bottomBase + 24);
        return;
      }

      // =======================================================================
      // ESTILO 4: MINIMAL ARQUITETURA (Clean Editorial p/ Arquitetos e Clínicas)
      // =======================================================================
      if (creativeStyle === "MINIMAL_ARQUITETURA") {
        ctx.fillStyle = "#0B0D13";
        ctx.fillRect(0, 0, W, H);

        // Imagem emoldurada com respiro elegante
        const imgMargin = 56;
        const imgH = H - 520;
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(imgMargin, imgMargin, W - imgMargin * 2, imgH, 28);
        ctx.clip();
        drawCoverImage(loadedImg, imgMargin, imgH);
        ctx.restore();

        // Tag sobre a foto
        ctx.fillStyle = "rgba(11, 13, 19, 0.85)";
        ctx.beginPath();
        ctx.roundRect(92, 92, 480, 64, 16);
        ctx.fill();
        ctx.fillStyle = "#FFFFFF";
        ctx.font = "800 22px Montserrat, Arial, sans-serif";
        ctx.fillText("SINAL SIGN • ARQUITETURA VISUAL", 116, 132);

        const textTop = imgMargin + imgH + 68;
        ctx.fillStyle = "#85BCD7";
        ctx.font = "700 22px Montserrat, Arial, sans-serif";
        ctx.fillText(badgeText, 64, textTop);

        ctx.fillStyle = "#FFFFFF";
        ctx.font = "900 50px Montserrat, Arial, sans-serif";
        const hLines = wrapLines(rawHeadline, W - 128, 2);
        hLines.forEach((l, i) => ctx.fillText(l, 64, textTop + 62 + i * 58));

        ctx.fillStyle = "#9CA3AF";
        ctx.font = "500 27px Arial, sans-serif";
        const sLines = wrapLines(rawSub, W - 128, 2);
        sLines.forEach((l, i) => ctx.fillText(l, 64, textTop + 185 + i * 38));

        ctx.fillStyle = "#FFFFFF";
        ctx.beginPath();
        ctx.roundRect(64, H - 140, W - 128, 88, 18);
        ctx.fill();
        ctx.fillStyle = "#0B0D13";
        ctx.font = "900 30px Montserrat, Arial, sans-serif";
        const cw = ctx.measureText(ctaText).width;
        ctx.fillText(ctaText, (W - cw) / 2, H - 85);
        return;
      }

      // =======================================================================
      // ESTILO 5: TECH BLUEPRINT (Grade de Engenharia CNC / Laser)
      // =======================================================================
      if (creativeStyle === "TECH_BLUEPRINT") {
        drawCoverImage(loadedImg, 0, H);
        ctx.fillStyle = "rgba(9, 18, 38, 0.72)";
        ctx.fillRect(0, 0, W, H);

        // Linhas técnicas de mira / cotas de engenharia
        ctx.strokeStyle = "rgba(56, 189, 248, 0.22)";
        ctx.lineWidth = 1;
        for (let x = 60; x < W; x += 120) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, H);
          ctx.stroke();
        }
        for (let y = 60; y < H; y += 120) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(W, y);
          ctx.stroke();
        }

        // Cantoneiras de precisão CAD
        ctx.strokeStyle = "#38BDF8";
        ctx.lineWidth = 5;
        const c = 48;
        const len = 60;
        // Top-left
        ctx.beginPath(); ctx.moveTo(c, c + len); ctx.lineTo(c, c); ctx.lineTo(c + len, c); ctx.stroke();
        // Top-right
        ctx.beginPath(); ctx.moveTo(W - c - len, c); ctx.lineTo(W - c, c); ctx.lineTo(W - c, c + len); ctx.stroke();
        // Bottom-left
        ctx.beginPath(); ctx.moveTo(c, H - c - len); ctx.lineTo(c, H - c); ctx.lineTo(c + len, H - c); ctx.stroke();
        // Bottom-right
        ctx.beginPath(); ctx.moveTo(W - c - len, H - c); ctx.lineTo(W - c, H - c); ctx.lineTo(W - c, H - c - len); ctx.stroke();

        ctx.fillStyle = "rgba(15, 23, 42, 0.9)";
        ctx.fillRect(84, 84, W - 168, 74);
        ctx.strokeStyle = "#38BDF8";
        ctx.lineWidth = 2;
        ctx.strokeRect(84, 84, W - 168, 74);

        ctx.fillStyle = "#38BDF8";
        ctx.font = "800 24px monospace";
        ctx.fillText(`CAD/CNC SPEC // SINAL SIGN DF // ${badgeText}`, 110, 130);

        const boxY = H - 560;
        ctx.fillStyle = "rgba(6, 11, 25, 0.92)";
        ctx.fillRect(84, boxY, W - 168, 450);
        ctx.strokeStyle = "#38BDF8";
        ctx.strokeRect(84, boxY, W - 168, 450);

        ctx.fillStyle = "#FFFFFF";
        ctx.font = "900 54px Montserrat, Arial, sans-serif";
        const hLines = wrapLines(rawHeadline, W - 230, 3);
        hLines.forEach((l, i) => ctx.fillText(l, 116, boxY + 86 + i * 64));

        ctx.fillStyle = "#93C5FD";
        ctx.font = "500 27px monospace";
        const sLines = wrapLines(rawSub, W - 230, 2);
        sLines.forEach((l, i) => ctx.fillText(l, 116, boxY + 275 + i * 38));

        ctx.fillStyle = "#38BDF8";
        ctx.fillRect(116, boxY + 340, W - 232, 82);
        ctx.fillStyle = "#06070A";
        ctx.font = "900 30px Montserrat, Arial, sans-serif";
        const cw = ctx.measureText(ctaText).width;
        ctx.fillText(ctaText, (W - cw) / 2, boxY + 392);
        return;
      }

      // =======================================================================
      // ESTILO 6: VITRINE LUXO GOLD (Acrílico Espelhado, Inox & Recepção)
      // =======================================================================
      if (creativeStyle === "VITRINE_LUXO") {
        drawCoverImage(loadedImg, 0, H);
        const grad = ctx.createLinearGradient(0, 0, 0, H);
        grad.addColorStop(0, "rgba(10, 8, 4, 0.78)");
        grad.addColorStop(0.4, "rgba(10, 8, 4, 0.20)");
        grad.addColorStop(1, "rgba(10, 8, 4, 0.96)");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, W, H);

        // Moldura Dupla Dourada
        ctx.strokeStyle = "rgba(247, 229, 64, 0.65)";
        ctx.lineWidth = 3;
        ctx.strokeRect(46, 46, W - 92, H - 92);
        ctx.strokeStyle = "rgba(247, 229, 64, 0.25)";
        ctx.lineWidth = 1;
        ctx.strokeRect(58, 58, W - 116, H - 116);

        ctx.fillStyle = "#F7E540";
        ctx.font = "800 26px Montserrat, Arial, sans-serif";
        const topTitle = "★  SINAL SIGN • LINHA PREMIUM & CORPORATIVA  ★";
        const ttw = ctx.measureText(topTitle).width;
        ctx.fillText(topTitle, (W - ttw) / 2, 115);

        const bottomBase = H - 180;
        ctx.font = "900 58px Montserrat, Arial, sans-serif";
        const hLines = wrapLines(rawHeadline, W - 180, 3);
        const startY = bottomBase - 210 - hLines.length * 68;
        hLines.forEach((line, idx) => {
          ctx.fillStyle = idx === 0 ? "#F7E540" : "#FFFFFF";
          const lw = ctx.measureText(line).width;
          ctx.fillText(line, (W - lw) / 2, startY + idx * 68);
        });

        ctx.fillStyle = "#E5E7EB";
        ctx.font = "500 28px Arial, sans-serif";
        const sLines = wrapLines(rawSub, W - 180, 2);
        sLines.forEach((l, i) => {
          const lw = ctx.measureText(l).width;
          ctx.fillText(l, (W - lw) / 2, bottomBase - 135 + i * 40);
        });

        ctx.fillStyle = "#F7E540";
        ctx.beginPath();
        ctx.roundRect(96, bottomBase - 36, W - 192, 96, 48);
        ctx.fill();
        ctx.fillStyle = "#06070A";
        ctx.font = "900 31px Montserrat, Arial, sans-serif";
        const cw = ctx.measureText(ctaText).width;
        ctx.fillText(ctaText, (W - cw) / 2, bottomBase + 22);
        return;
      }

      // =======================================================================
      // ESTILO 7: BOLD INDUSTRIAL DF (Barra Lateral Vertical + Foco Fábrica)
      // =======================================================================
      if (creativeStyle === "BOLD_INDUSTRIAL") {
        drawCoverImage(loadedImg, 0, H);
        const grad = ctx.createLinearGradient(0, 0, W, H);
        grad.addColorStop(0, "rgba(6, 7, 10, 0.92)");
        grad.addColorStop(0.55, "rgba(6, 7, 10, 0.55)");
        grad.addColorStop(1, "rgba(6, 7, 10, 0.95)");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, W, H);

        // Barra Lateral Esquerda Ciano/Royal
        ctx.fillStyle = "#303590";
        ctx.fillRect(0, 0, 34, H);
        ctx.fillStyle = "#F7E540";
        ctx.fillRect(34, 0, 10, H);

        ctx.fillStyle = "#F7E540";
        ctx.font = "900 26px Montserrat, Arial, sans-serif";
        ctx.fillText(`INDÚSTRIA PRÓPRIA NO DF  //  ${badgeText}`, 90, 110);

        ctx.fillStyle = "#FFFFFF";
        ctx.font = "900 44px Montserrat, Arial, sans-serif";
        ctx.fillText("SINAL SIGN COMUNICAÇÃO VISUAL", 90, 165);

        const bottomBase = H - 175;
        ctx.font = "900 66px Montserrat, Arial, sans-serif";
        const hLines = wrapLines(rawHeadline, W - 160, 3);
        const startY = bottomBase - 220 - hLines.length * 76;
        hLines.forEach((l, i) => {
          ctx.fillStyle = i % 2 === 1 ? "#F7E540" : "#FFFFFF";
          ctx.fillText(l, 90, startY + i * 76);
        });

        ctx.fillStyle = "#D1D5DB";
        ctx.font = "600 30px Arial, sans-serif";
        const sLines = wrapLines(rawSub, W - 160, 2);
        sLines.forEach((l, i) => ctx.fillText(l, 90, bottomBase - 140 + i * 42));

        ctx.fillStyle = "#25D366";
        ctx.beginPath();
        ctx.roundRect(90, bottomBase - 42, W - 160, 104, 18);
        ctx.fill();
        ctx.fillStyle = "#06070A";
        ctx.font = "900 32px Montserrat, Arial, sans-serif";
        ctx.fillText(`📲 ${ctaText}`, 130, bottomBase + 22);
        return;
      }

      // =======================================================================
      // ESTILO 8: EDITORIAL REVISTA (Portfólio Showcase com Destaque Magenta)
      // =======================================================================
      if (creativeStyle === "EDITORIAL_REVISTA") {
        drawCoverImage(loadedImg, 0, H);
        const grad = ctx.createLinearGradient(0, 0, 0, H);
        grad.addColorStop(0, "rgba(6, 7, 10, 0.85)");
        grad.addColorStop(0.32, "rgba(6, 7, 10, 0.05)");
        grad.addColorStop(0.68, "rgba(6, 7, 10, 0.70)");
        grad.addColorStop(1, "rgba(6, 7, 10, 0.96)");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, W, H);

        // Cabeçalho estilo capa de revista de arquitetura
        ctx.fillStyle = "#E06196";
        ctx.beginPath();
        ctx.roundRect(70, 68, 290, 54, 12);
        ctx.fill();
        ctx.fillStyle = "#FFFFFF";
        ctx.font = "900 22px Montserrat, Arial, sans-serif";
        ctx.fillText("PORTFÓLIO REAL DF", 94, 103);

        ctx.fillStyle = "#FFFFFF";
        ctx.font = "900 34px Montserrat, Arial, sans-serif";
        const brandR = "SINAL SIGN";
        const brw = ctx.measureText(brandR).width;
        ctx.fillText(brandR, W - 70 - brw, 106);

        const bottomBase = H - 170;
        ctx.font = "900 60px Montserrat, Arial, sans-serif";
        const hLines = wrapLines(rawHeadline, W - 140, 3);
        const startY = bottomBase - 220 - hLines.length * 70;
        hLines.forEach((l, i) => {
          ctx.fillStyle = "#FFFFFF";
          ctx.fillText(l, 70, startY + i * 70);
        });

        // Linha divisória CMYK
        drawCmykStrip(bottomBase - 185, 8);

        ctx.fillStyle = "#F3F4F6";
        ctx.font = "600 29px Arial, sans-serif";
        const sLines = wrapLines(rawSub, W - 140, 2);
        sLines.forEach((l, i) => ctx.fillText(l, 70, bottomBase - 135 + i * 40));

        ctx.fillStyle = "#E06196";
        ctx.beginPath();
        ctx.roundRect(70, bottomBase - 42, W - 140, 100, 24);
        ctx.fill();
        ctx.fillStyle = "#FFFFFF";
        ctx.font = "900 32px Montserrat, Arial, sans-serif";
        const cw = ctx.measureText(ctaText).width;
        ctx.fillText(ctaText, (W - cw) / 2, bottomBase + 19);
        return;
      }

      // =======================================================================
      // ESTILO 9: STORY / REELS NATIVO (Caixas estilo Sticker Nativo Instagram)
      // =======================================================================
      if (creativeStyle === "STORY_NATIVO_REELS") {
        drawCoverImage(loadedImg, 0, H);
        const grad = ctx.createLinearGradient(0, 0, 0, H);
        grad.addColorStop(0, "rgba(0,0,0,0.45)");
        grad.addColorStop(0.5, "rgba(0,0,0,0.10)");
        grad.addColorStop(1, "rgba(0,0,0,0.85)");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, W, H);

        // Sticker Superior Estilo Location/Mention do Instagram
        ctx.fillStyle = "#FFFFFF";
        ctx.beginPath();
        ctx.roundRect(74, 86, W - 148, 84, 24);
        ctx.fill();

        ctx.fillStyle = "#303590";
        ctx.font = "900 27px Montserrat, Arial, sans-serif";
        const stText = `📍 BRASÍLIA - DF  •  @SINAL_SIGN`;
        const stw = ctx.measureText(stText).width;
        ctx.fillText(stText, (W - stw) / 2, 138);

        // Caixas de texto estilo legenda nativa Reels centralizadas
        const bottomBase = H - 200;
        ctx.font = "900 54px Montserrat, Arial, sans-serif";
        const hLines = wrapLines(rawHeadline, W - 180, 3);
        const startY = bottomBase - 230 - hLines.length * 76;

        hLines.forEach((line, idx) => {
          const lw = ctx.measureText(line).width;
          ctx.fillStyle = idx === hLines.length - 1 ? "#303590" : "rgba(6, 7, 10, 0.88)";
          ctx.beginPath();
          ctx.roundRect((W - lw) / 2 - 28, startY + idx * 76 - 54, lw + 56, 70, 16);
          ctx.fill();

          ctx.fillStyle = idx === hLines.length - 1 ? "#F7E540" : "#FFFFFF";
          ctx.fillText(line, (W - lw) / 2, startY + idx * 76);
        });

        // Subheadline pill
        ctx.fillStyle = "rgba(0, 0, 0, 0.78)";
        ctx.beginPath();
        ctx.roundRect(74, bottomBase - 160, W - 148, 102, 20);
        ctx.fill();
        ctx.fillStyle = "#FFFFFF";
        ctx.font = "600 27px Arial, sans-serif";
        const sLines = wrapLines(rawSub, W - 190, 2);
        sLines.forEach((l, i) => {
          const lw = ctx.measureText(l).width;
          ctx.fillText(l, (W - lw) / 2, bottomBase - 115 + i * 36);
        });

        // Sticker CTA Verde WhatsApp
        ctx.fillStyle = "#25D366";
        ctx.beginPath();
        ctx.roundRect(74, bottomBase - 32, W - 148, 104, 52);
        ctx.fill();
        ctx.fillStyle = "#06070A";
        ctx.font = "900 32px Montserrat, Arial, sans-serif";
        const cw = ctx.measureText(ctaText).width;
        ctx.fillText(ctaText, (W - cw) / 2, bottomBase + 31);
        return;
      }

      // =======================================================================
      // ESTILO 10: SPLIT CATÁLOGO EXECUTIVO (Foto 62% Topo + Painel Técnico 38%)
      // =======================================================================
      const splitY = Math.round(H * 0.58);
      drawCoverImage(loadedImg, 0, splitY);

      // Badge flutuante no topo da foto
      ctx.fillStyle = "rgba(6, 7, 10, 0.86)";
      ctx.beginPath();
      ctx.roundRect(56, 56, W - 112, 76, 18);
      ctx.fill();
      ctx.fillStyle = "#F7E540";
      ctx.font = "900 25px Montserrat, Arial, sans-serif";
      ctx.fillText(`SINAL SIGN  •  ${badgeText}`, 84, 103);

      // Painel Técnico Inferior Azul/Grafite
      const panelGrad = ctx.createLinearGradient(0, splitY, 0, H);
      panelGrad.addColorStop(0, "#0E1326");
      panelGrad.addColorStop(1, "#06070A");
      ctx.fillStyle = panelGrad;
      ctx.fillRect(0, splitY, W, H - splitY);
      drawCmykStrip(splitY - 6, 12);

      ctx.fillStyle = "#FFFFFF";
      ctx.font = "900 54px Montserrat, Arial, sans-serif";
      const hLines = wrapLines(rawHeadline, W - 140, 2);
      hLines.forEach((l, i) => ctx.fillText(l, 70, splitY + 86 + i * 62));

      ctx.fillStyle = "#85BCD7";
      ctx.font = "600 28px Arial, sans-serif";
      const sLines = wrapLines(rawSub, W - 140, 2);
      sLines.forEach((l, i) => ctx.fillText(l, 70, splitY + 215 + i * 40));

      ctx.fillStyle = "#25D366";
      ctx.beginPath();
      ctx.roundRect(70, H - 145, W - 140, 96, 22);
      ctx.fill();
      ctx.fillStyle = "#06070A";
      ctx.font = "900 32px Montserrat, Arial, sans-serif";
      const cw = ctx.measureText(ctaText).width;
      ctx.fillText(ctaText, (W - cw) / 2, H - 86);
    };

    img.onload = () => drawScene(img);
    img.onerror = () => drawScene();

    return () => {
      cancelled = true;
    };
  }, [
    creativeImageUrl,
    creativeHeadline,
    creativeSubheadline,
    creativeBadge,
    creativeFormatRatio,
    creativeStyle,
  ]);

  // =========================================================================
  // ESTADO: CRIADOR DE CAMPANHA GOOGLE ADS (Rede de Pesquisa)
  // =========================================================================
  const firstGoogle = initialData.googleCampaigns[0];
  const [googleName, setGoogleName] = useState(
    firstGoogle?.name || "[SEARCH] Fachadas ACM & Comunicação Visual Brasília DF"
  );
  const [googleService, setGoogleService] = useState(
    firstGoogle?.serviceFocus || "Fachadas em ACM & Letras Caixa"
  );
  const [googleRegion, setGoogleRegion] = useState(firstGoogle?.regionFocus || DF_REGIONS[0]);
  const [googleLandingUrl, setGoogleLandingUrl] = useState(
    firstGoogle?.landingPageUrl || LANDING_PAGES[0].url
  );
  const [googleDailyBudget, setGoogleDailyBudget] = useState<number>(firstGoogle?.dailyBudgetBrl || 65);
  const [googleDurationDays, setGoogleDurationDays] = useState<number>(firstGoogle?.durationDays || 30);
  const [googleBidding, setGoogleBidding] = useState(
    firstGoogle?.biddingStrategy ||
      "Maximizar Cliques (Limite CPC R$ 4,80) -> Maximizar Conversões após 15 conversões"
  );
  const [keywordsExactText, setKeywordsExactText] = useState(
    (firstGoogle?.keywordsExact || []).join("\n")
  );
  const [keywordsPhraseText, setKeywordsPhraseText] = useState(
    (firstGoogle?.keywordsPhrase || []).join("\n")
  );
  const [negativeKeywordsText, setNegativeKeywordsText] = useState(
    (firstGoogle?.negativeKeywords || []).join("\n")
  );
  const [headlines30, setHeadlines30] = useState<string[]>(firstGoogle?.headlines30 || []);
  const [descriptions90, setDescriptions90] = useState<string[]>(firstGoogle?.descriptions90 || []);
  const [displayPath1, setDisplayPath1] = useState(firstGoogle?.displayPath1 || "Fachadas-ACM");
  const [displayPath2, setDisplayPath2] = useState(firstGoogle?.displayPath2 || "Brasilia-DF");
  const [sitelinks, setSitelinks] = useState(firstGoogle?.sitelinks || []);
  const [calloutsText, setCalloutsText] = useState((firstGoogle?.callouts || []).join(" • "));
  const [snippetsText, setSnippetsText] = useState(
    (firstGoogle?.structuredSnippets || []).join(" • ")
  );

  // =========================================================================
  // ESTADO: DADOS AUTOMÁTICOS, IMPORTAÇÃO & DIAGNÓSTICO IA
  // =========================================================================
  const [isSyncingMeta, setIsSyncingMeta] = useState(false);
  const [manualPeriod, setManualPeriod] = useState("Últimos 30 dias (Meta / Instagram / Google)");
  const [manualImpressions, setManualImpressions] = useState("");
  const [manualReach, setManualReach] = useState("");
  const [manualClicks, setManualClicks] = useState("");
  const [manualConversations, setManualConversations] = useState("");
  const [manualSpend, setManualSpend] = useState("");
  const [manualNotes, setManualNotes] = useState("");
  const [aiAuditResult, setAiAuditResult] = useState<{
    seoActions: string[];
    bestCreativeFormat: string;
    captionAlignment: string;
    budgetRecommendation: string;
    readyToSponsorCopy: string;
    usedGemini?: boolean;
  } | null>(null);

  // =========================================================================
  // ESTADO: CONEXÕES (PIXELS, GA4, GOOGLE ADS, META API, CHAVES DE IA VISÍVEIS)
  // =========================================================================
  const [formPixelId, setFormPixelId] = useState(integrations.metaPixelId);
  const [formCapiToken, setFormCapiToken] = useState(integrations.metaCapiToken || "");
  const [formAdAccountId, setFormAdAccountId] = useState(integrations.metaAdAccountId);
  const [formMetaMarketingToken, setFormMetaMarketingToken] = useState(
    integrations.metaMarketingToken || ""
  );
  const [formGoogleAdsId, setFormGoogleAdsId] = useState(integrations.googleAdsId);
  const [formGoogleConversionLabel, setFormGoogleConversionLabel] = useState(
    integrations.googleAdsConversionLabel
  );
  const [formGa4Id, setFormGa4Id] = useState(integrations.ga4MeasurementId);
  const [formGtmId, setFormGtmId] = useState(integrations.gtmId);

  const [formAiProvider, setFormAiProvider] = useState<
    "GROQ" | "GEMINI" | "OPENROUTER" | "ANTHROPIC"
  >(integrations.preferredAiProvider || "GROQ");
  const [formAiModel, setFormAiModel] = useState(
    integrations.preferredAiModel || "openai/gpt-oss-120b"
  );
  const [formGroqKey, setFormGroqKey] = useState(integrations.groqApiKey || "");
  const [formGeminiKey, setFormGeminiKey] = useState(integrations.geminiApiKey || "");
  const [formOpenrouterKey, setFormOpenrouterKey] = useState(integrations.openrouterApiKey || "");
  const [formAnthropicKey, setFormAnthropicKey] = useState(integrations.anthropicApiKey || "");
  const [formFlatkeyKey, setFormFlatkeyKey] = useState(integrations.flatkeyApiKey || "");
  const [formQwenKey, setFormQwenKey] = useState(integrations.qwenApiKey || "");
  const [formHuggingfaceKey, setFormHuggingfaceKey] = useState(
    integrations.huggingfaceApiKey || ""
  );
  const [aiImagePrompt, setAiImagePrompt] = useState(
    "Modern commercial store facade in dark gray ACM aluminum composite with 3D illuminated LED channel letters at night in Brasilia, architectural photography, 8k"
  );
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const [isSavingConnections, setIsSavingConnections] = useState(false);

  const showToast = (msg: string) => {
    setStatusToast(msg);
    setTimeout(() => setStatusToast(null), 4000);
  };

  const copyText = (key: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleDownloadCreativePng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement("a");
    const slug = metaService
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-");
    link.download = `peca-patrocinada-sinal-sign-${slug}-${creativeFormatRatio.replace(":", "x")}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
    showToast("Peça patrocinada baixada em PNG de alta resolução!");
  };

  const handleCustomImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setCreativeImageUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  // Upload de Vídeo com Áudio + Transcrição Automática (Groq Whisper / IA)
  const handleVideoFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const localUrl = URL.createObjectURL(file);
    setUploadedVideoUrl(localUrl);
    setUploadedVideoName(file.name);
    setIsTranscribingVideo(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("serviceFocus", metaService);
      formData.append("regionFocus", metaRegion);
      formData.append("durationSec", "24");

      const res = await fetch("/api/admin/patrocinados/transcribe", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (data.success && Array.isArray(data.cues)) {
        setSubtitleCues(data.cues);
        showToast(
          data.note ||
            `Áudio do vídeo transcrito e legendas sincronizadas geradas (${data.cues.length} blocos)!`
        );
      } else {
        showToast(data.error || "Não foi possível transcrever o áudio automaticamente.");
      }
    } catch {
      showToast("Vídeo carregado! Use o botão 'Gerar Legendas IA' ou edite os blocos abaixo.");
    } finally {
      setIsTranscribingVideo(false);
    }
  };

  const handleGenerateAiSubtitlesFromScript = async () => {
    setIsTranscribingVideo(true);
    try {
      const res = await fetch("/api/admin/patrocinados/transcribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceFocus: metaService,
          regionFocus: metaRegion,
          durationSec: 24,
          customScript: videoScript.join("\n"),
        }),
      });
      const data = await res.json();
      if (data.success && Array.isArray(data.cues)) {
        setSubtitleCues(data.cues);
        showToast("Legendas dinâmicas geradas e sincronizadas com o serviço selecionado!");
      }
    } finally {
      setIsTranscribingVideo(false);
    }
  };

  const handleDownloadSrtFile = () => {
    const pad = (n: number, z = 2) => String(n).padStart(z, "0");
    const fmt = (sec: number) => {
      const hrs = Math.floor(sec / 3600);
      const mins = Math.floor((sec % 3600) / 60);
      const secs = Math.floor(sec % 60);
      const ms = Math.round((sec - Math.floor(sec)) * 1000);
      return `${pad(hrs)}:${pad(mins)}:${pad(secs)},${pad(ms, 3)}`;
    };
    const srtContent = subtitleCues
      .map((c, i) => `${i + 1}\n${fmt(c.start)} --> ${fmt(c.end)}\n${c.text}\n`)
      .join("\n");
    const blob = new Blob([srtContent], { type: "text/plain;charset=utf-8" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `legendas-sinal-sign-${metaService.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.srt`;
    link.click();
    showToast("Arquivo de legenda .SRT baixado (pronto para Instagram, Meta Ads ou CapCut)!");
  };

  // Lista completa de fotos reais do próprio site filtradas pela categoria escolhida
  const siteRealPortfolioPhotos = (() => {
    if (selectedGalleryCategory === "ALL") {
      const all: { url: string; label: string; categoryName: string }[] = [];
      for (const srv of OFFICIAL_SERVICES_18) {
        if (srv.imageUrl) {
          all.push({ url: srv.imageUrl, label: `${srv.name} (Capa)`, categoryName: srv.name });
        }
        for (const p of (srv.realPhotos || []).slice(0, 4)) {
          if (p !== srv.imageUrl) {
            all.push({ url: p, label: srv.name, categoryName: srv.name });
          }
        }
      }
      return all;
    }
    const found = OFFICIAL_SERVICES_18.find((s) => s.id === selectedGalleryCategory);
    if (!found) return [];
    const list = (found.realPhotos?.length ? found.realPhotos : [found.imageUrl]).map((url, idx) => ({
      url,
      label: `${found.name} #${idx + 1}`,
      categoryName: found.name,
    }));
    return list;
  })();

  const activeSubtitleCue =
    subtitleCues.find((c) => currentVideoTime >= c.start && currentVideoTime <= c.end) ||
    subtitleCues[0];

  const handleGenerateMetaWithAi = async () => {
    setIsGeneratingAi(true);
    try {
      const res = await fetch("/api/admin/patrocinados", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "GENERATE_WITH_AI",
          mode: "META",
          params: {
            serviceFocus: metaService,
            regionFocus: metaRegion,
            placement: metaPlacement,
            dailyBudgetBrl: metaDailyBudget,
            durationDays: metaDurationDays,
          },
        }),
      });
      const data = await res.json();
      if (data.success && data.result) {
        const r = data.result;
        if (r.creativeHeadline) setCreativeHeadline(r.creativeHeadline);
        if (r.creativeSubheadline) setCreativeSubheadline(r.creativeSubheadline);
        if (r.creativeBadge) setCreativeBadge(r.creativeBadge);
        if (r.adHeadline) setAdHeadline(r.adHeadline);
        if (r.adDescription) setAdDescription(r.adDescription);
        if (Array.isArray(r.primaryTexts) && r.primaryTexts.length) setPrimaryTexts(r.primaryTexts);
        if (r.pinnedComment) setPinnedComment(r.pinnedComment);
        if (Array.isArray(r.commentReplies)) setCommentReplies(r.commentReplies);
        if (Array.isArray(r.videoScript)) setVideoScript(r.videoScript);
        if (r.audienceSummary) setAudienceSummary(r.audienceSummary);
        setMetaName(`[META - ${metaPlacement}] ${metaService} — ${metaRegion}`);
        showToast(
          data.usedGemini
            ? "Peça, legendas, comentários e roteiro gerados com Google Gemini!"
            : "Peça, legendas, comentários e roteiro gerados para o serviço selecionado!"
        );
      }
    } finally {
      setIsGeneratingAi(false);
    }
  };

  const handleSaveMetaCampaign = async () => {
    const totalBudgetBrl = metaDailyBudget * metaDurationDays;
    const res = await fetch("/api/admin/patrocinados", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "SAVE_META_CAMPAIGN",
        payload: {
          platform: "META",
          name: metaName,
          serviceFocus: metaService,
          regionFocus: metaRegion,
          placement: metaPlacement,
          objective: metaObjective,
          dailyBudgetBrl: metaDailyBudget,
          durationDays: metaDurationDays,
          totalBudgetBrl,
          creativeImageUrl,
          creativeHeadline,
          creativeSubheadline,
          creativeBadge,
          primaryTexts,
          adHeadline,
          adDescription,
          pinnedComment,
          commentReplies,
          videoScript,
          audienceSummary,
          status: "READY",
        },
      }),
    });
    const data = await res.json();
    if (data.success && data.campaign) {
      setMetaCampaigns((prev) => [data.campaign, ...prev.filter((c) => c.id !== data.campaign.id)]);
      showToast("Campanha Meta Ads salva no painel!");
    }
  };

  const handleGenerateGoogleWithAi = async () => {
    setIsGeneratingAi(true);
    try {
      const res = await fetch("/api/admin/patrocinados", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "GENERATE_WITH_AI",
          mode: "GOOGLE",
          params: {
            serviceFocus: googleService,
            regionFocus: googleRegion,
            landingPageUrl: googleLandingUrl,
          },
        }),
      });
      const data = await res.json();
      if (data.success && data.result) {
        const r = data.result;
        if (Array.isArray(r.keywordsExact)) setKeywordsExactText(r.keywordsExact.join("\n"));
        if (Array.isArray(r.keywordsPhrase)) setKeywordsPhraseText(r.keywordsPhrase.join("\n"));
        if (Array.isArray(r.negativeKeywords)) setNegativeKeywordsText(r.negativeKeywords.join("\n"));
        if (Array.isArray(r.headlines30)) setHeadlines30(r.headlines30);
        if (Array.isArray(r.descriptions90)) setDescriptions90(r.descriptions90);
        if (r.displayPath1) setDisplayPath1(r.displayPath1);
        if (r.displayPath2) setDisplayPath2(r.displayPath2);
        setGoogleName(`[SEARCH] ${googleService} — ${googleRegion}`);
        showToast(
          data.usedGemini
            ? "Campanha de Pesquisa Google Ads gerada com Google Gemini!"
            : "Campanha de Pesquisa Google Ads gerada para o serviço selecionado!"
        );
      }
    } finally {
      setIsGeneratingAi(false);
    }
  };

  const handleSaveGoogleCampaign = async () => {
    const totalBudgetBrl = googleDailyBudget * googleDurationDays;
    const res = await fetch("/api/admin/patrocinados", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "SAVE_GOOGLE_CAMPAIGN",
        payload: {
          platform: "GOOGLE",
          name: googleName,
          serviceFocus: googleService,
          regionFocus: googleRegion,
          landingPageUrl: googleLandingUrl,
          dailyBudgetBrl: googleDailyBudget,
          durationDays: googleDurationDays,
          totalBudgetBrl,
          biddingStrategy: googleBidding,
          keywordsExact: keywordsExactText.split("\n").map((s) => s.trim()).filter(Boolean),
          keywordsPhrase: keywordsPhraseText.split("\n").map((s) => s.trim()).filter(Boolean),
          negativeKeywords: negativeKeywordsText.split("\n").map((s) => s.trim()).filter(Boolean),
          headlines30,
          descriptions90,
          displayPath1,
          displayPath2,
          sitelinks,
          callouts: calloutsText.split("•").map((s) => s.trim()).filter(Boolean),
          structuredSnippets: snippetsText.split("•").map((s) => s.trim()).filter(Boolean),
          status: "READY",
        },
      }),
    });
    const data = await res.json();
    if (data.success && data.campaign) {
      setGoogleCampaigns((prev) => [
        data.campaign,
        ...prev.filter((c) => c.id !== data.campaign.id),
      ]);
      showToast("Campanha Google Ads salva no painel!");
    }
  };

  const handleExportGoogleCampaignTxt = () => {
    const content = [
      `=== CAMPANHA GOOGLE ADS (REDE DE PESQUISA) ===`,
      `Nome da Campanha: ${googleName}`,
      `Serviço Foco: ${googleService}`,
      `Região Alvo: ${googleRegion} (Opção de local: Presença — Pessoas que estão na região)`,
      `URL Final: ${googleLandingUrl}`,
      `Orçamento Diário: R$ ${googleDailyBudget}/dia | Total (${googleDurationDays} dias): R$ ${googleDailyBudget * googleDurationDays}`,
      `Estratégia de Lance: ${googleBidding}`,
      ``,
      `--- PALAVRAS-CHAVE EXATAS ---`,
      keywordsExactText,
      ``,
      `--- PALAVRAS-CHAVE DE FRASE ---`,
      keywordsPhraseText,
      ``,
      `--- PALAVRAS-CHAVE NEGATIVAS ---`,
      negativeKeywordsText,
      ``,
      `--- TÍTULOS DO ANÚNCIO RESPONSIVO (MÁX 30 CARACTERES) ---`,
      ...headlines30.map((h, i) => `Título ${i + 1} (${h.length}/30): ${h}`),
      ``,
      `--- DESCRIÇÕES DO ANÚNCIO RESPONSIVO (MÁX 90 CARACTERES) ---`,
      ...descriptions90.map((d, i) => `Descrição ${i + 1} (${d.length}/90): ${d}`),
      ``,
      `Caminho de Exibição: sinalsign.com.br/${displayPath1}/${displayPath2}`,
      `Frases de Destaque (Callouts): ${calloutsText}`,
      `Snippets Estruturados: ${snippetsText}`,
      ``,
      `--- SITELINKS ---`,
      ...sitelinks.map((s) => `• ${s.title} | ${s.desc1} | ${s.desc2} -> ${s.url}`),
    ].join("\n");

    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `campanha-google-ads-sinal-sign.txt`;
    link.click();
    showToast("Ficha completa da campanha Google Ads exportada!");
  };

  const handleSyncMetaApi = async () => {
    setIsSyncingMeta(true);
    try {
      const res = await fetch("/api/admin/patrocinados", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "SYNC_META_INSIGHTS" }),
      });
      const data = await res.json();
      if (data.success && data.snapshot) {
        setSnapshots((prev) => [data.snapshot, ...prev]);
        showToast("Métricas sincronizadas direto da Meta Graph API!");
      } else {
        showToast(data.error || "Configure o Token da Meta ou use a importação manual.");
      }
    } finally {
      setIsSyncingMeta(false);
    }
  };

  const handleManualSnapshotSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/patrocinados", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "MANUAL_IMPORT_SNAPSHOT",
        payload: {
          periodLabel: manualPeriod,
          impressions: Number(manualImpressions) || 0,
          reach: Number(manualReach) || 0,
          clicks: Number(manualClicks) || 0,
          whatsappConversations: Number(manualConversations) || 0,
          spendBrl: Number(manualSpend) || 0,
          notes: manualNotes,
        },
      }),
    });
    const data = await res.json();
    if (data.success && data.snapshot) {
      setSnapshots((prev) => [data.snapshot, ...prev]);
      setManualImpressions("");
      setManualReach("");
      setManualClicks("");
      setManualConversations("");
      setManualSpend("");
      showToast("Relatório de campanha vinculado ao painel!");
    }
  };

  const handleRunAiAudit = async () => {
    setIsGeneratingAi(true);
    try {
      const res = await fetch("/api/admin/patrocinados", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "GENERATE_WITH_AI",
          mode: "AUDIT",
          params: {
            customNotes: manualNotes || JSON.stringify(snapshots[0] || {}),
          },
        }),
      });
      const data = await res.json();
      if (data.success && data.result) {
        setAiAuditResult({ ...data.result, usedGemini: data.usedGemini });
        showToast(
          data.usedGemini
            ? "Diagnóstico estratégico gerado pelo Google Gemini!"
            : "Diagnóstico estratégico gerado pelo motor da Sinal Sign!"
        );
      }
    } finally {
      setIsGeneratingAi(false);
    }
  };

  const handleGenerateAiCreativeImage = async () => {
    setIsGeneratingImage(true);
    try {
      const W = 1080;
      const H =
        creativeFormatRatio === "9:16" ? 1920 : creativeFormatRatio === "4:5" ? 1350 : 1080;
      const res = await fetch("/api/admin/patrocinados", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "GENERATE_AI_IMAGE",
          prompt: aiImagePrompt,
          width: W,
          height: H,
        }),
      });
      const data = await res.json();
      if (data.success && data.imageUrl) {
        setCreativeImageUrl(data.imageUrl);
        showToast("Nova imagem gerada por IA aplicada ao fundo da peça!");
      }
    } finally {
      setIsGeneratingImage(false);
    }
  };

  const handleSaveConnections = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingConnections(true);
    try {
      const res = await fetch("/api/admin/patrocinados", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "SAVE_INTEGRATIONS",
          payload: {
            metaPixelId: formPixelId,
            metaCapiToken: formCapiToken,
            metaAdAccountId: formAdAccountId,
            metaMarketingToken: formMetaMarketingToken,
            googleAdsId: formGoogleAdsId,
            googleAdsConversionLabel: formGoogleConversionLabel,
            ga4MeasurementId: formGa4Id,
            gtmId: formGtmId,
            preferredAiProvider: formAiProvider,
            preferredAiModel: formAiModel,
            groqApiKey: formGroqKey,
            geminiApiKey: formGeminiKey,
            openrouterApiKey: formOpenrouterKey,
            anthropicApiKey: formAnthropicKey,
            flatkeyApiKey: formFlatkeyKey,
            qwenApiKey: formQwenKey,
            huggingfaceApiKey: formHuggingfaceKey,
          },
        }),
      });
      const data = await res.json();
      if (data.success && data.integrations) {
        setIntegrations(data.integrations);
        showToast("Chaves de IA, Pixels, Google Ads e GA4 salvos e atualizados!");
      }
    } finally {
      setIsSavingConnections(false);
    }
  };

  const handleDeleteCampaign = async (platform: "META" | "GOOGLE", id: string) => {
    await fetch("/api/admin/patrocinados", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "DELETE_CAMPAIGN", platform, id }),
    });
    if (platform === "META") {
      setMetaCampaigns((prev) => prev.filter((c) => c.id !== id));
    } else {
      setGoogleCampaigns((prev) => prev.filter((c) => c.id !== id));
    }
    showToast("Campanha removida.");
  };

  const totalMetaBudget = metaDailyBudget * metaDurationDays;
  const estDailyReachMin = Math.round(metaDailyBudget * 75);
  const estDailyReachMax = Math.round(metaDailyBudget * 165);
  const estTotalWhatsappLeadsMin = Math.max(1, Math.round(totalMetaBudget / 28));
  const estTotalWhatsappLeadsMax = Math.max(2, Math.round(totalMetaBudget / 14));

  return (
    <div className="space-y-8">
      {/* Notificação Flutuante */}
      {statusToast && (
        <div className="fixed bottom-6 right-6 z-50 px-5 py-3.5 rounded-2xl bg-[#303590] border border-[#85BCD7] text-white text-sm font-heading font-semibold shadow-2xl flex items-center gap-2.5 animate-in fade-in duration-200">
          <CheckCircle2 className="w-5 h-5 text-[#F7E540] shrink-0" />
          <span>{statusToast}</span>
        </div>
      )}

      {/* Navegação das 4 Abas */}
      <div className="flex flex-wrap items-center gap-2.5 border-b border-white/10 pb-4">
        <button
          type="button"
          onClick={() => setActiveTab("META")}
          className={`px-5 py-3 rounded-xl text-xs sm:text-sm font-heading font-bold flex items-center gap-2 transition-all cursor-pointer ${
            activeTab === "META"
              ? "bg-[#303590] text-white border border-[#85BCD7]/60 shadow-lg shadow-[#303590]/40"
              : "liquid-pill text-neutral-300 hover:text-white"
          }`}
        >
          <Megaphone className="w-4 h-4 text-[#E06196]" />
          1. Meta Ads (Peça, Reels, Feed, Status &amp; Textos)
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("GOOGLE")}
          className={`px-5 py-3 rounded-xl text-xs sm:text-sm font-heading font-bold flex items-center gap-2 transition-all cursor-pointer ${
            activeTab === "GOOGLE"
              ? "bg-[#303590] text-white border border-[#85BCD7]/60 shadow-lg shadow-[#303590]/40"
              : "liquid-pill text-neutral-300 hover:text-white"
          }`}
        >
          <Search className="w-4 h-4 text-[#F7E540]" />
          2. Criador de Campanha Google Ads
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("DATA_AI")}
          className={`px-5 py-3 rounded-xl text-xs sm:text-sm font-heading font-bold flex items-center gap-2 transition-all cursor-pointer ${
            activeTab === "DATA_AI"
              ? "bg-[#303590] text-white border border-[#85BCD7]/60 shadow-lg shadow-[#303590]/40"
              : "liquid-pill text-neutral-300 hover:text-white"
          }`}
        >
          <BarChart3 className="w-4 h-4 text-emerald-400" />
          3. Dados Automáticos &amp; Copiloto IA (SEO / Ads)
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("CONNECTIONS")}
          className={`px-5 py-3 rounded-xl text-xs sm:text-sm font-heading font-bold flex items-center gap-2 transition-all cursor-pointer ${
            activeTab === "CONNECTIONS"
              ? "bg-[#303590] text-white border border-[#85BCD7]/60 shadow-lg shadow-[#303590]/40"
              : "liquid-pill text-neutral-300 hover:text-white"
          }`}
        >
          <KeyRound className="w-4 h-4 text-[#85BCD7]" />
          4. Pixels, Google Analytics &amp; Chave Gemini
        </button>
      </div>

      {/* =====================================================================
          ABA 1: META ADS (PEÇA VISUAL, FORMATO, ORÇAMENTO, TEXTOS E COMENTÁRIOS)
         ===================================================================== */}
      {activeTab === "META" && (
        <div className="space-y-8">
          {/* Bloco 1: Parâmetros da Campanha, Formato (Reels/Feed/Status/Vídeo) e Orçamento */}
          <div className="liquid-glass p-6 sm:p-8 space-y-6">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-white/10">
              <div>
                <h2 className="text-xl font-bold text-white font-heading flex items-center gap-2">
                  <Target className="w-5 h-5 text-[#E06196]" />
                  Planejador de Patrocinado Meta (Instagram, Facebook &amp; Status)
                </h2>
                <p className="text-sm text-neutral-300 font-sans mt-0.5">
                  Escolha o serviço, região do DF, formato (Reels, Feed, Status ou Vídeo) e o orçamento para gerar a peça e todos os textos.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleGenerateMetaWithAi}
                  disabled={isGeneratingAi}
                  className="px-5 py-3 rounded-xl bg-gradient-to-r from-[#303590] via-[#1C205C] to-[#303590] border border-[#85BCD7]/60 text-white text-xs sm:text-sm font-heading font-bold flex items-center gap-2 shadow-lg cursor-pointer disabled:opacity-50"
                >
                  {isGeneratingAi ? (
                    <Loader2 className="w-4 h-4 animate-spin text-[#F7E540]" />
                  ) : (
                    <Sparkles className="w-4 h-4 text-[#F7E540]" />
                  )}
                  Gerar Textos, Roteiro &amp; Comentários Automaticamente
                </button>

                <button
                  type="button"
                  onClick={handleSaveMetaCampaign}
                  className="liquid-pill px-5 py-3 rounded-xl text-xs sm:text-sm font-heading font-bold text-emerald-300 border border-emerald-500/40 flex items-center gap-2 cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  Salvar Campanha
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
              {/* Serviço foco */}
              <div className="space-y-1.5">
                <label className="text-xs font-heading font-bold uppercase text-[#85BCD7]">
                  Serviço / Produto Foco
                </label>
                <select
                  value={metaService}
                  onChange={(e) => {
                    const name = e.target.value;
                    setMetaService(name);
                    const found = OFFICIAL_SERVICES_18.find((s) => s.name === name);
                    if (found?.imageUrl) setCreativeImageUrl(found.imageUrl);
                  }}
                  className="w-full bg-white/[0.05] border border-white/15 rounded-xl px-3.5 py-3 text-sm text-white focus:outline-none focus:border-[#85BCD7]"
                >
                  {OFFICIAL_SERVICES_18.map((s) => (
                    <option key={s.id} value={s.name} className="bg-[#090B10]">
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Região do DF */}
              <div className="space-y-1.5">
                <label className="text-xs font-heading font-bold uppercase text-[#85BCD7]">
                  Região de Segmentação (DF)
                </label>
                <select
                  value={metaRegion}
                  onChange={(e) => setMetaRegion(e.target.value)}
                  className="w-full bg-white/[0.05] border border-white/15 rounded-xl px-3.5 py-3 text-sm text-white focus:outline-none focus:border-[#85BCD7]"
                >
                  {DF_REGIONS.map((r) => (
                    <option key={r} value={r} className="bg-[#090B10]">
                      {r}
                    </option>
                  ))}
                </select>
              </div>

              {/* Formato da Peça (Reels, Feed, Status/Stories, Vídeo) */}
              <div className="space-y-1.5">
                <label className="text-xs font-heading font-bold uppercase text-[#E06196]">
                  Posicionamento / Tipo de Peça
                </label>
                <select
                  value={metaPlacement}
                  onChange={(e) => setMetaPlacement(e.target.value as any)}
                  className="w-full bg-white/[0.05] border border-white/15 rounded-xl px-3.5 py-3 text-sm text-white focus:outline-none focus:border-[#85BCD7]"
                >
                  <option value="REELS" className="bg-[#090B10]">
                    Reels (9:16 Vertical — Maior Alcance &amp; Conversão)
                  </option>
                  <option value="FEED" className="bg-[#090B10]">
                    Feed Instagram &amp; Facebook (4:5 ou 1:1)
                  </option>
                  <option value="STATUS_STORIES" className="bg-[#090B10]">
                    Status do WhatsApp &amp; Stories (9:16 Rápido)
                  </option>
                  <option value="VIDEO" className="bg-[#090B10]">
                    Vídeo Demonstrativo de Fábrica / Obra
                  </option>
                </select>
              </div>

              {/* Objetivo da Campanha */}
              <div className="space-y-1.5">
                <label className="text-xs font-heading font-bold uppercase text-[#F7E540]">
                  Objetivo no Gerenciador Meta
                </label>
                <select
                  value={metaObjective}
                  onChange={(e) => setMetaObjective(e.target.value as any)}
                  className="w-full bg-white/[0.05] border border-white/15 rounded-xl px-3.5 py-3 text-sm text-white focus:outline-none focus:border-[#85BCD7]"
                >
                  <option value="WHATSAPP_MESSAGES" className="bg-[#090B10]">
                    Engajamento → Mensagens no WhatsApp (Click-to-WhatsApp)
                  </option>
                  <option value="LEADS" className="bg-[#090B10]">
                    Cadastros / Tráfego para o Simulador do Site
                  </option>
                  <option value="REACH_AUTHORITY" className="bg-[#090B10]">
                    Reconhecimento Local de Marca no DF
                  </option>
                  <option value="REMARKETING" className="bg-[#090B10]">
                    Remarketing (Visitantes do Site + Engajados 90d)
                  </option>
                </select>
              </div>
            </div>

            {/* Calculadora de Orçamento da Peça */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-4 border-t border-white/10 items-center">
              <div className="lg:col-span-5 grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-heading font-bold uppercase text-neutral-300">
                    Orçamento Diário da Peça (R$/dia)
                  </label>
                  <input
                    type="number"
                    min={10}
                    max={2000}
                    value={metaDailyBudget}
                    onChange={(e) => setMetaDailyBudget(Math.max(10, Number(e.target.value) || 20))}
                    className="w-full bg-white/[0.05] border border-white/15 rounded-xl px-4 py-3 text-base font-bold text-white focus:outline-none focus:border-[#85BCD7]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-heading font-bold uppercase text-neutral-300">
                    Duração da Campanha (Dias)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={365}
                    value={metaDurationDays}
                    onChange={(e) => setMetaDurationDays(Math.max(1, Number(e.target.value) || 7))}
                    className="w-full bg-white/[0.05] border border-white/15 rounded-xl px-4 py-3 text-base font-bold text-white focus:outline-none focus:border-[#85BCD7]"
                  />
                </div>
              </div>

              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10">
                  <span className="text-xs font-heading font-semibold uppercase text-neutral-400 block">
                    Investimento Total
                  </span>
                  <span className="text-xl font-black text-[#F7E540] font-heading">
                    R$ {totalMetaBudget.toLocaleString("pt-BR")}
                  </span>
                  <span className="text-xs text-neutral-400 block mt-0.5">
                    70% Aquisição (R$ {Math.round(totalMetaBudget * 0.7)}) • 30% Remarketing (R$ {Math.round(totalMetaBudget * 0.3)})
                  </span>
                </div>

                <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10">
                  <span className="text-xs font-heading font-semibold uppercase text-neutral-400 block">
                    Alcance Diário Estimado DF
                  </span>
                  <span className="text-xl font-black text-[#85BCD7] font-heading">
                    {estDailyReachMin.toLocaleString("pt-BR")} – {estDailyReachMax.toLocaleString("pt-BR")}
                  </span>
                  <span className="text-xs text-neutral-400 block mt-0.5">
                    Pessoas/empresas por dia no DF
                  </span>
                </div>

                <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10">
                  <span className="text-xs font-heading font-semibold uppercase text-neutral-400 block">
                    Conversas WhatsApp Previstas
                  </span>
                  <span className="text-xl font-black text-emerald-400 font-heading">
                    {estTotalWhatsappLeadsMin} a {estTotalWhatsappLeadsMax} leads
                  </span>
                  <span className="text-xs text-neutral-400 block mt-0.5">
                    No período de {metaDurationDays} dias
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Bloco 2: Estúdio Visual da Peça Patrocinada (Canvas) + Roteiro de Vídeo/Reels */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Coluna Esquerda: Preview da Peça e Download PNG */}
            <div className="lg:col-span-5 liquid-glass p-6 space-y-4 flex flex-col items-center">
              <div className="w-full flex items-center justify-between border-b border-white/10 pb-3">
                <h3 className="text-base font-bold text-white font-heading flex items-center gap-2">
                  <ImageIcon className="w-4 h-4 text-[#85BCD7]" />
                  Criador Visual da Peça ({creativeFormatRatio})
                </h3>
                <div className="flex items-center gap-1.5">
                  {(["9:16", "4:5", "1:1"] as const).map((ratio) => (
                    <button
                      key={ratio}
                      type="button"
                      onClick={() => setCreativeFormatRatio(ratio)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-heading font-bold cursor-pointer ${
                        creativeFormatRatio === ratio
                          ? "bg-[#303590] text-white border border-[#85BCD7]"
                          : "bg-white/5 text-neutral-400 hover:text-white"
                      }`}
                    >
                      {ratio === "9:16" ? "9:16 Reels/Status" : ratio === "4:5" ? "4:5 Feed" : "1:1 Quadrado"}
                    </button>
                  ))}
                </div>
              </div>

              {/* Canvas Renderizado em Tempo Real */}
              <div className="w-full flex justify-center bg-black/50 p-3 rounded-2xl border border-white/10">
                <canvas
                  ref={canvasRef}
                  className="max-h-[430px] w-auto rounded-xl shadow-2xl border border-white/15"
                />
              </div>

              <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <button
                  type="button"
                  onClick={handleDownloadCreativePng}
                  className="w-full py-3 rounded-xl bg-[#25D366] hover:bg-[#1fb858] text-black font-heading font-bold text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer shadow-lg"
                >
                  <Download className="w-4 h-4" />
                  Baixar Peça em PNG
                </button>

                <label className="w-full py-3 rounded-xl liquid-pill text-white font-heading font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer">
                  <Upload className="w-4 h-4 text-[#85BCD7]" />
                  Subir Foto Própria
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleCustomImageUpload}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            {/* Coluna Direita: Controles da Peça + Seletor de Fotos Reais + Roteiro de Vídeo/Reels */}
            <div className="lg:col-span-7 liquid-glass p-6 sm:p-8 space-y-5">
              <h3 className="text-lg font-bold text-white font-heading border-b border-white/10 pb-3">
                Personalizar Arte da Peça &amp; Roteiro de Gravação (Reels / Vídeo / Status)
              </h3>

              {/* Seletor de 10 Modelos Diferentes de Estilo de Arte */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-heading font-bold uppercase text-[#F7E540] flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5" />
                    Escolher Estilo Visual da Arte (10 Modelos Exclusivos p/ Intercalar):
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      const currIdx = CREATIVE_STYLE_TEMPLATES.findIndex((t) => t.id === creativeStyle);
                      const nextIdx = (currIdx + 1) % CREATIVE_STYLE_TEMPLATES.length;
                      setCreativeStyle(CREATIVE_STYLE_TEMPLATES[nextIdx].id);
                    }}
                    className="text-xs font-heading font-bold text-[#85BCD7] hover:text-white flex items-center gap-1 cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    Alternar Próximo Estilo →
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  {CREATIVE_STYLE_TEMPLATES.map((tpl) => {
                    const active = creativeStyle === tpl.id;
                    return (
                      <button
                        key={tpl.id}
                        type="button"
                        onClick={() => setCreativeStyle(tpl.id)}
                        className={`p-2.5 rounded-xl text-left border transition-all cursor-pointer flex flex-col justify-between ${
                          active
                            ? "bg-[#303590]/60 border-[#F7E540] shadow-lg scale-[1.02]"
                            : "bg-white/[0.03] border-white/10 hover:border-white/30"
                        }`}
                      >
                        <div className="flex items-center gap-1.5">
                          <span
                            className="w-2.5 h-2.5 rounded-full shrink-0"
                            style={{ backgroundColor: tpl.accent }}
                          />
                          <span className="text-xs font-heading font-bold text-white truncate">
                            {tpl.name}
                          </span>
                        </div>
                        <span className="text-[10px] text-neutral-400 mt-1 truncate block">
                          {tpl.tag}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-heading font-bold uppercase text-[#85BCD7]">
                    Título Principal Estampado na Peça
                  </label>
                  <input
                    type="text"
                    value={creativeHeadline}
                    onChange={(e) => setCreativeHeadline(e.target.value)}
                    className="w-full bg-white/[0.05] border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#85BCD7]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-heading font-bold uppercase text-[#F7E540]">
                    Selo / Badge no Topo da Peça
                  </label>
                  <input
                    type="text"
                    value={creativeBadge}
                    onChange={(e) => setCreativeBadge(e.target.value)}
                    className="w-full bg-white/[0.05] border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#85BCD7]"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-heading font-bold uppercase text-neutral-300">
                  Subtítulo Técnico na Peça
                </label>
                <input
                  type="text"
                  value={creativeSubheadline}
                  onChange={(e) => setCreativeSubheadline(e.target.value)}
                  className="w-full bg-white/[0.05] border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#85BCD7]"
                />
              </div>

              {/* Galeria Completa de Fotos Reais do Próprio Site (146+ Obras .WebP) + Gerador IA */}
              <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <span className="text-xs font-heading font-bold uppercase text-[#85BCD7] block">
                    1. Usar Fotos Reais do Próprio Site Sinal Sign ({siteRealPortfolioPhotos.length} fotos na categoria):
                  </span>
                  <div className="flex items-center gap-2">
                    <select
                      value={selectedGalleryCategory}
                      onChange={(e) => setSelectedGalleryCategory(e.target.value)}
                      className="bg-black/60 border border-white/20 rounded-lg px-2.5 py-1 text-xs text-white focus:outline-none focus:border-[#F7E540]"
                    >
                      <option value="ALL">Todas as 18 Categorias do Site (Destaques)</option>
                      {OFFICIAL_SERVICES_18.map((srv) => (
                        <option key={srv.id} value={srv.id}>
                          {srv.name} ({srv.photosCount} fotos reais)
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => {
                        if (!siteRealPortfolioPhotos.length) return;
                        const currIdx = siteRealPortfolioPhotos.findIndex((p) => p.url === creativeImageUrl);
                        const nextIdx = (currIdx + 1) % siteRealPortfolioPhotos.length;
                        setCreativeImageUrl(siteRealPortfolioPhotos[nextIdx].url);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-heading font-bold text-[#F7E540] cursor-pointer shrink-0"
                    >
                      Sortear Outra Foto ↻
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2 max-h-44 overflow-y-auto p-2 rounded-xl bg-black/30 border border-white/10">
                  {siteRealPortfolioPhotos.map((photo, pIdx) => (
                    <button
                      key={`${photo.url}-${pIdx}`}
                      type="button"
                      onClick={() => setCreativeImageUrl(photo.url)}
                      className={`relative aspect-[4/3] rounded-lg overflow-hidden border-2 cursor-pointer transition-all group ${
                        creativeImageUrl === photo.url
                          ? "border-[#F7E540] ring-2 ring-[#F7E540]/40 scale-[1.03]"
                          : "border-white/15 opacity-75 hover:opacity-100"
                      }`}
                      title={photo.label}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={photo.url} alt={photo.label} className="w-full h-full object-cover" />
                      <span className="absolute inset-x-0 bottom-0 bg-black/75 text-[9px] text-white px-1 py-0.5 truncate">
                        {photo.categoryName}
                      </span>
                    </button>
                  ))}
                </div>

                {/* Gerador de Imagem de Post via IA (Flux) */}
                <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/10 space-y-2">
                  <span className="text-xs font-heading font-bold uppercase text-[#F7E540] flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    2. Ou Gerar Imagem de Fundo Inédita com IA (Flux Architectural):
                  </span>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={aiImagePrompt}
                      onChange={(e) => setAiImagePrompt(e.target.value)}
                      placeholder="Descreva a fachada ou letreiro para gerar com IA..."
                      className="flex-1 bg-black/40 border border-white/15 rounded-xl px-3.5 py-2 text-xs sm:text-sm text-white"
                    />
                    <button
                      type="button"
                      onClick={handleGenerateAiCreativeImage}
                      disabled={isGeneratingImage}
                      className="px-4 py-2 rounded-xl bg-[#303590] hover:bg-[#3e44b3] border border-[#85BCD7]/50 text-white text-xs font-heading font-bold flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
                    >
                      {isGeneratingImage ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Sparkles className="w-3.5 h-3.5 text-[#F7E540]" />
                      )}
                      Gerar Imagem IA
                    </button>
                  </div>
                </div>
              </div>

              {/* Roteiro Cena a Cena para Reels / Vídeo / Status */}
              <div className="space-y-2.5 pt-3 border-t border-white/10">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-heading font-bold uppercase text-[#E06196] flex items-center gap-1.5">
                    <Video className="w-4 h-4" />
                    Roteiro de Gravação (Para Reels, Vídeo ou Sequência de Status):
                  </span>
                  <button
                    type="button"
                    onClick={() => copyText("script", videoScript.join("\n"))}
                    className="text-xs text-[#85BCD7] hover:text-white flex items-center gap-1 cursor-pointer"
                  >
                    {copiedKey === "script" ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    Copiar Roteiro
                  </button>
                </div>

                <div className="space-y-2">
                  {videoScript.map((scene, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-xl bg-white/[0.03] border border-white/10 text-xs sm:text-sm text-neutral-200 font-sans"
                    >
                      {scene}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Bloco 2.5 NOVO: Estúdio de Vídeo com Áudio & Gerador Automático de Legendas Sincronizadas (Intercalar Fotos & Vídeos) */}
          <div className="liquid-glass p-6 sm:p-8 space-y-6 border border-[#85BCD7]/30">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-white/10 pb-4">
              <div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E06196]/20 border border-[#E06196]/40 text-xs font-heading font-bold text-[#F7E540] mb-2">
                  <Video className="w-3.5 h-3.5" />
                  INTERCALAR ARTES ESTÁTICAS COM VÍDEOS LEGENDADOS (REELS / STORIES / TIKTOK)
                </div>
                <h3 className="text-lg sm:text-xl font-black text-white font-heading uppercase">
                  Estúdio de Legendas Automáticas para Vídeo com Áudio
                </h3>
                <p className="text-xs sm:text-sm text-neutral-300 mt-1">
                  Suba um vídeo gravado na fábrica ou na obra com áudio (a IA transcreve a fala automaticamente via Groq Whisper) ou gere legendas sincronizadas a partir do roteiro para intercalar seus anúncios entre Foto e Vídeo.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <label className="px-4 py-2.5 rounded-xl bg-[#303590] hover:bg-[#3f46b5] border border-[#85BCD7]/60 text-white text-xs sm:text-sm font-heading font-bold flex items-center gap-2 cursor-pointer shadow-lg">
                  {isTranscribingVideo ? (
                    <Loader2 className="w-4 h-4 animate-spin text-[#F7E540]" />
                  ) : (
                    <Upload className="w-4 h-4 text-[#F7E540]" />
                  )}
                  Subir Vídeo / Áudio (MP4, MOV, MP3)
                  <input
                    type="file"
                    accept="video/*,audio/*"
                    onChange={handleVideoFileUpload}
                    className="hidden"
                  />
                </label>

                <button
                  type="button"
                  onClick={handleGenerateAiSubtitlesFromScript}
                  disabled={isTranscribingVideo}
                  className="liquid-pill px-4 py-2.5 rounded-xl text-xs sm:text-sm font-heading font-bold text-[#F7E540] border border-[#F7E540]/40 flex items-center gap-2 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  Gerar Legendas Sincronizadas c/ IA
                </button>

                <button
                  type="button"
                  onClick={handleDownloadSrtFile}
                  className="px-4 py-2.5 rounded-xl bg-[#25D366] hover:bg-[#1fb858] text-black text-xs sm:text-sm font-heading font-bold flex items-center gap-2 cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  Baixar Legenda (.SRT)
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Preview do Vídeo Vertical 9:16 com Legenda Dinâmica Sobreposta */}
              <div className="lg:col-span-5 flex flex-col items-center space-y-3">
                <div className="w-full flex items-center justify-between">
                  <span className="text-xs font-heading font-bold uppercase text-[#85BCD7]">
                    Preview com Legenda Dinâmica:
                  </span>
                  <div className="flex items-center gap-1.5">
                    {(
                      [
                        { id: "HORMOZI_YELLOW", label: "Impacto Amarelo" },
                        { id: "GLASS_CYAN", label: "Glass Ciano" },
                        { id: "NETFLIX_CLEAN", label: "Cinema Clean" },
                        { id: "ROYAL_BADGE", label: "Sinal Sign Royal" },
                      ] as const
                    ).map((st) => (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => setSubtitleStyle(st.id)}
                        className={`px-2 py-1 rounded-lg text-[10px] font-heading font-bold cursor-pointer ${
                          subtitleStyle === st.id
                            ? "bg-[#F7E540] text-black"
                            : "bg-white/10 text-neutral-300 hover:text-white"
                        }`}
                      >
                        {st.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="relative w-full max-w-[280px] aspect-[9/16] rounded-2xl overflow-hidden bg-black border-2 border-white/15 shadow-2xl flex items-center justify-center">
                  {uploadedVideoUrl ? (
                    <video
                      ref={videoPreviewRef}
                      src={uploadedVideoUrl}
                      controls
                      onTimeUpdate={(e) => setCurrentVideoTime(e.currentTarget.currentTime)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="relative w-full h-full">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={creativeImageUrl}
                        alt="Fundo simulado do vídeo"
                        className="w-full h-full object-cover opacity-65"
                      />
                      <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-black/90 flex flex-col items-center justify-center p-4 text-center">
                        <span className="px-3 py-1 rounded-full bg-black/70 border border-white/20 text-[11px] text-neutral-300">
                          Simulação de Reels • Suba um vídeo MP4 acima para testar com seu áudio real
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Topo Identidade Sinal Sign no Vídeo */}
                  <div className="absolute top-3 inset-x-3 flex items-center justify-between px-3 py-1.5 rounded-xl bg-[#303590]/85 border border-[#85BCD7]/40 pointer-events-none">
                    <span className="text-[11px] font-heading font-black text-white">SINAL SIGN</span>
                    <span className="text-[10px] font-heading font-bold text-[#F7E540]">
                      (61) 98485-3485
                    </span>
                  </div>

                  {/* Legenda Dinâmica Sincronizada Sobreposta ao Vídeo */}
                  {activeSubtitleCue && (
                    <div className="absolute bottom-14 inset-x-3 flex justify-center pointer-events-none">
                      <div
                        className={`px-3.5 py-2.5 rounded-xl text-center transition-all shadow-2xl ${
                          subtitleStyle === "HORMOZI_YELLOW"
                            ? "bg-black/90 border-2 border-[#F7E540] text-[#F7E540] font-heading font-black uppercase text-sm tracking-wide"
                            : subtitleStyle === "GLASS_CYAN"
                            ? "bg-[#06070A]/85 backdrop-blur-md border border-[#85BCD7] text-white font-heading font-bold text-sm"
                            : subtitleStyle === "ROYAL_BADGE"
                            ? "bg-[#303590]/95 border border-[#F7E540] text-white font-heading font-extrabold text-sm"
                            : "bg-black/75 text-white font-sans font-semibold text-sm"
                        }`}
                      >
                        {activeSubtitleCue.text}
                      </div>
                    </div>
                  )}
                </div>

                {uploadedVideoName && (
                  <span className="text-xs text-emerald-400 font-mono">
                    Vídeo carregado: {uploadedVideoName}
                  </span>
                )}
              </div>

              {/* Editor de Blocos de Legenda com Timestamps (Start / End / Texto) */}
              <div className="lg:col-span-7 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-heading font-bold uppercase text-[#F7E540]">
                    Blocos de Legenda Sincronizados ({subtitleCues.length} cenas — clique para editar ou testar no vídeo):
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        copyText(
                          "allSubtitles",
                          subtitleCues.map((c) => `[${c.start}s - ${c.end}s] ${c.text}`).join("\n")
                        )
                      }
                      className="text-xs text-[#85BCD7] hover:text-white flex items-center gap-1 cursor-pointer"
                    >
                      {copiedKey === "allSubtitles" ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      Copiar Texto Completo
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const last = subtitleCues[subtitleCues.length - 1];
                        const nextStart = last ? Number(last.end.toFixed(1)) : 0;
                        setSubtitleCues([
                          ...subtitleCues,
                          {
                            id: subtitleCues.length + 1,
                            start: nextStart,
                            end: Number((nextStart + 3.5).toFixed(1)),
                            text: "Nova legenda sincronizada — edite o texto aqui.",
                          },
                        ]);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-heading font-bold text-white flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" /> Adicionar Bloco
                    </button>
                  </div>
                </div>

                <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
                  {subtitleCues.map((cue, idx) => {
                    const isCurrent = activeSubtitleCue?.id === cue.id;
                    return (
                      <div
                        key={cue.id}
                        onClick={() => {
                          setCurrentVideoTime(cue.start + 0.1);
                          if (videoPreviewRef.current) {
                            videoPreviewRef.current.currentTime = cue.start;
                          }
                        }}
                        className={`p-3 rounded-xl border transition-all flex flex-col sm:flex-row sm:items-center gap-2.5 cursor-pointer ${
                          isCurrent
                            ? "bg-[#303590]/35 border-[#F7E540]"
                            : "bg-white/[0.03] border-white/10 hover:border-white/25"
                        }`}
                      >
                        <div className="flex items-center gap-1.5 shrink-0">
                          <span className="text-xs font-mono font-bold text-[#F7E540] w-6">
                            #{idx + 1}
                          </span>
                          <input
                            type="number"
                            step="0.5"
                            value={cue.start}
                            onChange={(e) => {
                              const next = [...subtitleCues];
                              next[idx] = { ...cue, start: Number(e.target.value) || 0 };
                              setSubtitleCues(next);
                            }}
                            className="w-16 bg-black/50 border border-white/15 rounded-lg px-2 py-1 text-xs font-mono text-[#85BCD7]"
                            title="Início (segundos)"
                          />
                          <span className="text-xs text-neutral-500">→</span>
                          <input
                            type="number"
                            step="0.5"
                            value={cue.end}
                            onChange={(e) => {
                              const next = [...subtitleCues];
                              next[idx] = { ...cue, end: Number(e.target.value) || 0 };
                              setSubtitleCues(next);
                            }}
                            className="w-16 bg-black/50 border border-white/15 rounded-lg px-2 py-1 text-xs font-mono text-[#85BCD7]"
                            title="Fim (segundos)"
                          />
                          <span className="text-[11px] text-neutral-400 font-mono">s</span>
                        </div>

                        <input
                          type="text"
                          value={cue.text}
                          onChange={(e) => {
                            const next = [...subtitleCues];
                            next[idx] = { ...cue, text: e.target.value };
                            setSubtitleCues(next);
                          }}
                          className="flex-1 bg-black/40 border border-white/15 rounded-lg px-3 py-1.5 text-xs sm:text-sm text-white focus:outline-none focus:border-[#F7E540]"
                        />

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSubtitleCues(subtitleCues.filter((_, i) => i !== idx));
                          }}
                          className="text-neutral-500 hover:text-rose-400 p-1 cursor-pointer"
                          title="Remover bloco"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    );
                  })}
                </div>

                <div className="p-3.5 rounded-xl bg-[#303590]/20 border border-[#85BCD7]/30 text-xs text-neutral-200 space-y-1">
                  <strong className="text-[#F7E540] block font-heading">
                    💡 Estratégia Recomendada para Intercalar Anúncios da Sinal Sign:
                  </strong>
                  <p>
                    Alterne no mesmo conjunto de anúncios da Meta: <strong>2 Artes Estáticas</strong> (usando as fotos reais das obras do site e variando entre os 10 modelos de estilo acima, ex: <em>Engenharia Royal</em> + <em>Impacto Dourado</em>) + <strong>1 Vídeo de 20s a 30s da obra/fábrica</strong> com o arquivo de legenda <code>.SRT</code> exportado acima. Isso evita fadiga de anúncio e reduz o custo por conversa no WhatsApp.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Bloco 3: Legendas do Patrocinado, Título do Botão, 1º Comentário Fixado e Respostas de Comentários */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* 3 Opções de Legenda Prontas para Patrocinar */}
            <div className="lg:col-span-7 liquid-glass p-6 sm:p-8 space-y-5">
              <h3 className="text-lg font-bold text-white font-heading border-b border-white/10 pb-3">
                Textos Prontos para Patrocinar na Meta (Legendas &amp; Chamada do Botão)
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-heading font-bold uppercase text-[#85BCD7]">
                    Título do Anúncio (Ao lado do botão WhatsApp)
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={adHeadline}
                      onChange={(e) => setAdHeadline(e.target.value)}
                      className="flex-1 bg-white/[0.05] border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white"
                    />
                    <button
                      type="button"
                      onClick={() => copyText("adHeadline", adHeadline)}
                      className="liquid-pill px-3 rounded-xl text-xs text-white cursor-pointer"
                    >
                      {copiedKey === "adHeadline" ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-heading font-bold uppercase text-neutral-300">
                    Descrição Curta do Link
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={adDescription}
                      onChange={(e) => setAdDescription(e.target.value)}
                      className="flex-1 bg-white/[0.05] border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white"
                    />
                    <button
                      type="button"
                      onClick={() => copyText("adDesc", adDescription)}
                      className="liquid-pill px-3 rounded-xl text-xs text-white cursor-pointer"
                    >
                      {copiedKey === "adDesc" ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                {primaryTexts.map((txt, idx) => (
                  <div key={idx} className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-heading font-bold uppercase text-[#F7E540]">
                        Opção de Legenda {idx + 1}{" "}
                        {idx === 0
                          ? "(Foco Autoridade & Fábrica Própria)"
                          : idx === 1
                          ? "(Foco Dor Comercial & Reforma/Inauguração)"
                          : "(Foco Prova Social & Obras Reais)"}
                      </span>
                      <button
                        type="button"
                        onClick={() => copyText(`primary-${idx}`, txt)}
                        className="text-xs font-heading font-semibold text-[#85BCD7] hover:text-white flex items-center gap-1 cursor-pointer"
                      >
                        {copiedKey === `primary-${idx}` ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-400" /> Copiado!
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" /> Copiar Legenda
                          </>
                        )}
                      </button>
                    </div>
                    <textarea
                      rows={6}
                      value={txt}
                      onChange={(e) => {
                        const next = [...primaryTexts];
                        next[idx] = e.target.value;
                        setPrimaryTexts(next);
                      }}
                      className="w-full bg-black/40 border border-white/15 rounded-2xl p-4 text-sm text-neutral-200 font-sans leading-relaxed focus:outline-none focus:border-[#85BCD7]"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Coluna Direita: Comentário Fixado, Respostas de Comentários e Público */}
            <div className="lg:col-span-5 liquid-glass p-6 sm:p-8 space-y-6">
              <h3 className="text-lg font-bold text-white font-heading border-b border-white/10 pb-3 flex items-center gap-2">
                <MessageSquarePlus className="w-5 h-5 text-[#85BCD7]" />
                Gestão de Comentários da Peça &amp; Público
              </h3>

              {/* 1º Comentário Fixado */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-heading font-bold uppercase text-emerald-400">
                    1º Comentário Estratégico (Fixar no Post / Reels)
                  </span>
                  <button
                    type="button"
                    onClick={() => copyText("pinned", pinnedComment)}
                    className="text-xs text-[#85BCD7] hover:text-white flex items-center gap-1 cursor-pointer"
                  >
                    {copiedKey === "pinned" ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    Copiar
                  </button>
                </div>
                <textarea
                  rows={3}
                  value={pinnedComment}
                  onChange={(e) => setPinnedComment(e.target.value)}
                  className="w-full bg-black/40 border border-white/15 rounded-xl p-3.5 text-sm text-neutral-200 font-sans"
                />
              </div>

              {/* Respostas Prontas para Comentários */}
              <div className="space-y-3">
                <span className="text-xs font-heading font-bold uppercase text-[#85BCD7] block">
                  Scripts de Resposta para Comentários no Patrocinado:
                </span>
                {commentReplies.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-xl bg-white/[0.03] border border-white/10 space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-heading font-bold text-[#F7E540]">
                        Quando comentarem: &ldquo;{item.trigger}&rdquo;
                      </span>
                      <button
                        type="button"
                        onClick={() => copyText(`reply-${idx}`, item.reply)}
                        className="text-xs text-[#85BCD7] hover:text-white flex items-center gap-1 cursor-pointer"
                      >
                        {copiedKey === `reply-${idx}` ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        Copiar
                      </button>
                    </div>
                    <p className="text-xs sm:text-sm text-neutral-300 font-sans leading-relaxed">
                      {item.reply}
                    </p>
                  </div>
                ))}
              </div>

              {/* Segmentação recomendada no Gerenciador */}
              <div className="p-4 rounded-2xl bg-[#303590]/25 border border-[#85BCD7]/30 space-y-1.5">
                <span className="text-xs font-heading font-bold uppercase text-[#85BCD7] block">
                  Público Recomendado no Gerenciador de Anúncios:
                </span>
                <p className="text-xs sm:text-sm text-neutral-200 font-sans leading-relaxed">
                  {audienceSummary}
                </p>
              </div>
            </div>
          </div>

          {/* Lista de Campanhas Meta Salvas */}
          <div className="liquid-glass p-6 space-y-4">
            <h3 className="text-base font-bold text-white font-heading">
              Campanhas Meta Ads Salvas no Portal ({metaCampaigns.length})
            </h3>
            <div className="divide-y divide-white/10">
              {metaCampaigns.map((c) => (
                <div key={c.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-bold text-white font-heading">{c.name}</div>
                    <div className="text-xs text-neutral-400 font-sans">
                      Formato: <strong className="text-[#85BCD7]">{c.placement}</strong> • Região: {c.regionFocus} • Orçamento: R$ {c.dailyBudgetBrl}/dia ({c.durationDays} dias = R$ {c.totalBudgetBrl})
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setMetaName(c.name);
                        setMetaService(c.serviceFocus);
                        setMetaRegion(c.regionFocus);
                        setMetaPlacement(c.placement);
                        setMetaDailyBudget(c.dailyBudgetBrl);
                        setMetaDurationDays(c.durationDays);
                        setCreativeImageUrl(c.creativeImageUrl);
                        setCreativeHeadline(c.creativeHeadline);
                        setCreativeSubheadline(c.creativeSubheadline);
                        setCreativeBadge(c.creativeBadge);
                        setPrimaryTexts(c.primaryTexts);
                        setAdHeadline(c.adHeadline);
                        setAdDescription(c.adDescription);
                        setPinnedComment(c.pinnedComment);
                        setCommentReplies(c.commentReplies);
                        setVideoScript(c.videoScript);
                        setAudienceSummary(c.audienceSummary);
                        showToast("Campanha carregada no editor!");
                      }}
                      className="liquid-pill px-3 py-1.5 rounded-lg text-xs text-white cursor-pointer"
                    >
                      Carregar no Editor
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteCampaign("META", c.id)}
                      className="liquid-pill px-2.5 py-1.5 rounded-lg text-xs text-rose-300 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          ABA 2: CRIADOR COMPLETO DE CAMPANHA GOOGLE ADS (REDE DE PESQUISA)
         ===================================================================== */}
      {activeTab === "GOOGLE" && (
        <div className="space-y-8">
          <div className="liquid-glass p-6 sm:p-8 space-y-6">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-white/10">
              <div>
                <h2 className="text-xl font-bold text-white font-heading flex items-center gap-2">
                  <Search className="w-5 h-5 text-[#F7E540]" />
                  Criador de Campanha Google Ads — Rede de Pesquisa (Fundo de Funil DF)
                </h2>
                <p className="text-sm text-neutral-300 font-sans mt-0.5">
                  Tudo o que você precisa preencher no Google Ads: configuração, palavras-chave exatas e de frase, palavras negativas, 15 títulos (≤30 chars), 4 descrições (≤90 chars) e extensões.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleGenerateGoogleWithAi}
                  disabled={isGeneratingAi}
                  className="px-5 py-3 rounded-xl bg-gradient-to-r from-[#303590] via-[#1C205C] to-[#303590] border border-[#85BCD7]/60 text-white text-xs sm:text-sm font-heading font-bold flex items-center gap-2 shadow-lg cursor-pointer disabled:opacity-50"
                >
                  {isGeneratingAi ? (
                    <Loader2 className="w-4 h-4 animate-spin text-[#F7E540]" />
                  ) : (
                    <Sparkles className="w-4 h-4 text-[#F7E540]" />
                  )}
                  Gerar Campanha para Este Serviço
                </button>

                <button
                  type="button"
                  onClick={handleExportGoogleCampaignTxt}
                  className="liquid-pill px-4 py-3 rounded-xl text-xs sm:text-sm font-heading font-bold text-[#85BCD7] flex items-center gap-2 cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  Baixar Ficha Completa (.TXT)
                </button>

                <button
                  type="button"
                  onClick={handleSaveGoogleCampaign}
                  className="liquid-pill px-5 py-3 rounded-xl text-xs sm:text-sm font-heading font-bold text-emerald-300 border border-emerald-500/40 flex items-center gap-2 cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  Salvar Campanha
                </button>
              </div>
            </div>

            {/* Passo 1 do Google Ads: Configurações da Campanha */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
              <div className="space-y-1.5">
                <label className="text-xs font-heading font-bold uppercase text-[#85BCD7]">
                  Serviço / Grupo de Anúncios
                </label>
                <select
                  value={googleService}
                  onChange={(e) => setGoogleService(e.target.value)}
                  className="w-full bg-white/[0.05] border border-white/15 rounded-xl px-3.5 py-3 text-sm text-white"
                >
                  {OFFICIAL_SERVICES_18.map((s) => (
                    <option key={s.id} value={s.name} className="bg-[#090B10]">
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-heading font-bold uppercase text-[#85BCD7]">
                  Página de Destino (URL Final de Alta Conversão)
                </label>
                <select
                  value={googleLandingUrl}
                  onChange={(e) => setGoogleLandingUrl(e.target.value)}
                  className="w-full bg-white/[0.05] border border-white/15 rounded-xl px-3.5 py-3 text-sm text-white"
                >
                  {LANDING_PAGES.map((lp) => (
                    <option key={lp.url} value={lp.url} className="bg-[#090B10]">
                      {lp.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-heading font-bold uppercase text-[#F7E540]">
                  Orçamento Diário Google (R$/dia)
                </label>
                <input
                  type="number"
                  min={15}
                  value={googleDailyBudget}
                  onChange={(e) => setGoogleDailyBudget(Math.max(15, Number(e.target.value) || 30))}
                  className="w-full bg-white/[0.05] border border-white/15 rounded-xl px-3.5 py-3 text-sm font-bold text-white"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-heading font-bold uppercase text-neutral-300">
                  Estratégia de Lance Recomendada
                </label>
                <input
                  type="text"
                  value={googleBidding}
                  onChange={(e) => setGoogleBidding(e.target.value)}
                  className="w-full bg-white/[0.05] border border-white/15 rounded-xl px-3.5 py-3 text-sm text-white"
                />
              </div>
            </div>

            {/* Checklist Rápido de Configuração Obrigatória no Google Ads */}
            <div className="p-4 rounded-2xl bg-[#303590]/25 border border-[#85BCD7]/30 grid grid-cols-1 md:grid-cols-4 gap-3 text-xs sm:text-sm text-neutral-200">
              <div>
                <strong className="text-[#F7E540] block font-heading">1. Redes:</strong>
                Marcar APENAS &ldquo;Rede de Pesquisa&rdquo; (desmarcar Parcerias de Pesquisa e Rede de Display).
              </div>
              <div>
                <strong className="text-[#F7E540] block font-heading">2. Locais (DF):</strong>
                Brasília / DF → Opções de local: marcar &ldquo;Presença: pessoas que estão na sua região&rdquo;.
              </div>
              <div>
                <strong className="text-[#F7E540] block font-heading">3. Programação:</strong>
                Segunda a Sábado das 07:00 às 22:00 (horário comercial de maior decisão B2B).
              </div>
              <div>
                <strong className="text-[#F7E540] block font-heading">4. URL Final:</strong>
                <span className="text-[#85BCD7] break-all">{googleLandingUrl}</span>
              </div>
            </div>
          </div>

          {/* Passo 2 do Google Ads: Palavras-Chave Exatas, Frase e Negativas */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="liquid-glass p-6 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-white font-heading uppercase text-[#85BCD7]">
                  Palavras-Chave [Exatas] (Fundo de Funil)
                </h3>
                <button
                  type="button"
                  onClick={() => copyText("kwExact", keywordsExactText)}
                  className="text-xs text-[#85BCD7] hover:text-white flex items-center gap-1 cursor-pointer"
                >
                  {copiedKey === "kwExact" ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  Copiar
                </button>
              </div>
              <textarea
                rows={9}
                value={keywordsExactText}
                onChange={(e) => setKeywordsExactText(e.target.value)}
                className="w-full bg-black/40 border border-white/15 rounded-xl p-3.5 text-sm text-neutral-200 font-mono"
              />
            </div>

            <div className="liquid-glass p-6 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-white font-heading uppercase text-[#F7E540]">
                  Palavras-Chave &ldquo;De Frase&rdquo;
                </h3>
                <button
                  type="button"
                  onClick={() => copyText("kwPhrase", keywordsPhraseText)}
                  className="text-xs text-[#85BCD7] hover:text-white flex items-center gap-1 cursor-pointer"
                >
                  {copiedKey === "kwPhrase" ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  Copiar
                </button>
              </div>
              <textarea
                rows={9}
                value={keywordsPhraseText}
                onChange={(e) => setKeywordsPhraseText(e.target.value)}
                className="w-full bg-black/40 border border-white/15 rounded-xl p-3.5 text-sm text-neutral-200 font-mono"
              />
            </div>

            <div className="liquid-glass p-6 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-white font-heading uppercase text-rose-400">
                  Palavras-Chave Negativas (Bloqueio)
                </h3>
                <button
                  type="button"
                  onClick={() => copyText("kwNeg", negativeKeywordsText)}
                  className="text-xs text-[#85BCD7] hover:text-white flex items-center gap-1 cursor-pointer"
                >
                  {copiedKey === "kwNeg" ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  Copiar Lista
                </button>
              </div>
              <textarea
                rows={9}
                value={negativeKeywordsText}
                onChange={(e) => setNegativeKeywordsText(e.target.value)}
                className="w-full bg-black/40 border border-white/15 rounded-xl p-3.5 text-sm text-neutral-200 font-mono"
              />
            </div>
          </div>

          {/* Passo 3 do Google Ads: 15 Títulos (≤30 chars) + 4 Descrições (≤90 chars) + Extensões */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* 15 Títulos RSA */}
            <div className="lg:col-span-7 liquid-glass p-6 sm:p-8 space-y-4">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div>
                  <h3 className="text-lg font-bold text-white font-heading">
                    15 Títulos do Anúncio Responsivo (Limite: 30 caracteres)
                  </h3>
                  <p className="text-xs text-neutral-400">
                    Dica: Fixe o Título 1 na posição 1 (Serviço + Brasília) e o Título 3 na posição 2 (Fábrica Própria no DF).
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => copyText("allHeadlines", headlines30.join("\n"))}
                  className="liquid-pill px-3.5 py-2 rounded-xl text-xs font-heading font-semibold text-[#85BCD7] flex items-center gap-1.5 cursor-pointer"
                >
                  {copiedKey === "allHeadlines" ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  Copiar Todos os 15
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {headlines30.map((h, idx) => {
                  const over = h.length > 30;
                  return (
                    <div key={idx} className="flex items-center gap-2">
                      <span className="text-xs font-mono text-neutral-400 w-6">#{idx + 1}</span>
                      <input
                        type="text"
                        value={h}
                        onChange={(e) => {
                          const next = [...headlines30];
                          next[idx] = e.target.value;
                          setHeadlines30(next);
                        }}
                        className={`flex-1 bg-white/[0.04] border rounded-xl px-3 py-2 text-sm text-white ${
                          over ? "border-rose-500" : "border-white/15"
                        }`}
                      />
                      <span
                        className={`text-xs font-mono w-11 text-right ${
                          over ? "text-rose-400 font-bold" : "text-neutral-400"
                        }`}
                      >
                        {h.length}/30
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 4 Descrições RSA + Caminhos + Extensões */}
            <div className="lg:col-span-5 liquid-glass p-6 sm:p-8 space-y-5">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <h3 className="text-lg font-bold text-white font-heading">
                  4 Descrições (Limite: 90 chars) &amp; Recursos
                </h3>
                <button
                  type="button"
                  onClick={() => copyText("allDescs", descriptions90.join("\n"))}
                  className="text-xs font-heading font-semibold text-[#85BCD7] flex items-center gap-1 cursor-pointer"
                >
                  {copiedKey === "allDescs" ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  Copiar 4
                </button>
              </div>

              <div className="space-y-3">
                {descriptions90.map((d, idx) => {
                  const over = d.length > 90;
                  return (
                    <div key={idx} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-heading font-semibold text-neutral-300">
                          Descrição {idx + 1}
                        </span>
                        <span className={over ? "text-rose-400 font-bold" : "text-neutral-400"}>
                          {d.length}/90
                        </span>
                      </div>
                      <textarea
                        rows={2}
                        value={d}
                        onChange={(e) => {
                          const next = [...descriptions90];
                          next[idx] = e.target.value;
                          setDescriptions90(next);
                        }}
                        className={`w-full bg-white/[0.04] border rounded-xl p-2.5 text-sm text-white ${
                          over ? "border-rose-500" : "border-white/15"
                        }`}
                      />
                    </div>
                  );
                })}
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-white/10">
                <div>
                  <label className="text-xs font-heading font-bold uppercase text-[#85BCD7] block mb-1">
                    Caminho 1 (15 chars)
                  </label>
                  <input
                    type="text"
                    maxLength={15}
                    value={displayPath1}
                    onChange={(e) => setDisplayPath1(e.target.value)}
                    className="w-full bg-white/[0.04] border border-white/15 rounded-xl px-3 py-2 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="text-xs font-heading font-bold uppercase text-[#85BCD7] block mb-1">
                    Caminho 2 (15 chars)
                  </label>
                  <input
                    type="text"
                    maxLength={15}
                    value={displayPath2}
                    onChange={(e) => setDisplayPath2(e.target.value)}
                    className="w-full bg-white/[0.04] border border-white/15 rounded-xl px-3 py-2 text-sm text-white"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-heading font-bold uppercase text-[#F7E540] block">
                  Frases de Destaque (Callouts)
                </label>
                <input
                  type="text"
                  value={calloutsText}
                  onChange={(e) => setCalloutsText(e.target.value)}
                  className="w-full bg-white/[0.04] border border-white/15 rounded-xl px-3 py-2 text-sm text-white"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-heading font-bold uppercase text-emerald-400 block">
                  Snippets Estruturados (Tipos de Serviço)
                </label>
                <input
                  type="text"
                  value={snippetsText}
                  onChange={(e) => setSnippetsText(e.target.value)}
                  className="w-full bg-white/[0.04] border border-white/15 rounded-xl px-3 py-2 text-sm text-white"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          ABA 3: DADOS AUTOMÁTICOS (META API + PORTAL) & COPILOTO IA
         ===================================================================== */}
      {activeTab === "DATA_AI" && (
        <div className="space-y-8">
          {/* Métricas Reais Captadas Automaticamente pelo Portal Sinal Sign */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <div className="liquid-glass p-5 space-y-1">
              <span className="text-xs font-heading font-bold uppercase text-[#85BCD7]">
                Cliques no WhatsApp (Rastreados no Site)
              </span>
              <div className="text-3xl font-black text-white font-heading">
                {initialData.internalMetrics.whatsappClicks}
              </div>
              <span className="text-xs text-neutral-400">
                Disparos automáticos de conversão em botões wa.me
              </span>
            </div>

            <div className="liquid-glass p-5 space-y-1">
              <span className="text-xs font-heading font-bold uppercase text-[#F7E540]">
                Conversas no Chat Online IA
              </span>
              <div className="text-3xl font-black text-white font-heading">
                {initialData.internalMetrics.dbConversations}
              </div>
              <span className="text-xs text-neutral-400">
                Briefings iniciados pelo simulador do portal
              </span>
            </div>

            <div className="liquid-glass p-5 space-y-1">
              <span className="text-xs font-heading font-bold uppercase text-emerald-400">
                Leads Cadastrados no Banco
              </span>
              <div className="text-3xl font-black text-white font-heading">
                {initialData.internalMetrics.dbLeadsTotal}
              </div>
              <span className="text-xs text-neutral-400">
                Simulador: {initialData.internalMetrics.dbSimulatorLeads} • Meta/Google: {initialData.internalMetrics.dbMetaLeads + initialData.internalMetrics.dbGoogleLeads}
              </span>
            </div>

            <div className="liquid-glass p-5 space-y-2 flex flex-col justify-between">
              <span className="text-xs font-heading font-bold uppercase text-[#E06196]">
                Sincronização Automática Meta Ads
              </span>
              <button
                type="button"
                onClick={handleSyncMetaApi}
                disabled={isSyncingMeta}
                className="w-full py-2.5 rounded-xl bg-[#303590] hover:bg-[#252a75] border border-[#85BCD7]/50 text-white text-xs font-heading font-bold flex items-center justify-center gap-2 cursor-pointer"
              >
                {isSyncingMeta ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <RefreshCw className="w-4 h-4 text-[#85BCD7]" />
                )}
                Puxar Dados da Meta API Agora
              </button>
            </div>
          </div>

          {/* Cruzamento de Dados + Diagnóstico Agêntico com Gemini */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Importador ou Sincronizador de Métricas de Campanhas */}
            <form
              onSubmit={handleManualSnapshotSave}
              className="lg:col-span-5 liquid-glass p-6 sm:p-8 space-y-4"
            >
              <h3 className="text-lg font-bold text-white font-heading border-b border-white/10 pb-3">
                Vincular / Registrar Dados de Análise (Facebook, Instagram ou Google Ads)
              </h3>
              <p className="text-xs sm:text-sm text-neutral-300">
                Além da sincronização automática via Graph API, você pode lançar ou colar aqui o resumo das suas análises do Instagram/Facebook para a IA cruzar com o site:
              </p>

              <div className="space-y-1.5">
                <label className="text-xs font-heading font-bold uppercase text-[#85BCD7]">
                  Período / Canal Analisado
                </label>
                <input
                  type="text"
                  value={manualPeriod}
                  onChange={(e) => setManualPeriod(e.target.value)}
                  className="w-full bg-white/[0.05] border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-heading font-semibold text-neutral-300 block mb-1">
                    Impressões
                  </label>
                  <input
                    type="number"
                    value={manualImpressions}
                    onChange={(e) => setManualImpressions(e.target.value)}
                    placeholder="Ex: 45000"
                    className="w-full bg-white/[0.05] border border-white/15 rounded-xl px-3 py-2 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="text-xs font-heading font-semibold text-neutral-300 block mb-1">
                    Alcance
                  </label>
                  <input
                    type="number"
                    value={manualReach}
                    onChange={(e) => setManualReach(e.target.value)}
                    placeholder="Ex: 28000"
                    className="w-full bg-white/[0.05] border border-white/15 rounded-xl px-3 py-2 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="text-xs font-heading font-semibold text-neutral-300 block mb-1">
                    Cliques no Link
                  </label>
                  <input
                    type="number"
                    value={manualClicks}
                    onChange={(e) => setManualClicks(e.target.value)}
                    placeholder="Ex: 920"
                    className="w-full bg-white/[0.05] border border-white/15 rounded-xl px-3 py-2 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="text-xs font-heading font-semibold text-neutral-300 block mb-1">
                    Conversas WhatsApp / Leads
                  </label>
                  <input
                    type="number"
                    value={manualConversations}
                    onChange={(e) => setManualConversations(e.target.value)}
                    placeholder="Ex: 64"
                    className="w-full bg-white/[0.05] border border-white/15 rounded-xl px-3 py-2 text-sm text-white"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-heading font-semibold text-neutral-300 block mb-1">
                  Valor Investido no Período (R$)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={manualSpend}
                  onChange={(e) => setManualSpend(e.target.value)}
                  placeholder="Ex: 1200"
                  className="w-full bg-white/[0.05] border border-white/15 rounded-xl px-3 py-2 text-sm text-white"
                />
              </div>

              <div>
                <label className="text-xs font-heading font-semibold text-neutral-300 block mb-1">
                  Observações das Redes (@sinal_sign / /sinalsign22) para o Diagnóstico:
                </label>
                <textarea
                  rows={3}
                  value={manualNotes}
                  onChange={(e) => setManualNotes(e.target.value)}
                  placeholder="Cole aqui insights dos posts do Instagram/Facebook, dúvidas mais comuns ou o que deseja melhorar..."
                  className="w-full bg-white/[0.05] border border-white/15 rounded-xl p-3 text-sm text-white"
                />
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  type="submit"
                  className="liquid-pill px-4 py-2.5 rounded-xl text-xs font-heading font-bold text-white flex items-center gap-2 cursor-pointer"
                >
                  <Plus className="w-4 h-4 text-emerald-400" />
                  Registrar Métricas
                </button>

                <button
                  type="button"
                  onClick={handleRunAiAudit}
                  disabled={isGeneratingAi}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#303590] via-[#1C205C] to-[#303590] border border-[#85BCD7]/60 text-white text-xs font-heading font-bold flex items-center justify-center gap-2 cursor-pointer"
                >
                  {isGeneratingAi ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Bot className="w-4 h-4 text-[#F7E540]" />
                  )}
                  Gerar Diagnóstico SEO + Ads + Legenda Ideal
                </button>
              </div>
            </form>

            {/* Painel de Recomendações Agênticas (SEO, Melhor Peça, Legenda Alinhada ao Site) */}
            <div className="lg:col-span-7 liquid-glass p-6 sm:p-8 space-y-5">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <h3 className="text-lg font-bold text-white font-heading flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-[#F7E540]" />
                  Plano de Ação: Melhor SEO, Melhor Peça &amp; Legenda Alinhada ao Site
                </h3>
                <span className="text-xs font-heading font-semibold px-2.5 py-1 rounded-full bg-white/10 text-[#85BCD7]">
                  {integrations.hasGeminiApiKey ? "Gemini IA Conectado" : "Motor Especialista Ativo"}
                </span>
              </div>

              {aiAuditResult ? (
                <div className="space-y-4 text-sm text-neutral-200 font-sans">
                  <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-2">
                    <span className="text-xs font-heading font-bold uppercase text-[#85BCD7] block">
                      1. O Que Fazer para o Melhor SEO &amp; Pesquisa Orgânica no DF:
                    </span>
                    <ul className="space-y-1.5 list-disc pl-5">
                      {aiAuditResult.seoActions.map((act, i) => (
                        <li key={i}>{act}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-1.5">
                    <span className="text-xs font-heading font-bold uppercase text-[#E06196] block">
                      2. Melhor Tipo de Peça para Patrocinado Agora:
                    </span>
                    <p className="leading-relaxed">{aiAuditResult.bestCreativeFormat}</p>
                  </div>

                  <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-1.5">
                    <span className="text-xs font-heading font-bold uppercase text-[#F7E540] block">
                      3. Tipo de Legenda que Mais se Adequa ao Site no Momento Atual:
                    </span>
                    <p className="leading-relaxed">{aiAuditResult.captionAlignment}</p>
                  </div>

                  <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-1.5">
                    <span className="text-xs font-heading font-bold uppercase text-emerald-400 block">
                      4. Divisão Recomendada de Orçamento (Meta Ads × Google Ads):
                    </span>
                    <p className="leading-relaxed">{aiAuditResult.budgetRecommendation}</p>
                  </div>

                  <div className="p-4 rounded-2xl bg-[#303590]/30 border border-[#85BCD7]/40 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-heading font-bold uppercase text-white">
                        Legenda Pronta para Patrocinar Agora:
                      </span>
                      <button
                        type="button"
                        onClick={() => copyText("auditCopy", aiAuditResult.readyToSponsorCopy)}
                        className="text-xs text-[#F7E540] hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        {copiedKey === "auditCopy" ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        Copiar Texto
                      </button>
                    </div>
                    <p className="whitespace-pre-line text-xs sm:text-sm text-neutral-100 leading-relaxed">
                      {aiAuditResult.readyToSponsorCopy}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="py-12 text-center space-y-3">
                  <p className="text-sm text-neutral-400 max-w-md mx-auto">
                    Clique em <strong>&ldquo;Gerar Diagnóstico SEO + Ads + Legenda Ideal&rdquo;</strong> ao lado para cruzar o estado atual do portal com suas campanhas e receber o plano completo.
                  </p>
                </div>
              )}

              {/* Histórico de Snapshots de Campanhas */}
              {snapshots.length > 0 && (
                <div className="pt-4 border-t border-white/10 space-y-2">
                  <span className="text-xs font-heading font-bold uppercase text-neutral-400 block">
                    Histórico de Análises Sincronizadas ({snapshots.length})
                  </span>
                  <div className="space-y-2">
                    {snapshots.slice(0, 5).map((s) => (
                      <div
                        key={s.id}
                        className="p-3 rounded-xl bg-white/[0.02] border border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs"
                      >
                        <div>
                          <strong className="text-white font-heading">{s.periodLabel}</strong>
                          <span className="text-neutral-400 ml-2">
                            Impressões: {s.impressions.toLocaleString("pt-BR")} • Cliques: {s.clicks} (CTR {s.ctrPercent}%) • WhatsApp/Leads: {s.whatsappConversations}
                          </span>
                        </div>
                        <span className="font-heading font-bold text-[#F7E540]">
                          Gasto: R$ {s.spendBrl.toLocaleString("pt-BR")} (R$ {s.costPerResultBrl}/lead)
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          ABA 4: CONEXÕES (META PIXEL, CAPI, GOOGLE ADS, GA4, GTM & GEMINI)
         ===================================================================== */}
      {activeTab === "CONNECTIONS" && (
        <form onSubmit={handleSaveConnections} className="liquid-glass p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
            <div>
              <h2 className="text-xl font-bold text-white font-heading flex items-center gap-2">
                <KeyRound className="w-5 h-5 text-[#85BCD7]" />
                Conectar ID do Pixel, Google Ads, Google Analytics (GA4) &amp; Chave Gemini
              </h2>
              <p className="text-sm text-neutral-300 font-sans mt-0.5">
                Os IDs públicos abaixo entram em vigor automaticamente em todas as páginas do site. As chaves secretas (CAPI, Meta API e Gemini) ficam criptografadas com AES-256-GCM exclusivamente no servidor.
              </p>
            </div>

            <button
              type="submit"
              disabled={isSavingConnections}
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#303590] via-[#1C205C] to-[#303590] border border-[#85BCD7]/60 text-white text-sm font-heading font-bold flex items-center gap-2 cursor-pointer shrink-0"
            >
              {isSavingConnections ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4 text-[#F7E540]" />
              )}
              Salvar Todas as Conexões
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Bloco Meta Ads */}
            <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/10 space-y-4">
              <h3 className="text-base font-bold text-white font-heading text-[#85BCD7]">
                Meta Ads (Facebook &amp; Instagram)
              </h3>

              <div className="space-y-1.5">
                <label className="text-xs font-heading font-semibold text-neutral-300 block">
                  Meta Pixel ID
                </label>
                <input
                  type="text"
                  value={formPixelId}
                  onChange={(e) => setFormPixelId(e.target.value)}
                  placeholder="Ex: 123456789012345"
                  className="w-full bg-black/40 border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-heading font-semibold text-neutral-300 block">
                  Token da API de Conversões (Meta CAPI Server-Side — Visível para edição)
                </label>
                <input
                  type="text"
                  value={formCapiToken}
                  onChange={(e) => setFormCapiToken(e.target.value)}
                  placeholder="Cole o token EAAB..."
                  className="w-full bg-black/40 border border-white/15 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-mono text-white"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-heading font-semibold text-neutral-300 block">
                  ID da Conta de Anúncios (Para puxar dados automáticos)
                </label>
                <input
                  type="text"
                  value={formAdAccountId}
                  onChange={(e) => setFormAdAccountId(e.target.value)}
                  placeholder="Ex: act_1234567890"
                  className="w-full bg-black/40 border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-heading font-semibold text-neutral-300 block">
                  Token de Leitura Meta Marketing API (ads_read — Visível para edição)
                </label>
                <input
                  type="text"
                  value={formMetaMarketingToken}
                  onChange={(e) => setFormMetaMarketingToken(e.target.value)}
                  placeholder="Cole o token com permissão ads_read..."
                  className="w-full bg-black/40 border border-white/15 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-mono text-white"
                />
              </div>
            </div>

            {/* Bloco Google Ads, GA4, GTM e Gemini IA */}
            <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/10 space-y-4">
              <h3 className="text-base font-bold text-white font-heading text-[#F7E540]">
                Google Ads, Google Analytics 4 &amp; Inteligência Gemini
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-heading font-semibold text-neutral-300 block">
                    Google Ads ID (AW-XXXX)
                  </label>
                  <input
                    type="text"
                    value={formGoogleAdsId}
                    onChange={(e) => setFormGoogleAdsId(e.target.value)}
                    placeholder="Ex: AW-1122334455"
                    className="w-full bg-black/40 border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-heading font-semibold text-neutral-300 block">
                    Rótulo de Conversão Google Ads
                  </label>
                  <input
                    type="text"
                    value={formGoogleConversionLabel}
                    onChange={(e) => setFormGoogleConversionLabel(e.target.value)}
                    placeholder="Ex: AbCdEfGhIjKlMnOp"
                    className="w-full bg-black/40 border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-heading font-semibold text-neutral-300 block">
                    Google Analytics 4 (G-XXXX)
                  </label>
                  <input
                    type="text"
                    value={formGa4Id}
                    onChange={(e) => setFormGa4Id(e.target.value)}
                    placeholder="Ex: G-XXXXXXXXXX"
                    className="w-full bg-black/40 border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-heading font-semibold text-neutral-300 block">
                    Google Tag Manager (GTM-XXXX)
                  </label>
                  <input
                    type="text"
                    value={formGtmId}
                    onChange={(e) => setFormGtmId(e.target.value)}
                    placeholder="Ex: GTM-XXXXXXX"
                    className="w-full bg-black/40 border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white"
                  />
                </div>
              </div>

              <div className="space-y-3 pt-3 border-t border-white/10">
                <h4 className="text-sm font-bold text-[#85BCD7] font-heading uppercase">
                  Chaves de API do Motor Agêntico (Visíveis para Edição Manual)
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-heading font-bold text-emerald-400 block mb-1">
                      Provedor de IA Principal
                    </label>
                    <select
                      value={formAiProvider}
                      onChange={(e) => setFormAiProvider(e.target.value as any)}
                      className="w-full bg-black/40 border border-emerald-500/40 rounded-xl px-3 py-2.5 text-sm text-white"
                    >
                      <option value="GROQ" className="bg-[#090B10]">
                        GROQ (Ativo • 200 OK • Ultra-Rápido)
                      </option>
                      <option value="GEMINI" className="bg-[#090B10]">
                        Google Gemini (AI Studio)
                      </option>
                      <option value="OPENROUTER" className="bg-[#090B10]">
                        OpenRouter
                      </option>
                      <option value="ANTHROPIC" className="bg-[#090B10]">
                        Anthropic Claude
                      </option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-heading font-bold text-emerald-400 block mb-1">
                      Modelo Principal (Groq / LLM)
                    </label>
                    <select
                      value={formAiModel}
                      onChange={(e) => setFormAiModel(e.target.value)}
                      className="w-full bg-black/40 border border-emerald-500/40 rounded-xl px-3 py-2.5 text-sm text-white"
                    >
                      <option value="openai/gpt-oss-120b" className="bg-[#090B10]">
                        openai/gpt-oss-120b (120B • Recomendado p/ Ads e SEO)
                      </option>
                      <option value="qwen/qwen3.8-27b" className="bg-[#090B10]">
                        qwen/qwen3.8-27b (Qwen 3.8 27B • Rápido)
                      </option>
                      <option value="openai/gpt-oss-20b" className="bg-[#090B10]">
                        openai/gpt-oss-20b (20B • Leve)
                      </option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-heading font-bold text-emerald-400 block mb-1">
                    GROQ_API_KEY (Testada e Ativa ✅ — Usada em Patrocinados e SEO)
                  </label>
                  <input
                    type="text"
                    value={formGroqKey}
                    onChange={(e) => setFormGroqKey(e.target.value)}
                    className="w-full bg-black/40 border border-emerald-500/40 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-mono text-emerald-200"
                  />
                </div>

                <div>
                  <label className="text-xs font-heading font-bold text-[#85BCD7] block mb-1">
                    HUGGINGFACE_API_KEY (Testada e Ativa ✅ — Conta Corttex / Imagens IA)
                  </label>
                  <input
                    type="text"
                    value={formHuggingfaceKey}
                    onChange={(e) => setFormHuggingfaceKey(e.target.value)}
                    className="w-full bg-black/40 border border-[#85BCD7]/40 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-mono text-neutral-200"
                  />
                </div>

                <div>
                  <label className="text-xs font-heading font-semibold text-neutral-300 block mb-1">
                    GOOGLE_API_KEY / GEMINI_API_KEY (Trocar por chave AIzaSy... do Google AI Studio se desejar usar Gemini)
                  </label>
                  <input
                    type="text"
                    value={formGeminiKey}
                    onChange={(e) => setFormGeminiKey(e.target.value)}
                    className="w-full bg-black/40 border border-white/15 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-mono text-neutral-200"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-heading font-semibold text-neutral-300 block mb-1">
                      OPENROUTER_API_KEY
                    </label>
                    <input
                      type="text"
                      value={formOpenrouterKey}
                      onChange={(e) => setFormOpenrouterKey(e.target.value)}
                      className="w-full bg-black/40 border border-white/15 rounded-xl px-3.5 py-2 text-xs font-mono text-neutral-200"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-heading font-semibold text-neutral-300 block mb-1">
                      ANTHROPIC_API_KEY
                    </label>
                    <input
                      type="text"
                      value={formAnthropicKey}
                      onChange={(e) => setFormAnthropicKey(e.target.value)}
                      className="w-full bg-black/40 border border-white/15 rounded-xl px-3.5 py-2 text-xs font-mono text-neutral-200"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-heading font-semibold text-neutral-300 block mb-1">
                      FLATKEY_API_KEY
                    </label>
                    <input
                      type="text"
                      value={formFlatkeyKey}
                      onChange={(e) => setFormFlatkeyKey(e.target.value)}
                      className="w-full bg-black/40 border border-white/15 rounded-xl px-3.5 py-2 text-xs font-mono text-neutral-200"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-heading font-semibold text-neutral-300 block mb-1">
                      QWEN_API_KEY
                    </label>
                    <input
                      type="text"
                      value={formQwenKey}
                      onChange={(e) => setFormQwenKey(e.target.value)}
                      className="w-full bg-black/40 border border-white/15 rounded-xl px-3.5 py-2 text-xs font-mono text-neutral-200"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}
