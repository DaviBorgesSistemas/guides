# Ordem de Projetos — Foco em Portfólio/Emprego

> Critério (reavaliado): publicar primeiro a vitrine (portfólio), depois fechar os protótipos visuais próximos da conclusão, e só então atacar os projetos de maior escopo ainda no papel. Beatspan (único item com código de produção rodando) já teve sua v1 lançada e saiu deste backlog — ver seção "Deixado para trás por ora".

---

## 1. Nexus Core

Portfólio pessoal — a vitrine que vai apresentar os outros projetos deste backlog conforme forem ficando prontos.

- Já existe: design 100% definido (`DESIGN_GUIDELINES.md`) e protótipo HTML completo e navegável (Home + Login + Dashboard admin) em [nexus-core/nexus-core.html](nexus-core/nexus-core.html). O app Flutter em si (`nexus_core`) ainda é boilerplate puro.
- Falta: preencher conteúdo real (hoje é todo placeholder) e portar o protótipo para Flutter Web — ver [nexus-core/PROPOSTA-ROADMAP.md](nexus-core/PROPOSTA-ROADMAP.md).
- Por quê primeiro agora: Beatspan v1 já foi lançado (fora deste backlog, ver [beatspan/README.md](beatspan/README.md)), então a prioridade passa a ser ter a vitrine no ar para os próximos projetos. Como o design já está pronto, é majoritariamente execução, não decisão — rápido de tirar do papel.

## 2. GymTag

App de academia com tag NFC por máquina + monitor cardíaco BLE + comprovante via impressora térmica.

- Já existe: [gymtag.md](gymtag/gymtag.md) (doc técnico completo) + [gymtag.html](gymtag/gymtag.html) (protótipo de tela)
- Por quê aqui: conceito diferenciado (não é "mais um clone"), algo que dá pra mostrar funcionando fisicamente numa entrevista. Escopo pequeno o bastante para terminar.

## 3. Imaji (café)

App de pedidos de café — tela do cliente + dashboard.

- Já existe: [imaji-customer-app.html](cafe/imaji-customer-app.html) + [imaji-dashboard.html](cafe/imaji-dashboard.html)
- Falta: documentação de arquitetura (usar [TEMPLATE.md](TEMPLATE.md) para gerar)
- Por quê aqui: telas já prontas, domínio simples, bom para fechar mais um projeto completo rápido.

## 4. Contador de Jogos

App de placar/contador de pontos para jogos de tabuleiro — Flutter + Hive, 100% offline (sem backend).

- Já existe: [ARQUITETURA.md](contador-jogos/ARQUITETURA.md) (doc técnico completo, 4 sprints) + [STITCH.md](contador-jogos/STITCH.md) (19 telas geradas no Google Stitch, design "Tabletop Chronical") + protótipo antigo em [proto/contador-jogos.html](proto/contador-jogos.html)
- Por quê aqui: escopo deliberadamente pequeno (sem API, sem auth, sem storage remoto) — 4 sprints é o caminho mais curto até "pronto" de todo o backlog. Doc e design já prontos, falta só implementar.

## 5. Instagram Clone

Rede social completa — Flutter + Golang, feed, stories, direct (WebSocket), notificações.

- Já existe: [ARQUITETURA.md](instagram-clone-docs/ARQUITETURA.md) — doc completíssimo, 9 sprints prontas, prompt de UI já alinhado com o design "Vibrant Social System" gerado no [Stitch](instagram-clone-docs/STITCH.md)
- Por quê aqui entre os principais: maior escopo, mas é o que mais demonstra competência de sistema real (auth, tempo real, storage de mídia) para recrutador. Só vale a pena depois dos anteriores, que têm caminho mais curto até "pronto".

## 6. Music School Admin

Dashboard administrativo para escola de música — Next.js + NestJS + PostgreSQL, RBAC (admin/instrutor/aluno/responsável), matrículas, turmas, pagamentos, presença, notificações em tempo real.

- Já existe: [ARQUITETURA.md](music-school-admin/ARQUITETURA.md) (doc técnico completo, 11 sprints, schema com 14 tabelas) + [STITCH.md](music-school-admin/STITCH.md) (design "Melodic Enterprise" já gerado no Stitch)
- Por quê por último: maior escopo de todo o backlog (RBAC multi-papel, tempo real, domínio administrativo denso) e stack ainda não usada em nenhum outro projeto (Next.js/NestJS em vez de Flutter/Go) — exige mais tempo de rampa. Só vale a pena atacar depois que os projetos com stack já dominada (Flutter) estiverem fechados.

## 7. Kern (Central de Documentações)

Plataforma SaaS B2B multi-tenant de gestão documental e governança — Next.js + NestJS + PostgreSQL, RBAC (admin/equipe interna/gestor do cliente/cliente), fluxo de aprovação de documentos, versionamento, trilha de auditoria.

- Já existe: [ARQUITETURA.md](kern/ARQUITETURA.md) (doc técnico completo, 10 sprints, schema multi-tenant) + [PROPOSTA.md](kern/PROPOSTA.md) (proposta comercial) + protótipo completo de 17 telas gerado no Stitch (design "Kern" — cor primária `#002045`, Inter)
- Por quê aqui: mesma stack do Music School Admin (Next.js/NestJS), mas com proposta comercial pronta — pode ser atacado em paralelo ou priorizado se surgir interesse de cliente real, diferente dos demais itens que são portfólio pessoal.

## 8. Um Micro-SaaS (só depois de tudo acima)

Escolher **apenas um** de [ideias-saas.md](ideias-saas.md) para provar que consegue lançar algo do zero ao ar.

- Sugestão: "Gerador de README" — MVP mais rápido da lista (3-5 dias)
- Não atacar as 10 ideias nem os 4 produtos de [ideias-offline-first.md](ideias-offline-first.md) — são material de estudo, não backlog.

---

## Deixado para trás por ora

| Item | Motivo |
|---|---|
| Beatspan | v1 já concluída e lançada — próxima rodada é expansão de produto (ver [beatspan/ROADMAP_PROXIMAS_VERSOES.md](beatspan/ROADMAP_PROXIMAS_VERSOES.md)), não faz mais parte deste backlog de "terminar o que falta" |
| NFC Lab / ESP32 | Laboratório de hardware — ótimo para aprender, não é "produto" |
| ERP/CRM Node.js | Guia de padrões genérico, sem identidade de produto própria |
| Trilha de apps Flutter (1-15) | Pré-requisito de prática, roda em paralelo, não é projeto principal |
