import type * as FsType from "fs";
import type * as PathType from "path";

const getFs = (): typeof FsType =>
  (process as unknown as { getBuiltinModule: (id: string) => typeof FsType }).getBuiltinModule("fs");
const getPath = (): typeof PathType =>
  (process as unknown as { getBuiltinModule: (id: string) => typeof PathType }).getBuiltinModule("path");

export interface GlobalSeoSettings {
  siteName: string;
  legalName: string;
  cnpj: string;
  siteUrl: string;
  homeTitle: string;
  homeDescription: string;
  defaultKeywords: string[];
  telephone: string;
  whatsapp: string;
  whatsappFormatted: string;
  email: string;
  streetAddress: string;
  addressLocality: string;
  addressRegion: string;
  postalCode: string;
  latitude: number;
  longitude: number;
  openingHoursDisplay: string;
  opens: string;
  closes: string;
  ratingValue: string;
  ratingCount: string;
  instagramUrl: string;
  facebookUrl: string;
  googleMapsUrl: string;
  googleSiteVerification: string;
  bingSiteVerification: string;
  serviceAreas: string[];
  updatedAt: string;
}

export interface PageSeoEntry {
  slugPath: string;
  category: "HOME" | "SERVICO_PILAR" | "REGIONAL_DF" | "TOPO_FUNIL";
  metaTitle: string;
  metaDescription: string;
  h1Title: string;
  subtitle: string;
  primaryKeyword: string;
  keywords: string[];
  sitemapPriority: number;
  changeFrequency: "daily" | "weekly" | "monthly";
  indexable: boolean;
  extraFaqQuestion: string;
  extraFaqAnswer: string;
  updatedAt: string;
}

interface SeoStoreFile {
  global: GlobalSeoSettings;
  pages: Record<string, PageSeoEntry>;
}

function getSeoStorePath(): { dataDir: string; storePath: string } {
  const path = getPath();
  const dataDir = path.join(process.cwd(), ".data");
  return { dataDir, storePath: path.join(dataDir, "seo-store.json") };
}

export const DEFAULT_GLOBAL_SEO: GlobalSeoSettings = {
  siteName: "Sinal Sign Comunicação Visual",
  legalName: "Sinal Sign Impressão Digital LTDA",
  cnpj: "46.927.565/0001-10",
  siteUrl: (() => {
    const envUrl = process.env.NEXT_PUBLIC_SITE_URL;
    if (envUrl && !envUrl.includes("localhost") && !envUrl.startsWith("http://127.0.0.1")) {
      return envUrl;
    }
    return "https://sinalsign.com.br";
  })(),
  homeTitle:
    "Sinal Sign Comunicação Visual | Fachadas em ACM, Letra Caixa & Impressão UV em Brasília",
  homeDescription:
    "Comunicação visual de alta engenharia em Brasília e Entorno. Fabricação própria de Fachadas em ACM, Letras Caixa em Inox e Acrílico, Impressão UV, DTF e Projetos Especiais.",
  defaultKeywords: [
    "comunicação visual brasília",
    "fachadas em acm brasília",
    "letra caixa águas claras",
    "letreiro luminoso brasília",
    "corte a laser acrílico brasília",
    "adesivação de vitrine df",
    "totem comercial df",
    "impressão uv df",
    "sinalização viária e condomínios df",
  ],
  telephone: "+55-61-98485-3485",
  whatsapp: "5561984853485",
  whatsappFormatted: "(61) 98485-3485",
  email: "contato@sinalsign.com.br",
  streetAddress: "Área ADE 600 (Q 601), Conjunto 7, Lote 22 - Recanto das Emas",
  addressLocality: "Brasília",
  addressRegion: "DF",
  postalCode: "72640-007",
  latitude: -15.9169475,
  longitude: -48.0500381,
  openingHoursDisplay: "Segunda a Sexta: 08:00 às 17:40",
  opens: "08:00",
  closes: "17:40",
  ratingValue: "4.9",
  ratingCount: "128",
  instagramUrl: "https://www.instagram.com/sinal_sign/",
  facebookUrl: "https://www.facebook.com/sinalsign22/",
  googleMapsUrl:
    "https://www.google.com/maps/place/Sinal+Sign+impress%C3%A3o+digital+ltda/@-15.9169475,-48.0500381,1030m/data=!3m2!1e3!4b1!4m6!3m5!1s0x935bb720fccc3591:0xc564f6cdbb62117f!8m2!3d-15.9169475!4d-48.0500381!16s%2Fg%2F1s0477r02",
  googleSiteVerification: "",
  bingSiteVerification: "",
  serviceAreas: [
    "Brasília",
    "Recanto das Emas",
    "Águas Claras",
    "Taguatinga",
    "Asa Sul",
    "Asa Norte",
    "Sudoeste",
    "Noroeste",
    "SIA",
    "Guará",
    "Vicente Pires",
    "Ceilândia",
    "Samambaia",
    "Lago Sul",
    "Lago Norte",
    "Gama",
    "Santa Maria",
    "Sobradinho",
    "Valparaíso de Goiás",
  ],
  updatedAt: new Date().toISOString(),
};

function classifySlug(slug: string): PageSeoEntry["category"] {
  if (slug === "/") return "HOME";
  if (slug.includes("quanto-custa")) return "TOPO_FUNIL";
  if (
    slug.startsWith("/comunicacao-visual-") &&
    slug !== "/comunicacao-visual-brasilia" &&
    slug !== "/comunicacao-visual-em-brasilia"
  ) {
    return "REGIONAL_DF";
  }
  return "SERVICO_PILAR";
}

function scanDefaultPagesFromAppDir(): Record<string, PageSeoEntry> {
  const pages: Record<string, PageSeoEntry> = {
    "/": {
      slugPath: "/",
      category: "HOME",
      metaTitle: DEFAULT_GLOBAL_SEO.homeTitle,
      metaDescription: DEFAULT_GLOBAL_SEO.homeDescription,
      h1Title: "Especialistas em Fachadas em ACM, Letras Caixa e Comunicação Visual em Brasília.",
      subtitle:
        "Projetamos e fabricamos Fachadas em ACM, Letras Caixa em alto relevo, Acrílicos de 2mm a 20mm, Chapas em PS, Adesivagem de Frotas e Vitrines, Totens monumentais e Sinalização Viária no DF.",
      primaryKeyword: "Comunicação Visual em Brasília",
      keywords: DEFAULT_GLOBAL_SEO.defaultKeywords,
      sitemapPriority: 1.0,
      changeFrequency: "daily",
      indexable: true,
      extraFaqQuestion: "",
      extraFaqAnswer: "",
      updatedAt: new Date().toISOString(),
    },
  };

  if (typeof window !== "undefined") return pages;

  try {
    const fs = getFs();
    const path = getPath();
    const appDir = path.join(process.cwd(), "src", "app");
    if (!fs.existsSync(appDir)) return pages;
    const excluded = new Set([
      "admin",
      "api",
      "actions",
      "p",
      "termos",
      "privacidade",
      "comunicacao-visual-em-brasilia",
    ]);

    for (const entry of fs.readdirSync(appDir, { withFileTypes: true })) {
      if (!entry.isDirectory() || excluded.has(entry.name)) continue;
      const pageFile = path.join(appDir, entry.name, "page.tsx");
      if (!fs.existsSync(pageFile)) continue;

      const src = fs.readFileSync(pageFile, "utf8");
      const slugPath = `/${entry.name}`;
      const titleMatch = src.match(/title:\s*"([^"]+)"/);
      const descMatch = src.match(/description:\s*\r?\n?\s*"([^"]+)"/);
      const h1Match = src.match(/h1Title="([^"]+)"/);
      const subMatch = src.match(/subtitle="([^"]+)"/);
      const kwMatch = src.match(/primaryKeyword="([^"]+)"/);
      const kwsBlock = src.match(/keywords:\s*\[([\s\S]*?)\]/);
      const parsedKeywords: string[] = [];
      if (kwsBlock?.[1]) {
        const re = /"([^"]+)"/g;
        let m: RegExpExecArray | null;
        while ((m = re.exec(kwsBlock[1])) !== null) {
          parsedKeywords.push(m[1]);
        }
      }

      const category = classifySlug(slugPath);
      pages[slugPath] = {
        slugPath,
        category,
        metaTitle: titleMatch?.[1] || `${entry.name} | Sinal Sign`,
        metaDescription: descMatch?.[1] || DEFAULT_GLOBAL_SEO.homeDescription,
        h1Title: h1Match?.[1] || titleMatch?.[1] || entry.name,
        subtitle: subMatch?.[1] || "",
        primaryKeyword: kwMatch?.[1] || entry.name.replace(/-/g, " "),
        keywords: parsedKeywords.length ? parsedKeywords : DEFAULT_GLOBAL_SEO.defaultKeywords,
        sitemapPriority:
          slugPath === "/sinalizacao-em-brasilia"
            ? 0.98
            : slugPath === "/comunicacao-visual-brasilia"
            ? 0.95
            : category === "SERVICO_PILAR"
            ? 0.9
            : 0.88,
        changeFrequency: "weekly",
        indexable: true,
        extraFaqQuestion: "",
        extraFaqAnswer: "",
        updatedAt: new Date().toISOString(),
      };
    }
  } catch {
    // fallback silencioso
  }

  return pages;
}

export function getSeoStore(): SeoStoreFile {
  const defaultPages = scanDefaultPagesFromAppDir();
  if (typeof window !== "undefined") {
    return { global: DEFAULT_GLOBAL_SEO, pages: defaultPages };
  }

  try {
    const fs = getFs();
    const { dataDir, storePath } = getSeoStorePath();
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    if (!fs.existsSync(storePath)) {
      const initial: SeoStoreFile = {
        global: DEFAULT_GLOBAL_SEO,
        pages: defaultPages,
      };
      fs.writeFileSync(storePath, JSON.stringify(initial, null, 2), "utf8");
      return initial;
    }

    const raw = fs.readFileSync(storePath, "utf8");
    const parsed = JSON.parse(raw) as Partial<SeoStoreFile>;
    const mergedPages: Record<string, PageSeoEntry> = { ...defaultPages };
    if (parsed.pages) {
      for (const [slug, val] of Object.entries(parsed.pages)) {
        if (val && typeof val === "object") {
          mergedPages[slug] = {
            ...(defaultPages[slug] || val),
            ...val,
          };
        }
      }
    }

    return {
      global: {
        ...DEFAULT_GLOBAL_SEO,
        ...(parsed.global || {}),
      },
      pages: mergedPages,
    };
  } catch {
    return {
      global: DEFAULT_GLOBAL_SEO,
      pages: defaultPages,
    };
  }
}

function saveSeoStore(store: SeoStoreFile) {
  if (typeof window !== "undefined") return;
  const fs = getFs();
  const { dataDir, storePath } = getSeoStorePath();
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  fs.writeFileSync(storePath, JSON.stringify(store, null, 2), "utf8");
}

export function getPageSeoOverride(slugPath: string): PageSeoEntry | null {
  const normalized = slugPath.startsWith("/") ? slugPath : `/${slugPath}`;
  const store = getSeoStore();
  return store.pages[normalized] || null;
}

export function updateGlobalSeoSettings(partial: Partial<GlobalSeoSettings>): GlobalSeoSettings {
  const store = getSeoStore();
  store.global = {
    ...store.global,
    ...partial,
    updatedAt: new Date().toISOString(),
  };
  if (partial.homeTitle || partial.homeDescription || partial.defaultKeywords) {
    store.pages["/"] = {
      ...store.pages["/"],
      metaTitle: store.global.homeTitle,
      metaDescription: store.global.homeDescription,
      keywords: store.global.defaultKeywords,
      updatedAt: new Date().toISOString(),
    };
  }
  saveSeoStore(store);
  return store.global;
}

export function updatePageSeoEntry(slugPath: string, partial: Partial<PageSeoEntry>): PageSeoEntry {
  const normalized = slugPath.startsWith("/") ? slugPath : `/${slugPath}`;
  const store = getSeoStore();
  const current = store.pages[normalized] || {
    slugPath: normalized,
    category: classifySlug(normalized),
    metaTitle: "",
    metaDescription: "",
    h1Title: "",
    subtitle: "",
    primaryKeyword: "",
    keywords: [],
    sitemapPriority: 0.85,
    changeFrequency: "weekly" as const,
    indexable: true,
    extraFaqQuestion: "",
    extraFaqAnswer: "",
    updatedAt: new Date().toISOString(),
  };

  const updated: PageSeoEntry = {
    ...current,
    ...partial,
    slugPath: normalized,
    updatedAt: new Date().toISOString(),
  };
  store.pages[normalized] = updated;

  if (normalized === "/") {
    store.global.homeTitle = updated.metaTitle || store.global.homeTitle;
    store.global.homeDescription = updated.metaDescription || store.global.homeDescription;
    if (updated.keywords?.length) {
      store.global.defaultKeywords = updated.keywords;
    }
  }

  saveSeoStore(store);
  return updated;
}

export interface PageSeoAuditScore {
  score: number;
  checks: { label: string; passed: boolean; tip: string }[];
}

export function calculatePageSeoScore(entry: PageSeoEntry): PageSeoAuditScore {
  const titleLen = (entry.metaTitle || "").trim().length;
  const descLen = (entry.metaDescription || "").trim().length;
  const h1Len = (entry.h1Title || "").trim().length;
  const kwLower = (entry.primaryKeyword || "").toLowerCase();
  const hasGeoInTitle =
    /bras[ií]lia|\bdf\b|águas claras|aguas claras|taguatinga|asa sul|asa norte|sudoeste|noroeste|guará|guara|ceilândia|ceilandia|recanto|gama|sobradinho|valpara[ií]so|sia\b|lago sul/i.test(
      entry.metaTitle
    );
  const hasKwInH1 =
    !kwLower ||
    entry.h1Title.toLowerCase().includes(kwLower.split(" ")[0]) ||
    entry.metaTitle.toLowerCase().includes(kwLower.split(" ")[0]);

  const checks = [
    {
      label: `Tamanho do Meta Title (${titleLen}/65 caracteres)`,
      passed: titleLen >= 35 && titleLen <= 68,
      tip:
        titleLen < 35
          ? "Título muito curto — inclua o serviço, 'em Brasília (DF)' e 'Sinal Sign'."
          : titleLen > 68
          ? "Título acima de 68 caracteres pode ser truncado no Google Mobile."
          : "Comprimento ideal para exibição completa no Google.",
    },
    {
      label: `Tamanho da Meta Description (${descLen}/160 caracteres)`,
      passed: descLen >= 110 && descLen <= 168,
      tip:
        descLen < 110
          ? "Descrição curta — cite materiais (ACM PVDF, Inox, Acrílico, LED), fabricação própria e medição in loco."
          : descLen > 168
          ? "Descrição longa — resuma em até 160 caracteres com chamada para ação."
          : "Comprimento ótimo para maximizar CTR nas buscas.",
    },
    {
      label: "Sinal Geográfico Local (Brasília / DF / Região Administrativa)",
      passed: hasGeoInTitle,
      tip: hasGeoInTitle
        ? "Geolocalização presente no título para ranquear no DF."
        : "Adicione 'em Brasília (DF)' ou o nome da Região Administrativa no título.",
    },
    {
      label: `H1 Principal definido e alinhado à palavra-chave (${h1Len} chars)`,
      passed: h1Len >= 18 && hasKwInH1,
      tip: hasKwInH1
        ? "H1 forte e alinhado à intenção de busca."
        : "Inclua a palavra-chave principal diretamente no H1 da página.",
    },
    {
      label: `Palavras-chave mapeadas (${entry.keywords?.length || 0} termos)`,
      passed: (entry.keywords?.length || 0) >= 5,
      tip:
        (entry.keywords?.length || 0) >= 5
          ? "Bom cluster de variações semânticas configurado."
          : "Adicione pelo menos 5 variações de busca (serviço + material + df/brasília).",
    },
  ];

  const passedCount = checks.filter((c) => c.passed).length;
  const score = Math.round((passedCount / checks.length) * 100);
  return { score, checks };
}
