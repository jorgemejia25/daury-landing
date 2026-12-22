import type { MetadataRoute } from "next";
import { legalPages, pages, site } from "@/lib/site";
import { locales } from "@/i18n/config";

export default function sitemap(): MetadataRoute.Sitemap {
  return [...pages, ...legalPages].flatMap((page) => {
    const languages = Object.fromEntries(locales.map((l) => [l, `${site.url}/${l}${page.path}`]));
    return locales.map((l) => ({
      url: `${site.url}/${l}${page.path}`,
      lastModified: new Date(),
      changeFrequency: page.key === "privacy" || page.key === "terms" ? ("yearly" as const) : ("weekly" as const),
      priority: !page.path ? (l === "es" ? 1 : 0.9) : page.key === "privacy" || page.key === "terms" ? 0.3 : 0.8,
      alternates: { languages: { ...languages, "x-default": `${site.url}${page.path}` } },
      ...(page.path === "/about" ? { images: [`${site.url}/images/equipo-daury.jpg`] } : {}),
    }));
  });
}
