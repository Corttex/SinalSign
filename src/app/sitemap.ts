import { MetadataRoute } from "next";
import { getSeoStore } from "@/lib/seoStore";

export default function sitemap(): MetadataRoute.Sitemap {
  const store = getSeoStore();
  const baseUrl = (store.global.siteUrl || "https://sinalsign.com.br").replace(/\/$/, "");
  const now = new Date();

  const entries: MetadataRoute.Sitemap = Object.values(store.pages)
    .filter((p) => p.indexable !== false)
    .sort((a, b) => (b.sitemapPriority || 0.8) - (a.sitemapPriority || 0.8))
    .map((p) => ({
      url: p.slugPath === "/" ? baseUrl : `${baseUrl}${p.slugPath}`,
      lastModified: p.updatedAt ? new Date(p.updatedAt) : now,
      changeFrequency: p.changeFrequency || "weekly",
      priority: p.sitemapPriority || 0.85,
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
