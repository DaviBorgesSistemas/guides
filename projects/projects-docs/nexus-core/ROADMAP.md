# Nexus Core — Proposta de Roadmap

> Baseado no gap real entre o design já pronto e validado ([ESTADO-ATUAL.md](ESTADO-ATUAL.md)) e um app Flutter publicável. O design não precisa ser reinventado — `DESIGN_GUIDELINES.md` já tem paleta, tipografia, espaçamento e até nomes de classe Flutter sugeridos. O trabalho é construir a partir dele.
>
> Protótipo de UI: [prototipo/nexus-core.html](prototipo/nexus-core.html) — Home pública, login e dashboard admin (Perfil, Projetos, Experiências, Habilidades) num único arquivo navegável, fiel ao design system existente. O ícone de engrenagem no header da Home leva ao login; "Entrar" leva ao dashboard; "Voltar ao portfólio"/"Sair" retornam à Home.

## Prioridade 0 — Conteúdo real antes de código

Não vale a pena implementar telas em cima de dados fictícios (`seuusuario`, `TechCorp Solutions`, `projeto1.com`). Antes de programar:

1. Preencher `hero` (nome, título, subtítulo, stats reais, links reais).
2. Escolher os projetos reais a exibir — de preferência os que também estão no backlog do `guides/projects` (Tagfit, Imaji, Instagram Clone, Beatspan) assim que tiverem algo publicável.
3. Escrever as experiências profissionais reais.
4. Decidir as categorias de skill reais (Frontend/Backend/DevOps/Soft Skills é só o placeholder do protótipo).

## Prioridade 1 — Site público em Flutter Web

O uso principal de um portfólio é ser visto na web, então o primeiro alvo de build é `flutter build web`, não mobile.

- Portar o `DESIGN_GUIDELINES.md` para um `AppTheme`/`AppColors`/`AppTypography` Dart (a seção "Implementação Flutter" do próprio guia já dá o ponto de partida).
- Implementar as 5 seções na ordem do protótipo: Header (nav + social links) → Hero → Skills → Experience → Projects → Contact → Footer.
- Modelo de dados: portar `PortfolioData`/`Project`/`Experience`/`SkillCategory` de `portfolioData.ts` para classes Dart equivalentes.
- Persistência inicial: `shared_preferences` local é suficiente para replicar o comportamento do protótipo (dado estático, editado raramente).
- Sem rotas de admin nesta fase — publicar o site com dados fixos no código já entrega valor (é o portfólio, a peça mais visível do trabalho).

## Prioridade 2 — Responsividade mobile/tablet

O protótipo React é desktop-first com um breakpoint `md:` para mobile (menu hambúrguer). Definir os 3 breakpoints do `DESIGN_GUIDELINES.md` (< 768 / 768–1024 / 1024+) como `LayoutBuilder`/`MediaQuery` no Flutter, já que o mesmo código também vai rodar como app mobile nativo, não só web.

## Prioridade 3 — Painel admin (opcional, decisão a tomar)

O protótipo tem login + dashboard CRUD completo, mas com autenticação hardcoded no client — inaceitável fora de um protótipo. Antes de portar essa parte, decidir:

- Vale a pena ter um painel admin dentro do próprio app, ou é mais simples editar o conteúdo direto no código Dart e fazer redeploy quando mudar? (Para um portfólio pessoal atualizado raramente, a segunda opção é mais barata e mais segura.)
- Se o painel for mesmo necessário: precisa de autenticação real (não usuário/senha no client) e de um lugar para persistir os dados editados que não seja `localStorage` do navegador — provavelmente um backend mínimo (ex: Firebase, já presente no ecossistema de outros projetos do backlog) ou um CMS headless.

## Prioridade 4 — Deploy

- Web: `flutter build web` → Vercel/Netlify/Firebase Hosting (mesmas opções já usadas em outros docs do backlog, ex: Instagram Clone).
- Domínio próprio apontando para o portfólio publicado.

## Observação sobre o Beatspan e demais projetos

Assim que Tagfit, Imaji, Instagram Clone ou Beatspan tiverem algo publicável (link ao vivo, repositório público, screenshot real), eles são candidatos naturais a entrar em `ProjectsSection` do Nexus Core — os dois backlogs se conectam por aí.
