import type { MetadataRoute } from "next";

const SITE = "https://www.nutrindoemcasa.com.br";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${SITE}/`, changeFrequency: "monthly", priority: 1 },
    { url: `${SITE}/termos`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${SITE}/privacidade`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${SITE}/tcle-telenutricao`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${SITE}/consentimento-dados`, changeFrequency: "yearly", priority: 0.2 },
  ];
}
