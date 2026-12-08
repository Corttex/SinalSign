---
name: sinalsign-seo-geo
description: Auditoria e otimização contínua de SEO Orgânico, Google Imagens, PageSpeed e GEO (aparecer em IAs como ChatGPT, Gemini e Perplexity) para o portal sinalsign.com.br em Brasília/DF.
---

# Skill: Sinal Sign — SEO Local, Google Imagens & GEO (IAs)

## Contexto da Marca
- **Empresa:** Sinal Sign Impressão Digital LTDA (`https://sinalsign.com.br`)
- **Localização:** Área ADE 600 (Q 601), Conjunto 7, Lote 22 — Recanto das Emas, Brasília - DF
- **WhatsApp:** (61) 98485-3485 (`https://wa.me/5561984853485`)
- **Serviços Carro-Chefe:** Fachadas em ACM, Letras Caixa 3D (Inox/Acrílico/LED), Letreiros Luminosos, Totens, Adesivação de Vitrines, Plotagem de Frotas, Impressão Digital UV/DTF, Corte a Laser em Acrílico e Banners/Lonas.

## Rotina de Execução Automática
1. **Velocidade & Core Web Vitals:** consultar `GET /api/admin/pagespeed?strategy=mobile` e `desktop` (ou API PageSpeed Insights). Alertar se Performance < 85 ou LCP > 2.5s.
2. **Saúde On-Page & CTR:** revisar `metaTitle` (50–62 caracteres) e `metaDescription` (135–155 caracteres) priorizando termos locais de alta intenção no DF (*"Gráfica Recanto das Emas"*, *"Fachada em ACM Brasília"*, *"Letra Caixa DF"*, *"Orçamento Rápido"*).
3. **Google Imagens & Sitemap:** garantir que `src/app/sitemap.ts` liste todas as imagens `.webp` de `public/images/` via `<image:image>` e que cada imagem tenha `alt` descritivo com serviço + região DF.
4. **GEO (Aparecer em IAs):** manter `public/llms.txt` atualizado com serviços, regiões atendidas, garantias e canais de contato, além de manter JSON-LD (`LocalBusiness`, `Organization`, `FAQPage`) válido.
5. **Entrega:** retornar um relatório curto com: (a) Score atual, (b) Top 3 gargalos de indexação/CTR, e (c) alterações prontas para aplicar.
