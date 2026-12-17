---
name: "Melodic Enterprise"
description: "Desktop-first design system for Music School Admin, combining the classic authority of a conservatory with the clarity of a modern SaaS dashboard in Brazilian Portuguese."
---

## Overview

**Music School Admin** é um sistema de gestão para conservatórios e escolas de música, projetado para secretarias, coordenação pedagógica, instrutores, alunos e responsáveis. A direção visual **Melodic Enterprise** une a estrutura do Material Design 3 à sobriedade editorial de um conservatório clássico: calma, precisão e elegância funcional, exclusivamente em tema claro.

- **Público-alvo:** Secretaria e coordenação (experiência desktop-first com barra lateral completa), instrutores e alunos/responsáveis (portais responsivos com barra lateral recolhida de 72px em tablet e navegação inferior em mobile).
- **Personalidade:** Autoritária porém acolhedora, organizada, silenciosamente prestigiosa.
- **Restrições explícitas:** Apenas tema claro. Sem efeitos neon, sem glassmorphism, sem sombras pesadas ou decorativas. O dourado é reservado com parcimônia para ações principais e momentos de prestígio (matrículas, pagamentos confirmados, progresso e recitais).

## Colors

A paleta ancora-se no **Deep Indigo** (`#170338`) para autoridade institucional — barra lateral, cabeçalhos, botões primários e ícones-chave — equilibrado pelo **Gold** (`#735C00` e container `#FED65B`) para chamadas principais à ação (*Nova matrícula*, *Registrar pagamento*) e selos de confirmação ou prestígio. Superfícies neutras em branco puro e cinza gelo mantêm a leitura leve para tabelas densas.

- **Deep Indigo (`primary`):** `#170338`, com estado de hover e container `#2D1B4E`.
- **Gold (`secondary`):** `#735C00` para textos/ícones sobre fundos claros e `#FED65B` (`secondary-container`) para botões CTA com texto `#170338`.
- **Superfícies e bordas:** Fundo geral `#F8F9FA`, cartões em `#FFFFFF` e divisórias hairline em `#E3E3E8`.
- **Tipografia:** Texto principal `#1A1A1A` e texto secundário/muted `#6B6B6B`.
- **Semântica:** Sucesso `#2E7D32` (pago, presente, ativo), aviso `#B45309` (pendente) e erro `#C62828` (atrasado, cancelado, ausente). Nunca dependa apenas da cor: combine sempre com ícone ou rótulo textual.

```yaml
colors:
  deep-indigo: "#170338"
  deep-indigo-hover: "#2D1B4E"
  gold-accent: "#735C00"
  gold-container: "#FED65B"
  primary: "#170338"
  on-primary: "#FFFFFF"
  primary-container: "#2D1B4E"
  on-primary-container: "#FFFFFF"
  primary-tint: "#F7EDFF"
  primary-tint-text: "#231043"
  secondary: "#735C00"
  on-secondary: "#FFFFFF"
  secondary-container: "#FED65B"
  on-secondary-container: "#170338"
  background: "#F8F9FA"
  on-background: "#1A1A1A"
  surface: "#FFFFFF"
  on-surface: "#1A1A1A"
  surface-subtle: "#F8F9FA"
  surface-variant: "#F2F0F0"
  on-surface-variant: "#6B6B6B"
  outline: "#E3E3E8"
  outline-variant: "#E3E3E8"
  success: "#2E7D32"
  on-success: "#FFFFFF"
  success-container: "#E8F5E9"
  on-success-container: "#1B5E20"
  warning: "#B45309"
  on-warning: "#FFFFFF"
  warning-container: "#FEF3C7"
  on-warning-container: "#763300"
  error: "#C62828"
  on-error: "#FFFFFF"
  error-container: "#FFEDEA"
  on-error-container: "#93000E"
```

## Typography

A tipografia combina a tradição editorial da **EB Garamond** (pesos 500 e 600) para títulos, cabeçalhos de seção e cartão, valores de KPI e o wordmark da marca, com a clareza geométrica da **Inter** (pesos 400, 500 e 600) para corpo de texto, rótulos, dados tabulares e botões.

- **Algarismos tabulares:** Use `tabular-nums` em valores financeiros (R$), datas, horários e contadores de KPI para alinhamento vertical perfeito em tabelas e cartões.
- **Ícones:** Material Symbols Outlined com traço fino (`1.75px` equivalente a `wght 350`), sem preenchimento (`FILL 0`) e terminações arredondadas.
- **Responsividade:** Todos os níveis acima de `32px` possuem variante `-mobile` para telas menores.

```yaml
typography:
  display-lg:
    fontFamily: "EB Garamond"
    fontSize: 40px
    fontWeight: 600
    lineHeight: 48px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "EB Garamond"
    fontSize: 30px
    fontWeight: 600
    lineHeight: 36px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "EB Garamond"
    fontSize: 32px
    fontWeight: 600
    lineHeight: 38px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "EB Garamond"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 30px
    letterSpacing: -0.15px
  headline-sm:
    fontFamily: "EB Garamond"
    fontSize: 20px
    fontWeight: 500
    lineHeight: 26px
    letterSpacing: 0px
  kpi-value:
    fontFamily: "EB Garamond"
    fontSize: 36px
    fontWeight: 600
    lineHeight: 42px
    letterSpacing: -0.25px
  kpi-value-mobile:
    fontFamily: "EB Garamond"
    fontSize: 28px
    fontWeight: 600
    lineHeight: 34px
    letterSpacing: -0.15px
  title-md:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Inter"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0.1px
  label-md:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "Inter"
    fontSize: 11px
    fontWeight: 600
    lineHeight: 14px
    letterSpacing: 0.5px
```

## Layout & Spacing

O sistema segue uma **grade de 8px** (com meio-passo de 4px apenas para microajustes internos de badges e ícones). No desktop, a área principal é limitada a `1440px` de largura máxima com `32px` de preenchimento lateral, acompanhada por uma barra lateral fixa de `280px` (recolhível para `72px`).

- **Desktop (>= 1024px):** Barra lateral fixa de `280px` em Deep Indigo, topbar fixa de `64px` e grade fluida de 12 colunas com gutter de `24px`.
- **Tablet (768px – 1023px):** Barra lateral recolhida automaticamente para `72px` (apenas ícones com tooltip), padding lateral de `24px`.
- **Mobile (< 768px):** Destinado aos portais de Instrutor e Aluno/Responsável; barra lateral substituída por navegação inferior fixa (`64px` de altura) com até 5 destinos principais e padding lateral de `16px`.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 40px
  page-margin: 32px
  sidebar-width: 280px
  sidebar-collapsed: 72px
  topbar-height: 64px
  content-max: 1440px
```

## Elevation & Depth

A hierarquia visual privilegia superfícies limpas com bordas hairline (`1px solid #E3E3E8`) em vez de sombras marcadas:

- **Nível 0 (Fundo):** `#F8F9FA` sem sombra.
- **Nível 1 (Cartões, painéis e tabelas):** Fundo `#FFFFFF`, borda `1px solid #E3E3E8` e sombra sutil `0 1px 3px rgba(23, 3, 56, 0.08)`.
- **Nível 2 (Menus suspensos, dropdowns e toasts):** Sombra moderada `0 8px 24px rgba(23, 3, 56, 0.12)` com borda `#E3E3E8`.
- **Nível 3 (Drawers laterais e modais):** Sombra elevada `0 16px 40px rgba(23, 3, 56, 0.16)` sobre overlay escuro semitransparente (`rgba(23, 3, 56, 0.32)`). Sem blur ou glassmorphism.

## Shapes

Formas precisas e consistentes separam contêineres estruturais de controles interativos:

- **Cartões, painéis, modais e drawers:** `16px` (`rounded-lg`).
- **Botões (`40px` de altura), campos de entrada (`44px` de altura) e StatusBadges:** `8px` (`rounded`).
- **Chips de filtro e avatares:** Pílula completa (`9999px`, `rounded-full`).

```yaml
rounded:
  sm: 4px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  full: 9999px
```

## Motion & Micro-interaction

O movimento é discreto, funcional e respeita `prefers-reduced-motion`. Nenhuma animação é puramente decorativa:

- **Abas e etapas de wizard:** Fade + deslizamento suave de `200ms` (`ease-out`).
- **Drawers laterais:** Deslizam da direita para a esquerda em `250ms` (`cubic-bezier(0.2, 0, 0, 1)`) sobre o overlay escurecido.
- **Linhas de tabela e botões primários:** Hover com transição rápida de `120ms` (`ease-out`) — linhas ganham fundo `#F8F9FA` e leve elevação visual; botões primários escurecem sutilmente (`#170338` → `#2D1B4E` ou variação tonal).

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  tab-switch:
    duration: 200ms
    delay: 0ms
    timingFunction: ease-out
  drawer-enter:
    duration: 250ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  drawer-exit:
    duration: 180ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

Toda a interface é redigida em **Português do Brasil** com tom institucional claro, cordial e direto.

- **Tom de voz:** Preciso, respeitoso e sem jargões técnicos (*"Matrícula confirmada"* em vez de *"Registro salvo com sucesso"*).
- **Capitalização:** Sentence case em títulos, botões, cabeçalhos de tabela e itens de menu (*"Nova matrícula"*, *"Registrar pagamento"*, *"Frequência da turma"*).
- **Terminologia fixa:** Use sempre *Aluno*, *Responsável*, *Instrutor*, *Turma*, *Matrícula*, *Agenda*, *Financeiro*, *Materiais*, *Avaliações*, *Eventos* (para recitais e audições) e *Configurações*.
- **Botões de ação:** Verbo no infinitivo + objeto (*"Nova matrícula"*, *"Registrar pagamento"*, *"Exportar relatório"*). Nunca use rótulos genéricos como *"OK"* ou *"Enviar"*.
- **Estados vazios e erros:** Estados vazios explicam o próximo passo (*"Nenhuma turma cadastrada neste semestre. Crie a primeira turma para abrir matrículas."*). Erros em formulários apontam a correção em 1 linha abaixo do campo.
- **Números e datas:** Moeda em `R$ 1.250,00`, datas em `DD/MM/AAAA` e horários em `14h30` ou `14:30`.

## Logo & Brand Identity

O logotipo do **Music School Admin** apresenta três notas musicais douradas (`#FED65B`) em ascensão sobre uma pauta de cinco linhas sutis contra o fundo **Deep Indigo** (`#170338`), formando uma escada visual que remete simultaneamente a uma partitura e a um gráfico de crescimento. O wordmark *"Music School Admin"* é composto em **EB Garamond 600**.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Chip** → `@components/chip.html` — `chip-action`, `chip-input`, `chip-with-icon`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Navigation** → `@components/navigation.html` — `navigation-default`
- **Skeleton** → `@components/skeleton.html` — `skeleton-text`, `skeleton-card`
- **Stepper** → `@components/stepper.html` — `stepper-standard`, `stepper-invalid`
- **Table** → `@components/table.html` — `table-standard`, `table-interactive`, `table-selectable`
- **Tabs** → `@components/tabs.html` — `tabs-horizontal`, `tabs-with-icon`
- **Toast** → `@components/toast.html` — `toast-success`
