---
name: "Folio — Material 3 Tonal Glass"
description: "Mobile design system for Folio, a local Android photo and video gallery in Brazilian Portuguese with frosted glass layers over a deep tonal dark scheme."
---

## Overview

Folio é uma galeria local de fotos e vídeos para Android (formato retrato 390x844) projetada para ser **calma, confiante e orientada ao conteúdo**. A interface recua para que as fotografias liderem, usando uma base escura tonal do Material 3 combinada com camadas de vidro fosco translúcido (**Glassmorphism**), cantos amplamente arredondados e brilhos radiais sutis ao fundo.

- **Identidade visual e atmosfera:** Fundo quase preto (`#121318`) com três brilhos radiais suaves — violeta no canto superior esquerdo, rosa à direita por volta de 28% da altura e azul-petróleo no canto inferior esquerdo. Cartões, barras flutuantes, folhas inferiores (*bottom sheets*) e diálogos usam vidro fosco com desfoque de fundo e borda fina de 1px.
- **Navegação sem barra inferior fixa:** Não há barra de navegação inferior em nenhuma tela do aplicativo. Ações contextuais aparecem em barras flutuantes de vidro quando necessário.
- **Marca do app:** Uma pequena pilha de três cartões de foto arredondados abertos em leque; o cartão frontal é lavanda claro com um sol laranja-coral e duas camadas de montanhas violeta-índigo, sobre uma sombra violeta suave.
- **Conteúdo fotográfico:** Paisagens estilizadas e cenas abstratas em gradientes ricos (pêssego ao coral, azul noturno com lua pálida, hora dourada com colinas terracota, céu pastel água-rosa, petróleo escuro, violeta-magenta, petróleo ao azul), com colinas suaves, horizontes urbanos com janelas iluminadas ou círculos translúcidos sobrepostos. Sem pessoas.

## Colors

O tema principal é **escuro tonal**, com suporte completo a um **tema claro** equivalente. Os papéis de destaque usam um tom lavanda/periwinkle (`#BFC2FF` no escuro, `#4F55C7` no claro) que mantém contraste acessível e serenidade visual.

- **Palco de mídia (`stage`):** Preto profundo (`#0A0A0B`) reservado ao visualizador de fotos, editor e visualizador do cofre.
- **Vidro e superfícies densas:** Camadas de vidro usam `rgba(255,255,255,.07)` com borda `rgba(255,255,255,.14)` e desfoque de `22px` no escuro (`rgba(0,0,0,.06)` e borda `rgba(0,0,0,.12)` no claro). Barras flutuantes, folhas e diálogos usam preenchimento mais denso `rgba(34,35,44,.62)` (`rgba(255,255,255,.85)` no claro); menus ancorados usam `rgba(34,35,44,.94)`.
- **Brilhos radiais (decorativos):** Violeta `rgba(122,128,255,.34)` no topo esquerdo, rosa `rgba(255,128,190,.20)` à direita (~28% da altura) e azul-petróleo `rgba(60,200,210,.20)` na base esquerda (ligeiramente mais intensos no tema claro).

```yaml
colors:
  stage: "#0A0A0B"
  editor-border: "#26272E"
  progress-track: "#27272D"
  idle-dot: "#2C2C32"
  toast-surface: "#E3E1E9"
  toast-text: "#1B1B21"
  toast-action: "#3B3E8F"
  dark:
    background: "#121318"
    on-background: "#E3E1E9"
    surface: "#1E1F25"
    on-surface: "#E3E1E9"
    on-surface-muted: "#C5C5D0"
    surface-raised: "#292A31"
    outline: "#44454F"
    primary: "#BFC2FF"
    on-primary: "#272A78"
    primary-large: "#4A4E83"
    on-primary-large: "#E3E1E9"
    secondary-container: "#3F4165"
    on-secondary-container: "#DFE0FF"
    danger: "#FFB4AB"
    on-danger: "#690005"
  light:
    background: "#E6E5F2"
    on-background: "#1B1B21"
    surface: "#FFFFFF"
    on-surface: "#1B1B21"
    on-surface-muted: "#5B5C69"
    surface-raised: "#EDEDF6"
    outline: "#C6C5D0"
    primary: "#4F55C7"
    on-primary: "#FFFFFF"
    primary-large: "#4F55C7"
    on-primary-large: "#FFFFFF"
    secondary-container: "#E1E0FF"
    on-secondary-container: "#1A1C5C"
    danger: "#BA1A1A"
    on-danger: "#FFFFFF"
```

## Typography

Toda a tipografia do sistema usa exclusivamente **Plus Jakarta Sans**, garantindo uniformidade geométrica, legibilidade em telas móveis e algarismos tabulares para contadores e grandes números. Os ícones seguem o padrão **Material Symbols Outlined** em `24px` (`22px` dentro de menus ancorados).

```yaml
typography:
  display-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 64px
    fontWeight: 800
    lineHeight: 72px
    letterSpacing: -1.5px
    fontFeature: "'tnum' on, 'lnum' on"
  display-lg-mobile:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 32px
    fontWeight: 800
    lineHeight: 38px
    letterSpacing: -0.5px
    fontFeature: "'tnum' on, 'lnum' on"
  headline-xl:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 34px
    fontWeight: 800
    lineHeight: 40px
    letterSpacing: -0.5px
  headline-xl-mobile:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 32px
    fontWeight: 800
    lineHeight: 38px
    letterSpacing: -0.5px
  headline-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 32px
    fontWeight: 800
    lineHeight: 38px
    letterSpacing: -0.4px
  title-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 22px
    fontWeight: 800
    lineHeight: 28px
    letterSpacing: -0.2px
  title-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 20px
    fontWeight: 700
    lineHeight: 26px
  label-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 17px
    fontWeight: 700
    lineHeight: 22px
  body-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 16px
    fontWeight: 500
    lineHeight: 24px
  body-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 22px
  body-sm:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
  label-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
  label-sm:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 11px
    fontWeight: 600
    lineHeight: 14px
```

## Layout & Spacing

O layout é otimizado para **retrato móvel (390x844)** com margens generosas para superfícies de vidro e espaçamento compacto entre miniaturas fotográficas para maximizar a área útil das imagens.

- **Grade de fotos:** Miniaturas quadradas separadas por `4px` (`grid-gap`).
- **Mosaico de capa de pasta:** Grade 2x2 de fotos com `2px` de intervalo interno e cantos externos de `20px`.
- **Barra de ação flutuante:** Altura de `68px`, posicionada a `14px` das bordas esquerda, direita e inferior.
- **Folha inferior (*Bottom Sheet*):** Preenchimento interno de `28px` vertical e `24px` horizontal.
- **Diálogo:** Preenchimento de `24px` e margem lateral de `24px`.
- **Menu ancorado:** Largura fixa de `236px`, linhas de `52px` de altura com ícone de `22px`, intervalo de `16px` e rótulo de `16px` semibold.
- **Linha de seleção (*Radio row*):** Altura de `52px`, rótulo de `17px` semibold à esquerda e círculo de `30px` à direita.

```yaml
spacing:
  mosaic-gap: 2px
  photo-gap: 4px
  xs: 8px
  bar-inset: 14px
  sm: 16px
  md: 24px
  lg: 28px
  xl: 32px
```

## Elevation & Depth

A hierarquia visual é construída por **camadas tonais e vidro fosco**, nunca por sombras pesadas:

- **Nível 0 (Fundo):** `#121318` com os três brilhos radiais suaves ao fundo (`violet`, `pink`, `teal`), ou `#0A0A0B` no palco de visualização/edição.
- **Nível 1 (Cartões e superfícies):** Superfície tonal `#1E1F25` ou vidro fosco (`rgba(255,255,255,.07)`, `backdrop-filter: blur(22px)`, borda `1px solid rgba(255,255,255,.14)`).
- **Nível 2 (Superfícies elevadas e barras flutuantes):** `#292A31` ou vidro denso (`rgba(34,35,44,.62)` com `blur(22px)` e borda de `1px`).
- **Nível 3 (Menus ancorados, diálogos e *toasts*):** Menus ancorados usam `rgba(34,35,44,.94)` para legibilidade sobre conteúdo variado; *toasts* flutuantes usam pílula clara de alto contraste (`#E3E1E9` com texto `#1B1B21`).
- **Estado de seleção em fotos:** Fotos selecionadas escurecem para `60%` de opacidade, destacando o círculo de seleção (`24px`, borda branca de `2px` sobre preto a `35%` quando desmarcado; preenchimento de destaque com ícone de confirmação quando selecionado).

## Shapes

Formas amplamente arredondadas unificam cartões, mosaicos, barras e botões:

- **Miniatura de foto:** `12px` (`sm`).
- **Mosaico de capa de pasta:** `20px` nos cantos externos (`md`).
- **Menu ancorado:** `24px` (`lg`).
- **Cartões de vidro, folhas inferiores (topo), diálogos e barra de ação flutuante:** `28px` (`xl`).
- **Botão primário, botão de texto, pílulas de ação em diálogos (`48px`) e *toast* (`48px`):** Totalmente arredondado (`9999px` / `28px` para altura `56px`).

```yaml
rounded:
  sm: 12px
  DEFAULT: 12px
  md: 20px
  lg: 24px
  xl: 28px
  full: 9999px
```

## Motion & Micro-interaction

As transições são **silenciosas, fluidas e imediatas**, reforçando a sensação de calma sem distrações decorativas:

- **Mudanças de estado:** Troca de seleção, marcação de *radio*, alternância de *switch* Material 3 e opacidade (`60%` em fotos selecionadas) respondem em `120ms`.
- **Entrada e saída de superfícies:** Folhas inferiores, diálogos e menus ancorados entram com desaceleração suave (`240ms`) e saem mais rápido (`160ms`).
- **Indicador de carregamento:** Três pontos de `8px` (`#2C2C32` em repouso) que pulsam sequencialmente para a cor de destaque com um brilho suave (`900ms` em ciclo escalonado).
- **Respeito à acessibilidade:** Respeitar `prefers-reduced-motion`, priorizando `transform` e `opacity`.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 240ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 160ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
  loading-pulse:
    duration: 900ms
    delay: 0ms
    timingFunction: ease-in-out
```

## Voice & Content Strategy

Toda a interface é escrita em **português brasileiro (pt-BR)**, com voz **tranquila, direta e confiante**:

- **Capitalização:** Frases e títulos em *sentence case* (apenas a primeira palavra e nomes próprios em maiúscula), inclusive em botões e itens de menu.
- **Terminologia consistente:** Usar *Pastas* (não "Álbuns" ou "Diretórios"), *Lixeira* (não "Lixo"), *Cofre* (não "Pasta Segura"), *Selecionar* e *Excluir*.
- **Rótulos de ação:** Verbos claros e curtos no infinitivo ou substantivos diretos de ação (*"Mover para o cofre"*, *"Restaurar"*, *"Excluir permanentemente"*, *"Desfazer"*).
- **Estados vazios e feedback:** Mensagens breves e acolhedoras sem jargão técnico (ex.: *"Nenhuma foto por aqui ainda"*, *"3 itens movidos para a lixeira"* + pílula *"Desfazer"*).
- **Números e contagens:** Sempre com algarismos tabulares (`tabular-nums`) para evitar trepidação visual ao contar itens ou digitar o PIN do cofre.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Modal** → `@components/modal.html` — `modal-standard`, `modal-alert`, `modal-drawer`
- **Toast** → `@components/toast.html` — `toast-success`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
