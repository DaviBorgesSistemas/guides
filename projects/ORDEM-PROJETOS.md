# Ordem de Projetos — Foco em Portfólio/Emprego

> **Estrutura das pastas:** todo projeto mora em [projects-docs/](projects-docs/) (documentação, protótipo, design e código). Não há mais `fila/` nem `_pausados/`: o status do projeto é a coluna **Status** da tabela abaixo (`fila`, `em andamento`, `pausado`, `concluído`). `ideias/` = banco de ideias e trilhas de estudo. Ao concluir ou pausar um projeto, só troque o status aqui.

## Como esta ordem foi montada

Revisão de 23/11/2026, **tratando cada item como se nada estivesse feito**. Os protótipos HTML nasceram de tempestades de ideias e quase nunca foram revisitados: contam como material de partida, não como especificação. Por isso:

- **Regra de triagem:** antes de implementar qualquer item, percorrer o protótipo tela por tela, marcar cada funcionalidade como *essencial / depois / cortar* e escrever o MVP em uma página. Só esse recorte é documentado e implementado; o resto vira lista de evoluções.
- **Critérios de ordem:** (1) valor de portfólio, isto é, quanto o projeto prova de habilidade; (2) cliente ou uso real; (3) o que um projeto ensina e o seguinte reaproveita; (4) esforço até "pronto"; (5) risco de ficar parado esperando decisão externa.
- **Vitrine só depois de ter o que mostrar:** o Nexus Core fica depois dos primeiros projetos prontos; uma vitrine vazia não ajuda e será refeita do zero de qualquer forma.

| # | Item | Status | Pastas | Por que nessa posição | Esforço |
|---|---|---|---|---|---|
| 1 | Evolift | fila | `projects-docs/evolift/` | Núcleo offline (Hive, registro, histórico, evolução) que o Tagfit e o app de campo da Vistoria reaproveitam | Médio |
| 2 | Tagfit (antes GymTag) | fila | `projects-docs/tagfit/` | O item mais diferenciado e demonstrável fisicamente (NFC + BLE + impressora). Os services do DeviceHub (NFC Lab concluído) estão frescos e já validados | Médio-grande |
| 3 | Vistoria de Imóveis | fila | `projects-docs/vistoria/` | Cliente real e o produto mais completo do backlog. Só a Fase 1 (vistoria e laudo). O que se aprende nos itens 1 e 2 (offline, câmera, sync) é o que o app de campo exige | Grande |
| 4 | Meeplar (antes Contador de Jogos) | fila | `projects-docs/meeplar/` | Vitória rápida: 4 sprints, 100% offline, sem backend. Bom para respirar entre dois projetos grandes | Pequeno |
| 5 | Utilitários web | fila | `projects-docs/utilitarios/` | Caminho mais curto até "no ar", mas pouco peso individual para portfólio. Publicar o AutoFin primeiro | Pequeno |
| 6 | Nexus Core | fila | `projects-docs/nexus-core/` | A vitrine entra agora, com 5 ou mais itens para listar. Será refeito do zero | Médio |
| 7 | Estante | fila | `projects-docs/estante/` | Boa especificação, mas a parte social é cara. Fazer o MVP offline e deixar a camada social como evolução | Médio-grande |
| 8 | Imaji (café) | fila | `projects-docs/cafe/` | Domínio simples e tempo real (pedido na mesa → painel) é um bom demo, mas precisa de backend | Médio |
| 9 | Instagram Clone | fila | `projects-docs/instagram-clone-docs/` | Grande escopo e pouca diferenciação ("mais um clone"). Só vale pelo tempo real e pelo storage de mídia | Muito grande |
| 10 | Escola de Música | fila | `projects-docs/geracaosonora/` + `projects-docs/music-school-admin/` | Dois produtos e uma stack nova (Next.js + NestJS). Antes, decidir o escopo: só o painel, ou o painel com PWA | Muito grande |
| 11 | Anagennisi | fila | `projects-docs/Anagennesi/` | Só prompts de design, sem arquitetura nem backend definidos | Grande |
| 12 | Um Micro-SaaS | fila | [ideias/02-saas/catalogo.md](ideias/02-saas/catalogo.md) | Só depois de tudo acima | Pequeno |

**Fora da fila (status pausado):** [Beatspan](projects-docs/beatspan/) (v1 lançada; v2 depois dos demais) e [Progride](projects-docs/progride/) (protótipo de desafios de treino em casa).

---

## 1. Evolift

Protótipo de acompanhamento de treino sem rotina fixa, com Estatísticas, Perfil, lista de treinos e exercícios.

- Já existe: [prototipo-treino-livre.html](projects-docs/evolift/prototipo/prototipo-treino-livre.html), [DOCUMENTACAO.md](projects-docs/evolift/DOCUMENTACAO.md) (triagem proposta, MVP, regras, modelo de dados e roteiro) e [STITCH-PROMPTS.md](projects-docs/evolift/STITCH-PROMPTS.md).
- Decisão: produto próprio, **sem NFC**, para quem treina numa academia que não tem aplicativo ou cujo aplicativo é ruim. O Tagfit é o produto para academias com NFC nos equipamentos; ele reaproveita o núcleo do Evolift (registro de séries, histórico, evolução) e acrescenta NFC, BLE e impressora.
- Falta: revisar a triagem, gerar as telas no Stitch e implementar em Flutter + Hive.
- Por que aqui: valida o núcleo de registro e evolução sem a parte de hardware, e ensina a persistência offline que o Tagfit e o app de campo da Vistoria também usam.

## 2. Tagfit, antes GymTag (com as calculadoras do FitCalc)

App de academia: tag NFC em cada máquina, divisões de treino (A, AB, ABC, ABCD) em rotação, registro de séries com esforço percebido e sugestão de carga, evolução, monitor cardíaco BLE, comprovante do treino na impressora térmica e calculadoras de saúde.

- Já existe:
  - [tagfit.html](projects-docs/tagfit/prototipo/tagfit.html): protótipo único (estilo Orchid) com Início, Treinos (fichas da academia + divisões próprias, vínculo exercício ↔ máquina), NFC (série prevista, sugestão de carga, esforço, anotação), resumo + comprovante do treino, Evolução (volume, frequência, carga por máquina, composição corporal, histórico), Perfil, Calculadoras e Dispositivos BLE.
  - **Calculadoras** (Perfil › Calculadoras), portadas do FitCalc: avaliação física, FC e zonas (Tanaka + Karvonen), gasto calórico, consumo calórico, velocidade/pace e conversor. Os campos vêm preenchidos com os dados do aluno, e os resultados alimentam o app: zonas de FC, avaliações na Evolução, kcal no resumo e no comprovante, meta diária no Perfil.
  - [FITCALC-FORMULAS.md](projects-docs/tagfit/FITCALC-FORMULAS.md): documentação do FitCalc original (fórmulas, faixas e validações). Os HTMLs foram removidos; as calculadoras vivem no `tagfit.html`.
  - [STITCH-PROMPTS.md](projects-docs/tagfit/STITCH-PROMPTS.md): design system + 12 prompts de tela gerados a partir do protótipo.
  - [DOCUMENTACAO.md](projects-docs/tagfit/DOCUMENTACAO.md): visão, triagem proposta, MVP, regras, modelo de dados e roteiro.
  - [ARQUITETURA.md](projects-docs/tagfit/ARQUITETURA.md): conceito da tag NFC, camadas, stack e hardware.
  - [logo e banner](projects-docs/tagfit/assets/banner.svg): identidade do app (T com arcos de sinal NFC).
- Falta: **revisar a triagem proposta** em [DOCUMENTACAO.md](projects-docs/tagfit/DOCUMENTACAO.md), gerar as telas no Stitch e implementar, portando os services do DeviceHub (NFC, BLE, impressora) e herdando o núcleo do Evolift.
- Depende de: NFC Lab (concluído, em `C:/Projetos/mine/DeviceHub`) e do núcleo do item 1.
- Por que aqui: conceito diferenciado (não é "mais um clone") e dá para mostrar funcionando fisicamente numa entrevista. Sugestão de corte: calculadoras de saúde podem ficar como evolução.

## 3. Vistoria de Imóveis (Patologia das Construções)

Plataforma única para uma consultoria de patologia das construções: app de campo com modo offline, painel administrativo, portal do cliente e landing page. **Tem cliente real**: uma engenheira civil abrindo a empresa com uma sócia e uma arquiteta, uso interno do negócio (revenda fora do escopo atual).

- Já existe:
  - [DOCUMENTACAO.md](projects-docs/vistoria/DOCUMENTACAO.md) (escopo de 30/10/2026, revisto em 07/12/2026): contexto, perfis de acesso (sócia, engenheira, arquiteta, comercial, marketing, cliente), módulos por parte do sistema e entrega em três fases a partir de um MVP centrado na vistoria e no laudo.
  - [ARQUITETURA.md](projects-docs/vistoria/ARQUITETURA.md): reescrita em 30/10/2026 a partir do protótipo e do escopo. Stack Supabase + Flutter + React, modelagem do banco, regras de negócio validadas, sync offline do app de campo e roteiro de 13 sprints em 3 fases.
  - [PESQUISA.md](projects-docs/vistoria/PESQUISA.md) (11 concorrentes, hoje referência para o app de campo) e [REFERENCIAS-WEB.md](projects-docs/vistoria/REFERENCIAS-WEB.md) (16 sites de referência para o site institucional).
  - [STITCH-PROMPTS.md](projects-docs/vistoria/STITCH-PROMPTS.md): design system e 7 prompts do app de campo, mais design system e 10 prompts da web (site, login, portal e as 7 telas do painel).
  - [prototipo/](projects-docs/vistoria/prototipo/): site, portal do cliente e painel da equipe funcionando juntos (fluxo do pedido ao pagamento), com a identidade da Fidelix & Cavalcante.
- Falta: o **app de campo** (o protótipo antigo foi removido) e o que o protótipo simula: PDF real do laudo, assinatura digital, Pix, login. Pendências de produto na [ARQUITETURA.md](projects-docs/vistoria/ARQUITETURA.md#pendências-de-produto): nome definitivo, modelo de laudo, provedor de cobrança e assinatura, prazos. Telas do app de campo ainda não geradas no Stitch.
- Como será feito: desenvolvimento junto com o Claude, conforme o [DOCUMENTACAO.md](projects-docs/vistoria/DOCUMENTACAO.md).
- Escopo recomendado: **só a Fase 1** (vistoria e laudo). Portal do cliente, pagamento e site institucional ficam para depois, mesmo que o protótipo já os simule.
- **Ação imediata, em paralelo ao Evolift:** marcar a reunião com a cliente para fechar as pendências de produto. É o único item da fila que depende de uma pessoa de fora, e a espera não custa nada se começar já.
- Por que aqui: é o projeto de maior valor real e o que mais prova de uma vez (offline, sync, PDF, multiusuário), mas é grande. Os itens 1 e 2 treinam o que o app de campo exige. **Se a cliente tiver prazo, ele sobe para o 1º lugar.**

## 4. Meeplar, antes Contador de Jogos

Placar de jogos de tabuleiro: Flutter + Hive, 100% offline (sem backend).

- Já existe: [DOCUMENTACAO.md](projects-docs/meeplar/DOCUMENTACAO.md) (visão, triagem proposta, identidade e temas por jogo), [ARQUITETURA.md](projects-docs/meeplar/ARQUITETURA.md) (4 sprints), [STITCH-PROMPTS.md](projects-docs/meeplar/STITCH-PROMPTS.md) (prompt mestre, ícone, galeria de temas e uma tela por prompt) e o [logo e banner](projects-docs/meeplar/assets/banner.svg): um meeple com marcas de contagem, que troca de cor em cada jogo.
- Falta: gerar as telas e implementar. O protótipo HTML antigo não existe mais no repo.
- Por que aqui: escopo deliberadamente pequeno (sem API, sem auth, sem storage remoto); 4 sprints é o caminho mais curto até um app Flutter "pronto", bom depois de um projeto grande.

## 5. Utilitários web (um site, várias ferramentas)

Ferramentas pequenas num só site, em HTML/CSS/JS puros, sem build e sem backend. Protótipo em [utilitarios/index.html](projects-docs/utilitarios/index.html).

| Ferramenta | O que faz | Estado |
|---|---|---|
| AutoFin | Price/SAC, IOF, CET e comparação de carros ([documentação](projects-docs/utilitarios/autofin/carro_financiamento-DOCUMENTACAO.md)) | Já funcionava |
| Santo, Novela, Literatura | Nomes de bebê pela data de nascimento ([documentação](projects-docs/utilitarios/santo-novela/DOCUMENTACAO.md)) | Já funcionava |
| Álcool ou gasolina | Compara pelo consumo do carro ou pela regra dos 70% | Protótipo |
| À vista ou parcelado | Juro embutido e valor das parcelas hoje | Protótipo |
| Rachar a conta | Divisão por item, com 10% de serviço | Protótipo |

- Falta: testar no celular, corrigir as inconsistências das duas documentações, unificar o visual do AutoFin e do Santo/Novela e publicar.
- Ideias para depois: financiamento de imóvel, juros compostos, custo de viagem, conversor de unidades, dias entre datas, sorteador e amigo secreto, material de obra, salário/férias/rescisão (exigem atualizar tabelas).
- Por que aqui: é o caminho mais curto até "no ar", e um site único pesa mais no portfólio do que páginas soltas.

---

## 6. Nexus Core

Portfólio pessoal: a vitrine que apresenta os outros projetos conforme ficam prontos.

- Já existe: protótipo HTML navegável em [nexus-core.html](projects-docs/nexus-core/nexus-core.html), [DOCUMENTACAO.md](projects-docs/nexus-core/DOCUMENTACAO.md), levantamento em [ESTADO-ATUAL.md](projects-docs/nexus-core/ESTADO-ATUAL.md), [prompts do Stitch](projects-docs/nexus-core/STITCH-PROMPTS.md) e o `DESIGN_GUIDELINES.md` (no repositório `Visual-Reskin-Proposal-layout`, fora deste repo). O app Flutter `nexus_core` ainda é boilerplate.
- Falta: será refeito do zero. [ROADMAP.md](projects-docs/nexus-core/ROADMAP.md) fica como referência histórica, não como plano vigente.
- Por que aqui: faz sentido quando já existem Folio, Evolift, Tagfit, a Fase 1 da Vistoria, o Contador e os utilitários para listar. Antes disso, a vitrine ficaria vazia.

## 7. Estante (rastreador de leitura)

App (Flutter, com versão web) que une a comunidade e a estante completa do Skoob com a interface limpa e o foco em progresso do Oku. Princípios: registro de leitura em 2 toques, offline-first, social opcional, sem anúncios.

- Já existe: [DOCUMENTACAO.md](projects-docs/estante/DOCUMENTACAO.md) (visão, personas, MVP, regras de negócio), [PESQUISA-MERCADO.md](projects-docs/estante/PESQUISA-MERCADO.md), [STITCH-PROMPTS.md](projects-docs/estante/STITCH-PROMPTS.md) e o protótipo [prototipo-estante.html](projects-docs/estante/prototipo-estante.html) (mobile e web). Funciona com 5 estados de leitura, busca por título/autor/ISBN com scanner por câmera, progresso e cronômetro, prateleiras, empréstimos com prazo e releitura.
- Falta: arquitetura (modelo de dados, sync, escolha de backend para a camada social) e implementação. A documentação ainda não fecha o stack.
- Escopo recomendado: MVP **offline, sem camada social**. Empréstimos e releitura entram como evolução se sobrar fôlego.
- Por que aqui: documentação e pesquisa são as melhores do backlog, mas a camada social é cara e não diferencia o MVP.

## 8. Imaji (café)

App de pedidos de café na mesa + dashboard da gerência.

- Já existe: [imaji-customer-app.html](projects-docs/cafe/imaji-customer-app.html) + [imaji-dashboard.html](projects-docs/cafe/imaji-dashboard.html) + [DOCUMENTACAO.md](projects-docs/cafe/DOCUMENTACAO.md).
- Falta: documento de arquitetura (usar [TEMPLATE.md](TEMPLATE.md)); hoje os dois HTMLs não se comunicam. Precisa de um backend com tempo real (pedido na mesa aparece no painel).
- Por que aqui: domínio simples, mas é um produto de dois lados com backend; só compensa depois dos apps offline.

## 9. Instagram Clone

Rede social completa: Flutter + Go, feed, stories, direct (WebSocket), notificações.

- Já existe: [ARQUITETURA.md](projects-docs/instagram-clone-docs/ARQUITETURA.md) (9 sprints), [DOCUMENTACAO.md](projects-docs/instagram-clone-docs/DOCUMENTACAO.md) + UI "Vibrant Social System" no [Stitch](projects-docs/instagram-clone-docs/STITCH-PROMPTS.md) (26 telas).
- Por que aqui: o que mais demonstra sistema real (auth, tempo real, storage de mídia), mas é o de maior escopo entre os Flutter e o de menor diferenciação. Se for feito, cortar para feed, perfil e direct.

## 10. Escola de Música — Geração Sonora (app do aluno) + Music School Admin (painel)

Os dois lados do mesmo produto: o app mobile do aluno e o painel administrativo da escola.

- Já existe:
  - **App do aluno:** [geracao-sonora-prototipo.html](projects-docs/geracaosonora/geracao-sonora-prototipo.html) (17 telas: agenda, notificações, materiais, perfil), [DOCUMENTACAO.md](projects-docs/geracaosonora/DOCUMENTACAO.md) + [prompts do Stitch](projects-docs/geracaosonora/STITCH-PROMPTS.md) (design "Sonora Aurora").
  - **Painel:** [ARQUITETURA.md](projects-docs/music-school-admin/ARQUITETURA.md) (Next.js + NestJS + PostgreSQL, RBAC admin/instrutor/aluno/responsável, 11 sprints, 14 tabelas), [DOCUMENTACAO.md](projects-docs/music-school-admin/DOCUMENTACAO.md) + [STITCH.md](projects-docs/music-school-admin/STITCH-PROMPTS.md) (design "Melodic Enterprise").
- Falta: unificar os dois. O painel já prevê o papel `student`/`guardian` e uma versão mobile mínima via PWA; decidir se o app do aluno é esse PWA ou um app Flutter consumindo a API do NestJS, e alinhar os dois design systems (hoje são diferentes).
- Por que aqui: maior escopo de backend do backlog e stack ainda não usada (Next.js/NestJS). Se for feito, começar só pelo painel com PWA.

## 11. Anagennisi

Redesign (2018 → 2026) e expansão do app de uma comunidade de igreja: eventos, doações, pedidos de oração, grupos, sermões, devocional, check-in por QR.

- Já existe: só os prompts do Stitch em [STITCH-PROMPTS.md](projects-docs/Anagennesi/STITCH-PROMPTS.md) e a [DOCUMENTACAO.md](projects-docs/Anagennesi/DOCUMENTACAO.md). Sem telas geradas nem código.
- Falta: gerar as telas, escrever a arquitetura e definir o backend.
- Por que aqui: ainda é só especificação de design, sem arquitetura. Antes de subir na fila, confirmar se há uma comunidade real esperando o app, como no caso da Vistoria.

## 12. Um Micro-SaaS (só depois de tudo acima)

Escolher **apenas um** de [ideias/02-saas/catalogo.md](ideias/02-saas/catalogo.md) para provar que consegue lançar algo do zero ao ar.

- Sugestão: "Gerador de README", o MVP mais rápido da lista (3-5 dias).
- Não atacar as 10 ideias nem os produtos de [ideias/02-saas/produtos-offline-first.md](ideias/02-saas/produtos-offline-first.md): são material de estudo, não backlog.

---

## Concluído

| Item | Onde |
|---|---|
| Folio | [github.com/DaviBorgesSistemas/folio](https://github.com/DaviBorgesSistemas/folio): galeria e gerenciador local de fotos e vídeos para Android (Flutter), com editor, lixeira e cofre; [documentação](projects-docs/folio/DOCUMENTACAO.md) aqui, tutoriais em `docs/` lá |
| NFC Lab (DeviceHub) | `C:/Projetos/mine/DeviceHub`: app Flutter com NFC, BLE/ESP32, backend e impressora térmica; guias, protótipos e temas em `docs/` lá. Seus services são a base do Tagfit |

## Deixado para trás por ora

| Item | Motivo |
|---|---|
| Beatspan | v1 concluída e lançada. A próxima rodada é expansão de produto (código em [github.com/DaviBorgesSistemas/Beatspan](https://github.com/DaviBorgesSistemas/Beatspan); ver o [roadmap](https://github.com/DaviBorgesSistemas/Beatspan/blob/HEAD/docs/ROADMAP_PROXIMAS_VERSOES.md)), não "terminar o que falta" |
| Progride | Desafios de treino em casa; talvez um dia. Em [projects-docs/progride/](projects-docs/progride/). Sem `DOCUMENTACAO.md` e não testado num navegador real; se voltar, avaliar se vira evolução do Evolift |
| ERP/CRM Node.js | Guia de padrões genérico, sem identidade de produto própria ([ideias/03-arquitetura/erp-crm-nodejs.md](ideias/03-arquitetura/erp-crm-nodejs.md)) |
| Trilha de apps Flutter (1-15) | Pré-requisito de prática, roda em paralelo, não é projeto principal ([ideias/01-estudo/trilha-flutter.md](ideias/01-estudo/trilha-flutter.md)) |
