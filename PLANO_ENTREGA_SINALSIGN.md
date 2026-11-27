# Plano de Entrega & Acompanhamento — SinalSign

> Documento de controle item a item para entrega completa: **Site**, **SEO Orgânico (1º no Google)**, **Google Ads**, **Meta Ads (Criativos + Patrocinado)** e **Grade de Redes Sociais**.
> **Última atualização:** 27/11/2026

---

## 🎯 PRÓXIMO PASSO IMEDIATO (Continuar em Casa — Integração Google APIs)

> Já foram salvos no `.env` local: `GOOGLE_OAUTH_CLIENT_ID`, `GOOGLE_OAUTH_CLIENT_SECRET`, `NEXT_PUBLIC_GA4_ID`, `NEXT_PUBLIC_GTM_ID`, `NEXT_PUBLIC_GOOGLE_ADS_ID` e todas as credenciais da **Meta** (`META_APP_ID`, `META_APP_SECRET`, `META_ACCESS_TOKEN` permanente, `META_CAPI_ACCESS_TOKEN`, `META_AD_ACCOUNT_ID`, `META_PAGE_ID`, `META_IG_ACCOUNT_ID`, `NEXT_PUBLIC_META_PIXEL_ID`).

### Passo a passo que falta no Google Cloud + OAuth Playground:
- [ ] **1. Ativar as 3 APIs no Google Cloud (`SinalSign WEBpage`):**
  - Acessar https://console.cloud.google.com/apis/library
  - Ativar: **Google Ads API**, **Google Analytics Data API** e **Google Search Console API**
- [ ] **2. Configurar Branding no Google Auth Platform (para liberar "Publicar app"):**
  - Ir em **Google Auth Platform → Branding** e preencher:
    - Nome do aplicativo: `Sinal Sign`
    - Página inicial: `https://sinalsign.com.br`
    - Política de Privacidade: `https://sinalsign.com.br/privacidade`
    - Termos de Serviço: `https://sinalsign.com.br/termos`
    - Domínio autorizado: `sinalsign.com.br`
  - Salvar, voltar em **Público-alvo** e clicar em **Publicar app** *(garante que o Refresh Token não expire em 7 dias)*.
- [ ] **3. Gerar o `GOOGLE_OAUTH_REFRESH_TOKEN`:**
  - Abrir https://developers.google.com/oauthplayground
  - Clicar na engrenagem ⚙️ → marcar **Use your own OAuth credentials** → colar `GOOGLE_OAUTH_CLIENT_ID` e `GOOGLE_OAUTH_CLIENT_SECRET` (do `.env`).
  - No campo **Input your own scopes**, colar:
    `https://www.googleapis.com/auth/adwords https://www.googleapis.com/auth/analytics.readonly https://www.googleapis.com/auth/webmasters.readonly`
  - Clicar em **Authorize APIs** → (se aparecer aviso de app não verificado: **Avançado → Acessar Sinal Sign → Continuar**) → **Exchange authorization code for tokens** → copiar o **`Refresh token`**.
- [ ] **4. Coletar IDs do Google Ads & GA4:**
  - `GOOGLE_ADS_DEVELOPER_TOKEN` (Google Ads MCC → Ferramentas → Central de API → solicitar Basic Access)
  - `GOOGLE_ADS_LOGIN_CUSTOMER_ID` (ID da MCC sem traços)
  - `GOOGLE_ADS_CUSTOMER_ID` (ID da conta Sinal Sign sem traços)
  - `GA4_PROPERTY_ID` (GA4 → Administrador → Detalhes da propriedade — ID numérico)
- [ ] **5. Conectar no Painel `/admin`:**
  - Criar `/api/admin/google-ads` (campanhas, palavras-chave, relatórios IA, pausar/ativar) + puxar dados reais de GA4 e Search Console no `/admin` e `/admin/seo`.

### Passo a passo que falta no Coolify (Produção):
- [ ] Conferir todas as variáveis no Coolify:
  - Core: `NEXT_PUBLIC_SITE_URL`, `DATABASE_URL`, `AUTH_SECRET`, `ADMIN_BOOTSTRAP_USERNAME`, `ADMIN_BOOTSTRAP_HASH` *(atenção: marcar Literal ou escapar `$` como `$$`)*
  - Tracking (*Available at Buildtime*): `NEXT_PUBLIC_META_PIXEL_ID`, `NEXT_PUBLIC_GA4_ID`, `NEXT_PUBLIC_GTM_ID`, `NEXT_PUBLIC_GOOGLE_ADS_ID`
  - Meta API: `META_APP_ID`, `META_APP_SECRET`, `META_ACCESS_TOKEN`, `META_CAPI_ACCESS_TOKEN`, `META_AD_ACCOUNT_ID`, `META_PAGE_ID`, `META_IG_ACCOUNT_ID`
  - IAs: `GEMINI_API_KEY`, `GROQ_API_KEY`, `OPENROUTER_API_KEY`, `MISTRAL_API_KEY`
  - Google APIs (assim que gerar): `GOOGLE_OAUTH_CLIENT_ID`, `GOOGLE_OAUTH_CLIENT_SECRET`, `GOOGLE_OAUTH_REFRESH_TOKEN`, `GOOGLE_ADS_DEVELOPER_TOKEN`, `GOOGLE_ADS_LOGIN_CUSTOMER_ID`, `GOOGLE_ADS_CUSTOMER_ID`, `GA4_PROPERTY_ID`
- [ ] Fazer **Rebuild / Redeploy** no Coolify e testar o Pixel + CAPI em **Eventos de Teste** no Gerenciador de Eventos da Meta.

---

## 1. Site & Infraestrutura (Produção e Conversão)

### 1.1 Infraestrutura & Deploy
- [ ] Configurar domínio oficial e apontamento DNS (A / CNAME)
- [ ] Garantir certificado SSL ativo (HTTPS forçado + redirecionamento `www` / sem `www`)
- [ ] Configurar todas as variáveis de ambiente (`.env`) no Coolify + banco PostgreSQL/Prisma
- [ ] Rodar `npm run build` / deploy em produção sem erros
- [ ] Configurar backup automático do banco de dados

### 1.2 Painel `/admin` & Automação (Concluído)
- [x] Novo design LiquidGlass no `/admin` com busca global, gráficos de Core Web Vitals e checklist interativo
- [x] Remoção do botão `+ Nova Proposta` (cliente usa sistema próprio)
- [x] Integração Multi-IA (`src/lib/aiClients.ts` — Gemini, Groq, OpenRouter, Mistral)
- [x] Analisador Completo do Site com IA no `/admin/seo` (cruzando histórico + desempenho + mercado DF)
- [x] Scraper B2B com IA + histórico salvo das últimas 5 pesquisas (`data/scraper-history.json`)

### 1.3 Conteúdo, Identidade & Provas Sociais
- [ ] Validar todos os textos comerciais, serviços e regiões atendidas (DF e Entorno)
- [ ] Substituir imagens genéricas/placeholder por fotos reais de obras, fachadas, letreiros e instalações da SinalSign
- [ ] Atualizar número de WhatsApp, telefone, e-mail, CNPJ e endereço completo no rodapé e páginas de contato
- [ ] Adicionar depoimentos reais de clientes / logos de empresas atendidas (prova social)
- [ ] Revisar `/privacidade` e `/termos` conforme LGPD com os dados reais da empresa

### 1.4 Testes Funcionais & Performance
- [ ] Testar envio de todos os formulários de orçamento (`quoteActions.ts`) e recebimento no `/admin/mensagens`
- [ ] Testar todos os botões e links de WhatsApp (desktop e mobile) com mensagem pré-preenchida
- [ ] Validar responsividade (celular, tablet e desktop) nas páginas principais e landing pages locais
- [ ] Rodar PageSpeed Insights / Lighthouse em produção (meta: Performance > 85, SEO = 100, Acessibilidade > 90)

---

## 2. SEO Completo Orgânico (Ranqueamento em 1º no Google)

### 2.1 Rastreamento & Indexação
- [x] Configurar **Google Analytics 4 (GA4)** (`G-8FS43KP1ZG`) e **Google Tag Manager (GTM)** (`GTM-N25T3X8P`) no código
- [ ] Validar eventos de conversão no GA4/GTM em produção (clique WhatsApp, telefone e formulário)
- [ ] Cadastrar e verificar o domínio no **Google Search Console (GSC)**
- [ ] Enviar `sitemap.xml` no GSC e validar `robots.ts`
- [ ] Solicitar indexação manual das páginas principais e landing pages de maior prioridade

### 2.2 SEO On-Page & Técnico
- [ ] Auditar `title` e `meta description` únicos e persuasivos nas 31 URLs (usando o Analisador IA em `/admin/seo`)
- [ ] Garantir exatamente um `<h1>` por página e hierarquia correta de `<h2>` / `<h3>`
- [ ] Revisar atributos `alt` descritivos com palavras-chave locais em todas as imagens
- [ ] Validar **Schema Markup (JSON-LD)** (`LocalBusiness`, `Service`, `FAQPage`) no Rich Results Test
- [ ] Verificar ausência de links quebrados (404)

### 2.3 SEO Local (Google Perfil da Empresa / Maps) & Off-Page
- [ ] Otimizar 100% do **Google Perfil da Empresa (Google Meu Negócio)** (categorias, descrição, área DF, fotos reais, serviços)
- [ ] Criar link curto de avaliação e iniciar campanha com clientes para conquistar **avaliações 5 estrelas**
- [ ] Criar rotina de postagens semanais no Google Perfil da Empresa
- [ ] Cadastrar a empresa em diretórios locais do DF mantendo NAP consistente

---

## 3. Google Ads (Rede de Pesquisa & Local)

### 3.1 Configuração & Integração API
- [x] Configurar tag do **Google Ads** (`AW-9143617881`) no site
- [x] Criar cliente OAuth 2.0 no Google Cloud (`SinalSign WEBpage`)
- [ ] Finalizar **Google Ads API** (`Refresh Token` + `Developer Token` + `Customer ID`) — *ver bloco Próximo Passo Imediato acima*
- [ ] Vincular Google Ads ao GA4 e ao Google Perfil da Empresa e validar faturamento

### 3.2 Estrutura de Campanhas
- [ ] Criar grupos de anúncio por intenção de compra no DF:
  - [ ] *Fachadas em ACM* (`fachada acm brasilia`, `empresa de fachada em acm df`, etc.)
  - [ ] *Letras Caixa / Letreiros* (`letra caixa brasilia`, `letreiro luminoso df`, etc.)
  - [ ] *Adesivação & Plotagem* (`adesivacao de vitrine df`, `plotagem de veiculos brasilia`, etc.)
  - [ ] *Comunicação Visual Geral* (`comunicacao visual brasilia`, `placa de sinalizacao df`, etc.)
- [ ] Configurar lista de **palavras-chave negativas** (`gratis`, `curso`, `vaga`, `emprego`, `salario`, `como fazer`, `mercado livre`, `shopee`)
- [ ] Segmentar Brasília/DF + Entorno e configurar extensões (Sitelinks, Frases de Destaque, Chamada e Local)
- [ ] Subir campanhas, validar aprovação e acompanhar CPC/CTR nos primeiros 7 dias

---

## 4. Meta Ads (Criativos + Tráfego Patrocinado)

### 4.1 Infraestrutura, Pixel & Marketing API (Concluído Localmente ✅)
- [x] Criar App **Sinal Sign** no Meta for Developers + ícone 1024×1024 sem alpha (`public/meta-app-icon-1024.jpg`)
- [x] Criar System User permanente (`Master-Fellipe`, 35 escopos, nunca expira) conectado à conta `CA01 - Sinal sign impressão digital ltda` (`act_1616428349722368`), Página e Instagram `@sinal_sign`
- [x] Instalar **Meta Pixel** (`2466018057474724`) com `<noscript>` em `AdsAnalytics.tsx`
- [x] Instalar **Meta Conversions API (CAPI)** Server-Side (`Contact`, `Lead`, `ViewContent`) em `/api/analytics/track` — testado `200 OK`
- [x] Criar Central Ao Vivo LiquidGlass em `/admin/patrocinados` + Analytics real no `/admin` (KPIs reais, gráfico diário, plataforma, pausar/ativar campanha, criar campanha+AdSet DF, relatórios executivos IA + exportação `.MD`)
- [ ] Verificar domínio `sinalsign.com.br` no Meta Business Manager
- [ ] Validar eventos reais (`PageView` + `Contact`) em **Eventos de Teste** após redeploy no Coolify
- [ ] Conferir saldo / método de pagamento na conta `CA01` (atualmente exibindo `Saldo disponível R$ 0,00`)

### 4.2 Produção de Criativos & Campanhas
- [ ] Produzir criativos nos formatos **Feed (4:5)** e **Stories/Reels (9:16)**:
  - [ ] Criativo 1: Antes e Depois de Fachada em ACM
  - [ ] Criativo 2: Vídeo curto / Reels de Letreiro Luminoso acendendo ou instalação
  - [ ] Criativo 3: Carrossel de Serviços (Fachadas, Letras Caixa, Adesivação, Corte Laser)
  - [ ] Criativo 4: Prova Social (obra entregue + depoimento + CTA WhatsApp)
  - [ ] Criativo 5: Oferta/Chamada direta para orçamento no DF
- [ ] Rodar/otimizar campanha de **Mensagens (WhatsApp Direct)** + **Remarketing** (visitantes 30d + engajamento Instagram)

---

## 5. Grade de Postagens das Redes Sociais

### 5.1 Padronização do Perfil (`@sinal_sign`)
- [ ] Otimizar Bio do Instagram/Facebook (serviços + Brasília/DF + CTA + link para Site/WhatsApp)
- [ ] Padronizar Foto de Perfil, Capa e Destaques (*Quem Somos*, *Fachadas ACM*, *Letreiros*, *Adesivos*, *Clientes*, *Orçamentos*)

### 5.2 Pilares & Calendário Editorial
- [ ] Definir frequência semanal (3 a 5 posts no feed/reels por semana + Stories diários)
- [ ] Montar grade do 1º mês cobrindo os 4 pilares: **Portfólio / Antes e Depois**, **Bastidores / Produção**, **Educativo / Autoridade**, **Prova Social & Oferta**
- [ ] Criar templates reutilizáveis no padrão visual da marca
- [ ] Redigir legendas com CTA para WhatsApp e hashtags locais (`#ComunicacaoVisualDF`, `#FachadaACM`, `#BrasiliaDF`)
- [ ] Agendar/programar as postagens do mês no Meta Business Suite
