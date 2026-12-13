---
name: "Vistoria"
description: "Sistema de design da plataforma web Vistoria (Fidelix & Cavalcante, Engenharia Diagnóstica), unificando site institucional, portal do cliente e painel interno em torno de rigor técnico, clareza e sobriedade."
---

## Overview

A **Vistoria** é a plataforma digital da **Fidelix & Cavalcante — Engenharia Diagnóstica** (Florianópolis, Brasil), especializada em patologia das construções, inspeções prediais e laudos técnicos. O sistema unifica três frentes sob uma mesma identidade visual: o site institucional público, o portal do cliente e o painel interno da equipe técnica.

A personalidade da marca é **séria, confiável, técnica e serena**. A direção visual adota um estilo **Editorial Técnico Moderno**: superfícies claras e respiradas (`#F5F6F8` e `#FFFFFF`), barra lateral e faixas de cabeçalho em azul-marinho profundo (`#0C2543`), acentos pontuais em dourado (`#E3B714`), títulos editoriais em serifa (`Source Serif 4`) e tabelas de alta legibilidade. Nunca utiliza tons neon ou recursos lúdicos; o painel interno opera exclusivamente em tema claro com barra lateral em azul-marinho.

## Colors

A paleta equilibra autoridade institucional (azul-marinho `#0C2543` e gradiente `#17365F`) com pontos focais precisos em dourado (`#E3B714`). Para garantir legibilidade WCAG AA sobre fundo branco, textos e links dourados utilizam a variante escurecida `#8A6A00`. Os indicadores de gravidade patológica (Leve, Moderada, Grave) são estritamente semânticos e independentes da marca, sempre combinados com rótulo textual e ponto indicador.

- **Azul-marinho (`primary` / `navy-light`):** Autoridade técnica; usado em faixas de cabeçalho, barra lateral do painel, botões primários e títulos principais.
- **Dourado (`accent` / `gold-text`):** Chamada principal para ação em fundos claros e escuros, indicadores ativos, fundo de avatares e contadores.
- **Semântica de gravidade:** Verde (`severity-leve`), âmbar (`severity-moderada`) e vermelho (`severity-grave`), cada um com fundo suave dedicado para badges e alertas.

```yaml
colors:
  primary: "#0C2543"
  on-primary: "#FFFFFF"
  navy-light: "#17365F"
  primary-container: "#EBF1FF"
  on-primary-container: "#0C2543"
  accent: "#E3B714"
  on-accent: "#0C2543"
  gold-text: "#8A6A00"
  accent-container: "#FFEFCC"
  on-accent-container: "#3D2F00"
  background: "#F5F6F8"
  on-background: "#0C2543"
  surface: "#FFFFFF"
  on-surface: "#0C2543"
  surface-hover: "#F8F9FB"
  on-surface-variant: "#5A6B80"
  outline: "#DCE1E8"
  outline-variant: "#C4C6CE"
  neutral-container: "#EEF1F5"
  on-neutral-container: "#37485C"
  severity-leve: "#1F8A55"
  on-severity-leve: "#0B0B0B"
  severity-leve-container: "#E3F2EA"
  on-severity-leve-container: "#145A37"
  severity-moderada: "#B26B00"
  on-severity-moderada: "#101010"
  severity-moderada-container: "#F8EBD6"
  on-severity-moderada-container: "#6B4000"
  severity-grave: "#C2382B"
  on-severity-grave: "#FFFFFF"
  severity-grave-container: "#F9E3E0"
  on-severity-grave-container: "#8B2219"
```

## Typography

A hierarquia tipográfica combina três famílias do Google Fonts com papéis bem definidos:

- **Source Serif 4 (Semibold 600):** Títulos de página, títulos de cartões, títulos de diálogos e grandes números de indicadores.
- **Inter (Regular 400 / Semibold 600):** Corpo de texto, células de tabela, botões, campos de formulário e códigos tabulares (`VST-021`, `P-044`, `F-112` com algarismos tabulares).
- **Montserrat (Semibold 600):** Rótulos pequenos em caixa alta, cabeçalhos de coluna de tabela e *eyebrows* (`11px`, `letter-spacing: 0.14em`).

**Iconografia:** Ícones em contorno (*outline*), traço de `1.8px` com extremidades arredondadas (`stroke-linecap="round"`, `stroke-linejoin="round"`), evocando engenharia diagnóstica e inspeção predial (fissura, gota/infiltração, régua, prancheta, escudo, edifício).

```yaml
typography:
  display-lg:
    fontFamily: "Source Serif 4"
    fontSize: 44px
    fontWeight: 600
    lineHeight: 50px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Source Serif 4"
    fontSize: 30px
    fontWeight: 600
    lineHeight: 36px
    letterSpacing: -0.25px
  stat-lg:
    fontFamily: "Source Serif 4"
    fontSize: 36px
    fontWeight: 600
    lineHeight: 42px
    letterSpacing: -0.5px
  stat-lg-mobile:
    fontFamily: "Source Serif 4"
    fontSize: 28px
    fontWeight: 600
    lineHeight: 34px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Source Serif 4"
    fontSize: 32px
    fontWeight: 600
    lineHeight: 38px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Source Serif 4"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 30px
    letterSpacing: 0px
  headline-sm:
    fontFamily: "Source Serif 4"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 400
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
    fontSize: 12px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  label-md:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0px
  eyebrow-sm:
    fontFamily: "Montserrat"
    fontSize: 11px
    fontWeight: 600
    lineHeight: 14px
    letterSpacing: 1.54px
  code-sm:
    fontFamily: "Inter"
    fontSize: 13px
    fontWeight: 600
    lineHeight: 18px
    letterSpacing: 0.4px
    fontFeature: '"tnum" 1, "cv05" 1'
```

## Layout & Spacing

O sistema é projetado para **Desktop 1440px**, com adaptação responsiva fluida até **375px** (mobile).

- **Site institucional e Portal do cliente:** Grade fluida de 12 colunas com largura máxima de `1200px`, margens laterais de `24px` (desktop) a `16px` (mobile) e espaçamento generoso entre seções (`48px`–`64px`).
- **Painel interno (Dashboard):** Barra lateral fixa em azul-marinho (`260px` no desktop, recolhida em menu gaveta abaixo de `1024px`) combinada a uma área de conteúdo clara (`#F5F6F8`) com *padding* interno de `32px` no desktop e `16px` no mobile.
- **Escala de espaçamento:** Base de `4px` e múltiplos de `8px`. Espaçamentos internos de componentes (`12px`–`24px`) mantêm separação clara em relação aos espaçamentos estruturais de página (`32px`–`48px`).

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 48px
  page-margin: 24px
```

## Elevation & Depth

A hierarquia visual combina **superfícies claras sobre fundo cinza-frio** (`#FFFFFF` sobre `#F5F6F8`), **divisores finos** (`1px solid #DCE1E8`) e **sombras suaves tingidas de azul-marinho** (`0 4px 14px -6px rgba(12, 37, 67, 0.18)`).

- **Cartões e modais:** Fundo `#FFFFFF`, borda sutil `1px solid #DCE1E8` opcional e sombra azul-marinho suave para destacar blocos interativos e tabelas sem pesar o layout.
- **Tabelas:** Contidas em cartão branco com linhas separadas por divisores *hairline* (`1px solid #DCE1E8`) e leve destaque de fundo (`#F8F9FB`) ao passar o cursor sobre linhas clicáveis.
- **Toast:** Pílula em azul-marinho escuro (`#0C2543`) flutuante na base da tela com sombra elevada para confirmações imediatas.

## Shapes

As formas equilibram precisão técnica com suavidade contemporânea:

- **Cartões e Diálogos (`16px`):** Diálogos centralizados com `520px` de largura máxima, título em serifa, caixa informativa opcional com fundo suave e ícone, campos em grade de duas colunas e ações alinhadas à direita.
- **Botões e Campos de Formulário (`10px`):** Botões com altura padrão de `44px` (variante compacta de `34px`), com seta opcional à direita. Campos de entrada com borda `1.5px solid #DCE1E8` e borda de foco `2px solid #0C2543`.
- **Blocos de Ícone (`12px`):** Quadrados de `42px × 42px` com ícone em contorno sobre fundo suave (variante dourada para destaques, vermelha para alertas, azul-marinho para cartão financeiro).
- **Badges, Avatares, Stepper e Toast (`9999px`):** Badges em pílula (`12px` semibold) com ponto indicador; avatares circulares dourados com iniciais em azul-marinho; linha do tempo horizontal de 5 etapas conectadas por linha contínua.

```yaml
rounded:
  sm: 6px
  DEFAULT: 10px
  md: 12px
  lg: 16px
  full: 9999px
```

## Motion & Micro-interaction

As transições são discretas, rápidas e funcionais — sem animações contínuas ou decorativas. Respeitam `prefers-reduced-motion`.

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Idioma e tom:** Todo o texto de interface é redigido em **português brasileiro (pt-BR)**. O tom é técnico, confiável e claro — uma consultoria que explica a causa da patologia, não apenas o sintoma.
- **Capitalização:** *Sentence case* em títulos, botões e itens de menu. Caixa alta (`uppercase`) reservada exclusivamente para *eyebrows* e cabeçalhos de tabela em Montserrat `11px`.
- **Rótulos de ação (CTAs principais em dourado):** Verbos orientados ao próximo passo concreto: `"Solicitar orçamento"`, `"Criar proposta"`, `"Aprovar proposta"`. Botões secundários em branco com borda e variante `"vazado"` (contorno branco) sobre faixas escuras.
- **Mapeamento de status (Badges):**
  - *Vistorias:* `A agendar` (âmbar), `Agendada` (cinza neutro), `Realizada` (azul-marinho suave / "aço"), `Laudo em revisão` (âmbar), `Laudo entregue` (verde).
  - *Propostas:* `Rascunho` (cinza neutro), `Enviada` (aço), `Aprovada` (verde), `Recusada` (vermelho).
  - *Financeiro:* `Pago` (verde), `A receber` (aço), `Atrasado` (vermelho).
  - *Leads:* `Novo` (âmbar), `Proposta enviada` (verde).
- **Logotipo:** Utilizar exatamente as imagens de logotipo da empresa fornecidas, sem redesenhar, recolorir ou reestilizar.
- **Formatação de dados:** Códigos técnicos em estilo tabular (`VST-021`, `P-044`, `F-112`), valores monetários em `R$ 12.450,00` e datas em `DD/MM/AAAA`.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Modal** → `@components/modal.html` — `modal-standard`, `modal-alert`, `modal-drawer`
- **Stepper** → `@components/stepper.html` — `stepper-standard`, `stepper-invalid`
- **Table** → `@components/table.html` — `table-standard`, `table-interactive`, `table-selectable`
- **Toast** → `@components/toast.html` — `toast-success`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
