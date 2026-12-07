import { MetadataRoute } from "next";
import { getSeoStore } from "@/lib/seoStore";
import fs from "fs";
import path from "path";

function collectPublicImages(baseUrl: string): string[] {
  const imagesDir = path.join(process.cwd(), "public", "images");
  const results: string[] = [];
  const walk = (dir: string) => {
    try {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          walk(full);
        } else if (entry.isFile() && /\.(webp|png|jpg|jpeg)$/i.test(entry.name)) {
          // Prioriza .webp quando existir par .jpg/.webp
          if (/\.jpg$/i.test(entry.name) && fs.existsSync(full.replace(/\.jpg$/i, ".webp"))) {
            continue;
          }
          const rel = full.replace(path.join(process.cwd(), "public"), "").replace(/\\/g, "/");
          results.push(`${baseUrl}${rel}`);
        }
      }
    } catch {
      // ignore if directory missing
    }
  };
  walk(imagesDir);
  return results.slice(0, 100);
}

export default function sitemap(): MetadataRoute.Sitemap {
  const store = getSeoStore();
  let rawUrl = (store.global.siteUrl || process.env.NEXT_PUBLIC_SITE_URL || "https://sinalsign.com.br").trim();
  if (!rawUrl || rawUrl.includes("localhost") || rawUrl.startsWith("http://127.0.0.1")) {
    rawUrl = "https://sinalsign.com.br";
  }
  const baseUrl = rawUrl.replace(/\/$/, "");
  const now = new Date();
  const siteImages = collectPublicImages(baseUrl);

  const entries: MetadataRoute.Sitemap = Object.values(store.pages)
    .filter((p) => p.indexable !== false)
    .sort((a, b) => (b.sitemapPriority || 0.8) - (a.sitemapPriority || 0.8))
    .map((p) => ({
      url: p.slugPath === "/" ? baseUrl : `${baseUrl}${p.slugPath}`,
      lastModified: p.updatedAt ? new Date(p.updatedAt) : now,
      changeFrequency: p.changeFrequency || "weekly",
      priority: p.sitemapPriority || 0.85,
      ...(p.slugPath === "/" && siteImages.length > 0 ? { images: siteImages } : {}),
    }));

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
