# Ordem de Projetos — Foco em Portfólio/Emprego

> Critério (reavaliado): NFC Lab (DeviceHub) vai primeiro por ser o laboratório técnico que valida os services (NFC, BLE, backend, impressora) reaproveitados diretamente no GymTag — atacar os dois em sequência evita retrabalho. Nexus Core desceu na fila porque será refeito do zero, então deixou de ser "quase pronto". Depois disso, fechar os protótipos visuais próximos da conclusão, e só então atacar os projetos de maior escopo ainda no papel. Beatspan (único item com código de produção rodando) já teve sua v1 lançada e saiu deste backlog — ver seção "Deixado para trás por ora".

---

## 1. NFC Lab (DeviceHub)

App Flutter para explorar NFC (leitura/escrita NDEF) + BLE com ESP32 + consulta a backend + impressão térmica, organizado em 8 níveis progressivos de funcionalidade.

- Já existe: código Flutter real em `DeviceHub/` (fora deste repo, em `C:\Projetos\mine\DeviceHub`) com **Nível 2/8 implementado** (leitura/escrita de tags NFC: texto, URL, JSON, Wi-Fi) + arquitetura completa documentada em [arquitetura_flutter_nfc_lab.md](nfc/arquitetura_flutter_nfc_lab.md) (design system tokenizado: temas, cores, tipografia, componentes) + guia técnico dos 8 níveis em [ESP32_Flutter_NFC_Guia_Completo.md](nfc/ESP32_Flutter_NFC_Guia_Completo.md) + design system próprio "X-System" (storybook em HTML)
- Falta: níveis 3-8 (Actions/JSON parser, Histórico via Hive, BLE/ESP32, Backend/Supabase, Impressora térmica, Platform Channel nativo) — dependências já estão no `pubspec.yaml` (`flutter_blue_plus`, `hive`, `go_router`, `get_it`) mas ainda não usadas no código; aplicar o design system tokenizado dos docs (hoje o app usa um `ColorManager` simples); resolver inconsistência de formato de payload da tag entre as seções do guia (ver [nivel4-backend.md](nfc/nivel4-backend.md))
- Por quê primeiro: é o mesmo desenho técnico do GymTag — mesmo formato de payload NFC (`{type: "equipment", id}`), mesmo BLE (`flutter_blue_plus`) para monitor cardíaco, mesmo Hive para histórico, mesma impressora térmica BT. Cada nível implementado aqui (services de NFC, BLE, backend, impressora) é trabalho que se porta direto para os módulos equivalentes do GymTag, então vale atacar antes para não retrabalhar depois.

## 2. GymTag

App de academia com tag NFC por máquina + monitor cardíaco BLE + comprovante via impressora térmica.

- Já existe: [gymtag.md](gymtag/gymtag.md) (doc técnico completo) + [gymtag.html](gymtag/gymtag.html) (protótipo de tela)
- Depende de: NFC Lab (DeviceHub) — os services de NFC/BLE/impressora validados lá são portados para a arquitetura de features do GymTag.
- Por quê aqui: conceito diferenciado (não é "mais um clone"), algo que dá pra mostrar funcionando fisicamente numa entrevista. Escopo pequeno o bastante para terminar, principalmente depois que a base técnica já estiver validada no DeviceHub.

## 3. Nexus Core

Portfólio pessoal — a vitrine que vai apresentar os outros projetos deste backlog conforme forem ficando prontos.

- Já existe: design 100% definido (`DESIGN_GUIDELINES.md`) e protótipo HTML completo e navegável (Home + Login + Dashboard admin) em [nexus-core/nexus-core.html](nexus-core/nexus-core.html). O app Flutter em si (`nexus_core`) ainda é boilerplate puro.
- Falta: será refeito do zero (design/protótipo atuais não serão reaproveitados como estão) — ver [nexus-core/PROPOSTA-ROADMAP.md](nexus-core/PROPOSTA-ROADMAP.md) como referência histórica, não como plano vigente.
- Por quê desceu: deixou de ser "só executar o que já está pronto" — como vai ser refeito, perde a vantagem de velocidade que o colocava em primeiro lugar.

## 4. Imaji (café)

App de pedidos de café — tela do cliente + dashboard.

- Já existe: [imaji-customer-app.html](cafe/imaji-customer-app.html) + [imaji-dashboard.html](cafe/imaji-dashboard.html)
- Falta: documentação de arquitetura (usar [TEMPLATE.md](TEMPLATE.md) para gerar)
- Por quê aqui: telas já prontas, domínio simples, bom para fechar mais um projeto completo rápido.

## 5. Contador de Jogos

App de placar/contador de pontos para jogos de tabuleiro — Flutter + Hive, 100% offline (sem backend).

- Já existe: [ARQUITETURA.md](contador-jogos/ARQUITETURA.md) (doc técnico completo, 4 sprints) + [STITCH.md](contador-jogos/STITCH.md) (19 telas geradas no Google Stitch, design "Tabletop Chronical") + protótipo antigo em [proto/contador-jogos.html](proto/contador-jogos.html)
- Por quê aqui: escopo deliberadamente pequeno (sem API, sem auth, sem storage remoto) — 4 sprints é o caminho mais curto até "pronto" de todo o backlog. Doc e design já prontos, falta só implementar.

## 6. Instagram Clone

Rede social completa — Flutter + Golang, feed, stories, direct (WebSocket), notificações.

- Já existe: [ARQUITETURA.md](instagram-clone-docs/ARQUITETURA.md) — doc completíssimo, 9 sprints prontas, prompt de UI já alinhado com o design "Vibrant Social System" gerado no [Stitch](instagram-clone-docs/STITCH.md)
- Por quê aqui entre os principais: maior escopo, mas é o que mais demonstra competência de sistema real (auth, tempo real, storage de mídia) para recrutador. Só vale a pena depois dos anteriores, que têm caminho mais curto até "pronto".

## 7. Music School Admin

Dashboard administrativo para escola de música — Next.js + NestJS + PostgreSQL, RBAC (admin/instrutor/aluno/responsável), matrículas, turmas, pagamentos, presença, notificações em tempo real.

- Já existe: [ARQUITETURA.md](music-school-admin/ARQUITETURA.md) (doc técnico completo, 11 sprints, schema com 14 tabelas) + [STITCH.md](music-school-admin/STITCH.md) (design "Melodic Enterprise" já gerado no Stitch)
- Por quê por último: maior escopo de todo o backlog (RBAC multi-papel, tempo real, domínio administrativo denso) e stack ainda não usada em nenhum outro projeto (Next.js/NestJS em vez de Flutter/Go) — exige mais tempo de rampa. Só vale a pena atacar depois que os projetos com stack já dominada (Flutter) estiverem fechados.

## 8. Vistoria de Imóveis

Plataforma de vistoria de imóveis: app Flutter offline para o vistoriador, painel administrativo (clientes, vistorias, cobranças), portal do cliente para conferir e assinar o laudo, e landing page. Flutter + Go + PostgreSQL + Next.js.

- Já existe: [PESQUISA.md](vistoria/PESQUISA.md) (11 concorrentes com preços, Pleno como líder) + [ARQUITETURA.md](vistoria/ARQUITETURA.md) (stack, sync offline, modelo de dados, 12 sprints) + [prototipo.html](vistoria/prototipo.html) (landing, painel e portal) + [prototipo-app.html](vistoria/prototipo-app.html) (app do vistoriador, 15 telas)
- Falta: escopo ainda amadurecendo — nome, paleta oficial, modelo de cobrança e o que é "site web" (ver "Pendências de produto" no ARQUITETURA.md). Stitch só depois disso.
- Por quê aqui: é produto comercial, não só portfólio, mas o escopo ainda não está fechado. Posição provisória.

## 9. Um Micro-SaaS (só depois de tudo acima)

Escolher **apenas um** de [ideias/saas.md](ideias/saas.md) para provar que consegue lançar algo do zero ao ar.

- Sugestão: "Gerador de README" — MVP mais rápido da lista (3-5 dias)
- Não atacar as 10 ideias nem os 4 produtos de [ideias/offline-first.md](ideias/offline-first.md) — são material de estudo, não backlog.

---

## Deixado para trás por ora

| Item | Motivo |
|---|---|
| Beatspan | v1 já concluída e lançada — próxima rodada é expansão de produto (ver [beatspan/ROADMAP_PROXIMAS_VERSOES.md](beatspan/ROADMAP_PROXIMAS_VERSOES.md)), não faz mais parte deste backlog de "terminar o que falta" |
| ERP/CRM Node.js | Guia de padrões genérico, sem identidade de produto própria |
| Trilha de apps Flutter (1-15) | Pré-requisito de prática, roda em paralelo, não é projeto principal |
