# Vistoria de Imóveis — Pesquisa de Concorrentes

> Levantamento de 12/10/2026, feito nos sites dos fornecedores e nas lojas de apps. Preços e recursos são o que cada empresa **declara** e podem mudar; nenhum app foi testado na prática ainda (ver [Lacunas](#lacunas)).
>
> **Como usar depois de 30/10/2026:** o produto deixou de ser um SaaS de vistoria locativa e virou o sistema interno de uma consultoria de patologia das construções ([escopo-plataforma.md](escopo-plataforma.md)). Por isso este levantamento serve de **referência para o app de campo** (offline, fotos, voz, assinatura), não para preço, planos nem concorrência direta. Os trechos sobre locação, planos e ERPs imobiliários ficam como histórico.

## Resumo

O mercado tem dois grupos:

1. **Apps de vistoria independentes** (SaaS com preço público ou quase): Pleno, Vistor365, Devolus, Flash Vistoria, VistorIA. Atendem principalmente vistoriadores autônomos e empresas de vistoria.
2. **Módulos de vistoria dentro de ERPs imobiliários** (preço sob consulta): Superlógica, Group Check, InMediam, Pleno (via Pleno Locação). Atendem imobiliárias que já usam o ERP.

**O que mudou em relação ao primeiro levantamento:** laudo por voz com IA já é padrão. Cinco dos seis apps com página detalhada oferecem ditar a vistoria e deixar a IA organizar ambientes e itens. Na [ARQUITETURA.md](ARQUITETURA.md) atual o ditado por voz **não está no roteiro**: a decisão de incluir (e quando) fica para depois do MVP do app de campo.

## Tabela comparativa

| | Pleno | Vistor365 | Devolus | Flash Vistoria | VistorIA | Group Check |
|---|---|---|---|---|---|---|
| **Android / iOS / web** | ✅ / ✅ / ✅ | ✅ / ✅ / ✅ | ✅ / ✅ / ❌ | ✅ / ✅ / ✅ | ✅ / ✅ / ❌ | ✅ / ✅ / ✅ |
| **Offline** | ✅ | ✅ (coleta) | ✅ | ✅ | ❓ | ❓ |
| **Voz → texto / IA no laudo** | ✅ / ✅ | ✅ / ✅ | ✅ / ✅ | ✅ / ✅ | ✅ / ✅ | ✅ / ❓ |
| **Entrada × saída** | ✅ | ❓ | ❓ | ✅ (IA) | ❓ | ❓ |
| **Assinatura** | ✅ incluída | Gov.br grátis ou D4Sign (R$ 2–3/envio) | ✅ no app | D4Sign (planos pagos) | ✅ (planos pagos) | ✅ |
| **Contestação pelo cliente** | ❓ | ❓ | ✅ online | ❓ | ❓ | ❓ |
| **Vários vistoriadores juntos** | ✅ | ❓ | Usuários ilimitados | Até 2 / até 5 | ❓ | Usuários ilimitados |
| **Financeiro / CRM** | Só via Pleno Locação (ERP) | ❌ | ❌ (tem API) | ❌ | ❌ | Via Group Financeiro |
| **Grátis** | 1 vistoria/mês | 14 dias | 2 vistorias/mês + 5 dias de teste | 3 vistorias (total) | 2 vistorias (total) | 7 dias |
| **Preço de entrada** | A partir de R$ 33,81/mês | R$ 69 (5/mês) | R$ 79,90 (5/mês) | R$ 69,90 (10/mês) | R$ 59,90 (5/mês) | Sob consulta |

✅ declarado · ❌ declarado que não tem, ou ausente onde seria esperado · ❓ a página não diz

## Preços

Todos os planos públicos cobram por **faixa de vistorias por mês**:

| App | Plano | Preço/mês | Vistorias/mês | Custo por vistoria |
|---|---|---|---|---|
| Vistor365 | — | R$ 69,00 | 5 | R$ 13,80 |
| | — | R$ 119,00 | 15 | R$ 7,93 |
| | — | R$ 179,00 | 30 | R$ 5,97 |
| Devolus | Starter | R$ 79,90 | 5 | R$ 15,98 |
| | Ideal | R$ 139,90 | 10 | R$ 13,99 |
| | Pro | R$ 199,90 | 30 | R$ 6,66 |
| VistorIA | Básico | R$ 59,90 | 5 | R$ 11,98 |
| | Pro | R$ 99,90 | 10 | R$ 9,99 |
| | Ultimate | R$ 169,90 | 20 | R$ 8,50 |
| Flash Vistoria | Profissional mensal | R$ 69,90 | 10 | R$ 6,99 |
| | Profissional anual | R$ 29,83 (R$ 358/ano) | 10 | R$ 2,98 |
| | Empresarial anual | R$ 187,83 (R$ 2.254/ano) | 70 | R$ 2,68 |
| Pleno | — | a partir de R$ 33,81 | varia | — |

**Leitura:**
- A faixa de mercado para quem faz até 30 vistorias por mês é **R$ 60 a R$ 200/mês**.
- O custo por vistoria cai de ~R$ 14 (5/mês) para ~R$ 6 (30/mês), e para menos de R$ 3 no plano anual da Flash.
- Os planos ilustrativos do protótipo antigo (R$ 49 e R$ 149, por vistoriador) ficaram dentro dessa faixa, mas foram descartados junto com o modelo SaaS. Todo o mercado cobra por vistoria. Hoje o preço é a proposta de cada serviço, definida pela equipe (no protótipo atual, entre R$ 1.900 e R$ 4.800).
- O Pleno vende o oposto: "tudo ilimitado" (fotos, vídeos, IA, armazenamento, usuários) e preço por volume. Os concorrentes limitam fotos por cômodo, espaço em GB ou usuários.

## Concorrentes

### 1. Pleno Vistorias (líder)

- **Empresa:** Pleno Sistemas, Passo Fundo (RS). Também vende o Pleno Locação (ERP para imobiliárias). [Site](https://www.sistemaspleno.com/vistorias)
- **Tração:** nota 4,9 na Play Store (~430 avaliações, 10 mil+ downloads) e 4,8 na App Store (163 avaliações). Diz ter "mais de 1.100 empresas parceiras" e "mais de 30 mil laudos mensais".
- **Preço:** a partir de R$ 33,81/mês, varia com o volume de vistorias. Sem fidelidade, garantia de 7 dias. Pix, boleto e cartão.
- **Grátis:** 1 vistoria completa por mês, para sempre.
- **Recursos:** fotos, vídeos (abertos por QR code no PDF), IA e armazenamento ilimitados; voz para texto; descrição de fotos por IA; offline; comparação entrada × saída; assinatura e laudo finalizados no local; vários vistoriadores no mesmo imóvel ao mesmo tempo; laudo com logo, fontes, cores e layout próprios; painel web; envio por e-mail e WhatsApp; API; usuários ilimitados.
- **Extras de marketing:** suporte por chat 24 h e curso gratuito de vistoria (11 h, com certificado).
- **Avaliações:** as visíveis na App Store são todas positivas e quase sempre elogiam o **suporte**. Não aparece perfil no Reclame Aqui.

### 2. Vistor365

- **Público:** vistoriadores independentes e pequenos escritórios que atendem imobiliárias. [Site](https://vistor365.com/)
- **Plataformas:** iPhone, Android e navegador.
- **Recursos:** vistoria por voz com transcrição por IA; laudo estruturado pela IA e revisado pelo usuário; fotos e vídeos por ambiente; PDF ou Word, mídias em ZIP; coleta offline (gerar e enviar o laudo exige internet).
- **Assinatura:** Gov.br grátis, ou D4Sign em pacotes de R$ 3,00 a R$ 2,00 por envio. Não consome vistorias do plano.
- **Preço:** R$ 69 / R$ 119 / R$ 179 para 5 / 15 / 30 vistorias por mês. Teste de 14 dias sem cartão.

### 3. Devolus Vistoria

- **Empresa:** Devolus, São Paulo (SP). [Site](https://www.aplicativodevistoria.com.br/)
- **Recursos:** IA por voz (dita a vistoria e a IA organiza ambientes e itens); fotos e vídeos com marcações; offline; replicação de cômodos; assinatura no app; PDF ou Word com a marca do cliente; agenda; **contestação online pelo cliente**; API.
- **Preço:** Free (2/mês, 1 usuário, 1 GB), Starter R$ 79,90 (5/mês), Ideal R$ 139,90 (10/mês), Pro R$ 199,90 (30/mês). Usuários ilimitados nos pagos; espaço de 10 a 80 GB. Anual com 12% de desconto. Teste de 5 dias.

### 4. Flash Vistoria

- **Empresa:** Flash Vistoria Software (SC, pelo DDD 47). [Site](http://flashvistoria.com.br/)
- **Recursos:** "Fale, fotografe, filme. A IA escreve o laudo." IA confere fotos contra o checklist do cômodo e escreve o resumo; compara entrada e saída; 5 tipos de vistoria (entrada, saída, periódica, compra e venda, obra); 4 modelos de laudo; fotos com data, hora e GPS; vídeo por cômodo com transcrição; preenchimento a partir do contrato em PDF; offline completo.
- **Assinatura:** D4Sign integrada; ClickSign, ZapSign e SuperSign "em breve".
- **Preço:** grátis com 3 vistorias no total. Profissional R$ 69,90/mês (10 vistorias), R$ 149/trimestre (30) ou R$ 358/ano (120). Empresarial R$ 2.254/ano (840). Créditos não usados acumulam por até 2 ciclos. Extensão de mídia por R$ 19,90/mês.
- **Não tem:** integração com CRM ou ERP (declarado).

### 5. VistorIA

- **Empresa:** Simia Tech. [Site](https://www.vistoriaapp.com/)
- **Recursos:** gravação de áudio transcrita por IA; análise por cômodo; agendamento e notificações; marca no laudo a partir do Básico; armazenamento ilimitado. Offline e comparação não são citados.
- **Preço:** Grátis (2 vistorias no total, sem assinatura), Básico R$ 59,90 (5/mês), Pro R$ 99,90 (10/mês), Ultimate R$ 169,90 (20/mês).

### 6. Group Check (Group Software)

- [Página do produto](https://www.groupsoftware.com.br/lp/group-check/)
- **Recursos:** vídeo; fotos com GPS, data e hora; assinatura eletrônica; checklist personalizável; áudio para texto; usuários ilimitados; marca própria. Contas a pagar e receber aparecem, mas pelo outro produto da empresa (Group Financeiro).
- **Preço:** sob consulta. O formulário pergunta a faixa de vistorias por mês (de até 5 a mais de 40). Teste de 7 dias.
- O blog da empresa chama o Group Check de "melhor aplicativo". É autopromoção.

### 7. Módulos de ERP imobiliário

| Produto | O que é | Preço |
|---|---|---|
| [Superlógica — Vistoriador](https://superlogica.com/imobiliarias/vistoriador-aplicativo-de-vistoria-de-imoveis/) | App Owli Vistoriador, offline, preenchimento sugerido por machine learning, assinatura pelo OwliApp. Integra com a **Rede Vistorias** para terceirizar vistorias | Sob consulta; aparentemente só junto com o ERP |
| [InMediam — Vistoria Digital](https://www.inmediam.com.br/vistoria) | Parte de uma plataforma de gestão imobiliária. **Área própria para locatário e proprietário conferirem e contestarem**, vídeo, vistoria de saída com relatório de pendências | Sob consulta; um resultado de busca cita "a partir de R$ 79,90" |
| Pleno Locação | ERP da Pleno, integrado ao Pleno Vistorias | Não pesquisado |

### 8. Apps pequenos da App Store

| App | Dados |
|---|---|
| [Vistoria de Imóveis (BESOFT)](https://apps.apple.com/us/app/id1555879664) | iPhone/iPad, gratuito, laudo com assinatura digital. Nota 5,0 com 1 avaliação |
| [VistorTec](https://apps.apple.com/us/app/id6472530250) | iPhone, gratuito, vistorias técnicas para locação, sincronização em tempo real |
| [VistoHouse](https://apps.apple.com/BR/app/id1672787557) | iPhone, gratuito, nota 4,8 (43 avaliações), desenvolvedor individual |

Sem tração relevante. Não são referência de produto.

---

## O que isso diz para o nosso produto

**O mínimo para competir (todo mundo tem):**
- App Android + iOS com fotos e vídeos por ambiente
- Offline
- Laudo em PDF com a marca do cliente
- Assinatura digital
- **Voz para texto com IA organizando o laudo** ← hoje está como v2 na arquitetura

**Onde ainda há espaço:**

1. **Financeiro e clientes para quem não tem ERP.** Nenhum app independente tem cadastro de clientes e controle de cobranças. Quem tem são os ERPs, e eles vendem para imobiliárias. O **vistoriador autônomo e a pequena empresa de vistoria** (o público de Vistor365, Devolus, Flash e VistorIA) não têm onde controlar quem pagou. Esse é o diferencial mais claro do nosso painel administrativo.
2. **Contestação pelo inquilino.** Só Devolus e InMediam declaram. É um ponto de dor real: há várias reclamações no Reclame Aqui contra imobiliárias por "vistoria abusiva", prazos de contestação confusos e conflito de interesses. Um portal com prazo claro, registro de cada contestação e histórico protege as duas partes. Nosso protótipo já tem isso.
3. **Assinatura sem custo extra.** Vistor365 e Flash cobram ou dependem da D4Sign. Pleno inclui. Incluir no plano é argumento de venda.

**Onde é difícil ganhar:**
- O **Pleno** já tem "tudo ilimitado", entrada a R$ 33,81, plano grátis permanente, suporte 24 h e base grande de clientes. Competir de frente com ele em preço e recursos não é realista no começo. O caminho é o nicho do item 1.

**Modelo de cobrança:** o mercado inteiro cobra por faixa de vistorias por mês. Cobrar por vistoriador (como está no protótipo) seria contra o padrão. Sugestão: faixas por vistoria, com grátis de 2 a 3 vistorias por mês, e o financeiro/CRM como argumento dos planos maiores.

## Lacunas

- [ ] Testar na prática o Pleno (grátis permanente) e a Flash Vistoria (3 grátis): fluxo completo e um laudo de exemplo
- [ ] Ler as avaliações negativas na Play Store (a página não carregou na pesquisa automática)
- [ ] Preços do Group Check, Superlógica e InMediam (só por contato comercial)
- [ ] Preço exato do Pleno por faixa de volume
- [ ] Confirmar validade jurídica da assinatura eletrônica simples para laudo de vistoria de locação

## Fontes

- Pleno Vistorias: [sistemaspleno.com/vistorias](https://www.sistemaspleno.com/vistorias), [Play Store](https://play.google.com/store/apps/details?id=br.com.plenosoftware.vistoria), [App Store](https://apps.apple.com/br/app/pleno-vistoria-de-im%C3%B3veis/id1440077871)
- [Vistor365](https://vistor365.com/)
- [Devolus Vistoria](https://www.aplicativodevistoria.com.br/)
- [Flash Vistoria](http://flashvistoria.com.br/)
- [VistorIA](https://www.vistoriaapp.com/)
- [Group Check](https://www.groupsoftware.com.br/lp/group-check/) e [blog da Group Software](https://www.groupsoftware.com.br/blog/vistoria-de-imoveis-para-locacao/)
- [Superlógica — Vistoriador](https://superlogica.com/imobiliarias/vistoriador-aplicativo-de-vistoria-de-imoveis/)
- [InMediam — Vistoria Digital](https://www.inmediam.com.br/vistoria)
- Reclamações sobre vistoria abusiva: [Reclame Aqui (Atuale)](https://www.reclameaqui.com.br/atuale-imobiliaria/imobiliaria-tenta-impor-cobranca-abusiva-em-vistoria-tendenciosa-e-desconsidera-lei-do-inquilinato_8zrC8sBxhqyMYceq/), [Reclame Aqui (Canah)](https://www.reclameaqui.com.br/canah-imoveis/processo-de-vistoria-abusivo-e-conivencia-da-imobiliaria_uci56eQNvj75DDWn/), [Group Software — vistoria abusiva](https://www.groupsoftware.com.br/blog/vistoria-abusiva/)
