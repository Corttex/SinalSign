"use client";

import { useEffect } from "react";
import Script from "next/script";

declare global {
  interface Window {
    gtag?: (...args: any[]) => void;
    dataLayer?: any[];
    fbq?: (...args: any[]) => void;
    _fbq?: any;
    __ssConversionTarget?: string;
  }
}

export interface PublicTrackingConfig {
  metaPixelId?: string;
  googleAdsId?: string;
  googleAdsConversionLabel?: string;
  ga4MeasurementId?: string;
  gtmId?: string;
}

export function AdsAnalytics({ config }: { config?: PublicTrackingConfig }) {
  const gtmId = config?.gtmId || process.env.NEXT_PUBLIC_GTM_ID || "";
  const googleAdsId = config?.googleAdsId || process.env.NEXT_PUBLIC_GOOGLE_ADS_ID || "";
  const googleAdsConversionLabel = config?.googleAdsConversionLabel || "";
  const ga4Id = config?.ga4MeasurementId || process.env.NEXT_PUBLIC_GA4_ID || "";
  const metaPixelId = config?.metaPixelId || process.env.NEXT_PUBLIC_META_PIXEL_ID || "";
  const primaryGtagId = ga4Id || googleAdsId;

  useEffect(() => {
    if (googleAdsId && googleAdsConversionLabel) {
      window.__ssConversionTarget = `${googleAdsId}/${googleAdsConversionLabel}`;
    }

    // Rastreamento global automático de todos os cliques para WhatsApp (wa.me) em todas as páginas
    const handleDocumentClick = (e: MouseEvent) => {
      const target = (e.target as HTMLElement | null)?.closest?.("a");
      if (!target) return;
      const href = target.getAttribute("href") || "";
      if (href.includes("wa.me/")) {
        const label =
          (target.textContent || "").trim().slice(0, 80) ||
          target.getAttribute("aria-label") ||
          "Clique WhatsApp";
        trackEvent.whatsappClick(label);
      }
    };

    document.addEventListener("click", handleDocumentClick, { capture: true });
    return () => document.removeEventListener("click", handleDocumentClick, { capture: true });
  }, [googleAdsId, googleAdsConversionLabel]);

  return (
    <>
      {/* Google Tag Manager (GTM) */}
      {gtmId && (
        <Script id="gtm-init" strategy="afterInteractive">
          {`
            (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
            new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
            j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
            'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
            })(window,document,'script','dataLayer','${gtmId}');
          `}
        </Script>
      )}

      {/* Google Tag (gtag.js) unificado para GA4 + Google Ads */}
      {primaryGtagId && (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${primaryGtagId}`}
            strategy="afterInteractive"
          />
          <Script id="google-gtag-init" strategy="afterInteractive">
            {`
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              ${ga4Id ? `gtag('config', '${ga4Id}', { send_page_view: true });` : ""}
              ${googleAdsId ? `gtag('config', '${googleAdsId}');` : ""}
            `}
          </Script>
        </>
      )}

      {/* Meta Pixel (Facebook & Instagram Ads) */}
      {metaPixelId && (
        <>
          <Script id="meta-pixel-init" strategy="afterInteractive">
            {`
              !function(f,b,e,v,n,t,s)
              {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
              n.callMethod.apply(n,arguments):n.queue.push(arguments)};
              if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
              n.queue=[];t=b.createElement(e);t.async=!0;
              t.src=v;s=b.getElementsByTagName(e)[0];
              s.parentNode.insertBefore(t,s)}(window, document,'script',
              'https://connect.facebook.net/en_US/fbevents.js');
              fbq('init', '${metaPixelId}');
              fbq('track', 'PageView');
            `}
          </Script>
          <noscript>
            <img
              height="1"
              width="1"
              style={{ display: "none" }}
              src={`https://www.facebook.com/tr?id=${metaPixelId}&ev=PageView&noscript=1`}
              alt=""
            />
          </noscript>
        </>
      )}
    </>
  );
}

export const trackEvent = {
  whatsappClick: (label: string = "Contato Geral") => {
    if (typeof window !== "undefined") {
      if (window.gtag) {
        window.gtag("event", "generate_lead", {
          event_category: "Engagement",
          event_label: `WhatsApp - ${label}`,
        });
        if (window.__ssConversionTarget) {
          window.gtag("event", "conversion", {
            send_to: window.__ssConversionTarget,
          });
        }
      }
      if (window.fbq) {
        window.fbq("track", "Contact", { content_name: label });
      }
      fetch("/api/analytics/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "WHATSAPP_CLICK",
          label,
          pagePath: window.location.pathname,
        }),
        keepalive: true,
      }).catch(() => {});
    }
  },

  simulatorComplete: (serviceName: string) => {
    if (typeof window !== "undefined") {
      if (window.gtag) {
        window.gtag("event", "qualify_lead", {
          service: serviceName,
        });
        if (window.__ssConversionTarget) {
          window.gtag("event", "conversion", {
            send_to: window.__ssConversionTarget,
          });
        }
      }
      if (window.fbq) {
        window.fbq("track", "Lead", {
          content_name: serviceName,
        });
      }
      fetch("/api/analytics/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "SIMULATOR_COMPLETE",
          label: serviceName,
          pagePath: window.location.pathname,
        }),
        keepalive: true,
      }).catch(() => {});
    }
  },

  proposalView: (proposalTitle: string) => {
    if (typeof window !== "undefined") {
      if (window.fbq) {
        window.fbq("track", "ViewContent", { content_name: proposalTitle });
      }
      fetch("/api/analytics/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "PROPOSAL_VIEW",
          label: proposalTitle,
          pagePath: window.location.pathname,
        }),
        keepalive: true,
      }).catch(() => {});
    }
  },
};
