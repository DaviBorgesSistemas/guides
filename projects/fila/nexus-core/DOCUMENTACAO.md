# Nexus Core — Documentação do Projeto

O **Nexus Core** é o portfólio pessoal de Davi Cezário Borges: um site público (Hero, Habilidades, Experiência, Projetos, Contato) mais uma área administrativa (login + dashboard CRUD) para editar o conteúdo do próprio site. Destino final planejado: **Flutter** (web primeiro, depois mobile), reproduzindo um design já definido em React/Tailwind.
**Estado:** protótipo. Há um protótipo React funcional (em outro repositório), um protótipo HTML estático nesta pasta, e prompts do Google Stitch; o app Flutter ainda é boilerplate sem telas.

---

## 1. Visão geral e objetivo

- **Problema/objetivo:** ter um portfólio publicável que exiba perfil, habilidades, experiência e projetos, com a possibilidade de editar esse conteúdo sem mexer no código.
- **Público:** visitantes do portfólio (recrutadores, clientes) e o próprio dono, como administrador.
- **Proposta:** reaproveitar um design já validado (gerado no Figma Make/AI) como especificação para construir o app em Flutter, publicando primeiro como Flutter Web.
- **Expansão "Nexus Core v2"** (somente em prompts do Stitch): evolução para plataforma multi-portfólio/SaaS, com autenticação real, planos, blog, analytics, depoimentos e mídia.

### Os dois repositórios (conforme `ESTADO-ATUAL.md`)

| Repositório (fora desta pasta) | Papel | Estado |
|---|---|---|
| `Visual-Reskin-Proposal-layout` | Protótipo de referência em React + TypeScript + Tailwind, dados mock, dashboard admin com localStorage | Funcional (`npm run dev`) |
| `nexus_core` | Destino em Flutter | Boilerplate do `flutter create` (`main.dart` ainda é o contador de exemplo); contém cópia estática do protótipo HTML/CSS/JS em `prototype/` |

Os dois repositórios ficam em `C:\Projetos\mine\nexus_core` e `C:\Projetos\mine\Visual-Reskin-Proposal-layout`; esta pasta serve de referência/planejamento.

---

## 2. Conteúdo da pasta

| Arquivo | Tipo | Para que serve |
|---|---|---|
| `ESTADO-ATUAL.md` (~5 KB) | Levantamento | Diagnóstico dos dois repositórios, design definido, modelo de dados, telas do protótipo React e lacunas para o Flutter |
| `PROPOSTA-ROADMAP.md` (~4 KB) | Roadmap | Prioridades 0 a 4 para chegar a um app Flutter publicável |
| `nexus-core.html` (~53 KB) | Protótipo HTML/CSS/JS | Protótipo navegável de uma página: Home pública, login e dashboard admin (4 abas) |
| `nexus-core-stitch-prompts.md` (~39 KB) | Prompts (português) | Design system, 3 telas atuais com abas/modais e 20 prompts de expansão v2 para o Google Stitch |
| `ChatGPT Image 27 de abr. de 2026, 10_20_11.png` (~435 KB) | Imagem | Captura/mockup da aba "Perfil" do painel admin com pré-visualização ao vivo (descrita na seção 3.4) |

---

## 3. Funcionalidades, telas e fluxos

### 3.1 Site público (rota `/`, single-page com âncoras)
Header fixo com nome e links `#sobre`, `#habilidades`, `#experiencia`, `#projetos`, `#contato`; Hero com badge "Disponível para novos projetos", título em duas linhas, subtítulo, CTAs (Ver projetos, Entre em contato, Baixar CV) e três estatísticas; Skills em cartões por categoria (Frontend, Backend, DevOps, Soft Skills); Experiência em linha do tempo; Projetos em grid de cartões; Contato; Footer.
No protótipo React, o Header traz um seletor PT/EN que é só estado local, sem i18n real.

### 3.2 Admin (rotas `/admin` e `/admin/dashboard`)
- **Login:** no protótipo React, usuário/senha fixos no cliente (`admin`/`admin123`) gravando `admin_auth` no localStorage — sem segurança real.
- **Dashboard:** 4 abas (Perfil, Projetos, Experiências, Habilidades) que editam todo o `PortfolioData` e salvam no localStorage.

### 3.3 Modelo de dados do protótipo React (`PortfolioData`)

| Entidade | Campos |
|---|---|
| `hero` | nome, título (2 linhas), subtítulo, flag "disponível", 3 stats (valor + label), links (GitHub/LinkedIn/e-mail), localização |
| `projects[]` | título, descrição, tags, imagem, links GitHub/live (4 placeholders com URLs fictícias) |
| `experiences[]` | cargo, empresa, local, período, flag "atual", descrição, conquistas, tecnologias (2 placeholders) |
| `skillCategories[]` | Frontend, Backend, DevOps, Soft Skills, cada uma com lista de skills |

### 3.4 Protótipo HTML `nexus-core.html`
Um arquivo com três "views" alternadas por JavaScript (`goTo()`):

1. **Home (`homeView`):** header sticky (nome "Davi Cezário Borges", tagline "Full Stack · Rev. 2026.08", ícones GitHub/LinkedIn/e-mail e engrenagem de acesso admin), Hero, Habilidades (4 cartões: Frontend com Flutter/React/TypeScript/Next.js; Backend com Node.js/Golang/PostgreSQL/REST-GraphQL; DevOps com Docker/CI-CD/Git/Firebase; Soft Skills), Projetos (apenas **GymTag** e **Beatspan**, legendados "Fig. 01/02"), Contato (apenas botão "Enviar e-mail") e Footer ("Sheet 01/01 · Construído com Flutter"). A engrenagem leva ao login.
2. **Login (`loginView`):** cartão com "Área Administrativa", campos Usuário/Senha com botão mostrar/ocultar senha; "Entrar" (e o submit do formulário) apenas navega ao dashboard — não há validação. "Voltar ao portfólio" retorna à Home.
3. **Dashboard (`dashView`):** sidebar "DCB · Painel" com 4 abas e "Sair" (volta à Home).
   - **Perfil:** nome, título (textarea de 2 linhas), subtítulo, GitHub, LinkedIn, e-mail, localização, switch "Disponível para novos projetos" e 3 pares de estatísticas.
   - **Projetos:** cartões GymTag e Beatspan com editar/remover e botão "Adicionar projeto".
   - **Experiências:** um cartão ("Desenvolvedor Full Stack", Remoto, Jan 2023 — Presente, tags Flutter/Node.js/Golang) e "Adicionar experiência".
   - **Habilidades:** cartões por categoria com chips removíveis.

Os botões de salvar/editar/remover/adicionar são apenas visuais (sem handlers); somente navegação entre views, troca de abas e mostrar/ocultar senha têm JavaScript. Os dados são estáticos no HTML (nenhum localStorage). Sem dependências externas além de Google Fonts.

### 3.5 Imagem PNG (descrição)
Mockup de 2 painéis lado a lado da aba **Perfil** do painel admin, com tema claro azul:
- **Esquerda — "Perfil" ("Edite as informações que serão exibidas no seu perfil."):** campos Nome ("Davi Cezário Borges"), Título principal ("Desenvolvedor Full Stack"), Destaque / Frase de impacto ("Criando soluções digitais"), Descrição (texto sobre desenvolvimento web moderno), **Cor do destaque** (5 amostras: azul selecionado, roxo, verde-água, rosa, laranja) e GitHub URL (placeholder `https://github.com/seuusuario`).
- **Direita — "Pré-visualização" ("Veja como seu perfil ficará para os visitantes."):** hero ao vivo com o título em preto, a frase de impacto em azul, a descrição, botão azul "Ver no GitHub" e três botões circulares (LinkedIn, e-mail, X/Twitter).
O nome do arquivo indica geração pelo ChatGPT em 27/04/2026 (inferido: é uma imagem conceitual). Ela mostra recursos que **não existem** no protótipo HTML nem nos prompts da aba Perfil: seletor de cor de destaque e pré-visualização ao vivo.

### 3.6 Prompts Stitch (`nexus-core-stitch-prompts.md`), resumo

**Parte 1 — Protótipo atual (3 telas):**
- **0. Design System** "Nexus Core": cores, tipografia, forma/espaçamento, sombras, ícones estilo lucide e tom visual.
- **1. Portfolio (landing `/`):** 7 blocos (header fixo 64px, hero com blobs, skills, experiência em timeline, projetos com overlay, contato com formulário e info, footer).
- **2. Login administrativo (`/admin`):** cartão 400px centralizado, usuário/senha, erro condicional, nota "Acesso restrito".
- **3. Shell do painel:** header com badge "Admin", "Ver portfólio", "Sair"; sidebar de ~208px; botão Salvar que fica verde "Salvo!".
- **4 a 7m. Abas e modais:** Perfil (campos + toggle + estatísticas), Projetos (cartões expansíveis + modal Novo/Editar), Experiências (cartões + modal com conquistas e tecnologias), Habilidades (cartões de categoria + modal com seletor de ícone).

**Parte 2 — Expansão v2 (4 fases; o título diz 18 telas, há 20 prompts):**
- **A. Autenticação real:** cadastro (com Google), esqueci a senha, redefinir senha (requisitos de senha), verificação de e-mail (reenvio com contador), conta e segurança (2FA, sessões, excluir conta).
- **B. Multi-tenant/SaaS:** onboarding em 3 passos (slug com disponibilidade, template), planos e preços (Grátis, Pro R$29/mês, Business R$79/mês, FAQ), meus portfólios, equipe (papéis Proprietário/Editor/Visualizador, convite).
- **C. Admin robusto:** analytics (KPIs, gráfico de linha, donut), blog (lista + editor rico com SEO), depoimentos (lista + modal), biblioteca de mídia (uso de armazenamento), configurações do site (domínio padrão/customizado, DNS).
- **D. Público/social:** blog público, post individual, case study de projeto, busca/filtro de projetos por tecnologia.

Ordem sugerida: Design System, Portfolio, Login, Shell, abas, e depois Fases A, B, C, D.

---

## 4. Arquitetura e tecnologias

- **Protótipo de referência:** React + TypeScript + Tailwind, rotas `/`, `/admin`, `/admin/dashboard`; persistência em `localStorage` via `loadPortfolioData`/`savePortfolioData`; sem backend.
- **Destino:** Flutter (web primeiro: `flutter build web`; depois responsivo com `LayoutBuilder`/`MediaQuery` para mobile/tablet).
- **Persistência inicial proposta:** `shared_preferences` (dados quase estáticos). Se houver edição de fora do dispositivo, um backend mínimo (exemplo citado: Firebase) ou CMS headless.
- **Pacotes sugeridos no design:** `GoogleFonts.spaceGrotesk()`, classes `AppColors`, `AppSpacing`, `AppTheme`/`AppTypography` (seção "Implementação Flutter" do `DESIGN_GUIDELINES.md`, arquivo que não está nesta pasta).
- **Segurança:** o login hardcoded é aceito apenas como protótipo; para produção exige autenticação real e persistência fora do navegador. A Fase A da v2 descreve contas reais (cadastro, recuperação, verificação, 2FA).
- **Breakpoints definidos no guia de design:** < 768, 768–1024, 1024+ px.
- **Deploy previsto:** Vercel, Netlify ou Firebase Hosting, com domínio próprio.

---

## 5. Design / identidade visual

Há **duas identidades diferentes** nesta pasta:

| Aspecto | Design definido (`ESTADO-ATUAL`, prompts Stitch) | `nexus-core.html` |
|---|---|---|
| Primária | `#1e3a8a` (clara `#3b82f6`) | `#16324F` (clara `#3E6E96`) |
| Secundária | `#475569` | `#4C616B` |
| Acento (CTAs) | `#f97316` laranja | `#C1272D` vermelho |
| Fundo | branco `#ffffff` | `#F6F7F5` com grade de linhas 40px |
| Tipografia | Space Grotesk (headings 500–700) + Inter (corpo 300–700) | JetBrains Mono (headings) + IBM Plex Sans (corpo) |
| Forma | raio 12px; sombras em 3 níveis; blobs decorativos sutis | cantos pequenos (tags 2px); estética de "folha técnica/blueprint" |
| Detalhes | badge "Disponível" com ponto pulsante; hover com translateY + sombra | marcas de registro (cruzes) fixas nos 4 cantos da tela (ocultas abaixo de 768px), legendas "Fig. 01", "Sheet 01/01" |

Comum aos dois: espaçamento base 8px, container máx. 1280px, seções com py-24 (96px) no design de referência, cards p-6, escala neutra azulada de 50 a 900, ícones de traço fino. Tipografia de referência: H1 72px, H2 48px, H3 24px, corpo 16px, small 14px. Sem dark mode definido. Estados do protótipo HTML: respeita `prefers-reduced-motion` na animação do badge.

---

## 6. Como visualizar ou executar

- **Protótipo HTML:** abrir `nexus-core.html` em um navegador (duplo clique; sem build; só precisa de internet para Google Fonts, com fallback para fontes do sistema). Fluxo: Home -> engrenagem -> Login -> "Entrar" -> Dashboard -> "Sair"/"Voltar ao portfólio".
- **Protótipo React:** no repositório `Visual-Reskin-Proposal-layout`, `npm run dev` (conforme `ESTADO-ATUAL.md`).
- **Stitch:** colar os prompts de `nexus-core-stitch-prompts.md` (não há outros comandos para o Flutter documentados; o app ainda não tem telas).

---

## 7. Roadmap e próximos passos (`PROPOSTA-ROADMAP.md`)

| Prioridade | Conteúdo |
|---|---|
| 0 — Conteúdo real antes de código | Preencher hero, escolher projetos reais (candidatos: GymTag, Imaji, Instagram Clone, Beatspan), escrever experiências reais, decidir categorias de skills |
| 1 — Site público em Flutter Web | Portar o design para `AppTheme`; implementar seções; portar modelo de dados para classes Dart; persistência local; sem admin nesta fase |
| 2 — Responsividade | Três breakpoints com `LayoutBuilder`/`MediaQuery` |
| 3 — Painel admin (opcional) | Decidir se vale ter painel ou editar no código e redeployar; se sim, autenticação real e backend/CMS |
| 4 — Deploy | `flutter build web` em Vercel/Netlify/Firebase Hosting + domínio próprio |

Gaps adicionais do `ESTADO-ATUAL.md`: nenhuma tela Flutter existe; dados ainda são placeholder nos dois repositórios; definir onde os dados vivem.

---

## 8. Lacunas e inconsistências

1. **Identidade visual divergente:** o `nexus-core.html` (vermelho, JetBrains Mono/IBM Plex) contradiz o design "fonte da verdade" (laranja, Space Grotesk/Inter), embora o roadmap o descreva como "fiel ao design system existente".
2. **Link de navegação quebrado:** o menu aponta para `#experiencia`, mas o HTML não tem seção "Experiência" (só Sobre, Habilidades, Projetos, Contato); a aba admin de Experiências existe sem contraparte pública.
3. **Contato:** o prompt Stitch prevê formulário e 4 itens de contato; o HTML só tem um botão "Enviar e-mail" sem destino (`href="#"`). Links de GitHub/LinkedIn/CV/repositório também são `#`.
4. **Dados diferentes entre artefatos:** `ESTADO-ATUAL` cita 4 projetos e 2 experiências placeholder (TechCorp, StartupX); o HTML usa GymTag e Beatspan e uma experiência genérica; URLs de exemplo variam (`seuusuario`, `davicb`). Localização e e-mail aparecem preenchidos só no HTML.
5. **Imagem vs. prompts/HTML:** seletor de cor de destaque, pré-visualização ao vivo, campo "Descrição" e campo "Destaque/Frase de impacto" aparecem na imagem, mas não nos prompts da aba Perfil nem no HTML (que usa "Título" e "Subtítulo"). A imagem também mostra botão X/Twitter, ausente dos demais artefatos.
6. **Contagem v2:** "18 telas novas" no título vs. 20 prompts (incluindo editor de post e dois modais).
7. **Estatísticas do hero** ("5+ anos", "50+ projetos", "20+ clientes") são tratadas como placeholder, mas o HTML as apresenta como dado do perfil.
8. **Persistência:** o roadmap prevê `shared_preferences` (um dado estático por dispositivo), o que não permite editar o site publicado remotamente; a decisão está marcada como pendente.
9. **i18n:** seletor PT/EN existe no React e no prompt do Stitch, mas não há estratégia de tradução e o HTML não o inclui.
10. Não há decisão sobre dark mode, SEO, analytics ou envio real do formulário de contato na versão Flutter.
11. `DESIGN_GUIDELINES.md` e o código dos repositórios são citados mas não estão nesta pasta; as afirmações sobre eles vêm apenas de `ESTADO-ATUAL.md`.
12. O HTML não tem `<!doctype>`, `<html>`, `<head>`/`<body>` explícitos nem meta viewport (apenas `<title>`, `<link>` e `<style>` no início); abre em modo quirks (inferido).

---

## 9. Fontes

- `C:\Projetos\mine\guides\projects\fila\nexus-core\ESTADO-ATUAL.md`
- `C:\Projetos\mine\guides\projects\fila\nexus-core\PROPOSTA-ROADMAP.md`
- `C:\Projetos\mine\guides\projects\fila\nexus-core\nexus-core.html` (lido: cabeçalho/CSS inicial, estrutura completa do corpo e script; CSS intermediário inspecionado por busca)
- `C:\Projetos\mine\guides\projects\fila\nexus-core\nexus-core-stitch-prompts.md`
- `C:\Projetos\mine\guides\projects\fila\nexus-core\ChatGPT Image 27 de abr. de 2026, 10_20_11.png`
