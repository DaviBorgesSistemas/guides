# Roadmap de Execução

Ordem para tocar todos os projetos da pasta sem se perder. Prazos assumem **10–15 h/semana** e são estimativas: ajuste ao seu ritmo.

## Regras

1. **Duas trilhas em paralelo, um projeto ativo por trilha.** Nunca dois projetos abertos na mesma trilha.
   - **Trilha A (Estudo/Portfólio):** Flutter, apps, versões de sistemas existentes.
   - **Trilha B (Produto):** SaaS web, validação e lançamento.
2. **Terminou, publicou, só então o próximo.** "Publicado" = no ar (ou no GitHub com README) e usável.
3. **Validar antes de programar** (ver [playbook](02-saas/playbook.md)). Entrevistas rodam no tempo morto, em qualquer fase.
4. **Reaproveitar a base:** o template web (Next.js + auth + Stripe + banco) e o template Flutter (estrutura + sync) são feitos uma vez e copiados.

## Visão geral

| Fase | Semanas | Trilha A (Estudo/Portfólio) | Trilha B (Produto) |
|---|---|---|---|
| 0. Base | 1 | Template Flutter | Template web (Next.js + auth + Stripe + banco) |
| 1. Fundamentos | 2–7 | Apps 1–10 (1 a cada 3–4 dias) | **D1 README** (MVP em 3–5 dias) e lançamento |
| 2. Primeira receita | 8–13 | Apps 11–12 | **V4 Avaliações** (teste manual) → **V1 Orçamento + assinatura** |
| 3. Portfólio | 14–21 | Apps 13 (**Skoob/Oku**), 14, 15 | V1 em produção + **F1 Contabilidade** |
| 4. Produto grande | 22–35 | **OF1 FieldService Pro** (offline-first) | Operar V1/F1, pesquisar nicho do CRM |
| 5. Escala | 36+ | Versões de sistemas ([04-versoes](04-versoes/sistemas-para-recriar.md)) | **V2 CRM por nicho** (+ V3) |

## Fase 0 — Base (semana 1)

- [ ] Template web: Next.js, auth (Clerk/NextAuth), Prisma + Postgres, Stripe, e-mail (Resend), deploy na Vercel
- [ ] Template Flutter: estrutura feature-first, Provider, get_it, tema
- [ ] Diretrizes de arquitetura: [erp-crm-nodejs.md](03-arquitetura/erp-crm-nodejs.md)

## Fase 1 — Fundamentos + primeiro lançamento (semanas 2–7)

**Trilha A:** [Apps 1–10](01-estudo/trilha-flutter.md). Não polir; o objetivo é fluidez. Não precisam ser públicos.

**Trilha B:** **D1 Gerador de README** ([G4](02-saas/ideias-tech-global.md))
- Dias 1–5: upload de ZIP + análise com Claude + markdown copiável
- Semana seguinte: landing page, cobrança por créditos, lançar (Product Hunt, Dev.to)
- Objetivo real: **aprender o ciclo completo** (construir, cobrar, divulgar), não a receita

**Em paralelo (1 h/semana):** entrevistar 5 pessoas para V4 e V1.

## Fase 2 — Primeira receita (semanas 8–13)

**Trilha A:** App 11 (Notes Markdown) e App 12 (Habit Tracker). Já com repositório público e README.

**Trilha B:**
1. **V4 Avaliações do Google** ([B5](02-saas/ideias-mercado-br.md)): sem código, responder à mão com IA para 5 negócios por 1 semana. Se pagarem, construir.
2. **V1 Orçamento + assinatura** ([G9](02-saas/ideias-tech-global.md), [B9](02-saas/ideias-mercado-br.md)): MVP em ~2 semanas (editor simples, link público, aceite, lembretes).

**Decisão:** se V4 não gerar interesse em 1 semana, vai direto para V1.

## Fase 3 — Portfólio forte (semanas 14–21)

**Trilha A:**
- **App 13 como Skoob/Oku:** faz o papel de "App de Filmes & Séries" (API, busca, paginação, favoritos, cache), mas com mais personalidade. Detalhes em [sistemas-para-recriar.md](04-versoes/sistemas-para-recriar.md). Web e app com a mesma base.
- App 14 (Planner offline-first com Drift): **obrigatório antes do OF1**, pois ensina sync e fila.
- App 15 (Pokédex offline): catálogo grande, offline total.

**Trilha B:** V1 em produção, primeiros clientes. Depois **F1 Contratos para contabilidades** ([B15](02-saas/ideias-mercado-br.md)), aproveitando o mesmo motor de lembretes e vencimentos.

## Fase 4 — Produto grande (semanas 22–35)

**Trilha A:** **OF1 FieldService Pro** ([produtos-offline-first.md](02-saas/produtos-offline-first.md)). É o ponto de entrada recomendado. Reaproveita App 14 (sync) e App 12 (state machine).

**Trilha B:** operar V1 e F1 (suporte, métricas, churn). Escolher **um nicho** para o CRM, conversando com a comunidade desse nicho.

## Fase 5 — Escala (semana 36+)

- **V2 CRM por nicho** ([G7](02-saas/ideias-tech-global.md)), com V3 Agendamento como módulo
- Escolher 1 sistema de [04-versoes](04-versoes/sistemas-para-recriar.md) para recriar (use o que já funcionou nas fases anteriores)
- Considerar D3 (uptime) e A1 (assets IA) apenas se quiser mercado global

## Fica de fora (por enquanto)

| Ideia | Motivo |
|---|---|
| F4 NFS-e, O6 Prontuário, O5 Ponto | Risco regulatório/legal alto |
| OF2 RetailNow, OF4 MarketFlow | Complexidade alta; só depois do OF1 |
| V5 Catálogo, A2 Reuniões, O3 Estoque genérico | Mercado saturado sem nicho claro |
| Backlog de apps (cripto, chat, música, treino, peso) | Fazer quando sobrar tempo na Trilha A |

## Checkpoints (revisar a cada 4 semanas)

- [ ] O projeto ativo de cada trilha está publicado ou perto disso?
- [ ] Alguma ideia da Trilha B teve pagamento real ou 50+ e-mails? Se não, trocar de ideia em vez de insistir.
- [ ] Algum app da Trilha A virou repetitivo? Pular para o próximo da fase.
- [ ] Atualizar este roadmap com o que mudou.
