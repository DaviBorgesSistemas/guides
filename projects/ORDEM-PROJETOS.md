# Ordem de Projetos — Foco em Portfólio/Emprego

> **Estrutura das pastas:** `fila/` = projetos a fazer, na ordem abaixo · `_pausados/` = projetos parados esperando a próxima versão (hoje só o Beatspan, que volta depois da fila) · `ideias/` = banco de ideias e trilhas de estudo. Quando um projeto for concluído ou pausado, mova a pasta para o lugar certo e atualize os links.

## Como esta ordem foi montada

Revisão de 23/11/2026, **tratando cada item como se nada estivesse feito**. Os protótipos HTML nasceram de tempestades de ideias e quase nunca foram revisitados: contam como material de partida, não como especificação. Por isso:

- **Regra de triagem:** antes de implementar qualquer item, percorrer o protótipo tela por tela, marcar cada funcionalidade como *essencial / depois / cortar* e escrever o MVP em uma página. Só esse recorte é documentado e implementado; o resto vira lista de evoluções.
- **Critérios de ordem:** (1) valor de portfólio, isto é, quanto o projeto prova de habilidade; (2) cliente ou uso real; (3) o que um projeto ensina e o seguinte reaproveita; (4) esforço até "pronto"; (5) risco de ficar parado esperando decisão externa.
- **Exceção fixa:** o Folio é o primeiro por decisão do autor, independentemente dos critérios acima.
- **Vitrine só depois de ter o que mostrar:** o Nexus Core fica depois dos primeiros projetos prontos; uma vitrine vazia não ajuda e será refeita do zero de qualquer forma.

| # | Item | Pastas | Por que nessa posição | Esforço |
|---|---|---|---|---|
| 1 | Folio | `fila/folio/` | Primeiro por decisão. Pequeno, sem backend, nativo (permissões, galeria, editor) e feito junto com o Claude | Pequeno |
| 2 | Treino Livre | `fila/gym/` | Núcleo offline (Hive, registro, histórico, evolução) que o GymTag e o app de campo da Vistoria reaproveitam | Médio |
| 3 | GymTag | `fila/gymtag/` | O item mais diferenciado e demonstrável fisicamente (NFC + BLE + impressora). Os services do DeviceHub (NFC Lab concluído) estão frescos e já validados | Médio-grande |
| 4 | Vistoria de Imóveis | `fila/vistoria/` | Cliente real e o produto mais completo do backlog. Só a Fase 1 (vistoria e laudo). O que se aprende nos itens 2 e 3 (offline, câmera, sync) é o que o app de campo exige | Grande |
| 5 | Contador de Jogos | `fila/contador-jogos/` | Vitória rápida: 4 sprints, 100% offline, sem backend. Bom para respirar entre dois projetos grandes | Pequeno |
| 6 | Utilitários web | `fila/carro_financiamento/`, `fila/santo_novela/`, `fila/progride/` | Caminho mais curto até "no ar", mas pouco peso individual para portfólio. Publicar o AutoFin primeiro | Pequeno |
| 7 | Nexus Core | `fila/nexus-core/` | A vitrine entra agora, com 5 ou mais itens para listar. Será refeito do zero | Médio |
| 8 | Estante | `fila/estante/` | Boa especificação, mas a parte social é cara. Fazer o MVP offline e deixar a camada social como evolução | Médio-grande |
| 9 | Imaji (café) | `fila/cafe/` | Domínio simples e tempo real (pedido na mesa → painel) é um bom demo, mas precisa de backend | Médio |
| 10 | Instagram Clone | `fila/instagram-clone-docs/` | Grande escopo e pouca diferenciação ("mais um clone"). Só vale pelo tempo real e pelo storage de mídia | Muito grande |
| 11 | Escola de Música | `fila/geracaosonora/` + `fila/music-school-admin/` | Dois produtos e uma stack nova (Next.js + NestJS). Antes, decidir o escopo: só o painel, ou o painel com PWA | Muito grande |
| 12 | Anagennisi | `fila/Anagennesi/` | Só prompts de design, sem arquitetura nem backend definidos | Grande |
| 13 | Um Micro-SaaS | [ideias/02-saas/catalogo.md](ideias/02-saas/catalogo.md) | Só depois de tudo acima | Pequeno |

---

## 1. Folio

App de galeria que lê as imagens reais do celular, separa por pasta, abre cada imagem em um visualizador e tem editor. Flutter.

- Já existe: [folio.html](fila/folio/folio.html) (protótipo) e [guia-folio-flutter.md](fila/folio/guia-folio-flutter.md), [STITCH-PROMPTS.md](fila/folio/STITCH-PROMPTS.md) (design system + prompts das 6 telas e camadas) e um passo a passo de 17 seções que reproduz o protótipo tela por tela (permissões, camada de dados, controller, visualizador, editor, armadilhas, evoluções). O tema do Folio do NFC Lab está em `DeviceHub/docs/prototypes/folio/`.
- Falta: criar o projeto Flutter seguindo o guia e testar em celular real (o emulador quase não tem fotos). Não há `DOCUMENTACAO.md` nem arquitetura separada; o guia faz esse papel.
- Como será feito: **desenvolvido junto com o Claude**. O guia passo a passo serve de roteiro para as sessões.
- Triagem: o guia é curto e reproduz o protótipo tela por tela; basta uma leitura rápida antes de começar para cortar o que não for essencial.

## 2. Treino Livre

Protótipo de acompanhamento de treino sem rotina fixa, com Estatísticas, Perfil, lista de treinos e exercícios.

- Já existe: só [prototipo-treino-livre.html](fila/gym/prototipo-treino-livre.html) (~1.100 linhas). Sem documentação, sem Stitch, sem arquitetura.
- Decisão: produto próprio, **sem NFC**, para quem treina numa academia que não tem aplicativo ou cujo aplicativo é ruim. O GymTag é o produto para academias com NFC nos equipamentos; ele reaproveita o núcleo do Treino Livre (registro de séries, histórico, evolução) e acrescenta NFC, BLE e impressora.
- Falta: **triagem do protótipo** e MVP em uma página; depois DOCUMENTACAO, Stitch e arquitetura (modelo de dados já pensando no que o GymTag herda), e então a implementação em Flutter + Hive.
- Por que aqui: valida o núcleo de registro e evolução sem a parte de hardware, e ensina a persistência offline que o GymTag e o app de campo da Vistoria também usam.

## 3. GymTag (com as calculadoras do FitCalc)

App de academia: tag NFC em cada máquina, divisões de treino (A, AB, ABC, ABCD) em rotação, registro de séries com esforço percebido e sugestão de carga, evolução, monitor cardíaco BLE, comprovante do treino na impressora térmica e calculadoras de saúde.

- Já existe:
  - [gymtag.html](fila/gymtag/gymtag.html): protótipo único (estilo Orchid) com Início, Treinos (fichas da academia + divisões próprias, vínculo exercício ↔ máquina), NFC (série prevista, sugestão de carga, esforço, anotação), resumo + comprovante do treino, Evolução (volume, frequência, carga por máquina, composição corporal, histórico), Perfil, Calculadoras e Dispositivos BLE.
  - **Calculadoras** (Perfil › Calculadoras), portadas do FitCalc: avaliação física, FC e zonas (Tanaka + Karvonen), gasto calórico, consumo calórico, velocidade/pace e conversor. Os campos vêm preenchidos com os dados do aluno, e os resultados alimentam o app: zonas de FC, avaliações na Evolução, kcal no resumo e no comprovante, meta diária no Perfil.
  - [fit_calculator_DOCUMENTACAO.md](fila/gymtag/fit_calculator_DOCUMENTACAO.md): documentação do FitCalc original (fórmulas, faixas e validações). Os HTMLs foram removidos; as calculadoras vivem no `gymtag.html`.
  - [STITCH-PROMPTS.md](fila/gymtag/STITCH-PROMPTS.md): design system + 12 prompts de tela gerados a partir do protótipo.
  - [gymtag.md](fila/gymtag/gymtag.md): doc técnico do conceito original.
- Falta: **triagem do protótipo** (ele junta muita coisa: divisões, esforço, calculadoras, comprovante) e reescrever o [gymtag.md](fila/gymtag/gymtag.md) com o recorte do MVP. Depois, implementar portando os services do DeviceHub (NFC, BLE, impressora) e herdando o núcleo do Treino Livre.
- Depende de: NFC Lab (concluído, em `C:/Projetos/mine/DeviceHub`) e do núcleo do item 2.
- Por que aqui: conceito diferenciado (não é "mais um clone") e dá para mostrar funcionando fisicamente numa entrevista. Sugestão de corte: calculadoras de saúde podem ficar como evolução.

## 4. Vistoria de Imóveis (Patologia das Construções)

Plataforma única para uma consultoria de patologia das construções: app de campo com modo offline, painel administrativo, portal do cliente e landing page. **Tem cliente real**: uma engenheira civil abrindo a empresa com uma sócia e uma arquiteta, uso interno do negócio (revenda fora do escopo atual).

- Já existe:
  - [escopo-plataforma.md](fila/vistoria/escopo-plataforma.md) (30/10/2026): contexto, perfis de acesso (sócia, engenheira, arquiteta, comercial, marketing, cliente), módulos por parte do sistema e entrega em três fases a partir de um MVP centrado na vistoria e no laudo.
  - [ARQUITETURA.md](fila/vistoria/ARQUITETURA.md): reescrita em 30/10/2026 a partir do protótipo e do escopo. Stack Supabase + Flutter + React, modelagem do banco, regras de negócio validadas, sync offline do app de campo e roteiro de 13 sprints em 3 fases.
  - [PESQUISA.md](fila/vistoria/PESQUISA.md) (11 concorrentes, hoje referência para o app de campo) e [REFERENCIAS-WEB.md](fila/vistoria/REFERENCIAS-WEB.md) (16 sites de referência para o site institucional).
  - [prototipo/](fila/vistoria/prototipo/): site, portal do cliente e painel da equipe funcionando juntos (fluxo do pedido ao pagamento), com a identidade da Fidelix & Cavalcante.
- Falta: o **app de campo** (o protótipo antigo foi removido) e o que o protótipo simula: PDF real do laudo, assinatura digital, Pix, login. Pendências de produto na [ARQUITETURA.md](fila/vistoria/ARQUITETURA.md#pendências-de-produto): nome definitivo, modelo de laudo, provedor de cobrança e assinatura, prazos. Stitch só se for desenhar o app de campo.
- Como será feito: desenvolvimento junto com o Claude, conforme o [escopo-plataforma.md](fila/vistoria/escopo-plataforma.md).
- Escopo recomendado: **só a Fase 1** (vistoria e laudo). Portal do cliente, pagamento e site institucional ficam para depois, mesmo que o protótipo já os simule.
- **Ação imediata, em paralelo ao Folio:** marcar a reunião com a cliente para fechar as pendências de produto. É o único item da fila que depende de uma pessoa de fora, e a espera não custa nada se começar já.
- Por que aqui: é o projeto de maior valor real e o que mais prova de uma vez (offline, sync, PDF, multiusuário), mas é grande. Os itens 2 e 3 treinam o que o app de campo exige. **Se a cliente tiver prazo, ele sobe para o 2º lugar.**

## 5. Contador de Jogos

Placar de jogos de tabuleiro: Flutter + Hive, 100% offline (sem backend).

- Já existe: [ARQUITETURA.md](fila/contador-jogos/ARQUITETURA.md) (4 sprints), [DOCUMENTACAO.md](fila/contador-jogos/DOCUMENTACAO.md) + prompts do Stitch em [stitch_prompts_game_counter_v2_per_game.md](fila/contador-jogos/stitch_prompts_game_counter_v2_per_game.md).
- Falta: gerar as telas e implementar. O protótipo HTML antigo não existe mais no repo.
- Por que aqui: escopo deliberadamente pequeno (sem API, sem auth, sem storage remoto); 4 sprints é o caminho mais curto até um app Flutter "pronto", bom depois de um projeto grande.

## 6. Utilitários web (páginas únicas)

Três ferramentas em HTML/CSS/JS puros, offline e sem build. Já funcionam; o trabalho é polir, publicar (ex.: GitHub Pages) e listar no Nexus Core.

| Projeto | O que é | Já existe |
|---|---|---|
| AutoFin | Simulador de financiamento de carro: Price/SAC, IOF, CET, comparação de carros, conferência da parcela do vendedor | [carro_financiamento_facil.html](fila/carro_financiamento/carro_financiamento_facil.html) + [documentação](fila/carro_financiamento/carro_financiamento-DOCUMENTACAO.md) |
| Santo, Novela, Literatura | Sugestor de nomes de bebê pela data de nascimento (santo do dia, novelas, literatura) | [santo_novela_literatura.html](fila/santo_novela/santo_novela_literatura.html) + [documentação](fila/santo_novela/DOCUMENTACAO.md) |
| Progride | Desafios de treino em casa (flexões, barra, agachamento, abdominal, corrida 40 min, alongamento): teste inicial, plano progressivo por semana, timer de séries/descanso, progresso salvo no navegador. Estilo Orchid | [site.html](fila/progride/site.html) (versão web, menu com submenus) + [index.html](fila/progride/index.html) (versão app); as duas compartilham os dados |

- Falta: corrigir as inconsistências listadas em cada documentação e publicar. O Progride ainda não tem `DOCUMENTACAO.md` e não foi testado num navegador real.
- Triagem: o Progride sobrepõe o Treino Livre (treino em casa); decidir se continua separado ou se vira uma evolução dele.
- Por que aqui: é o caminho mais curto de todo o backlog até "no ar", mas cada página pesa pouco no portfólio. Publicar o AutoFin primeiro; ele é o mais útil para qualquer pessoa.

## 7. Nexus Core

Portfólio pessoal: a vitrine que apresenta os outros projetos conforme ficam prontos.

- Já existe: protótipo HTML navegável em [nexus-core.html](fila/nexus-core/nexus-core.html), [DOCUMENTACAO.md](fila/nexus-core/DOCUMENTACAO.md), levantamento em [ESTADO-ATUAL.md](fila/nexus-core/ESTADO-ATUAL.md), [prompts do Stitch](fila/nexus-core/nexus-core-stitch-prompts.md) e o `DESIGN_GUIDELINES.md` (no repositório `Visual-Reskin-Proposal-layout`, fora deste repo). O app Flutter `nexus_core` ainda é boilerplate.
- Falta: será refeito do zero. [PROPOSTA-ROADMAP.md](fila/nexus-core/PROPOSTA-ROADMAP.md) fica como referência histórica, não como plano vigente.
- Por que aqui: faz sentido quando já existem Folio, Treino Livre, GymTag, a Fase 1 da Vistoria, o Contador e os utilitários para listar. Antes disso, a vitrine ficaria vazia.

## 8. Estante (rastreador de leitura)

App (Flutter, com versão web) que une a comunidade e a estante completa do Skoob com a interface limpa e o foco em progresso do Oku. Princípios: registro de leitura em 2 toques, offline-first, social opcional, sem anúncios.

- Já existe: [DOCUMENTACAO.md](fila/estante/DOCUMENTACAO.md) (visão, personas, MVP, regras de negócio), [PESQUISA-MERCADO.md](fila/estante/PESQUISA-MERCADO.md), [STITCH-PROMPT.md](fila/estante/STITCH-PROMPT.md) e o protótipo [prototipo-estante.html](fila/estante/prototipo-estante.html) (mobile e web). Funciona com 5 estados de leitura, busca por título/autor/ISBN com scanner por câmera, progresso e cronômetro, prateleiras, empréstimos com prazo e releitura.
- Falta: arquitetura (modelo de dados, sync, escolha de backend para a camada social) e implementação. A documentação ainda não fecha o stack.
- Escopo recomendado: MVP **offline, sem camada social**. Empréstimos e releitura entram como evolução se sobrar fôlego.
- Por que aqui: documentação e pesquisa são as melhores do backlog, mas a camada social é cara e não diferencia o MVP.

## 9. Imaji (café)

App de pedidos de café na mesa + dashboard da gerência.

- Já existe: [imaji-customer-app.html](fila/cafe/imaji-customer-app.html) + [imaji-dashboard.html](fila/cafe/imaji-dashboard.html) + [DOCUMENTACAO.md](fila/cafe/DOCUMENTACAO.md).
- Falta: documento de arquitetura (usar [TEMPLATE.md](TEMPLATE.md)); hoje os dois HTMLs não se comunicam. Precisa de um backend com tempo real (pedido na mesa aparece no painel).
- Por que aqui: domínio simples, mas é um produto de dois lados com backend; só compensa depois dos apps offline.

## 10. Instagram Clone

Rede social completa: Flutter + Go, feed, stories, direct (WebSocket), notificações.

- Já existe: [ARQUITETURA.md](fila/instagram-clone-docs/ARQUITETURA.md) (9 sprints), [DOCUMENTACAO.md](fila/instagram-clone-docs/DOCUMENTACAO.md) + UI "Vibrant Social System" no [Stitch](fila/instagram-clone-docs/STITCH.md) (26 telas).
- Por que aqui: o que mais demonstra sistema real (auth, tempo real, storage de mídia), mas é o de maior escopo entre os Flutter e o de menor diferenciação. Se for feito, cortar para feed, perfil e direct.

## 11. Escola de Música — Geração Sonora (app do aluno) + Music School Admin (painel)

Os dois lados do mesmo produto: o app mobile do aluno e o painel administrativo da escola.

- Já existe:
  - **App do aluno:** [geracao-sonora-prototipo.html](fila/geracaosonora/geracao-sonora-prototipo.html) (17 telas: agenda, notificações, materiais, perfil), [DOCUMENTACAO.md](fila/geracaosonora/DOCUMENTACAO.md) + [prompts do Stitch](fila/geracaosonora/geracao-sonora-stitch-prompts.md) (design "Sonora Aurora").
  - **Painel:** [ARQUITETURA.md](fila/music-school-admin/ARQUITETURA.md) (Next.js + NestJS + PostgreSQL, RBAC admin/instrutor/aluno/responsável, 11 sprints, 14 tabelas), [DOCUMENTACAO.md](fila/music-school-admin/DOCUMENTACAO.md) + [STITCH.md](fila/music-school-admin/STITCH.md) (design "Melodic Enterprise").
- Falta: unificar os dois. O painel já prevê o papel `student`/`guardian` e uma versão mobile mínima via PWA; decidir se o app do aluno é esse PWA ou um app Flutter consumindo a API do NestJS, e alinhar os dois design systems (hoje são diferentes).
- Por que aqui: maior escopo de backend do backlog e stack ainda não usada (Next.js/NestJS). Se for feito, começar só pelo painel com PWA.

## 12. Anagennisi

Redesign (2018 → 2026) e expansão do app de uma comunidade de igreja: eventos, doações, pedidos de oração, grupos, sermões, devocional, check-in por QR.

- Já existe: só os prompts do Stitch em [STITCH-PROMPTS.md](fila/Anagennesi/STITCH-PROMPTS.md) e a [DOCUMENTACAO.md](fila/Anagennesi/DOCUMENTACAO.md). Sem telas geradas nem código.
- Falta: gerar as telas, escrever a arquitetura e definir o backend.
- Por que aqui: ainda é só especificação de design, sem arquitetura. Antes de subir na fila, confirmar se há uma comunidade real esperando o app, como no caso da Vistoria.

## 13. Um Micro-SaaS (só depois de tudo acima)

Escolher **apenas um** de [ideias/02-saas/catalogo.md](ideias/02-saas/catalogo.md) para provar que consegue lançar algo do zero ao ar.

- Sugestão: "Gerador de README", o MVP mais rápido da lista (3-5 dias).
- Não atacar as 10 ideias nem os produtos de [ideias/02-saas/produtos-offline-first.md](ideias/02-saas/produtos-offline-first.md): são material de estudo, não backlog.

---

## Concluído

| Item | Onde |
|---|---|
| NFC Lab (DeviceHub) | `C:/Projetos/mine/DeviceHub`: app Flutter com NFC, BLE/ESP32, backend e impressora térmica; guias, protótipos e temas em `docs/` lá. Seus services são a base do GymTag |

## Deixado para trás por ora

| Item | Motivo |
|---|---|
| Beatspan | v1 concluída e lançada. A próxima rodada é expansão de produto (ver [_pausados/beatspan/ROADMAP_PROXIMAS_VERSOES.md](_pausados/beatspan/ROADMAP_PROXIMAS_VERSOES.md)), não "terminar o que falta" |
| ERP/CRM Node.js | Guia de padrões genérico, sem identidade de produto própria ([ideias/03-arquitetura/erp-crm-nodejs.md](ideias/03-arquitetura/erp-crm-nodejs.md)) |
| Trilha de apps Flutter (1-15) | Pré-requisito de prática, roda em paralelo, não é projeto principal ([ideias/01-estudo/trilha-flutter.md](ideias/01-estudo/trilha-flutter.md)) |
