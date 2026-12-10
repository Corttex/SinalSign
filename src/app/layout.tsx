import type { Metadata } from "next";
import { DM_Sans, Outfit, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { buildMetadata, getLocalBusinessSchema } from "@/lib/seo";
import { AdsAnalytics } from "@/components/analytics/AdsAnalytics";
import { getPublicTrackingIds } from "@/lib/marketingStore";
import { SitePreloader } from "@/components/portal/SitePreloader";
import { MobileBottomNav } from "@/components/portal/MobileBottomNav";

const dmSans = DM_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

// Fonte arquitetônica e limpa para Títulos e Headlines
const outfitHeading = Outfit({
  variable: "--font-heading",
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export async function generateMetadata(): Promise<Metadata> {
  return {
    ...buildMetadata({ path: "/" }),
    icons: {
      icon: [
        { url: "/favicon.ico", sizes: "any" },
        { url: "/icon-48.png", sizes: "48x48", type: "image/png" },
        { url: "/icon-96.png", sizes: "96x96", type: "image/png" },
        { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
        { url: "/brand/sinal-sign-comunicacao-visual-brasilia-icon.svg", type: "image/svg+xml" },
      ],
      shortcut: "/favicon.ico",
      apple: "/apple-touch-icon.png",
    },
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const schemaJson = JSON.stringify(getLocalBusinessSchema());
  const trackingConfig = getPublicTrackingIds();

  return (
    <html lang="pt-BR" className="light scroll-smooth" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('sinalsign_theme')||'light';var r=document.documentElement;r.classList.remove('light','dark');r.classList.add(t);}catch(e){}})();`,
          }}
        />
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="icon" href="/icon-96.png" type="image/png" sizes="96x96" />
        <link rel="icon" href="/icon-48.png" type="image/png" sizes="48x48" />
        <link rel="icon" href="/brand/sinal-sign-comunicacao-visual-brasilia-icon.svg" type="image/svg+xml" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        {/* Schema.org estruturado em JSON-LD para SEO Local de Alto Impacto */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: schemaJson }}
        />
      </head>
      <body
        className={`${dmSans.variable} ${outfitHeading.variable} ${jetbrainsMono.variable} antialiased font-sans bg-[var(--bg-base)] text-[var(--foreground)] relative transition-colors duration-300`}
      >
        {/* Preloader com Logo P&B se transformando em Colorida */}
        <SitePreloader />

        {/* Camada 1 & 2: Organic Mesh Background com a Paleta Oficial Sinal Sign */}
        <div className="ambient-mesh">
          {/* Azul Royal Sinal Sign #303590 */}
          <div
            className="ambient-blob w-[580px] h-[580px] bg-[#303590]/40 -top-20 -left-20"
            style={{ animationDuration: "25s" }}
          />
          {/* Ciano #85BCD7 */}
          <div
            className="ambient-blob w-[500px] h-[500px] bg-[#85BCD7]/25 top-1/4 -right-10"
            style={{ animationDuration: "28s" }}
          />
          {/* Magenta #E06196 */}
          <div
            className="ambient-blob w-[450px] h-[450px] bg-[#E06196]/20 bottom-1/3 left-1/5"
            style={{ animationDuration: "22s" }}
          />
          {/* Dourado / Amarelo #F7E540 */}
          <div
            className="ambient-blob w-[420px] h-[420px] bg-[#F7E540]/15 bottom-10 right-1/4"
            style={{ animationDuration: "30s" }}
          />
        </div>

        {/* Camada 3: Analog Film Grain Overlay via SVG feTurbulence */}
        <svg className="film-grain">
          <filter id="noiseFilter">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.8"
              numOctaves="3"
              stitchTiles="stitch"
            />
          </filter>
          <rect width="100%" height="100%" filter="url(#noiseFilter)" />
        </svg>

        {/* Gerenciador Unificado de Meta Ads, GA4, GTM e Google Ads */}
        <AdsAnalytics config={trackingConfig} />

        {/* Conteúdo Principal */}
        <div className="relative z-10 flex min-h-screen flex-col pb-[calc(4rem+env(safe-area-inset-bottom))] xl:pb-0">
          {children}
        </div>

        {/* Menu inferior em ícones (mobile/tablet) */}
        <MobileBottomNav />
      </body>
    </html>
  );
}
