import type { NextConfig } from "next";

/**
 * Cabeçalhos de segurança enviados em todas as respostas. O navegador obedece a eles para proteger quem acessa
 * (o site guarda dados de saúde de crianças). O HSTS (forçar https) já vem da hospedagem (Vercel).
 *
 * - X-Content-Type-Options: o navegador não "adivinha" o tipo de um arquivo (evita executar como script o que não é).
 * - X-Frame-Options: outro site não pode exibir o nosso dentro de um quadro (clickjacking). Os vídeos do YouTube
 *   que NÓS exibimos nas aulas não são afetados: esta regra limita quem exibe o nosso site.
 * - Referrer-Policy: ao sair por um link, só o domínio vai como origem, sem o endereço completo da página.
 *
 * Fica de fora a política de conteúdo (CSP): precisa ser montada e testada com o Mercado Pago, o YouTube e as fontes.
 */
const cabecalhosDeSeguranca = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
];

const nextConfig: NextConfig = {
  /* config options here */
  reactCompiler: true,
  async headers() {
    return [{ source: "/:path*", headers: cabecalhosDeSeguranca }];
  },
};

export default nextConfig;
