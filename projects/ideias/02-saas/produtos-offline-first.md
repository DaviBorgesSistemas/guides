# Caderno de Estudo — Produtos Offline-First

## Golang + Flutter | Arquitetura • Produto • Monetização

Este documento consolida o conteúdo desenvolvido ao longo da conversa, organizado para estudo técnico aprofundado sobre construção de produtos SaaS offline-first com backend em Golang e frontend em Flutter.

> **Pré-requisito:** Este material assume domínio dos fundamentos abordados na [Trilha Flutter Completa](../01-estudo/trilha-flutter.md). Os produtos aqui descritos são o próximo nível após completar a Fase 2 da trilha.

---

## Onde Este Material Se Encaixa na Trilha

A [Trilha Flutter Completa](../01-estudo/trilha-flutter.md) cobre dois níveis:

- **Fase 1** (Apps 1–10) — fundamentos: estado, persistência local, APIs, datas
- **Fase 2** (Apps 11–15) — portfólio: arquitetura, offline, performance, design system

Os apps da Fase 2 que mais se conectam com este caderno:

| App da Trilha | Conexão com os Produtos SaaS |
|---|---|
| App 14 — Planner Diário Offline-First | Base direta para entender sync engine, Drift e fila de operações |
| App 15 — Pokédex / Enciclopédia Offline | Base para catálogos versionados e offline total (MarketFlow, RetailNow) |
| App 12 — Habit Tracker Gamificado | Lógica de domínio e state machine (Delivera, FieldService) |

**Progressão recomendada:**

```
Trilha Fase 1 → Trilha Fase 2 → Produtos SaaS (este documento)
```

Após dominar a Fase 2, você terá o repertório técnico para iniciar o primeiro produto SaaS com segurança.

---

## Índice

- [Onde Este Material Se Encaixa na Trilha](#onde-este-material-se-encaixa-na-trilha)
- [Visão Geral](#visão-geral)
- [Fundamentos Técnicos Comuns](#fundamentos-técnicos-comuns)
  - [Offline-First](#offline-first)
  - [Backend (Golang)](#backend-golang)
  - [Frontend (Flutter)](#frontend-flutter)
- [Produto 1 — FieldService Pro](#produto-1--fieldservice-pro)
  - [Escopo](#escopo-fieldservice)
  - [Destaques Técnicos](#destaques-técnicos-fieldservice)
- [Produto 2 — RetailNow](#produto-2--retailnow)
  - [Escopo](#escopo-retailnow)
  - [Destaques Técnicos](#destaques-técnicos-retailnow)
- [Produto 3 — Delivera](#produto-3--delivera)
  - [Escopo](#escopo-delivera)
  - [Destaques Técnicos](#destaques-técnicos-delivera)
- [Produto 4 — MarketFlow](#produto-4--marketflow)
  - [Escopo](#escopo-marketflow)
  - [Destaques Técnicos](#destaques-técnicos-marketflow)
- [Comparativo Estratégico](#comparativo-estratégico)
- [Próximos Passos de Estudo](#próximos-passos-de-estudo)

---

## Visão Geral

Quatro produtos SaaS offline-first abordados neste caderno:

| # | Produto | Segmento |
|---|---------|----------|
| 1 | FieldService Pro | Serviços Técnicos em Campo |
| 2 | RetailNow | Varejo / POS |
| 3 | Delivera | Delivery Local |
| 4 | MarketFlow | Marketplace Multivendedor |

Todos os produtos compartilham a mesma base tecnológica:

- **Offline-first real** — operam sem conectividade, sincronizam quando possível
- **Backend em Golang** — performático, tipado, com boa toolchain para APIs e workers
- **Frontend em Flutter** — base única Mobile + Web com cache e sync engine integrados
- **Ecossistema completo** — apps de cliente, operador e admin em cada produto

---

## Fundamentos Técnicos Comuns

### Offline-First

A premissa central de todos os produtos: **o app funciona sem internet e sincroniza quando possível**, sem perda de dados e com resolução de conflitos bem definida.

Padrões aplicados:

- **Persistência local** via SQLite (com Drift) ou Hive para dados estruturados
- **Filas locais com retry e backoff exponencial** para operações pendentes
- **Versionamento de dados** com timestamps e vetores de versão
- **Resolução de conflitos por domínio** — cada entidade define sua estratégia (last-write-wins, merge, status-driven)
- **Consistência eventual** como modelo de dados distribuídos

### Backend (Golang)

O backend é o ponto central de sincronização e processamento. Golang foi escolhido por:

- Baixo overhead, compilação rápida e binários pequenos
- Tipagem estática e boa ergonomia para APIs e workers

Componentes comuns:

- **APIs REST e/ou gRPC** para comunicação com os apps
- **Autenticação** via JWT e OAuth2
- **Processamento assíncrono** com filas de eventos e workers
- **Arquitetura modular** separando domínios, aplicação e infraestrutura
- **Observabilidade** com logs estruturados, métricas e rastreamento de auditoria

### Frontend (Flutter)

Flutter como base única para Mobile (iOS/Android) e Web, com:

- **Cache local estruturado** espelhando o modelo do servidor
- **Sync engine isolado** — camada dedicada de sincronização desacoplada da UI
- **UX resiliente** — feedback claro ao usuário sobre estado de conectividade e operações pendentes

---

## Produto 1 — FieldService Pro

Plataforma SaaS para gestão de ordens de serviço em campo. Direcionada a empresas que enviam técnicos para atendimentos externos — manutenção, instalação, inspeção — onde a conectividade é inconsistente.

### Escopo {#escopo-fieldservice}

| App / Portal | Usuário | Função |
|---|---|---|
| App Técnico | Técnico de campo | Receber, executar e registrar OS offline |
| Portal Cliente | Cliente final | Acompanhar status e histórico de atendimentos |
| App Admin | Gestor móvel | Supervisão e redesignação em campo |
| Portal Admin | Gestor / Backoffice | Criação de OS, dashboards, relatórios de SLA |

### Destaques Técnicos {#destaques-técnicos-fieldservice}

- **OS versionadas** — cada alteração gera uma nova versão auditável da ordem de serviço
- **Resolução de conflitos por status** — o fluxo de status da OS define qual versão prevalece em caso de edição simultânea
- **KPIs de SLA, produtividade e backlog** — métricas operacionais em tempo real e histórico

---

## Produto 2 — RetailNow

Sistema POS (ponto de venda) e ERP varejista offline-first. Voltado para lojas físicas que precisam operar mesmo com queda de internet, com reconciliação automática ao reconectar.

### Escopo {#escopo-retailnow}

| App / Portal | Usuário | Função |
|---|---|---|
| App POS | Operador de caixa | Vendas, pagamentos e troco offline |
| Portal Lojista | Gerente da loja | Estoque, relatórios financeiros, metas |
| App Admin | Supervisor móvel | Acompanhamento de múltiplas lojas |
| Portal Admin | Backoffice / Franqueadora | Configuração, consolidação e auditoria |

### Destaques Técnicos {#destaques-técnicos-retailnow}

- **Ledger imutável de vendas** — registro append-only de transações, impossível de editar sem rastreio
- **Reconciliação financeira** — ao reconectar, o sistema valida e consolida vendas locais vs. central automaticamente
- **Gestão de estoque local vs. central** — o app mantém estoque local durante offline e sincroniza delta ao reconectar

---

## Produto 3 — Delivera

Plataforma completa de delivery local offline-first. Cobre toda a operação: cliente, entregador e administração, com rastreamento de pedidos mesmo sem conexão estável.

### Escopo {#escopo-delivera}

| App / Portal | Usuário | Função |
|---|---|---|
| App Cliente | Consumidor | Pedidos, acompanhamento e histórico |
| App Entregador | Motoqueiro / Entregador | Rotas, confirmação de entrega offline |
| App Admin | Supervisor operacional | Redistribuição de pedidos em tempo real |
| Portal Admin | Gestor / Backoffice | Relatórios, KPIs e configurações |

### Destaques Técnicos {#destaques-técnicos-delivera}

- **State machine de pedidos** — ciclo de vida bem definido (criado → aceito → em rota → entregue → finalizado) com transições auditadas
- **Fila de eventos offline** — entregador confirma ações sem internet; eventos são enviados ao reconectar em ordem
- **KPIs operacionais** — tempo médio de entrega, taxa de sucesso, produtividade por entregador

---

## Produto 4 — MarketFlow

Marketplace multivendedor com operação offline para vendedores. Permite que lojistas gerenciem catálogo e pedidos mesmo sem conectividade, com sincronização automática ao voltar online.

### Escopo {#escopo-marketflow}

| App / Portal | Usuário | Função |
|---|---|---|
| App Comprador | Consumidor | Navegação, compra e acompanhamento offline |
| App Vendedor | Lojista / Vendedor | Gestão de catálogo, estoque e pedidos offline |
| App Admin | Supervisor da plataforma | Moderação, suporte e redistribuição |
| Portal Admin | Equipe operacional | Governança, relatórios e financeiro |

### Destaques Técnicos {#destaques-técnicos-marketflow}

- **Versionamento de catálogo** — alterações de preço e estoque são versionadas; conflitos resolvidos por timestamp + regra de negócio
- **Split de pagamentos** — divisão automática entre plataforma, vendedor e taxas no momento da liquidação
- **Governança e moderação** — fluxo de aprovação de produtos, sellers e disputas com rastreio de ações

---

## Comparativo Estratégico

| Produto | Complexidade | Escalabilidade | Modelo de Monetização |
|---|---|---|---|
| FieldService Pro | Média | Alta | SaaS por empresa (usuários/mês) |
| RetailNow | Alta | Alta | Licença por loja + Taxa por transação |
| Delivera | Média / Alta | Muito Alta | Taxa por pedido entregue |
| MarketFlow | Alta | Muito Alta | Comissão por venda + Planos de seller |

**Ponto de entrada recomendado:** FieldService Pro — menor complexidade de domínio, mercado B2B com disposição para pagar e casos de uso offline bem definidos.

---

## Próximos Passos de Estudo

### Antes de iniciar os produtos (se ainda na trilha)

- [ ] Concluir App 14 — Planner Diário Offline-First (Drift + sync engine)
- [ ] Concluir App 15 — Pokédex / Enciclopédia Offline (catálogo + offline total)
- [ ] Revisar App 12 — Habit Tracker (state machine e domínio)

### Para os produtos SaaS

- [ ] Arquitetura DDD aplicada a cada produto
- [ ] ERDs detalhados por domínio
- [ ] Contratos de API (REST + gRPC)
- [ ] Boilerplate Golang: estrutura de pastas, DI, handlers, workers
- [ ] Boilerplate Flutter: sync engine, cache layer, connectivity manager
- [ ] Engine de sincronização reutilizável entre produtos
- [ ] Estratégias de resolução de conflito por tipo de entidade
- [ ] Roadmap SaaS 12 meses — da ideia ao primeiro cliente pagante
