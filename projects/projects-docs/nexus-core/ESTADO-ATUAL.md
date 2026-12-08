# Nexus Core — Estado Atual

> Levantamento feito lendo o código real em `C:\Projetos\mine\nexus_core` e `C:\Projetos\mine\Visual-Reskin-Proposal-layout` (dois repositórios separados — este documento vive em `guides/projects` apenas como referência/planejamento).

## O que é

O portfólio pessoal de Davi Cezário Borges, a ser construído em Flutter (`nexus_core`) reproduzindo um design já definido em React/TSX (`Visual-Reskin-Proposal-layout`). O design foi gerado no Figma Make/AI e inclui **site público** (Hero, Skills, Experience, Projects, Contact) + **área administrativa** (login + dashboard CRUD para editar o conteúdo do próprio site).

## Os dois repositórios

| Repo | Papel | Estado |
|---|---|---|
| `Visual-Reskin-Proposal-layout` | Protótipo de referência **completo** em React + TypeScript + Tailwind, com dados mock e um dashboard admin funcional (localStorage) | Funcional, roda com `npm run dev` |
| `nexus_core` | Destino final em **Flutter** — onde o portfólio deveria de fato ser construído/publicado | **Boilerplate puro** (`flutter create` sem nenhuma tela própria); contém uma cópia do protótipo HTML/CSS/JS dentro de `prototype/` só como referência estática |

`nexus_core/lib/main.dart` ainda é o contador de exemplo do Flutter (`_incrementCounter`) — nenhuma tela do portfólio foi implementada.

## Design já definido (fonte da verdade: `DESIGN_GUIDELINES.md`)

- **Cores**: primária azul profundo `#1e3a8a` (com variante clara `#3b82f6`), secundária slate `#475569`, acento coral/laranja `#f97316` para CTAs, escala de neutros azulados de `#f8fafc` a `#0f172a`. Fundo branco puro, sem dark mode definido.
- **Tipografia**: `Space Grotesk` para headings (500/600/700), `Inter` para corpo (300–700). Escala de H1 72px a Small 14px.
- **Espaçamento**: base 8px, seções com `py-24` (96px), cards `p-6` (24px), container max-width 1280px.
- **Componentes**: border-radius 12px padrão, sombras em 3 níveis, hover com `translateY` + sombra, badge "Disponível" com ponto pulsante.
- O próprio `DESIGN_GUIDELINES.md` já inclui uma seção **"Implementação Flutter"** com nomes de classe sugeridos (`AppColors`, `AppSpacing`, `GoogleFonts.spaceGrotesk()`) — foi escrito prevendo esse port.

## Estrutura de conteúdo do protótipo React (`portfolioData.ts`)

Modelo de dados único (`PortfolioData`) com:

- **`hero`**: nome, título (2 linhas), subtítulo, flag "disponível", 3 stats (valor+label), links (GitHub/LinkedIn/email), localização
- **`projects[]`**: título, descrição, tags de tecnologia, imagem, links GitHub/live — **4 projetos placeholder com URLs fictícias** (`seuusuario`, `projeto1.com` etc.)
- **`experiences[]`**: cargo, empresa, local, período, flag "atual", descrição, lista de conquistas, tecnologias — **2 experiências placeholder** ("TechCorp Solutions", "StartupX Inovação")
- **`skillCategories[]`**: Frontend, Backend, DevOps, Soft Skills, cada uma com lista de skills

No protótipo React, esses dados são lidos/escritos via `localStorage` (`loadPortfolioData`/`savePortfolioData`) — não há backend.

## Telas do protótipo React

| Rota | Componente | Função |
|---|---|---|
| `/` | `Header` + `HeroSection` + `SkillsSection` + `ExperienceSection` + `ProjectsSection` + `ContactSection` + `Footer` | Site público, single-page com âncoras (`#sobre`, `#habilidades`, `#experiencia`, `#projetos`, `#contato`) |
| `/admin` | `LoginPage` | Login com usuário/senha **hardcoded no client** (`admin` / `admin123`), grava `admin_auth` no localStorage — **sem segurança real**, é só front-end de protótipo |
| `/admin/dashboard` | `AdminDashboard` | 4 abas (Perfil, Projetos, Experiências, Habilidades) para editar `PortfolioData` inteiro via formulários, com um botão salvar que grava tudo no localStorage |

O `Header` também tem um seletor de idioma PT/EN, mas é só estado local (`useState`) sem i18n real — trocar o idioma não traduz nada no protótipo atual.

## Gaps para o Flutter (`nexus_core`) ficar equivalente

- Nenhuma tela existe ainda — é começar do zero usando o design já validado como spec.
- Precisa decidir onde os dados do portfólio vivem de fato: o protótipo usa `localStorage` do browser (só funciona porque é uma SPA web); em Flutter mobile isso precisaria virar `shared_preferences`/Hive local, ou — se o objetivo é editar o conteúdo de fora do próprio dispositivo — um backend simples.
- Dados de conteúdo (nome real, links reais, projetos reais, experiências reais) ainda são todos placeholder nos dois repositórios — precisa ser preenchido antes de publicar, independente da stack.
- Login admin hardcoded no client não deve ir para produção como está — é aceitável para o protótipo, não para uma versão pública do site com dashboard editável.
