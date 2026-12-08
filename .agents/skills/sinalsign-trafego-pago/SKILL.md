---
name: sinalsign-trafego-pago
description: Gestão automatizada, auditoria de métricas reais e criação de campanhas (PAUSED) na Meta Marketing API e Google Ads API para a Sinal Sign em Brasília/DF.
---

# Skill: Sinal Sign — Gestor de Tráfego Pago (Meta Ads & Google Ads)

## Integrações Ativas no Projeto
- **Meta Ads API:** `GET/POST /api/admin/meta-ads` (Conta `act_1616428349722368`, Página `681429878560997`, Instagram `@sinal_sign`, Pixel `2466018057474724` + CAPI Server-Side).
- **Google Ads + GA4 API:** `GET/POST /api/admin/google-ads` (Conta `914-361-7881`, MCC `525-558-9070`, GA4 `375106079` / `G-8FS43KP1ZG`).

## Regras de Ouro & Segurança
- **SEMPRE** criar novas campanhas via API com status **`PAUSED`** para revisão humana antes de gastar verba, salvo ordem explícita em contrário.
- **Segmentação Obrigatória (Google Ads & Meta Ads):** Brasília/DF e Entorno (Valparaíso, Águas Lindas, Luziânia, Novo Gama, Cidade Ocidental, Formosa) usando **"Presença"** (nunca "Presença ou interesse").
- **Palavras-Chave Negativas Padrão (Google Ads):** `gratis`, `gratuito`, `curso`, `vaga`, `emprego`, `salario`, `como fazer`, `diy`, `mercado livre`, `shopee`, `usado`, `conserto caseiro`.

## Rotina de Auditoria & Relatório para Cliente
1. Coletar métricas reais dos últimos 7d e 30d de Meta Ads (`spend`, `impressions`, `reach`, `frequency`, `clicks`, `ctr`, `cpc`, `cpm`, `conversations`, `costPerConversation`) e Google Ads + GA4.
2. Verificar **alertas críticos**: saldo zerado/baixo, frequência > 2.8 (fadiga de criativo), CTR < 1.0% (Meta) ou < 3.0% (Google Pesquisa), Custo por Conversa WhatsApp > R$ 15,00.
3. Gerar relatório executivo claro em português para enviar à cliente + 3 ações concretas de otimização para a semana.
