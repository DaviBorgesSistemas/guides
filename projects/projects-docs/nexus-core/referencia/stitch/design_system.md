---
name: "Nexus Core"
description: "Design system claro, técnico e refinado para portfólio profissional de desenvolvedor full stack, combinando azul-marinho profundo, cinza azulado e contraste quente em laranja."
---

## Overview

O **Nexus Core** é um design system criado para um portfólio profissional de desenvolvedor full stack, abrangendo tanto o **site público** (apresentação, projetos, stack e contato) quanto o **painel administrativo** (gestão de projetos, artigos e métricas).

A personalidade visual é **limpa, técnica e confiável**, equilibrando o rigor da engenharia de software com acolhimento e clareza editorial. O tema é estritamente **claro**, com bastante espaço em branco, tipografia geométrica de alto impacto nos títulos, sombras suaves e contraste intencional entre o **azul profundo (`#1e3a8a`)** de autoridade e o **laranja coral (`#f97316`)** reservado aos pontos de conversão do site público. Não utiliza gradientes fortes — apenas *blobs* decorativos muito sutis (opacidade de 6% a 8%) para dar profundidade atmosférica sem competir com o conteúdo.

## Colors

A paleta do Nexus Core parte do branco puro (`#ffffff`) como fundo principal e do azul-ardósia escuro (`#0f172a`) como cor de texto principal, garantindo leitura confortável e contraste elevado.

- **Primary (`#1e3a8a`) e Primary Light (`#3b82f6`):** Azul profundo usado em títulos-chave, ícones de linha, estados de foco e botões primários do painel administrativo. `#3b82f6` atua em estados de *hover* e variações interativas.
- **Accent (`#f97316`):** Laranja coral vibrante, reservado exclusivamente para os CTAs principais do site público, marcadores (*bullets*) e *badges* de destaque.
- **Secondary (`#475569`):** Cinza azulado intermediário para textos de apoio, subtítulos e ações secundárias.
- **Destructive (`#dc2626`):** Vermelho semântico para ações destrutivas e estados de erro.
- **Escala Neutra (Slate):** Escala de cinza azulado de `50` (`#f8fafc`) a `900` (`#0f172a`) para superfícies sutis, bordas (`#e2e8f0`) e hierarquia tipográfica.

```yaml
colors:
  primary: "#1e3a8a"
  on-primary: "#ffffff"
  primary-light: "#3b82f6"
  primary-container: "#dce1ff"
  on-primary-container: "#00164e"
  accent: "#f97316"
  on-accent: "#0f172a"
  accent-container: "#ffdbca"
  on-accent-container: "#341100"
  secondary: "#475569"
  on-secondary: "#ffffff"
  foreground: "#0f172a"
  background: "#ffffff"
  surface: "#ffffff"
  on-surface: "#0f172a"
  surface-subtle: "#f8fafc"
  border: "#e2e8f0"
  border-hover: "#cbd5e1"
  destructive: "#dc2626"
  on-destructive: "#ffffff"
  slate-50: "#f8fafc"
  slate-100: "#f1f5f9"
  slate-200: "#e2e8f0"
  slate-300: "#cbd5e1"
  slate-400: "#94a3b8"
  slate-500: "#64748b"
  slate-600: "#475569"
  slate-700: "#334155"
  slate-800: "#1e293b"
  slate-900: "#0f172a"
```

## Typography

O sistema tipográfico combina **Space Grotesk** (pesos 500, 600 e 700) para títulos com **Inter** (pesos 300 a 700) para corpo de texto e interface, complementados por **Space Mono** para trechos técnicos, *tags* de stack e metadados de código.

- Títulos grandes (`h1-hero`, `h2-section`) usam *tracking* levemente negativo (`-0.02em`) e *line-height* compacto (`1.1` a `1.2`) para máxima presença editorial.
- Textos de leitura (`body-lg`, `body-md`) usam *line-height* amplo (`1.6` a `1.7`) para conforto visual em descrições de projetos e artigos.
- **Ícones:** Estilo *line/outline* com traço fino no padrão da biblioteca **lucide-react**, cor padrão `#1e3a8a`, tamanho `20x20px` na interface geral e `24x24px` dentro de *cards*.

Icons: lucide-react

```yaml
typography:
  h1-hero:
    fontFamily: "Space Grotesk"
    fontSize: 72px
    fontWeight: 700
    lineHeight: 79px
    letterSpacing: -1.44px
  h1-hero-mobile:
    fontFamily: "Space Grotesk"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 38px
    letterSpacing: -0.64px
  h2-section:
    fontFamily: "Space Grotesk"
    fontSize: 48px
    fontWeight: 700
    lineHeight: 55px
    letterSpacing: -0.96px
  h2-section-mobile:
    fontFamily: "Space Grotesk"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.56px
  h3-card:
    fontFamily: "Space Grotesk"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 29px
    letterSpacing: -0.24px
  h4-title:
    fontFamily: "Space Grotesk"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: -0.1px
  body-lg:
    fontFamily: "Inter"
    fontSize: 20px
    fontWeight: 400
    lineHeight: 32px
    letterSpacing: 0px
  body-md:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 26px
    letterSpacing: 0px
  small-md:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 21px
    letterSpacing: 0px
  label-sm:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.2px
  code-sm:
    fontFamily: "Space Mono"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
```

## Layout & Spacing

O layout adota um **grid fluido de 12 colunas** com largura máxima de conteúdo em `1200px` para desktop e margens laterais confortáveis (`24px` em mobile, `48px` em desktop). Todo o ritmo espacial segue estritamente uma **grade base de 8px** (com meio passo de `4px` apenas para micro-ajustes internos de badges e ícones).

- **Espaçamento interno de componentes:** `8px`, `16px` e `24px` para botões, inputs e *cards*.
- **Espaçamento estrutural e seções:** `32px`, `48px`, `64px` e `96px` para respiro generoso entre blocos do portfólio.
- **Responsividade:** Quebras em `640px` (sm), `768px` (md), `1024px` (lg) e `1280px` (xl), convertendo grades multi-coluna de projetos em pilha vertical de 1 coluna no mobile.

```yaml
spacing:
  micro: 4px
  xs: 8px
  sm: 16px
  md: 24px
  lg: 32px
  xl: 48px
  2xl: 64px
  section: 96px
  page-margin: 24px
```

## Elevation & Depth

A hierarquia de profundidade combina **bordas nítidas de 1px** com **sombras suaves e difusas**, evitando gradientes pesados ou efeitos chamativos:

- **Bordas padrão:** `1px solid #e2e8f0` em *cards*, painéis e campos de formulário, transitando para `#cbd5e1` ou `#1e3a8a` no estado de *hover* ou foco.
- **Subtle (`0 1px 3px rgba(0,0,0,.1)`):** Superfícies em repouso, *cards* do painel admin e barras de navegação fixas.
- **Medium (`0 10px 25px -5px rgba(0,0,0,.1)`):** *Cards* de projeto em estado de *hover*, *dropdowns* e *popovers*.
- **Large (`0 20px 25px -5px rgba(0,0,0,.1)`):** Modais, gavetas de navegação e prévias flutuantes.
- **Accent (`0 10px 25px -5px rgba(249,115,22,.3)`):** Sombra quente dedicada exclusivamente aos botões de CTA laranja (`#f97316`) no site público.
- **Atmosfera:** Apenas *blobs* decorativos muito sutis no fundo (opacidade entre `6%` e `8%` em `#1e3a8a` ou `#f97316`), sem gradientes fortes em botões ou superfícies.

## Shapes

A linguagem de formas é moderna e acessível, ancorada em um **raio base de 12px** para *cards* e contêineres principais, criando consistência visual entre elementos de interface pública e administrativa.

- `sm` (`8px`): Inputs, *checkboxes*, *tooltips* e botões compactos.
- `md` (`10px`): Botões padrão e itens de menu.
- `DEFAULT` / `lg` (`12px`): *Cards* de projetos, painéis de métricas e caixas de diálogo.
- `xl` (`16px`): Seções destacadas, blocos de código em evidência e modais amplos.
- `full` (`9999px`): *Badges* de tecnologia, *pills* de filtro e avatares.

```yaml
rounded:
  sm: 8px
  md: 10px
  DEFAULT: 12px
  lg: 12px
  xl: 16px
  full: 9999px
```

## Motion & Micro-interaction

As transições são **rápidas, precisas e contidas**, reforçando a sensação de software bem construído sem distrair da leitura:

- **O que se move:** Mudanças de estado em botões, links e *cards* (cor de borda, elevação sutil e `translateY(-2px)`), além da entrada e saída de modais e *drawers*.
- **Ritmo:** Micro-interações locais respondem em `150ms`; transições de superfície acontecem em `250ms` na entrada e `180ms` na saída.
- **Restrição:** Respeitar `prefers-reduced-motion`, evitando animar propriedades que causem *reflow* de layout (priorizar `transform`, `opacity`, `border-color` e `box-shadow`).

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.4, 0, 0.2, 1)
  surface-enter:
    duration: 250ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 180ms
    delay: 0ms
    timingFunction: cubic-bezier(0.4, 0, 1, 1)
```

## Voice & Content Strategy

- **Tom de voz:** Direto, técnico e seguro, sem jargões vazios ou exageros de marketing (*"Arquitetura escalável em produção"* em vez de *"Soluções revolucionárias"*).
- **Capitalização:** *Sentence case* em títulos, botões, rótulos de formulário e itens de menu; apenas nomes próprios de tecnologias (*TypeScript*, *PostgreSQL*, *React*) mantêm sua grafia original.
- **Rótulos de ação:** Verbos claros orientados ao resultado (*"Ver estudo de caso"*, *"Publicar projeto"*, *"Copiar e-mail"*), evitando rótulos genéricos como *"Enviar"* ou *"OK"*.
- **Estados vazios e de erro:** Mensagens objetivas com próximo passo claro (ex.: *"Nenhum projeto publicado ainda. Crie o primeiro projeto para exibir no portfólio."*).
- **Números e datas:** Datas no formato `MMM AAAA` no portfólio público e `DD/MM/AAAA` no painel administrativo; métricas técnicas com unidades explícitas (`ms`, `req/s`, `%`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
