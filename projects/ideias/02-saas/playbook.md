# Playbook de Micro-SaaS

Método comum a todas as ideias do [catálogo](catalogo.md): como validar, qual stack usar, quanto custa e como escolher a primeira.

## 1. Escolher a primeira ideia

Perguntas, em ordem:

1. **Qual dor você mesmo sente?** O melhor produto é o que você usaria todo dia.
2. **Qual nicho você conhece ou tem acesso?** Para CRM, vertical de saúde ou contabilidade, o acesso ao público pesa mais que a tecnologia.
3. **Quanto tempo você tem?** README em 1 semana; CRM nichado em ~2 meses.
4. **Qual o objetivo?** Renda extra (orçamento + assinatura) ou negócio principal (CRM, uptime).

## 2. Validar antes de construir (1–2 semanas)

### Método da conversa (entrevistas)

Entrevistar de 5 a 10 pessoas do público. Perguntas:

- Como você resolve esse problema hoje?
- Quanto você gasta (tempo + dinheiro) com isso?
- Se eu criasse X, você usaria? Pagaria quanto?
- O que te impediria de usar?
- Quem mais você conhece com esse problema?

### Método da venda manual

Faça o serviço à mão antes de automatizar. Se conseguir cobrar R$ 50–200/mês assim, o produto tem valor real.

| Ideia | Como simular |
|---|---|
| CRM | Planilha do Google + WhatsApp manual |
| README | Gerar READMEs à mão para os primeiros usuários no Discord |
| Orçamento | Canva + assinatura digital gratuita |
| Avaliações do Google | Você responde com ajuda da IA para 5 negócios por 1 semana |
| Painel de infoprodutores | Montar o painel em planilha com acesso somente leitura |

### Método da landing page

1. Página com headline clara, 3 benefícios e campo de e-mail.
2. R$ 100–200 em anúncios (Instagram/Google) para o público-alvo.
3. Meta: **50+ e-mails** = sinal de demanda real. Ligue para 5–10 e entreviste.

**Go / no-go em 2 semanas.**

## 3. Arquitetura base (web)

| Camada | Tecnologia | Motivo |
|---|---|---|
| Frontend | Next.js 14+ (App Router) | Full-stack, SSR |
| Auth | Clerk ou NextAuth | Pronto em horas |
| Banco | PostgreSQL (Neon ou Supabase) | Serverless, grátis no início |
| ORM | Prisma | Type-safe, migrations |
| Deploy | Vercel | Zero config, preview URLs |
| Pagamentos | Stripe | SDKs excelentes |
| E-mail | Resend + React Email | Templates em React |
| UI | Tailwind + Shadcn/UI | Velocidade |

Para produtos com app mobile, offline ou backend próprio, ver [produtos-offline-first.md](produtos-offline-first.md) e as diretrizes em [../03-arquitetura/erp-crm-nodejs.md](../03-arquitetura/erp-crm-nodejs.md) (Clean Architecture, segurança, LGPD, testes, deploy).

## 4. Custo operacional estimado (fase inicial)

| Serviço | Custo | Cobre até |
|---|---|---|
| Vercel (Hobby) | R$ 0 | ~100 usuários |
| Neon PostgreSQL (Free) | R$ 0 | 500 MB |
| Clerk (Free) | R$ 0 | 10.000 MAU |
| Claude API | ~R$ 50–200/mês | Depende do uso |
| Stripe | 3,4% + R$ 0,40/transação | Escala com a receita |
| **Total** | **< R$ 300/mês** | Até MRR de ~R$ 5.000 |

## 5. Riscos que se repetem

| Risco | Onde aparece | Cuidado |
|---|---|---|
| API do WhatsApp (regras e custo) | V2, V3, F2, D3 | Usar API oficial; múltiplos canais como fallback |
| Dados sensíveis (LGPD) | O6, S2, A2, D3 (logs com PII) | Criptografia, consentimento, scrubbing de dados |
| Dinheiro de terceiros | F2, O2 | Usar gateway regulado; não segurar fundos |
| Legislação específica | F4, O5, O6 | Consultar contador/advogado antes de codar |
| Dependência de API de terceiros | B5, F3, S1, D2 | Ter fallback manual (upload, CSV, FIT) |
| Mercado saturado | V5, A2, O3 | Só entrar em um nicho com dor própria |

## 6. Ações imediatas

- Validar antes de construir: landing page + 50 e-mails.
- Escolher **um nicho** (decisão mais importante para CRM, agendamento e estoque).
- Definir precificação olhando concorrentes: cobrar menos raramente é a estratégia certa.
- Conseguir os primeiros usuários em comunidades (Discord, grupos de Facebook/WhatsApp, X, Reddit) sem esperar o produto ficar perfeito.
