import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import AuthFetchInstaller from "@/components/AuthFetchInstaller";
import TermosGate from "@/components/TermosGate";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const viewport: Viewport = {
  themeColor: "#4C6C54",
  width: "device-width",
  initialScale: 1,
};

const TITULO = "Nutrindo em Casa • Seletividade alimentar | Dra. Laís Leles";
const DESCRICAO =
  "Acompanhamento online com a nutricionista pediátrica Dra. Laís Leles: plano alimentar e estratégias práticas para filhos com seletividade alimentar.";

export const metadata: Metadata = {
  metadataBase: new URL("https://www.nutrindoemcasa.com.br"),
  title: TITULO,
  description: DESCRICAO,
  manifest: "/manifest.json",
  // O Google só usa favicon QUADRADO (de preferência em múltiplos de 48 px); o antigo era 596x665 e por isso aparecia o globo.
  icons: {
    icon: [
      { url: "/icon-48.png", sizes: "48x48", type: "image/png" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: "/icon-192.png",
  },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: "Nutrindo em Casa",
    title: TITULO,
    description: DESCRICAO,
    url: "/",
    images: [{ url: "/icon-512.png", width: 512, height: 512, alt: "Nutrindo em Casa" }],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Nutrindo",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <AuthFetchInstaller />
        {children}
        <TermosGate />
      </body>
    </html>
  );
}
