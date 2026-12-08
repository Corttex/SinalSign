---
name: sinalsign-prospeccao-b2b
description: Prospecção B2B automatizada por nicho e região do Distrito Federal via /api/admin/scraper e criação de scripts de abordagem comercial no WhatsApp para venda de fachadas em ACM e letras caixa.
---

# Skill: Sinal Sign — Prospecção B2B & Abordagem WhatsApp (DF)

## Nichos de Maior Conversão no DF
- Clínicas Odontológicas e de Estética (Águas Claras, Asa Sul, Asa Norte, Sudoeste, Taguatinga)
- Escritórios de Advocacia e Contabilidade
- Restaurantes, Cafeterias, Padarias e Comércios de Rua
- Condomínios, Academias, Pet Shops e Lojas de Shopping

## Fluxo de Execução
1. Acionar `POST /api/admin/scraper` com `{ theme, region, maxResults }` — o sistema salva automaticamente o histórico das **últimas 5 pesquisas e logs** em `data/scraper-history.json`.
2. Priorizar empresas recém-abertas (poucas avaliações no Google Maps) ou sem fachada moderna destacada.
3. Gerar **mensagens curtas, consultivas e sem cara de spam** para abordagem no WhatsApp, oferecendo:
   - Visita técnica / medição gratuita no DF
   - Simulação visual ou orçamento rápido por m²
   - Link do portfólio real (`https://sinalsign.com.br/fachadas-em-acm-brasilia`)
