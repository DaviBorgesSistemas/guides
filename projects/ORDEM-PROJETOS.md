# Ordem de Projetos — Foco em Portfólio/Emprego

> **Estrutura das pastas:** `fila/` = projetos a fazer, na ordem abaixo · `_pausados/` = projetos parados esperando a próxima versão (hoje só o Beatspan, que volta depois da fila) · `ideias/` = banco de ideias e trilhas de estudo. Quando um projeto for concluído ou pausado, mova a pasta para o lugar certo e atualize os links.

> Critério: primeiro a trilha NFC (NFC Lab → GymTag), porque os services validados no DeviceHub (NFC, BLE, backend, impressora) são portados direto para o GymTag. Depois o Nexus Core, que é a vitrine dos demais, e logo em seguida os utilitários web que já funcionam, para a vitrine não nascer vazia. Na sequência, fechar os protótipos visuais com caminho curto até "pronto" e, só então, os projetos de maior escopo que ainda estão no papel. Projetos do mesmo produto ou da mesma base técnica ficam juntos num item só.

| # | Item | Pastas | Estado |
|---|---|---|---|
| 1 | Trilha NFC: NFC Lab → GymTag | `fila/nfc/` → `fila/gymtag/` (inclui a doc das fórmulas em `fila/gymtag/fit_calculator/`) | Código real (nível 2/8) + protótipo completo do GymTag |
| 2 | Nexus Core | `fila/nexus-core/` | Será refeito do zero |
| 3 | Utilitários web | `fila/carro_financiamento/`, `fila/santo_novela/`, `fila/progride/` | Funcionais, falta publicar |
| 4 | Imaji (café) | `fila/cafe/` | Protótipo visual |
| 5 | Contador de Jogos | `fila/contador-jogos/` | Especificação + prompts |
| 6 | Instagram Clone | `fila/instagram-clone-docs/` | Especificação + UI no Stitch |
| 7 | Escola de Música | `fila/geracaosonora/` + `fila/music-school-admin/` | Protótipo do app + especificação do painel |
| 8 | Vistoria de Imóveis | `fila/vistoria/` | Pesquisa, arquitetura e protótipos; escopo em aberto |
| 9 | Anagennisi | `fila/Anagennesi/` | Só prompts do Stitch |
| 10 | Um Micro-SaaS | [ideias/02-saas/catalogo.md](ideias/02-saas/catalogo.md) | Ideia |

---

## 1. Trilha NFC — NFC Lab (DeviceHub) → GymTag

Dois projetos com o mesmo desenho técnico, feitos em sequência: o NFC Lab valida cada peça isolada e o GymTag monta o produto com elas. Mesmo formato de payload da tag (`{type: "equipment", id}`), mesmo BLE (`flutter_blue_plus`) para monitor cardíaco, mesmo Hive para histórico, mesma impressora térmica BT.

### 1a. NFC Lab (DeviceHub)

App Flutter para explorar NFC (leitura/escrita NDEF) + BLE com ESP32 + backend + impressão térmica, em 8 níveis progressivos.

- Já existe: código Flutter em `D:\Development\Projects\DeviceHub` (fora deste repo) com **nível 2/8 implementado** (leitura/escrita de tags NFC: texto, URL, JSON, Wi-Fi); arquitetura e design system tokenizado em [arquitetura_flutter_nfc_lab.md](fila/nfc/arquitetura_flutter_nfc_lab.md); guia dos 8 níveis em [ESP32_Flutter_NFC_Guia_Completo.md](fila/nfc/ESP32_Flutter_NFC_Guia_Completo.md); protótipos, storybook e design system em [nfc/prototypes/](fila/nfc/prototypes/).
- Falta: níveis 3-8 (actions/parser JSON, histórico em Hive, BLE/ESP32, backend, impressora térmica, platform channel nativo). As dependências já estão no `pubspec.yaml` (`flutter_blue_plus`, `hive`, `go_router`, `get_it`), mas ainda não são usadas. Aplicar o design system tokenizado (hoje o app usa um `ColorManager` simples) e unificar o formato do payload da tag entre as seções do guia.

### 1b. GymTag (com as calculadoras do FitCalc)

App de academia: tag NFC em cada máquina, divisões de treino (A, AB, ABC, ABCD) em rotação, registro de séries com esforço percebido e sugestão de carga, evolução, monitor cardíaco BLE, comprovante do treino na impressora térmica e calculadoras de saúde.

- Já existe:
  - [gymtag.html](fila/gymtag/gymtag.html): protótipo único (estilo Orchid) com Início, Treinos (fichas da academia + divisões próprias, vínculo exercício ↔ máquina), NFC (série prevista, sugestão de carga, esforço, anotação), resumo + comprovante do treino, Evolução (volume, frequência, carga por máquina, composição corporal, histórico) e Perfil.
  - **Calculadoras** (Perfil › Calculadoras), portadas do FitCalc: avaliação física, FC e zonas (Tanaka + Karvonen), gasto calórico, consumo calórico, velocidade/pace e conversor. Os campos vêm preenchidos com os dados do aluno, e os resultados alimentam o app: zonas de FC, avaliações na Evolução, kcal no resumo e no comprovante, meta diária no Perfil.
  - [fit_calculator/](fila/gymtag/fit_calculator/DOCUMENTACAO.md): documentação do FitCalc original (fórmulas, faixas e validações). Os HTMLs foram removidos; as calculadoras vivem no `gymtag.html`.
  - [gymtag.md](fila/gymtag/gymtag.md): doc técnico do conceito original.
- Falta: reescrever o [gymtag.md](fila/gymtag/gymtag.md) com o que o protótipo novo tem (divisões em rotação, esforço percebido, Evolução, Perfil, calculadoras, comprovante do treino completo) e recriar a `DOCUMENTACAO.md` (a pasta `docs/` foi removida). Depois, implementar portando os services do DeviceHub.
- Depende de: 1a.
- Por que aqui: conceito diferenciado (não é "mais um clone") e dá para mostrar funcionando fisicamente numa entrevista.

## 2. Nexus Core

Portfólio pessoal: a vitrine que apresenta os outros projetos conforme ficam prontos.

- Já existe: protótipo HTML navegável em [nexus-core.html](fila/nexus-core/nexus-core.html), levantamento em [ESTADO-ATUAL.md](fila/nexus-core/ESTADO-ATUAL.md) e o `DESIGN_GUIDELINES.md` (no repositório `Visual-Reskin-Proposal-layout`, fora deste repo). O app Flutter `nexus_core` ainda é boilerplate.
- Falta: será refeito do zero. [PROPOSTA-ROADMAP.md](fila/nexus-core/PROPOSTA-ROADMAP.md) fica como referência histórica, não como plano vigente.
- Por que aqui: sem vitrine, os projetos prontos não aparecem; e ele precisa existir antes dos itens 3 em diante para recebê-los.

## 3. Utilitários web (páginas únicas)

Três ferramentas em HTML/CSS/JS puros, offline e sem build. Já funcionam; o trabalho é polir, publicar (ex.: GitHub Pages) e listar no Nexus Core.

| Projeto | O que é | Já existe |
|---|---|---|
| AutoFin | Simulador de financiamento de carro: Price/SAC, IOF, CET, comparação de carros, conferência da parcela do vendedor | [carro_financiamento_facil.html](fila/carro_financiamento/carro_financiamento_facil.html) |
| Santo, Novela, Literatura | Sugestor de nomes de bebê pela data de nascimento (santo do dia, novelas, literatura) | [santo_novela_literatura.html](fila/santo_novela/santo_novela_literatura.html) |
| Progride | Desafios de treino em casa (flexões, barra, agachamento, abdominal, corrida 40 min, alongamento): teste inicial, plano progressivo por semana, timer de séries/descanso, progresso salvo no navegador. Estilo Orchid | [site.html](fila/progride/site.html) (versão web, menu com submenus) + [index.html](fila/progride/index.html) (versão app); as duas compartilham os dados |

- Falta: corrigir as inconsistências listadas em cada documentação e publicar. O Progride ainda não tem `DOCUMENTACAO.md` e não foi testado num navegador real.
- Por que aqui: é o caminho mais curto de todo o backlog até "no ar", e enche a vitrine logo no início.

## 4. Imaji (café)

App de pedidos de café na mesa + dashboard da gerência.

- Já existe: [imaji-customer-app.html](fila/cafe/imaji-customer-app.html) + [imaji-dashboard.html](fila/cafe/imaji-dashboard.html) + [DOCUMENTACAO.md](fila/cafe/DOCUMENTACAO.md).
- Falta: documento de arquitetura (usar [TEMPLATE.md](TEMPLATE.md)); hoje os dois HTMLs não se comunicam.
- Por que aqui: telas prontas e domínio simples, bom para fechar mais um projeto completo rápido.

## 5. Contador de Jogos

Placar de jogos de tabuleiro: Flutter + Hive, 100% offline (sem backend).

- Já existe: [ARQUITETURA.md](fila/contador-jogos/ARQUITETURA.md) (4 sprints) + prompts do Stitch em [stitch_prompts_game_counter_v2_per_game.md](fila/contador-jogos/stitch_prompts_game_counter_v2_per_game.md).
- Falta: gerar as telas e implementar. O protótipo HTML antigo (`proto/contador-jogos.html`) não existe mais no repo.
- Por que aqui: escopo deliberadamente pequeno (sem API, sem auth, sem storage remoto); 4 sprints é o caminho mais curto até um app Flutter "pronto".

## 6. Instagram Clone

Rede social completa: Flutter + Go, feed, stories, direct (WebSocket), notificações.

- Já existe: [ARQUITETURA.md](fila/instagram-clone-docs/ARQUITETURA.md) (9 sprints) + UI "Vibrant Social System" no [Stitch](fila/instagram-clone-docs/STITCH.md) (26 telas).
- Por que aqui: maior escopo entre os Flutter, mas é o que mais demonstra sistema real (auth, tempo real, storage de mídia). Só vale depois dos anteriores.

## 7. Escola de Música — Geração Sonora (app do aluno) + Music School Admin (painel)

Os dois lados do mesmo produto: o app mobile do aluno e o painel administrativo da escola.

- Já existe:
  - **App do aluno:** [geracao-sonora-prototipo.html](fila/geracaosonora/geracao-sonora-prototipo.html) (17 telas: agenda, notificações, materiais, perfil) + [prompts do Stitch](fila/geracaosonora/geracao-sonora-stitch-prompts.md) (design "Sonora Aurora").
  - **Painel:** [ARQUITETURA.md](fila/music-school-admin/ARQUITETURA.md) (Next.js + NestJS + PostgreSQL, RBAC admin/instrutor/aluno/responsável, 11 sprints, 14 tabelas) + [STITCH.md](fila/music-school-admin/STITCH.md) (design "Melodic Enterprise").
- Falta: unificar os dois. O painel já prevê o papel `student`/`guardian` e uma versão mobile mínima via PWA; decidir se o app do aluno é esse PWA ou um app Flutter consumindo a API do NestJS, e alinhar os dois design systems (hoje são diferentes).
- Por que aqui: maior escopo de backend do backlog e stack ainda não usada (Next.js/NestJS). Vale depois que os projetos Flutter estiverem fechados.

## 8. Vistoria de Imóveis

Plataforma de vistoria: app Flutter offline para o vistoriador, painel administrativo, portal do cliente para conferir e assinar o laudo, e landing page. Flutter + Go + PostgreSQL + Next.js.

- Já existe: [PESQUISA.md](fila/vistoria/PESQUISA.md) (11 concorrentes) + [ARQUITETURA.md](fila/vistoria/ARQUITETURA.md) (sync offline, modelo de dados, 12 sprints) + [prototipo.html](fila/vistoria/prototipo.html) (landing, painel e portal) + [prototipo-app.html](fila/vistoria/prototipo-app.html) (app do vistoriador, 15 telas).
- Falta: fechar o escopo de produto (nome, paleta, modelo de cobrança, o que é o "site web"; ver "Pendências de produto" no ARQUITETURA.md). Stitch só depois disso.
- Por que aqui: é produto comercial, não só portfólio, mas o escopo ainda não está fechado. Posição provisória.

## 9. Anagennisi

Redesign (2018 → 2026) e expansão do app de uma comunidade de igreja: eventos, doações, pedidos de oração, grupos, sermões, devocional, check-in por QR.

- Já existe: só os prompts do Stitch em [STITCH-PROMPTS.md](fila/Anagennesi/STITCH-PROMPTS.md) e a [DOCUMENTACAO.md](fila/Anagennesi/DOCUMENTACAO.md). Sem telas geradas nem código.
- Falta: gerar as telas, escrever a arquitetura e definir o backend.
- Por que aqui: ainda é só especificação de design, sem arquitetura.

## 10. Um Micro-SaaS (só depois de tudo acima)

Escolher **apenas um** de [ideias/02-saas/catalogo.md](ideias/02-saas/catalogo.md) para provar que consegue lançar algo do zero ao ar.

- Sugestão: "Gerador de README", o MVP mais rápido da lista (3-5 dias).
- Não atacar as 10 ideias nem os produtos de [ideias/02-saas/produtos-offline-first.md](ideias/02-saas/produtos-offline-first.md): são material de estudo, não backlog.

---

## Deixado para trás por ora

| Item | Motivo |
|---|---|
| Beatspan | v1 concluída e lançada. A próxima rodada é expansão de produto (ver [_pausados/beatspan/ROADMAP_PROXIMAS_VERSOES.md](_pausados/beatspan/ROADMAP_PROXIMAS_VERSOES.md)), não "terminar o que falta" |
| ERP/CRM Node.js | Guia de padrões genérico, sem identidade de produto própria |
| Trilha de apps Flutter (1-15) | Pré-requisito de prática, roda em paralelo, não é projeto principal |
