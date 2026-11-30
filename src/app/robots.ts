import type { MetadataRoute } from "next";

/** Páginas públicas podem aparecer no Google; áreas de login, pagamento e painéis não. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/api/",
        "/auth/",
        "/dashboard",
        "/nutri",
        "/configuracoes",
        "/pagamento",
        "/anamnese",
        "/cursos",
        "/login",
        "/criar-senha",
        "/esqueci-senha",
        "/redefinir-senha",
      ],
    },
    sitemap: "https://www.nutrindoemcasa.com.br/sitemap.xml",
  };
}
