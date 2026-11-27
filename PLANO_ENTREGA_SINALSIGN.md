# Plano de Entrega & Acompanhamento — SinalSign

> Documento de controle item a item para entrega completa: **Site**, **SEO Orgânico (1º no Google)**, **Google Ads**, **Meta Ads (Criativos + Patrocinado)** e **Grade de Redes Sociais**.

---

## 1. Site & Infraestrutura (Produção e Conversão)

### 1.1 Infraestrutura & Deploy
- [ ] Configurar domínio oficial e apontamento DNS (A / CNAME)
- [ ] Garantir certificado SSL ativo (HTTPS forçado + redirecionamento `www` / sem `www`)
- [ ] Configurar variáveis de ambiente (`.env`) em produção (banco Prisma, chaves de API, e-mail/SMTP, etc.)
- [ ] Rodar `npm run build` sem erros nem warnings críticos e publicar em produção
- [ ] Configurar backup automático do banco de dados

### 1.2 Conteúdo, Identidade & Provas Sociais
- [ ] Validar todos os textos comerciais, serviços e regiões atendidas (DF e Entorno)
- [ ] Substituir imagens genéricas/placeholder por fotos reais de obras, fachadas, letreiros e instalações da SinalSign
- [ ] Atualizar número de WhatsApp, telefone, e-mail, CNPJ e endereço completo no rodapé e páginas de contato
- [ ] Adicionar depoimentos reais de clientes / logos de empresas atendidas (prova social)
- [ ] Revisar `/privacidade` e `/termos` conforme LGPD com os dados reais da empresa

### 1.3 Testes Funcionais & Performance
- [ ] Testar envio de todos os formulários de orçamento (`quoteActions.ts`) e recebimento no `/admin/mensagens`
- [ ] Testar todos os botões e links de WhatsApp (desktop e mobile) com mensagem pré-preenchida
- [ ] Validar responsividade (celular, tablet e desktop) nas páginas principais e landing pages locais
- [ ] Rodar PageSpeed Insights / Lighthouse (meta: Performance > 85, SEO = 100, Acessibilidade > 90)
- [ ] Verificar imagens com `next/image`, formatos WebP/AVIF e `loading="lazy"` onde aplicável

---

## 2. SEO Completo Orgânico (Ranqueamento em 1º no Google)

### 2.1 Rastreamento & Indexação
- [ ] Criar/configurar **Google Analytics 4 (GA4)**
- [ ] Criar/configurar **Google Tag Manager (GTM)**
- [ ] Configurar eventos de conversão no GA4/GTM: clique no WhatsApp, clique no telefone e envio de formulário
- [ ] Cadastrar e verificar o domínio no **Google Search Console (GSC)**
- [ ] Enviar `sitemap.xml` no GSC e validar `robots.ts`
- [ ] Solicitar indexação manual das páginas principais e landing pages de maior prioridade

### 2.2 SEO On-Page & Técnico
- [ ] Auditar `title` e `meta description` únicos e persuasivos em todas as páginas (incluindo as páginas `comunicacao-visual-*` e serviços)
- [ ] Garantir exatamente um `<h1>` por página e hierarquia correta de `<h2>` / `<h3>`
- [ ] Revisar atributos `alt` descritivos com palavras-chave locais em todas as imagens
- [ ] Implementar/validar **Schema Markup (JSON-LD)**:
  - [ ] `LocalBusiness` (endereço, telefone, horário, área de atendimento DF)
  - [ ] `Service` nas páginas de serviços (Fachadas ACM, Letra Caixa, Letreiros, Adesivação, etc.)
  - [ ] `FAQPage` nas páginas com perguntas frequentes
- [ ] Configurar Open Graph (`og:title`, `og:description`, `og:image`) e Twitter Cards para compartilhamento
- [ ] Verificar ausência de links quebrados (404) e configurar redirecionamentos 301 se houver URLs antigas

### 2.3 SEO Local (Google Perfil da Empresa / Maps)
- [ ] Criar ou reivindicar o **Google Perfil da Empresa (Google Meu Negócio)**
- [ ] Preencher 100% do perfil: categoria principal (*Empresa de comunicação visual* / *Gráfica*), categorias secundárias, descrição com palavras-chave, horário, site e WhatsApp
- [ ] Subir fotos reais da fachada, equipe, oficina/produção e projetos entregues (geotagged se possível)
- [ ] Cadastrar serviços e produtos dentro do perfil do Google
- [ ] Criar link curto de avaliação e iniciar campanha com clientes antigos/atuais para conquistar **avaliações 5 estrelas**
- [ ] Criar rotina de postagens semanais no Google Perfil da Empresa

### 2.4 Autoridade & SEO Off-Page
- [ ] Cadastrar a empresa em diretórios locais e guias comerciais do DF (ex.: TeleListas, Apontador, GuiaMais, etc.) mantendo NAP consistente (Nome, Endereço, Telefone)
- [ ] Buscar parcerias/menções locais para geração de backlinks regionais

---

## 3. Google Ads (Rede de Pesquisa & Local)

### 3.1 Configuração & Rastreamento
- [ ] Criar/vincular conta do **Google Ads** ao GA4 e ao Google Perfil da Empresa
- [ ] Configurar ações de conversão (Lead Formulário + Clique WhatsApp + Chamada)
- [ ] Configurar faturamento/pagamento da conta

### 3.2 Estrutura de Campanhas
- [ ] Mapear palavras-chave de alta intenção por grupo de anúncio:
  - [ ] *Fachadas em ACM* (`fachada acm brasilia`, `empresa de fachada em acm df`, etc.)
  - [ ] *Letras Caixa / Letreiros* (`letra caixa brasilia`, `letreiro luminoso df`, etc.)
  - [ ] *Adesivação & Plotagem* (`adesivacao de vitrine df`, `plotagem de veiculos brasilia`, etc.)
  - [ ] *Comunicação Visual Geral* (`comunicacao visual brasilia`, `placa de sinalizacao df`, etc.)
- [ ] Criar lista de **palavras-chave negativas** (ex.: `gratis`, `curso`, `vaga`, `emprego`, `salario`, `como fazer`, `mercado livre`, `shopee`)
- [ ] Definir segmentação geográfica (Brasília/DF + Entorno, excluindo regiões fora de atendimento)
- [ ] Redigir anúncios responsivos de pesquisa (títulos com gatilhos de orçamento rápido, entrega no DF, qualidade)
- [ ] Configurar extensões de anúncio: Sitelinks, Frases de Destaque, Snippets Estruturados, Chamada e Local
- [ ] Integrar **Google Ads API** (`Developer Token`, `OAuth2 Client ID/Secret/Refresh Token`, `Customer ID`) para subir campanhas automáticas (`PAUSED`) direto de `/admin/patrocinados`
- [ ] Subir campanhas, validar aprovação e acompanhar CPC/CTR nos primeiros 7 dias

---

## 4. Meta Ads (Criativos + Tráfego Patrocinado)

### 4.1 Infraestrutura & Pixel
- [ ] Configurar **Meta Business Suite / Gerenciador de Negócios**
- [ ] Verificar domínio do site no Business Manager
- [ ] Instalar **Pixel da Meta** no site + configurar **API de Conversões (CAPI)**
- [ ] Testar eventos (`PageView`, `Lead`, `Contact`) no Gerenciador de Eventos

### 4.2 Produção de Criativos (Artes & Vídeos)
- [ ] Definir linha visual dos anúncios (cores, logo, tipografia e selos de autoridade)
- [ ] Produzir criativos nos formatos **Feed (1:1 / 4:5)** e **Stories/Reels (9:16)**:
  - [ ] Criativo 1: Antes e Depois de Fachada em ACM (impacto visual)
  - [ ] Criativo 2: Vídeo curto / Reels de Letreiro Luminoso acendendo ou instalação
  - [ ] Criativo 3: Carrossel de Serviços (Fachadas, Letras Caixa, Adesivação, Corte Laser)
  - [ ] Criativo 4: Prova Social (obra entregue + depoimento + CTA para orçamento)
  - [ ] Criativo 5: Oferta/Chamada direta (*"Seu ponto comercial precisa chamar atenção? Peça seu orçamento no WhatsApp"*)

### 4.3 Campanhas Patrocinadas
- [ ] Criar Campanha de **Engajamento / Mensagens (WhatsApp Direct)** para captação rápida de orçamentos
- [ ] Criar Campanha de **Tráfego / Conversões** direcionando para as landing pages específicas do site
- [ ] Configurar públicos:
  - [ ] Público Aberto Local (DF e Entorno, interesses em empreendedorismo, comércio, arquitetura, lojas)
  - [ ] Público de Remarketing (visitantes do site nos últimos 30 dias + quem interagiu no Instagram/Facebook)
- [ ] Ativar campanhas e monitorar Custo por Mensagem / Lead nos primeiros 7 dias
- [ ] Integrar **Meta Marketing API** (App `ads_management`, `System User Token`, `act_ID`, `Page ID`) para subir campanhas automáticas (`PAUSED`) direto de `/admin/patrocinados`

---

## 5. Grade de Postagens das Redes Sociais

### 5.1 Padronização do Perfil
- [ ] Otimizar Bio do Instagram/Facebook (o que faz + região DF + CTA + link para WhatsApp/Site)
- [ ] Padronizar Foto de Perfil e Capa
- [ ] Criar/atualizar Destaques: *Quem Somos*, *Fachadas ACM*, *Letreiros*, *Adesivos*, *Clientes*, *Orçamentos*

### 5.2 Pilares & Calendário Editorial
- [ ] Definir frequência semanal (ex.: 3 a 5 posts no feed/reels por semana + Stories diários)
- [ ] Montar grade do 1º mês cobrindo os 4 pilares:
  - [ ] **Portfólio / Antes e Depois** (resultados reais entregues)
  - [ ] **Bastidores / Produção** (corte laser, impressão UV, montagem na oficina e instalação)
  - [ ] **Educativo / Autoridade** (durabilidade do ACM, vantagens do LED, como escolher a fachada ideal)
  - [ ] **Prova Social & Oferta** (depoimentos, cases e chamada para orçamento)
- [ ] Criar templates reutilizáveis no padrão visual da marca
- [ ] Redigir legendas com gancho, texto objetivo, CTA para WhatsApp e hashtags locais (`#ComunicacaoVisualDF`, `#FachadaACM`, `#BrasiliaDF`, etc.)
- [ ] Agendar/programar as postagens do mês no Meta Business Suite
