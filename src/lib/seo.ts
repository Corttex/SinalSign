import { Metadata } from "next";
import { getPageSeoOverride, getSeoStore } from "@/lib/seoStore";

export const siteConfig = {
  name: "Sinal Sign Comunicação Visual",
  legalName: "Sinal Sign Impressão Digital LTDA",
  cnpj: "46.927.565/0001-10",
  email: "contato@sinalsign.com.br",
  social: {
    instagram: "https://www.instagram.com/sinal_sign/",
    facebook: "https://www.facebook.com/sinalsign22/",
    googleMaps:
      "https://www.google.com/maps/place/Sinal+Sign+impress%C3%A3o+digital+ltda/@-15.9169475,-48.0500381,1030m/data=!3m2!1e3!4b1!4m6!3m5!1s0x935bb720fccc3591:0xc564f6cdbb62117f!8m2!3d-15.9169475!4d-48.0500381!16s%2Fg%2F1s0477r02",
  },
  description:
    "Comunicação visual de alta engenharia em Brasília e Entorno. Fabricação própria de Fachadas em ACM, Letras Caixa em Inox e Acrílico, Impressão UV, DTF e Projetos Especiais.",
  url: (() => {
    const envUrl = process.env.NEXT_PUBLIC_SITE_URL;
    if (envUrl && !envUrl.includes("localhost") && !envUrl.startsWith("http://127.0.0.1")) {
      return envUrl;
    }
    return "https://sinalsign.com.br";
  })(),
  telephone: "+55-61-98485-3485",
  whatsapp: "5561984853485",
  whatsappFormatted: "(61) 98485-3485",
  address: {
    streetAddress: "Área ADE 600 (Q 601), Conjunto 7, Lote 22 - Recanto das Emas",
    addressLocality: "Brasília",
    addressRegion: "DF",
    postalCode: "72640-007",
    addressCountry: "BR",
  },
  geo: {
    latitude: -15.9169475,
    longitude: -48.0500381,
  },
  openingHours: "Mo-Fr 08:00-17:40",
  serviceAreas: [
    "Brasília",
    "Recanto das Emas",
    "Asa Sul",
    "Asa Norte",
    "Águas Claras",
    "Taguatinga",
    "Sudoeste",
    "Noroeste",
    "Lago Sul",
    "Lago Norte",
    "Ceilândia",
    "Vicente Pires",
    "Guará",
    "Valparaíso de Goiás",
  ],
};

/** Lê as configurações globais de SEO salvas no painel Admin (com fallback para siteConfig). */
export function getDynamicSiteConfig() {
  try {
    const { global } = getSeoStore();
    return {
      name: global.siteName || siteConfig.name,
      legalName: global.legalName || siteConfig.legalName,
      cnpj: global.cnpj || siteConfig.cnpj,
      email: global.email || siteConfig.email,
      description: global.homeDescription || siteConfig.description,
      url: global.siteUrl || siteConfig.url,
      telephone: global.telephone || siteConfig.telephone,
      whatsapp: global.whatsapp || siteConfig.whatsapp,
      whatsappFormatted: global.whatsappFormatted || siteConfig.whatsappFormatted,
      openingHoursDisplay: global.openingHoursDisplay || "Segunda a Sexta: 08:00 às 17:40",
      opens: global.opens || "08:00",
      closes: global.closes || "17:40",
      ratingValue: global.ratingValue || "4.9",
      ratingCount: global.ratingCount || "128",
      googleSiteVerification: global.googleSiteVerification || "",
      bingSiteVerification: global.bingSiteVerification || "",
      social: {
        instagram: global.instagramUrl || siteConfig.social.instagram,
        facebook: global.facebookUrl || siteConfig.social.facebook,
        googleMaps: global.googleMapsUrl || siteConfig.social.googleMaps,
      },
      address: {
        streetAddress: global.streetAddress || siteConfig.address.streetAddress,
        addressLocality: global.addressLocality || siteConfig.address.addressLocality,
        addressRegion: global.addressRegion || siteConfig.address.addressRegion,
        postalCode: global.postalCode || siteConfig.address.postalCode,
        addressCountry: "BR",
      },
      geo: {
        latitude: Number(global.latitude) || siteConfig.geo.latitude,
        longitude: Number(global.longitude) || siteConfig.geo.longitude,
      },
      serviceAreas: global.serviceAreas?.length ? global.serviceAreas : siteConfig.serviceAreas,
      defaultKeywords: global.defaultKeywords?.length ? global.defaultKeywords : [],
    };
  } catch {
    return {
      ...siteConfig,
      openingHoursDisplay: "Segunda a Sexta: 08:00 às 17:40",
      opens: "08:00",
      closes: "17:40",
      ratingValue: "4.9",
      ratingCount: "128",
      googleSiteVerification: "",
      bingSiteVerification: "",
      defaultKeywords: [],
    };
  }
}

export function buildMetadata({
  title,
  description,
  path = "",
  keywords = [],
}: {
  title?: string;
  description?: string;
  path?: string;
  keywords?: string[];
}): Metadata {
  const dyn = getDynamicSiteConfig();
  const normalizedPath = !path || path === "/" ? "/" : path.startsWith("/") ? path : `/${path}`;
  const pageOverride = getPageSeoOverride(normalizedPath);

  const metaTitle =
    pageOverride?.metaTitle ||
    (title
      ? title.includes(dyn.name) || title.includes("Sinal Sign")
        ? title
        : `${title} | ${dyn.name}`
      : `${dyn.name} | Fachadas em ACM, Letra Caixa & Impressão UV em Brasília`);

  const metaDesc = pageOverride?.metaDescription || description || dyn.description;
  const canonicalUrl = `${dyn.url}${normalizedPath === "/" ? "" : normalizedPath}`;
  const indexable = pageOverride ? pageOverride.indexable !== false : true;

  const mergedKeywords = Array.from(
    new Set([
      ...(dyn.defaultKeywords || []),
      ...(pageOverride?.keywords || []),
      ...keywords,
    ])
  );

  const verification: Metadata["verification"] = {};
  if (dyn.googleSiteVerification) {
    verification.google = dyn.googleSiteVerification;
  }
  if (dyn.bingSiteVerification) {
    verification.other = { "msvalidate.01": dyn.bingSiteVerification };
  }

  return {
    title: metaTitle,
    description: metaDesc,
    keywords: mergedKeywords,
    metadataBase: new URL(dyn.url),
    verification: Object.keys(verification).length > 0 ? verification : undefined,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: metaTitle,
      description: metaDesc,
      url: canonicalUrl,
      siteName: dyn.name,
      locale: "pt_BR",
      type: "website",
      images: [
        {
          url: `${dyn.url}/og-image.jpg`,
          width: 1200,
          height: 630,
          alt: metaTitle,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: metaTitle,
      description: metaDesc,
      images: [`${dyn.url}/og-image.jpg`],
    },
    robots: {
      index: indexable,
      follow: indexable,
      googleBot: {
        index: indexable,
        follow: indexable,
        "max-video-preview": -1,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
  };
}

/** Merge dinâmico de Metadata para qualquer página pilar editada no Admin. */
export function applyDynamicPageMetadata(slugPath: string, staticMeta: Metadata): Metadata {
  const override = getPageSeoOverride(slugPath);
  const dyn = getDynamicSiteConfig();
  const canonicalUrl = `${dyn.url}${slugPath === "/" ? "" : slugPath}`;

  if (!override) {
    return {
      ...staticMeta,
      alternates: { canonical: canonicalUrl },
    };
  }

  const indexable = override.indexable !== false;
  return {
    ...staticMeta,
    title: override.metaTitle || staticMeta.title,
    description: override.metaDescription || staticMeta.description,
    keywords: override.keywords?.length ? override.keywords : staticMeta.keywords,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      ...(staticMeta.openGraph || {}),
      title: override.metaTitle || (staticMeta.openGraph?.title as string),
      description: override.metaDescription || (staticMeta.openGraph?.description as string),
      url: canonicalUrl,
      siteName: dyn.name,
      locale: "pt_BR",
      type: "website",
      images: [`${dyn.url}/og-image.jpg`],
    },
    robots: {
      index: indexable,
      follow: indexable,
      googleBot: {
        index: indexable,
        follow: indexable,
        "max-video-preview": -1,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
  };
}

// JSON-LD estruturado LocalBusiness + AggregateRating + Service lido dinamicamente do SEO Store
export function getLocalBusinessSchema() {
  const dyn = getDynamicSiteConfig();
  const locationObj = {
    "@type": "Place",
    name: "Brasília, DF",
    address: {
      "@type": "PostalAddress",
      addressLocality: dyn.address.addressLocality,
      addressRegion: dyn.address.addressRegion,
      addressCountry: dyn.address.addressCountry,
    },
  };

  const galleryImages = [
    {
      "@type": "ImageObject",
      name: "Sinal Sign Comunicação Visual — Fachadas em ACM e Letras Caixa em Brasília DF",
      description:
        "Portal oficial da fábrica Sinal Sign Comunicação Visual atendendo todo o Distrito Federal e Entorno.",
      caption: "Fachadas em ACM, Letras Caixa 3D e Sinalização Corporativa em Brasília DF",
      contentUrl: `${dyn.url}/og-image.jpg`,
      url: `${dyn.url}/og-image.jpg`,
      contentLocation: locationObj,
    },
    {
      "@type": "ImageObject",
      name: "Fachada em ACM Estruturado instalada em Brasília DF — Sinal Sign",
      description:
        "Revestimento em ACM 3mm e 4mm com dobra tupia, estrutura metálica e acabamento resistente ao sol do DF.",
      caption: "Fachada em ACM fabricada e instalada pela Sinal Sign em Brasília",
      contentUrl: `${dyn.url}/images/servicos-reais/fachada-acm/sinal-sign-comunicacao-fachada-em-acm-01.webp`,
      url: `${dyn.url}/images/servicos-reais/fachada-acm/sinal-sign-comunicacao-fachada-em-acm-01.webp`,
      contentLocation: locationObj,
    },
    {
      "@type": "ImageObject",
      name: "Letras Caixa 3D Iluminadas em LED — Cartório Colorado Brasília DF",
      description:
        "Letras volumétricas em alto relevo com iluminação LED fabricadas e instaladas no Distrito Federal.",
      caption: "Letra Caixa 3D em Brasília DF — Sinal Sign Comunicação Visual",
      contentUrl: `${dyn.url}/images/servicos-reais/letra-caixa/sinal-sign-comunicacao-letra-caixa-01.webp`,
      url: `${dyn.url}/images/servicos-reais/letra-caixa/sinal-sign-comunicacao-letra-caixa-01.webp`,
      contentLocation: locationObj,
    },
    {
      "@type": "ImageObject",
      name: "Totem Monumental Corporativo e para Condomínios em Brasília DF",
      description:
        "Monolitos e totens externos de grande porte com estrutura em aço e revestimento em ACM.",
      caption: "Totem Monumental fabricado pela Sinal Sign em Brasília DF",
      contentUrl: `${dyn.url}/images/products/sinal-sign-comunicacao-totens-monumentais-01.webp`,
      url: `${dyn.url}/images/products/sinal-sign-comunicacao-totens-monumentais-01.webp`,
      contentLocation: locationObj,
    },
    {
      "@type": "ImageObject",
      name: "Logomarca e Placas em Acrílico com Corte a Laser em Brasília DF",
      description:
        "Corte computadorizado a laser em acrílico virgem e espelhado para recepções e consultórios no DF.",
      caption: "Acrílico de precisão cortado a laser — Sinal Sign Brasília DF",
      contentUrl: `${dyn.url}/images/products/sinal-sign-comunicacao-acrilicos-de-precisao-01.webp`,
      url: `${dyn.url}/images/products/sinal-sign-comunicacao-acrilicos-de-precisao-01.webp`,
      contentLocation: locationObj,
    },
  ];

  return {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "@id": `${dyn.url}/#business`,
    name: dyn.name,
    legalName: dyn.legalName,
    taxID: dyn.cnpj,
    email: dyn.email,
    url: dyn.url,
    sameAs: [dyn.social.instagram, dyn.social.facebook, dyn.social.googleMaps].filter(Boolean),
    hasMap: dyn.social.googleMaps,
    telephone: dyn.telephone,
    priceRange: "$$",
    logo: {
      "@type": "ImageObject",
      "@id": `${dyn.url}/#logo`,
      url: `${dyn.url}/brand/sinal-sign-comunicacao-visual-brasilia-logo-positiva.svg`,
      contentUrl: `${dyn.url}/brand/sinal-sign-comunicacao-visual-brasilia-logo-positiva.svg`,
      name: "Logomarca Oficial Sinal Sign Comunicação Visual Brasília DF",
      caption: "Sinal Sign Comunicação Visual — Fachadas em ACM, Letras Caixa e Impressão UV em Brasília DF",
      description:
        "Identidade visual oficial da fábrica Sinal Sign Impressão Digital LTDA sediada em Brasília, Distrito Federal.",
      inLanguage: "pt-BR",
    },
    image: galleryImages,
    subjectOf: {
      "@type": "ImageGallery",
      "@id": `${dyn.url}/#gallery`,
      name: "Portfólio Real de Comunicação Visual e Fachadas em Brasília DF — Sinal Sign",
      description:
        "Galeria oficial de obras executadas pela Sinal Sign em Brasília e Entorno: fachadas em ACM, letras caixa 3D, acrílicos a laser, totens e adesivação.",
      contentLocation: locationObj,
      associatedMedia: galleryImages,
    },
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: dyn.ratingValue,
      bestRating: "5",
      worstRating: "1",
      ratingCount: dyn.ratingCount,
    },
    address: {
      "@type": "PostalAddress",
      streetAddress: dyn.address.streetAddress,
      addressLocality: dyn.address.addressLocality,
      addressRegion: dyn.address.addressRegion,
      postalCode: dyn.address.postalCode,
      addressCountry: dyn.address.addressCountry,
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: dyn.geo.latitude,
      longitude: dyn.geo.longitude,
    },
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
        opens: dyn.opens,
        closes: dyn.closes,
      },
    ],
    areaServed: dyn.serviceAreas.map((area) => ({
      "@type": "AdministrativeArea",
      name: area,
    })),
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Catálogo Oficial de Soluções de Comunicação Visual",
      itemListElement: [
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: "Fachadas em ACM de Alta Resistência",
            description:
              "Revestimento em chapas de alumínio composto 3mm e 4mm com dobra tupia e estrutura galvanizada tratada.",
            url: `${dyn.url}/fachadas-em-acm-brasilia`,
          },
        },
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: "Letras Caixa 3D em Aço Inox e Acrílico",
            description:
              "Corte computadorizado a laser de precisão com acabamento polido, escovado e retroiluminação LED.",
            url: `${dyn.url}/letras-caixa-brasilia`,
          },
        },
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: "Letreiros Luminosos e Totens de Solo",
            description:
              "Monolitos de entrada para condomínios e fachadas backlight com módulos LED IP68 High Lumen.",
            url: `${dyn.url}/letreiros-luminosos-totens-brasilia`,
          },
        },
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: "Impressão Digital UV e Tecnologia DTF",
            description:
              "Impressão direta de alta definição e cura ultravioleta sobre acrílico, vidro, PS e adesivos UV DTF.",
            url: `${dyn.url}/impressao-digital-uv-dtf-brasilia`,
          },
        },
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: "Adesivos Personalizados e Plotagem de Veículos",
            description:
              "Envelopamento de frotas comerciais, adesivo jateado com recorte para escritórios e vitrines no DF.",
            url: `${dyn.url}/adesivos-plotagem-veiculos-brasilia`,
          },
        },
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: "Impressão de Banners e Lonas Reforçadas",
            description:
              "Lonas frontlight e backlight 440g com solda eletrônica e ilhós inoxidável para eventos e comércio.",
            url: `${dyn.url}/impressao-banners-lonas-brasilia`,
          },
        },
      ],
    },
  };
}
