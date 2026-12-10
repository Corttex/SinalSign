import { MetadataRoute } from "next";
import { getSeoStore } from "@/lib/seoStore";
import fs from "fs";
import path from "path";

const SLUG_TO_SERVICE_FOLDERS: Record<string, string[]> = {
  "/fachadas-em-acm-brasilia": ["fachada-acm", "faixa-fachada"],
  "/letras-caixa-brasilia": ["letra-caixa", "letras-acrilico"],
  "/letreiros-luminosos-totens-brasilia": ["totem", "fachada-acm", "letra-caixa"],
  "/corte-laser-acrilico-brasilia": ["letras-acrilico", "display-acrilico", "projetos-acrilico"],
  "/logo-acrilico-recepcao-brasilia": ["logo-acrilico"],
  "/placas-acrilico-consultorio-brasilia": ["placas-acrilico", "logo-acrilico"],
  "/placas-ps-pvc-sinalizacao-brasilia": ["identificacao-comercial"],
  "/impressao-digital-uv-dtf-brasilia": ["adesivo-vinil", "quadros-personalizados"],
  "/adesivos-plotagem-veiculos-brasilia": ["plotagem"],
  "/adesivos-jateados-vidros-divisorias-df": ["adesivo-recortado", "adesivo-vinil"],
  "/adesivacao-vitrines-tapumes-shoppings-df": ["faixa-fachada", "adesivo-vinil", "adesivo-recortado"],
  "/impressao-banners-lonas-brasilia": ["banner", "lona-impressa"],
  "/backdrops-eventos-congressos-brasilia": ["backdrop"],
  "/sinalizacao-viaria-estacionamentos-df": ["totem", "identificacao-comercial"],
  "/quanto-custa-fachada-acm-preco-m2-brasilia": ["fachada-acm", "letra-caixa"],
  "/comunicacao-visual-brasilia": ["fachada-acm", "letra-caixa", "logo-acrilico", "totem"],
  "/sinalizacao-em-brasilia": ["fachada-acm", "totem", "identificacao-comercial"],
};

const REGIONAL_SHOWCASE_FOLDERS = [
  "fachada-acm",
  "letra-caixa",
  "logo-acrilico",
  "totem",
  "plotagem",
  "banner",
];

function walkImageDir(dir: string, baseUrl: string): string[] {
  const results: string[] = [];
  try {
    if (!fs.existsSync(dir)) return results;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        results.push(...walkImageDir(full, baseUrl));
      } else if (entry.isFile() && /\.(webp|png|jpg|jpeg)$/i.test(entry.name)) {
        // Prioriza .webp sempre que existir par .jpg ou .jpeg para evitar URLs duplicadas no XML
        if (
          /\.(jpg|jpeg)$/i.test(entry.name) &&
          fs.existsSync(full.replace(/\.(jpg|jpeg)$/i, ".webp"))
        ) {
          continue;
        }
        const rel = full.replace(path.join(process.cwd(), "public"), "").replace(/\\/g, "/");
        results.push(`${baseUrl}${rel}`);
      }
    }
  } catch {
    // ignore if directory missing
  }
  return results;
}

function collectImagesForFolders(folders: string[], baseUrl: string): string[] {
  const realBase = path.join(process.cwd(), "public", "images", "servicos-reais");
  const urls: string[] = [];
  for (const folder of folders) {
    urls.push(...walkImageDir(path.join(realBase, folder), baseUrl));
  }
  return Array.from(new Set(urls));
}

function getPageImages(slugPath: string, baseUrl: string, allSiteImages: string[]): string[] {
  if (slugPath === "/") {
    return allSiteImages;
  }

  const mappedFolders = SLUG_TO_SERVICE_FOLDERS[slugPath];
  if (mappedFolders) {
    const imgs = collectImagesForFolders(mappedFolders, baseUrl);
    if (slugPath === "/sinalizacao-viaria-estacionamentos-df") {
      const viaria = `${baseUrl}/images/products/sinal-sign-comunicacao-sinalizacao-viaria-01.webp`;
      if (!imgs.includes(viaria)) imgs.unshift(viaria);
    }
    return imgs.slice(0, 60);
  }

  // Páginas regionais do DF recebem fotos representativas (primeiras de cada especialidade principal)
  if (slugPath.startsWith("/comunicacao-visual-")) {
    const showcase: string[] = [];
    for (const folder of REGIONAL_SHOWCASE_FOLDERS) {
      const folderImgs = collectImagesForFolders([folder], baseUrl);
      if (folderImgs[0]) showcase.push(folderImgs[0]);
      if (folderImgs[1]) showcase.push(folderImgs[1]);
    }
    return showcase;
  }

  return [];
}

export default function sitemap(): MetadataRoute.Sitemap {
  const store = getSeoStore();
  let rawUrl = (store.global.siteUrl || process.env.NEXT_PUBLIC_SITE_URL || "https://sinalsign.com.br").trim();
  if (!rawUrl || rawUrl.includes("localhost") || rawUrl.startsWith("http://127.0.0.1")) {
    rawUrl = "https://sinalsign.com.br";
  }
  const baseUrl = rawUrl.replace(/\/$/, "");
  const now = new Date();
  const siteImages = walkImageDir(path.join(process.cwd(), "public", "images"), baseUrl);

  const entries: MetadataRoute.Sitemap = Object.values(store.pages)
    .filter((p) => p.indexable !== false)
    .sort((a, b) => (b.sitemapPriority || 0.8) - (a.sitemapPriority || 0.8))
    .map((p) => {
      const pageImages = getPageImages(p.slugPath, baseUrl, siteImages);
      return {
        url: p.slugPath === "/" ? baseUrl : `${baseUrl}${p.slugPath}`,
        lastModified: p.updatedAt ? new Date(p.updatedAt) : now,
        changeFrequency: p.changeFrequency || "weekly",
        priority: p.sitemapPriority || 0.85,
        ...(pageImages.length > 0 ? { images: pageImages } : {}),
      };
    });

  entries.push(
    {
      url: `${baseUrl}/termos`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.3,
    },
    {
      url: `${baseUrl}/privacidade`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.3,
    }
  );

  return entries;
}
