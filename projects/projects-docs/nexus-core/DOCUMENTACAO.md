# Nexus Core — portfólio com painel para editar o próprio conteúdo

![Nexus Core: portfólio com painel próprio](assets/banner.svg)

| Ficha | |
|---|---|
| Estado | prototipo |
| Atualizado em | 2026-12-10 |
| Plataforma | Web primeiro (Flutter Web), depois Android e iOS |
| Stack | Flutter (destino). Referência: React, TypeScript e Tailwind, sem backend |
| Código | ainda não há app Flutter. Os repositórios citados no [ESTADO-ATUAL.md](ESTADO-ATUAL.md) (`nexus_core` e `Visual-Reskin-Proposal-layout`) **não estão** em `C:\Projetos\mine` (não verificado) |

> **Fonte:** o [protótipo do Stitch](prototipo/index.html), o [ESTADO-ATUAL.md](ESTADO-ATUAL.md), o [ROADMAP.md](ROADMAP.md) e o [STITCH-PROMPTS.md](STITCH-PROMPTS.md). Segundo a [ORDEM-PROJETOS.md](../../ORDEM-PROJETOS.md), o projeto **será refeito do zero**: o que existe é referência, não base de código. A triagem da seção 2 é **proposta**.

## 1. Visão

**Em uma frase:** um site público com perfil, habilidades, experiência e projetos de Davi Cezário Borges, mais uma área administrativa para editar esse conteúdo sem mexer no código.

**Nome:** *Nexus* (ponto de ligação) + *Core* (núcleo): o portfólio é o ponto central que reúne e liga os projetos. Nome já em uso desde o protótipo, mantido.

**Problema e público:** o dono precisa de uma vitrine publicável do próprio trabalho. Os visitantes são recrutadores e clientes; o administrador é o próprio dono.

**Princípios**

1. **Conteúdo real antes de código.** Nenhuma tela vale a pena em cima de dados fictícios (`seuusuario`, `TechCorp`).
2. **Web primeiro.** Um portfólio existe para ser visto num navegador.
3. **Um design só.** O design de referência é a fonte da verdade (seção 6); o protótipo HTML não pode divergir dele.
4. **Painel só se compensar.** Um portfólio atualizado raramente pode ser editado no código; o painel exige autenticação real e backend.

## 2. Escopo

Triagem **proposta**, a revisar antes de implementar.

| Funcionalidade | Triagem | Observação |
|---|---|---|
| Site público: Hero, Habilidades, Experiência, Projetos, Contato, Footer | essencial | Núcleo do produto; âncoras em uma página só |
| Layout responsivo (< 768, 768–1024, 1024+ px) | essencial | O mesmo código roda na web e no celular |
| Publicação em Vercel, Netlify ou Firebase Hosting, com domínio próprio | essencial | |
| Dados em `shared_preferences` ou fixos no código | essencial | Basta para um site de dados quase estáticos |
| Painel admin com 4 abas (Perfil, Projetos, Experiências, Habilidades) | depois | Decisão pendente: painel ou editar no código |
| Login com autenticação real | depois | Só se houver painel; o `admin`/`admin123` do protótipo não vai a produção |
| Seletor PT/EN | depois | Sem estratégia de tradução |
| Formulário de contato com envio real | depois | O HTML só tem um botão de e-mail |
| Dark mode, SEO e analytics | depois | Sem decisão |
| Expansão v2: contas, planos, blog, depoimentos, mídia, domínio próprio por usuário | cortar do MVP | Vira plataforma multi-portfólio (SaaS); existe só em prompts do Stitch |

**MVP:** o site público em Flutter Web com conteúdo real, responsivo e publicado em domínio próprio, sem painel. **Pronto quando** as cinco seções abrem com dados reais em celular e desktop e o site está no ar.

## 3. Telas e fluxos

| Tela | O que se faz nela |
|---|---|
| Site público (`/`) | Navegar pelas âncoras `#sobre`, `#habilidades`, `#experiencia`, `#projetos`, `#contato`; ver o Hero com estatísticas, cartões de habilidades por categoria, a linha do tempo de experiência e o grid de projetos |
| Login (`/admin`) | Entrar com usuário e senha *(depois)* |
| Painel, aba Perfil | Editar nome, título, subtítulo, links, localização, a flag "Disponível" e 3 estatísticas *(depois)* |
| Painel, aba Projetos | Adicionar, editar e remover projetos *(depois)* |
| Painel, aba Experiências | Cargo, empresa, período, conquistas e tecnologias *(depois)* |
| Painel, aba Habilidades | Categorias com chips removíveis *(depois)* |

As telas e os modais, mais 20 prompts da expansão v2 (autenticação, SaaS, analytics, blog), estão em [STITCH-PROMPTS.md](STITCH-PROMPTS.md).

**Fluxo principal**

```mermaid
flowchart LR
    A["Visitante abre o site"] --> B["Hero"] --> C["Habilidades e experiência"] --> D["Projetos"] --> E["Contato"]
    F["Dono"] -. "engrenagem do header" .-> G["Login"] -.-> H["Painel: 4 abas"] -. "salvar" .-> A
```

O que o protótipo HTML realmente faz: três "views" (Home, Login, Dashboard) trocadas por JavaScript. "Entrar" só navega, sem validar; salvar, editar, remover e adicionar são só visuais; os dados são estáticos (sem `localStorage`). No protótipo React (descrito no ESTADO-ATUAL, fora deste repositório) o painel grava em `localStorage`.

## 4. Regras de negócio

1. O conteúdo do portfólio é um único objeto `PortfolioData` com `hero`, `projects[]`, `experiences[]` e `skillCategories[]` (seção 5).
2. Só pode haver **uma** experiência marcada como "atual" por vez (inferido do campo `atual`; o protótipo não valida).
3. O painel só é acessível autenticado. O login fixo no cliente é aceito apenas no protótipo.
4. Sem painel, o conteúdo é alterado no código e republicado.

## 5. Dados e arquitetura

Modelo do protótipo React, a portar para classes Dart:

| Entidade | Campos |
|---|---|
| `hero` | nome, título (2 linhas), subtítulo, flag "disponível", 3 estatísticas (valor e rótulo), links (GitHub, LinkedIn, e-mail), localização |
| `projects[]` | título, descrição, tags, imagem, links GitHub e ao vivo |
| `experiences[]` | cargo, empresa, local, período, flag "atual", descrição, conquistas, tecnologias |
| `skillCategories[]` | nome (Frontend, Backend, DevOps, Soft Skills) e lista de habilidades |

```mermaid
flowchart TB
    UI["Flutter Web e mobile<br/>AppTheme, AppColors, LayoutBuilder"] --> D["PortfolioData"]
    D --> L["Fase 1: shared_preferences ou dados no código"]
    D -. "se houver painel" .-> B["Backend mínimo ou CMS headless<br/>(ex.: Firebase) com autenticação real"]
    UI --> H["Deploy: flutter build web<br/>Vercel, Netlify ou Firebase Hosting"]
```

A `ARQUITETURA.md` ainda não existe e será necessária para passar a `especificado`.

## 6. Identidade visual

**Estilo:** limpo e corporativo, azul profundo com um acento laranja nos botões de ação. O protótipo HTML mantém a assinatura de blueprint (marcas de registro, sombras deslocadas, títulos em mono) e ganhou animações (entrada do hero, contadores, revelação ao rolar, link da seção ativa, troca de telas e abas do painel, `prefers-reduced-motion`) e correções no tema escuro (barra lateral e cartões de projeto).

![O logo do Nexus Core](assets/logo.svg)

**Logo:** um núcleo laranja ligado por seis linhas a seis nós, dentro de um quadrado azul. O núcleo é o portfólio; os nós são as seções e os projetos que partem dele. Arquivos: [logo.svg](assets/logo.svg) (ícone do app), [mark.svg](assets/mark.svg) (só o símbolo) e [banner.svg](assets/banner.svg).

| Papel | Valor |
|---|---|
| Primária | `#1e3a8a` (clara `#3b82f6`) |
| Secundária | `#475569` |
| Acento (CTAs) | `#f97316` |
| Fundo | `#ffffff`, neutros azulados de `#f8fafc` a `#0f172a` |
| Tipografia | Space Grotesk (títulos, 500–700) e Inter (corpo, 300–700) |
| Forma | raio 12 px, sombras em 3 níveis, espaçamento base 8 px, container de até 1280 px, ícones de traço fino |

Fonte: `DESIGN_GUIDELINES.md`, citado pelo [ESTADO-ATUAL.md](ESTADO-ATUAL.md) mas fora deste repositório (não verificado).

**O protótipo HTML usa outra identidade**, de "folha técnica" (blueprint): primária `#16324F`, acento vermelho `#C1272D`, fundo `#F6F7F5` com grade de 40 px, JetBrains Mono e IBM Plex Sans, marcas de registro nos cantos e legendas "Fig. 01". Ela é coerente com um portfólio de desenvolvedor, mas contradiz o design de referência. É preciso escolher uma (seção 9).

## 7. Como rodar ou visualizar

Abrir [prototipo/index.html](prototipo/index.html) no navegador: as telas do Stitch, ligadas pelos botões e links (fluxo em `prototipo/fluxo.json`; para regenerar: `node ../../../../scripts/prototipo/stitch-proto.mjs ../referencia/stitch fluxo.json .` dentro de `prototipo/`). Para colar os prompts no Google Stitch, ver o [STITCH-PROMPTS.md](STITCH-PROMPTS.md).

## 8. Roteiro

Resumo do [ROADMAP.md](ROADMAP.md), que é referência histórica e não plano vigente.

| Etapa | Entrega | Pronto quando |
|---|---|---|
| 0. Conteúdo real | Hero, projetos reais (Tagfit, Imaji, Instagram Clone, Beatspan), experiências e categorias de habilidades | Nenhum dado fictício sobra |
| 1. Site público | Tema, seções e modelo de dados em Flutter Web | Cinco seções abrem com dados reais |
| 2. Responsividade | Três breakpoints | Sem quebra em celular, tablet e desktop |
| 3. Painel (opcional) | Autenticação real e persistência remota | Decisão tomada e, se sim, edição funcionando |
| 4. Deploy | Build web e domínio próprio | Site no ar |

## 9. Pontos em aberto

- [ ] Revisar a triagem da seção 2 e decidir se o painel entra.
- [ ] Escolher uma identidade visual: a do design de referência (azul e laranja) ou a blueprint do HTML. O banner e o logo desta pasta seguem a de referência.
- [ ] Onde os dados vivem: `shared_preferences` não permite editar o site publicado de fora do aparelho.
- [ ] Corrigir o HTML: o menu aponta para `#experiencia`, que não existe; "Enviar e-mail", GitHub, LinkedIn e CV são `href="#"`; falta `<!doctype>`, `<head>` e meta viewport.
- [ ] Dados divergentes entre artefatos: o ESTADO-ATUAL cita 4 projetos e 2 experiências placeholder; o HTML usa Tagfit e Beatspan; URLs de exemplo variam (`seuusuario`, `davicb`).
- [ ] A imagem PNG mostra seletor de cor de destaque, pré-visualização ao vivo e botão X, que não existem no HTML nem nos prompts da aba Perfil.
- [ ] O título da v2 diz 18 telas, mas há 20 prompts.
- [ ] Estatísticas do Hero ("5+ anos", "50+ projetos", "20+ clientes") são placeholder, mas o HTML as exibe como dado.
- [ ] Sem decisão sobre i18n, dark mode, SEO, analytics e envio real do formulário de contato.
- [ ] Localizar ou recriar os repositórios `nexus_core` e `Visual-Reskin-Proposal-layout`, e o `DESIGN_GUIDELINES.md`.
- [ ] Nome: conferir disponibilidade de domínio e de marca **(não verificado)**.

## 10. Arquivos e fontes

| Arquivo | Conteúdo |
|---|---|
| [ESTADO-ATUAL.md](ESTADO-ATUAL.md) | Levantamento dos dois repositórios, design definido, modelo de dados, telas do protótipo React e lacunas |
| [ROADMAP.md](ROADMAP.md) | Prioridades 0 a 4 até um app Flutter publicável (referência histórica) |
| [STITCH-PROMPTS.md](STITCH-PROMPTS.md) | Design system, 3 telas atuais com abas e modais, e 20 prompts da expansão v2 |
| [prototipo/index.html](prototipo/index.html) | Protótipo navegável com as 29 telas do Stitch (site público, cadastro e painel admin) em moldura de navegador, com painel lateral de atalhos; `index.html#<tela>` abre uma tela direto; precisa de internet para o Tailwind |
| [prototipo/fluxo.json](prototipo/fluxo.json) | Ligação entre as telas, usada para regenerar o protótipo com `scripts/prototipo/stitch-proto.mjs` |
| [referencia/stitch/](referencia/stitch/) | Exportação do Stitch (uma pasta por tela com `code.html`) e o [design_system.md](referencia/stitch/design_system.md) |
| [assets/mockup-perfil-admin.png](assets/mockup-perfil-admin.png) | Mockup conceitual da aba Perfil com pré-visualização ao vivo (gerado por IA, não corresponde ao HTML) |
| [assets/](assets/) | Logo, símbolo e banner |
| [design/design-system.html](design/design-system.html) e [design/storybook.html](design/storybook.html) | Design system (cores, fontes, formas) e catálogo de componentes, gerados de [design/design.json](design/design.json) com `node scripts/gtw proto projeto <pasta>` |
