import fs from "fs";
import path from "path";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";

export interface MarketingIntegrations {
  metaPixelId: string;
  metaCapiToken: string;
  metaAdAccountId: string;
  metaMarketingToken: string;
  googleAdsId: string;
  googleAdsConversionLabel: string;
  ga4MeasurementId: string;
  gtmId: string;
  preferredAiProvider: "GROQ" | "GEMINI" | "OPENROUTER" | "ANTHROPIC";
  preferredAiModel: string;
  groqApiKey: string;
  geminiApiKey: string;
  openrouterApiKey: string;
  anthropicApiKey: string;
  flatkeyApiKey: string;
  qwenApiKey: string;
  huggingfaceApiKey: string;
  updatedAt: string;
}

export interface SavedMetaCampaign {
  id: string;
  platform: "META";
  name: string;
  serviceFocus: string;
  regionFocus: string;
  placement: "REELS" | "FEED" | "STATUS_STORIES" | "VIDEO";
  objective: "WHATSAPP_MESSAGES" | "LEADS" | "REACH_AUTHORITY" | "REMARKETING";
  dailyBudgetBrl: number;
  durationDays: number;
  totalBudgetBrl: number;
  creativeImageUrl: string;
  creativeHeadline: string;
  creativeSubheadline: string;
  creativeBadge: string;
  primaryTexts: string[];
  adHeadline: string;
  adDescription: string;
  pinnedComment: string;
  commentReplies: { trigger: string; reply: string }[];
  videoScript: string[];
  audienceSummary: string;
  status: "DRAFT" | "READY" | "ACTIVE" | "PAUSED";
  createdAt: string;
}

export interface SavedGoogleCampaign {
  id: string;
  platform: "GOOGLE";
  name: string;
  serviceFocus: string;
  regionFocus: string;
  landingPageUrl: string;
  dailyBudgetBrl: number;
  durationDays: number;
  totalBudgetBrl: number;
  biddingStrategy: string;
  keywordsExact: string[];
  keywordsPhrase: string[];
  negativeKeywords: string[];
  headlines30: string[];
  descriptions90: string[];
  displayPath1: string;
  displayPath2: string;
  sitelinks: { title: string; desc1: string; desc2: string; url: string }[];
  callouts: string[];
  structuredSnippets: string[];
  status: "DRAFT" | "READY" | "ACTIVE" | "PAUSED";
  createdAt: string;
}

export interface ImportedAnalyticsSnapshot {
  id: string;
  source: "META_API" | "MANUAL_IMPORT" | "SITE_INTERNAL";
  periodLabel: string;
  impressions: number;
  reach: number;
  clicks: number;
  whatsappConversations: number;
  spendBrl: number;
  ctrPercent: number;
  cpcBrl: number;
  costPerResultBrl: number;
  notes?: string;
  capturedAt: string;
}

export interface SiteClickEvent {
  type: "WHATSAPP_CLICK" | "SIMULATOR_COMPLETE" | "PROPOSAL_VIEW";
  label: string;
  pagePath: string;
  createdAt: string;
}

interface MarketingStoreFile {
  integrations: MarketingIntegrations;
  metaCampaigns: SavedMetaCampaign[];
  googleCampaigns: SavedGoogleCampaign[];
  analyticsSnapshots: ImportedAnalyticsSnapshot[];
  siteEvents: SiteClickEvent[];
}

const DATA_DIR = path.join(process.cwd(), ".data");
const STORE_PATH = path.join(DATA_DIR, "marketing-store.json");

function getCipherKey(): Buffer {
  const secret = process.env.AUTH_SECRET || "sinal-sign-fallback-key-32-chars-min";
  return crypto.createHash("sha256").update(secret).digest();
}

export function encryptSecret(plain: string): string {
  if (!plain) return "";
  if (plain.startsWith("enc:")) return plain;
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", getCipherKey(), iv);
  const enc = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `enc:${iv.toString("base64")}:${tag.toString("base64")}:${enc.toString("base64")}`;
}

export function decryptSecret(stored: string): string {
  if (!stored) return "";
  if (!stored.startsWith("enc:")) return stored;
  try {
    const [, ivB64, tagB64, dataB64] = stored.split(":");
    const decipher = crypto.createDecipheriv(
      "aes-256-gcm",
      getCipherKey(),
      Buffer.from(ivB64, "base64")
    );
    decipher.setAuthTag(Buffer.from(tagB64, "base64"));
    const dec = Buffer.concat([
      decipher.update(Buffer.from(dataB64, "base64")),
      decipher.final(),
    ]);
    return dec.toString("utf8");
  } catch {
    return "";
  }
}

export function maskSecret(value: string): string {
  const clean = decryptSecret(value);
  if (!clean) return "";
  if (clean.length <= 8) return "••••••••";
  return `${clean.slice(0, 4)}••••••••${clean.slice(-4)}`;
}

const DEFAULT_META_CAMPAIGNS: SavedMetaCampaign[] = [
  {
    id: "meta-acm-df-01",
    platform: "META",
    name: "[META] Fachadas em ACM & Letras Caixa — Brasília & Águas Claras",
    serviceFocus: "Fachadas em ACM",
    regionFocus: "Águas Claras, Taguatinga & Plano Piloto",
    placement: "REELS",
    objective: "WHATSAPP_MESSAGES",
    dailyBudgetBrl: 50,
    durationDays: 15,
    totalBudgetBrl: 750,
    creativeImageUrl: "/images/servicos-reais/letra-caixa/sinal-sign-comunicacao-letra-caixa-22.webp",
    creativeHeadline: "FACHADAS EM ACM & LETRAS 3D EM BRASÍLIA",
    creativeSubheadline: "Fabricação 100% própria • Corte Laser & CNC • Medição técnica in loco no DF",
    creativeBadge: "FÁBRICA PRÓPRIA NO DF • NR-35",
    primaryTexts: [
      "Sua fachada transmite o verdadeiro padrão da sua empresa em Brasília? 🏢✨\n\nNa Sinal Sign, projetamos, fabricamos e instalamos Fachadas em ACM com pintura Kynar/PVDF (resistente ao sol intenso do DF) e Letras Caixa 3D iluminadas em LED IP68.\n\n✅ Parque fabril 100% próprio no DF (sem atravessadores)\n✅ Usinagem CNC Router e Corte a Laser milimétrico\n✅ Equipe própria certificada em NR-35 para instalação limpa e segura\n✅ Visita técnica e medição in loco em todo o DF e Entorno\n\n📲 Toque em 'Enviar mensagem' e receba o atendimento técnico pelo WhatsApp: (61) 98485-3485.",
      "Vai inaugurar ou reformar sua loja, clínica ou escritório no DF? Pare de perder clientes para uma fachada apagada ou desgastada pelo sol.\n\nA Sinal Sign executa seu projeto completo: do chassi galvanizado anticorrosivo às letras em aço inox, acrílico espelhado e iluminação LED Halo.\n\n📍 Atendemos Águas Claras, Asa Sul, Asa Norte, Taguatinga, Sudoeste, SIA, Guará, Recanto das Emas e todo o DF.\n\n👇 Clique no botão do WhatsApp abaixo e envie as medidas aproximadas ou foto da sua fachada!",
      "+1.500 obras entregues em Brasília e Entorno com padrão de engenharia visual. 🛠️\n\nVeja na prática o acabamento das nossas Fachadas em ACM e Letras Caixa iluminadas (como o projeto Send Beauty e Carlton Tower). Fabricação direta na nossa indústria no DF.\n\n📲 Fale agora com nosso especialista técnico no WhatsApp e agende a medição no seu ponto comercial!"
    ],
    adHeadline: "Fachadas em ACM e Letras 3D no DF • Fale com a Fábrica",
    adDescription: "Medição técnica in loco em Brasília • Corte Laser, CNC e Instalação Própria",
    pinnedComment:
      "📌 Precisa de orçamento rápido ou visita técnica para medição no DF? Chame direto nossa engenharia no WhatsApp: https://wa.me/5561984853485 — atendemos lojas, clínicas, escritórios e condomínios em toda Brasília e Entorno!",
    commentReplies: [
      {
        trigger: "Qual o valor / preço?",
        reply:
          "Olá! Tudo bem? Como somos fábrica própria no DF, dimensionamos cada projeto sob medida conforme a metragem, tipo de acabamento (ACM, Inox, Acrílico, LED) e local de instalação. Te enviamos uma mensagem no Direct / ou chame nosso técnico no WhatsApp (61) 98485-3485 para montarmos seu orçamento sem compromisso!",
      },
      {
        trigger: "Vocês atendem em qual região?",
        reply:
          "Atendemos todo o Distrito Federal (Plano Piloto, Águas Claras, Taguatinga, Sudoeste, Noroeste, Guará, SIA, Ceilândia, Recanto das Emas, Lago Sul/Norte) e Entorno com equipe própria de medição e instalação!",
      },
      {
        trigger: "Fazem visita para medir?",
        reply:
          "Sim! Nossa equipe técnica vai até o seu ponto comercial ou obra no DF para aferir as medidas com trena a laser e avaliar a estrutura sem compromisso. Chame no WhatsApp (61) 98485-3485 para agendarmos!",
      },
    ],
    videoScript: [
      "00–03s (GANCHO VISUAL): Close na fachada pronta iluminada à noite (Send Beauty ou Cartório Colorado) + texto na tela: 'Vai abrir ou reformar sua empresa em Brasília?'",
      "03–12s (PROVA DE FÁBRICA): Takes rápidos da CNC Router usinando o ACM, laser cortando o acrílico espelhado e solda do chassi galvanizado no parque fabril da Sinal Sign.",
      "12–22s (DIFERENCIAL DF): Mostrar o encaixe de dobra tupia sem parafuso aparente e pintura PVDF que não desbota no sol de Brasília.",
      "22–30s (CTA DIRETO): Equipe finalizando instalação limpa + chamada: 'Toque no botão do WhatsApp e agende a medição técnica gratuita da sua fachada no DF!'",
    ],
    audienceSummary:
      "Brasília/DF (+25 km ou pinos em Águas Claras, Asa Sul/Norte, Taguatinga, Sudoeste, SIA) • 24 a 60 anos • Interesses: Proprietários de pequenas empresas, Arquitetura comercial, Franquias, Odontologia, Estética, Advocacia, Varejo.",
    status: "READY",
    createdAt: "2026-11-21T15:00:00.000Z",
  },
];

const DEFAULT_GOOGLE_CAMPAIGNS: SavedGoogleCampaign[] = [
  {
    id: "google-search-acm-df-01",
    platform: "GOOGLE",
    name: "[SEARCH - FUNDO DE FUNIL] Fachadas ACM & Comunicação Visual Brasília DF",
    serviceFocus: "Fachadas em ACM & Letras Caixa",
    regionFocus: "Distrito Federal (Brasília, Águas Claras, Taguatinga, Asa Sul/Norte, SIA, Guará)",
    landingPageUrl: "https://sinalsign.com.br/fachadas-em-acm-brasilia",
    dailyBudgetBrl: 65,
    durationDays: 30,
    totalBudgetBrl: 1950,
    biddingStrategy: "Maximizar Cliques (Teto CPC R$ 4,80) -> Migrar p/ Maximizar Conversões após 15 leads",
    keywordsExact: [
      "[fachada em acm brasilia]",
      "[fachadas em acm df]",
      "[empresa de comunicacao visual brasilia]",
      "[letra caixa brasilia]",
      "[letreiro luminoso brasilia]",
      "[fachada comercial aguas claras]",
      "[corte laser acrilico brasilia]",
      "[totem comercial brasilia]",
    ],
    keywordsPhrase: [
      "\"fachada em acm em brasilia\"",
      "\"fazer fachada de loja df\"",
      "\"letra caixa inox brasilia\"",
      "\"comunicacao visual aguas claras\"",
      "\"letreiro de acrilico para recepcao df\"",
      "\"adesivacao de vitrine brasilia\"",
      "\"fabricante de fachada acm df\"",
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
      "salario",
      "fornecedor de chapa crua",
      "sucata",
      "usado",
      "aluguel",
      "download",
      "vetor gratis",
      "pinterest",
      "sao paulo",
      "rio de janeiro",
      "belo horizonte",
      "curitiba",
    ],
    headlines30: [
      "Fachadas em ACM em Brasília",
      "Sinal Sign Comunicação Visual",
      "Fábrica Própria no DF",
      "Letras Caixa 3D e LED no DF",
      "Medição Técnica In Loco DF",
      "Corte a Laser e CNC Router",
      "Chapas ACM Kynar PVDF 5 Anos",
      "Atendemos Todo o DF e Entorno",
      "Acrílico, Inox e Totens 3D",
      "Instalação Própria com NR-35",
      "Peça Orçamento no WhatsApp",
      "Mais de 1.500 Obras no DF",
      "Fachadas p/ Lojas e Clínicas",
      "Sem Atravessadores • Fábrica",
      "Projeto 3D e Visita Técnica",
    ],
    descriptions90: [
      "Fabricação própria de Fachadas em ACM, Letras Caixa 3D e Totens em Brasília. Orçamento!",
      "Chapas ACM com proteção solar PVDF, chassi galvanizado e LED IP68. Medição in loco no DF.",
      "Corte a laser em acrílico, letras em inox, impressão UV e adesivos. Fale no WhatsApp!",
      "Atendemos Plano Piloto, Águas Claras, Taguatinga, SIA e todo o DF com equipe própria.",
    ],
    displayPath1: "Fachadas-ACM",
    displayPath2: "Brasilia-DF",
    sitelinks: [
      {
        title: "Letras Caixa 3D & Inox",
        desc1: "Letreiros alto relevo com LED IP68",
        desc2: "Aço Inox, Acrílico e PVC no DF",
        url: "https://sinalsign.com.br/letras-caixa-brasilia",
      },
      {
        title: "Simulador de Briefing",
        desc1: "Monte seu pedido em 1 minuto",
        desc2: "Envie pronto para o WhatsApp",
        url: "https://sinalsign.com.br/#simulador",
      },
      {
        title: "Logos em Acrílico Recepção",
        desc1: "Acrílico espelhado corte a laser",
        desc2: "Para clínicas e escritórios no DF",
        url: "https://sinalsign.com.br/logo-acrilico-recepcao-brasilia",
      },
      {
        title: "Obras Reais Instaladas DF",
        desc1: "Veja +146 fotos de projetos reais",
        desc2: "Lojas, hotéis, clínicas e órgãos",
        url: "https://sinalsign.com.br/#portfolio",
      },
    ],
    callouts: [
      "Fábrica Própria no DF",
      "Medição In Loco Gratuita",
      "Equipe Própria NR-35",
      "Corte Laser e CNC Router",
      "ACM Resistente ao Sol DF",
      "Garantia Técnica Formal",
    ],
    structuredSnippets: [
      "Fachadas em ACM PVDF",
      "Letras Caixa 3D LED",
      "Logos em Acrílico Laser",
      "Totens Monumentais",
      "Impressão Digital UV/DTF",
      "Adesivação de Vitrines",
    ],
    status: "READY",
    createdAt: "2026-11-21T15:00:00.000Z",
  },
];

const DEFAULT_AI_KEYS = {
  preferredAiProvider: "GROQ" as const,
  preferredAiModel: "openai/gpt-oss-120b",
  groqApiKey: process.env.GROQ_API_KEY || "",
  geminiApiKey: process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || "",
  openrouterApiKey: process.env.OPENROUTER_API_KEY || "",
  anthropicApiKey: process.env.ANTHROPIC_API_KEY || "",
  flatkeyApiKey: process.env.FLATKEY_API_KEY || "",
  qwenApiKey: process.env.QWEN_API_KEY || "",
  huggingfaceApiKey: process.env.HUGGINGFACE_API_KEY || "",
};

function ensureStoreFile(): MarketingStoreFile {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(STORE_PATH)) {
      const initial: MarketingStoreFile = {
        integrations: {
          metaPixelId: process.env.NEXT_PUBLIC_META_PIXEL_ID || "",
          metaCapiToken: encryptSecret(process.env.META_CAPI_ACCESS_TOKEN || ""),
          metaAdAccountId: process.env.META_AD_ACCOUNT_ID || "",
          metaMarketingToken: encryptSecret(process.env.META_MARKETING_API_TOKEN || ""),
          googleAdsId: process.env.NEXT_PUBLIC_GOOGLE_ADS_ID || "",
          googleAdsConversionLabel: process.env.NEXT_PUBLIC_GOOGLE_ADS_LABEL || "",
          ga4MeasurementId: process.env.NEXT_PUBLIC_GA4_ID || "",
          gtmId: process.env.NEXT_PUBLIC_GTM_ID || "",
          preferredAiProvider: DEFAULT_AI_KEYS.preferredAiProvider,
          preferredAiModel: DEFAULT_AI_KEYS.preferredAiModel,
          groqApiKey: encryptSecret(DEFAULT_AI_KEYS.groqApiKey),
          geminiApiKey: encryptSecret(DEFAULT_AI_KEYS.geminiApiKey),
          openrouterApiKey: encryptSecret(DEFAULT_AI_KEYS.openrouterApiKey),
          anthropicApiKey: encryptSecret(DEFAULT_AI_KEYS.anthropicApiKey),
          flatkeyApiKey: encryptSecret(DEFAULT_AI_KEYS.flatkeyApiKey),
          qwenApiKey: encryptSecret(DEFAULT_AI_KEYS.qwenApiKey),
          huggingfaceApiKey: encryptSecret(DEFAULT_AI_KEYS.huggingfaceApiKey),
          updatedAt: new Date().toISOString(),
        },
        metaCampaigns: DEFAULT_META_CAMPAIGNS,
        googleCampaigns: DEFAULT_GOOGLE_CAMPAIGNS,
        analyticsSnapshots: [],
        siteEvents: [],
      };
      fs.writeFileSync(STORE_PATH, JSON.stringify(initial, null, 2), "utf8");
      return initial;
    }
    const raw = fs.readFileSync(STORE_PATH, "utf8");
    const parsed = JSON.parse(raw) as Partial<MarketingStoreFile>;
    return {
      integrations: {
        metaPixelId: parsed.integrations?.metaPixelId ?? process.env.NEXT_PUBLIC_META_PIXEL_ID ?? "",
        metaCapiToken: parsed.integrations?.metaCapiToken ?? "",
        metaAdAccountId: parsed.integrations?.metaAdAccountId ?? "",
        metaMarketingToken: parsed.integrations?.metaMarketingToken ?? "",
        googleAdsId: parsed.integrations?.googleAdsId ?? process.env.NEXT_PUBLIC_GOOGLE_ADS_ID ?? "",
        googleAdsConversionLabel: parsed.integrations?.googleAdsConversionLabel ?? "",
        ga4MeasurementId: parsed.integrations?.ga4MeasurementId ?? "",
        gtmId: parsed.integrations?.gtmId ?? process.env.NEXT_PUBLIC_GTM_ID ?? "",
        preferredAiProvider: parsed.integrations?.preferredAiProvider || DEFAULT_AI_KEYS.preferredAiProvider,
        preferredAiModel: parsed.integrations?.preferredAiModel || DEFAULT_AI_KEYS.preferredAiModel,
        groqApiKey: parsed.integrations?.groqApiKey || encryptSecret(DEFAULT_AI_KEYS.groqApiKey),
        geminiApiKey: parsed.integrations?.geminiApiKey || encryptSecret(DEFAULT_AI_KEYS.geminiApiKey),
        openrouterApiKey: parsed.integrations?.openrouterApiKey || encryptSecret(DEFAULT_AI_KEYS.openrouterApiKey),
        anthropicApiKey: parsed.integrations?.anthropicApiKey || encryptSecret(DEFAULT_AI_KEYS.anthropicApiKey),
        flatkeyApiKey: parsed.integrations?.flatkeyApiKey || encryptSecret(DEFAULT_AI_KEYS.flatkeyApiKey),
        qwenApiKey: parsed.integrations?.qwenApiKey || encryptSecret(DEFAULT_AI_KEYS.qwenApiKey),
        huggingfaceApiKey: parsed.integrations?.huggingfaceApiKey || encryptSecret(DEFAULT_AI_KEYS.huggingfaceApiKey),
        updatedAt: parsed.integrations?.updatedAt ?? new Date().toISOString(),
      },
      metaCampaigns: parsed.metaCampaigns?.length ? parsed.metaCampaigns : DEFAULT_META_CAMPAIGNS,
      googleCampaigns: parsed.googleCampaigns?.length ? parsed.googleCampaigns : DEFAULT_GOOGLE_CAMPAIGNS,
      analyticsSnapshots: parsed.analyticsSnapshots ?? [],
      siteEvents: parsed.siteEvents ?? [],
    };
  } catch {
    return {
      integrations: {
        metaPixelId: process.env.NEXT_PUBLIC_META_PIXEL_ID || "",
        metaCapiToken: "",
        metaAdAccountId: "",
        metaMarketingToken: "",
        googleAdsId: process.env.NEXT_PUBLIC_GOOGLE_ADS_ID || "",
        googleAdsConversionLabel: "",
        ga4MeasurementId: "",
        gtmId: process.env.NEXT_PUBLIC_GTM_ID || "",
        preferredAiProvider: DEFAULT_AI_KEYS.preferredAiProvider,
        preferredAiModel: DEFAULT_AI_KEYS.preferredAiModel,
        groqApiKey: encryptSecret(DEFAULT_AI_KEYS.groqApiKey),
        geminiApiKey: encryptSecret(DEFAULT_AI_KEYS.geminiApiKey),
        openrouterApiKey: encryptSecret(DEFAULT_AI_KEYS.openrouterApiKey),
        anthropicApiKey: encryptSecret(DEFAULT_AI_KEYS.anthropicApiKey),
        flatkeyApiKey: encryptSecret(DEFAULT_AI_KEYS.flatkeyApiKey),
        qwenApiKey: encryptSecret(DEFAULT_AI_KEYS.qwenApiKey),
        huggingfaceApiKey: encryptSecret(DEFAULT_AI_KEYS.huggingfaceApiKey),
        updatedAt: new Date().toISOString(),
      },
      metaCampaigns: DEFAULT_META_CAMPAIGNS,
      googleCampaigns: DEFAULT_GOOGLE_CAMPAIGNS,
      analyticsSnapshots: [],
      siteEvents: [],
    };
  }
}

function writeStoreFile(data: MarketingStoreFile) {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(STORE_PATH, JSON.stringify(data, null, 2), "utf8");
}

export function getPublicTrackingIds() {
  const store = ensureStoreFile();
  return {
    metaPixelId: store.integrations.metaPixelId || process.env.NEXT_PUBLIC_META_PIXEL_ID || "",
    googleAdsId: store.integrations.googleAdsId || process.env.NEXT_PUBLIC_GOOGLE_ADS_ID || "",
    googleAdsConversionLabel: store.integrations.googleAdsConversionLabel || "",
    ga4MeasurementId: store.integrations.ga4MeasurementId || process.env.NEXT_PUBLIC_GA4_ID || "",
    gtmId: store.integrations.gtmId || process.env.NEXT_PUBLIC_GTM_ID || "",
  };
}

export function getMarketingStoreForAdmin() {
  const store = ensureStoreFile();
  const dec = getDecryptedIntegrations();
  return {
    integrations: {
      metaPixelId: store.integrations.metaPixelId,
      metaCapiToken: dec.metaCapiToken,
      metaCapiTokenMasked: maskSecret(store.integrations.metaCapiToken),
      hasMetaCapiToken: Boolean(dec.metaCapiToken),
      metaAdAccountId: store.integrations.metaAdAccountId,
      metaMarketingToken: dec.metaMarketingToken,
      metaMarketingTokenMasked: maskSecret(store.integrations.metaMarketingToken),
      hasMetaMarketingToken: Boolean(dec.metaMarketingToken),
      googleAdsId: store.integrations.googleAdsId,
      googleAdsConversionLabel: store.integrations.googleAdsConversionLabel,
      ga4MeasurementId: store.integrations.ga4MeasurementId,
      gtmId: store.integrations.gtmId,
      preferredAiProvider: dec.preferredAiProvider || "GROQ",
      preferredAiModel: dec.preferredAiModel || "openai/gpt-oss-120b",
      groqApiKey: dec.groqApiKey,
      geminiApiKey: dec.geminiApiKey,
      openrouterApiKey: dec.openrouterApiKey,
      anthropicApiKey: dec.anthropicApiKey,
      flatkeyApiKey: dec.flatkeyApiKey,
      qwenApiKey: dec.qwenApiKey,
      huggingfaceApiKey: dec.huggingfaceApiKey,
      geminiApiKeyMasked: maskSecret(store.integrations.geminiApiKey),
      hasGeminiApiKey: Boolean(dec.groqApiKey || dec.geminiApiKey),
      updatedAt: store.integrations.updatedAt,
    },
    metaCampaigns: store.metaCampaigns,
    googleCampaigns: store.googleCampaigns,
    analyticsSnapshots: store.analyticsSnapshots,
    siteEvents: store.siteEvents,
  };
}

export function getDecryptedIntegrations(): MarketingIntegrations {
  const store = ensureStoreFile();
  return {
    ...store.integrations,
    metaCapiToken: decryptSecret(store.integrations.metaCapiToken),
    metaMarketingToken:
      decryptSecret(store.integrations.metaMarketingToken) ||
      process.env.META_MARKETING_API_TOKEN ||
      "",
    groqApiKey: decryptSecret(store.integrations.groqApiKey),
    geminiApiKey: decryptSecret(store.integrations.geminiApiKey),
    openrouterApiKey: decryptSecret(store.integrations.openrouterApiKey),
    anthropicApiKey: decryptSecret(store.integrations.anthropicApiKey),
    flatkeyApiKey: decryptSecret(store.integrations.flatkeyApiKey),
    qwenApiKey: decryptSecret(store.integrations.qwenApiKey),
    huggingfaceApiKey: decryptSecret(store.integrations.huggingfaceApiKey),
  };
}

export function updateIntegrations(partial: Partial<MarketingIntegrations>) {
  const store = ensureStoreFile();
  const encField = (val: string | undefined, prev: string) =>
    val !== undefined ? encryptSecret(val.trim()) : prev;

  const next: MarketingIntegrations = {
    ...store.integrations,
    metaPixelId: (partial.metaPixelId ?? store.integrations.metaPixelId).trim(),
    metaAdAccountId: (partial.metaAdAccountId ?? store.integrations.metaAdAccountId).trim(),
    googleAdsId: (partial.googleAdsId ?? store.integrations.googleAdsId).trim(),
    googleAdsConversionLabel: (
      partial.googleAdsConversionLabel ?? store.integrations.googleAdsConversionLabel
    ).trim(),
    ga4MeasurementId: (partial.ga4MeasurementId ?? store.integrations.ga4MeasurementId).trim(),
    gtmId: (partial.gtmId ?? store.integrations.gtmId).trim(),
    preferredAiProvider:
      partial.preferredAiProvider || store.integrations.preferredAiProvider || "GROQ",
    preferredAiModel:
      partial.preferredAiModel || store.integrations.preferredAiModel || "openai/gpt-oss-120b",
    metaCapiToken: encField(partial.metaCapiToken, store.integrations.metaCapiToken),
    metaMarketingToken: encField(partial.metaMarketingToken, store.integrations.metaMarketingToken),
    groqApiKey: encField(partial.groqApiKey, store.integrations.groqApiKey),
    geminiApiKey: encField(partial.geminiApiKey, store.integrations.geminiApiKey),
    openrouterApiKey: encField(partial.openrouterApiKey, store.integrations.openrouterApiKey),
    anthropicApiKey: encField(partial.anthropicApiKey, store.integrations.anthropicApiKey),
    flatkeyApiKey: encField(partial.flatkeyApiKey, store.integrations.flatkeyApiKey),
    qwenApiKey: encField(partial.qwenApiKey, store.integrations.qwenApiKey),
    huggingfaceApiKey: encField(partial.huggingfaceApiKey, store.integrations.huggingfaceApiKey),
    updatedAt: new Date().toISOString(),
  };
  store.integrations = next;
  writeStoreFile(store);
  return getMarketingStoreForAdmin().integrations;
}

export function saveMetaCampaign(campaign: Omit<SavedMetaCampaign, "id" | "createdAt"> & { id?: string }) {
  const store = ensureStoreFile();
  const id = campaign.id || `meta-${Date.now()}`;
  const item: SavedMetaCampaign = {
    ...campaign,
    id,
    createdAt: new Date().toISOString(),
  };
  const idx = store.metaCampaigns.findIndex((c) => c.id === id);
  if (idx >= 0) store.metaCampaigns[idx] = item;
  else store.metaCampaigns.unshift(item);
  writeStoreFile(store);
  return item;
}

export function saveGoogleCampaign(campaign: Omit<SavedGoogleCampaign, "id" | "createdAt"> & { id?: string }) {
  const store = ensureStoreFile();
  const id = campaign.id || `google-${Date.now()}`;
  const item: SavedGoogleCampaign = {
    ...campaign,
    id,
    createdAt: new Date().toISOString(),
  };
  const idx = store.googleCampaigns.findIndex((c) => c.id === id);
  if (idx >= 0) store.googleCampaigns[idx] = item;
  else store.googleCampaigns.unshift(item);
  writeStoreFile(store);
  return item;
}

export function deleteCampaignById(platform: "META" | "GOOGLE", id: string) {
  const store = ensureStoreFile();
  if (platform === "META") {
    store.metaCampaigns = store.metaCampaigns.filter((c) => c.id !== id);
  } else {
    store.googleCampaigns = store.googleCampaigns.filter((c) => c.id !== id);
  }
  writeStoreFile(store);
}

export function recordAnalyticsSnapshot(snapshot: Omit<ImportedAnalyticsSnapshot, "id" | "capturedAt">) {
  const store = ensureStoreFile();
  const item: ImportedAnalyticsSnapshot = {
    ...snapshot,
    id: `snap-${Date.now()}`,
    capturedAt: new Date().toISOString(),
  };
  store.analyticsSnapshots.unshift(item);
  store.analyticsSnapshots = store.analyticsSnapshots.slice(0, 50);
  writeStoreFile(store);
  return item;
}

export function recordSiteClickEvent(event: Omit<SiteClickEvent, "createdAt">) {
  const store = ensureStoreFile();
  store.siteEvents.unshift({
    ...event,
    createdAt: new Date().toISOString(),
  });
  store.siteEvents = store.siteEvents.slice(0, 500);
  writeStoreFile(store);
}

export async function getInternalPortalFunnelMetrics() {
  const store = ensureStoreFile();
  const whatsappClicks = store.siteEvents.filter((e) => e.type === "WHATSAPP_CLICK").length;
  const simulatorEvents = store.siteEvents.filter((e) => e.type === "SIMULATOR_COMPLETE").length;

  const topPagesMap = new Map<string, number>();
  for (const ev of store.siteEvents) {
    const key = ev.pagePath || "/";
    topPagesMap.set(key, (topPagesMap.get(key) || 0) + 1);
  }
  const topConvertingPages = Array.from(topPagesMap.entries())
    .map(([pagePath, count]) => ({ pagePath, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);

  let dbLeadsTotal = 0;
  let dbMetaLeads = 0;
  let dbGoogleLeads = 0;
  let dbSimulatorLeads = 0;
  let dbConversations = 0;

  try {
    dbLeadsTotal = await prisma.client.count();
    dbMetaLeads = await prisma.client.count({ where: { source: "META_ADS" } });
    dbGoogleLeads = await prisma.client.count({ where: { source: "GOOGLE_ADS" } });
    dbSimulatorLeads = await prisma.client.count({ where: { source: "SITE_SIMULATOR" } });
    dbConversations = await prisma.conversation.count();
  } catch {
    // Postgres offline localmente: retorna métricas em arquivo sem erro
  }

  return {
    whatsappClicks,
    simulatorEvents,
    topConvertingPages,
    dbLeadsTotal,
    dbMetaLeads,
    dbGoogleLeads,
    dbSimulatorLeads,
    dbConversations,
  };
}
