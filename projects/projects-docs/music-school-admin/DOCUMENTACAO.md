# Music School Admin — painel de gestão da escola de música

![Music School Admin: painel da escola de música](assets/banner.svg)

| Ficha | |
|---|---|
| Estado | especificado |
| Atualizado em | 2026-12-10 |
| Plataforma | Web desktop-first, com PWA responsivo para instrutor, aluno e responsável |
| Stack | Next.js 14+ (React, TypeScript), NestJS com Fastify, PostgreSQL, Prisma, Redis e Socket.IO |
| Código | só o protótipo navegável em [prototipo/music-school-admin.html](prototipo/music-school-admin.html); o produto ainda não tem código (telas geradas no Google Stitch a partir do [STITCH-PROMPTS.md](STITCH-PROMPTS.md); ainda não exportadas para a pasta) |

> **Fonte:** a [ARQUITETURA.md](ARQUITETURA.md) (1.185 linhas, 5 partes: decisões, arquitetura, boas práticas, roteiro, prompt de UI) e o [STITCH-PROMPTS.md](STITCH-PROMPTS.md). Este arquivo é a porta de entrada; o detalhe técnico (schema SQL completo, rotas, Dockerfile, CI) mora na ARQUITETURA. É o lado administrativo do mesmo produto do app do aluno, o [Geração Sonora](../geracaosonora/DOCUMENTACAO.md). A triagem da seção 2 é **proposta**.

## 1. Visão

**Em uma frase:** a secretaria e a coordenação gerem alunos, turmas, matrículas, agenda, presença e mensalidades de uma escola de música num só painel.

**Problema e público:** a escola gere alunos (inclusive menores, com responsáveis), instrutores, turmas individuais e em grupo, cobranças e inadimplência, materiais, avaliações e recitais. O uso é majoritariamente em navegador de trabalho (até 8 h por dia pela secretaria), com carga moderada (dezenas a poucas centenas de usuários simultâneos) e dados sensíveis de menores (LGPD).

**Perfis de acesso:** `admin` (tudo), `instructor` (suas turmas, alunos e avaliações), `student` e `guardian` (dados próprios ou do dependente, quase só leitura).

**Princípios**

1. **TypeScript de ponta a ponta**, com DTOs e validação compartilháveis.
2. **Consistência transacional** em matrícula, turma e pagamento: PostgreSQL com ACID.
3. **Cada perfil vê só o seu**, verificado na camada de serviço, não só na tela.
4. **Tarefa pesada vai para fila**, nunca síncrona na requisição.

## 2. Escopo

Triagem **proposta**: a ARQUITETURA define 14 telas e 11 sprints, sem separar MVP.

| Funcionalidade | Triagem | Observação |
|---|---|---|
| Login, RBAC e recuperação de senha | essencial | Cadastro só por admin; sem auto-cadastro |
| Alunos, responsáveis e instrutores | essencial | Exclusão de aluno é lógica |
| Turmas (individual ou grupo) e matrículas | essencial | Núcleo do domínio |
| Agenda recorrente e presença | essencial | Falta definir a geração de sessões (seção 9) |
| Financeiro: cobrança mensal, marcar pago, inadimplência | essencial | Sem gateway de pagamento |
| Dashboard com KPIs | essencial | Alunos ativos, receita, inadimplência, turmas |
| Materiais didáticos e avaliações de progresso | depois | Upload por URL assinada (R2 ou S3) |
| Eventos e recitais | depois | Inscrição com capacidade |
| Notificações em tempo real | depois | Socket.IO com Redis |
| Portal do aluno e do responsável (PWA) | depois | "Versão reduzida", sem escopo claro |
| Repasse a instrutores (`hourly_rate`) | cortar do MVP | O campo existe, sem fluxo |
| Aula online: sala virtual, lista de aulas online e histórico de aulas gravadas | depois | Vem da versão anterior (seção 3.1); exige vídeo (WebRTC ou serviço de terceiros) e armazenamento das gravações |
| Biblioteca musical: acervo, coleções, visualizador e envio de material | depois | Amplia "Materiais didáticos" (acima) de upload por turma para um acervo pesquisável |
| Perfil e painel do instrutor | depois | Teacher Profile e Teacher Dashboard; o perfil `instructor` já existe, falta a tela própria |
| Apps por perfil (instrutor e aluno), com Home, Aulas, Biblioteca, Progresso e Perfil | depois | Une-se ao ponto em aberto de unificação com o Geração Sonora |
| Onboarding do aluno | depois | Primeiro acesso, depois do e-mail de definição de senha |

**MVP:** do Sprint 0 ao 6: ambiente, auth, alunos, instrutores, turmas, matrículas, agenda e financeiro com jobs. **Pronto quando** a secretaria matricula um aluno numa turma, a primeira cobrança nasce junto e o relatório de inadimplência funciona.

## 3. Telas e fluxos

14 telas previstas (Parte 5 da ARQUITETURA); os prompts do Stitch cobrem 22 (as 14, mais Relatórios e 7 telas extras da seção 3.1).

| Tela | O que se faz nela |
|---|---|
| Login | Entrar (painel dividido: ilustração musical e formulário) |
| Dashboard | Ver 4 KPIs, receita de 12 meses, próximas aulas de hoje e pagamentos pendentes |
| Alunos | Filtrar, paginar e abrir o perfil; "+ Novo Aluno" |
| Nova matrícula (wizard) | Aluno, responsável (se menor), turma e confirmação de pagamento, em 4 etapas |
| Perfil do aluno | Abas: visão geral, matrículas, frequência, pagamentos e avaliações |
| Turmas | Alternar grade e lista; ver a ocupação (8/10) |
| Agenda | Calendário semanal; no drawer, registrar presença, reagendar ou cancelar |
| Financeiro | Cobranças, "Marcar como Pago", receita por instrumento e inadimplência |
| Materiais, Avaliações, Eventos | Subir arquivos por turma, lançar notas técnica e teórica (0 a 10) e inscrever alunos |
| Configurações | Perfil, escola, usuários e permissões, notificações |
| Portal do instrutor e do aluno | Versões mobile com navegação inferior |

**Fluxo principal**

```mermaid
flowchart LR
    A["Cadastrar aluno e responsável"] --> B["Escolher turma com vaga"] --> C["Matrícula + 1ª cobrança + vaga, numa transação"] --> D["Sessões e presença"] --> E["Cobrança mensal"] --> F["Pago ou inadimplente"]
```

### 3.1 Telas extras da versão anterior (L'Harmonie)

Uma versão anterior do design, chamada **L'Harmonie** (36 telas PNG), está em [design/referencia/](design/referencia/). O painel admin dela usa o mesmo "Melodic Enterprise" (EB Garamond, indigo e dourado, sidebar escura), então **o layout atual não precisa ser refeito**. O que ela tem a mais que o escopo atual:

| Grupo | Telas | Referência |
|---|---|---|
| Aula online | Sala virtual, lista de aulas online, histórico de aulas gravadas | [virtual-classroom](design/referencia/virtual-classroom.png), [online-classes-list](design/referencia/online-classes-list.png), [recorded-classes-history](design/referencia/recorded-classes-history.png) |
| Biblioteca musical | Acervo, minhas coleções, visualizador de material, envio de material | [music-library](design/referencia/music-library.png), [my-collections](design/referencia/my-collections.png), [material-viewer](design/referencia/material-viewer.png), [upload-material](design/referencia/upload-material.png) |
| Instrutor | Perfil e painel do instrutor, lista de instrutores | [teacher-profile](design/referencia/teacher-profile.png), [teacher-dashboard](design/referencia/teacher-dashboard.png), [teachers-list](design/referencia/teachers-list.png) |
| App do instrutor | Home, agenda, alunos, biblioteca, perfil | [home](design/referencia/home-teacher-app.png), [agenda](design/referencia/agenda-teacher-app.png), [alunos](design/referencia/students-teacher-app.png), [biblioteca](design/referencia/library-teacher-app.png), [perfil](design/referencia/profile-teacher-app.png) |
| App do aluno | Home, aulas, biblioteca, progresso, perfil | [home](design/referencia/home-student-app.png), [aulas](design/referencia/my-classes-student-app.png), [biblioteca](design/referencia/my-library-student-app.png), [progresso](design/referencia/my-progress-student-app.png), [perfil](design/referencia/profile-student-app.png) |
| Portal do aluno (web) | Início, aulas, biblioteca, progresso, mensagens, minha conta | [início](design/referencia/home-dashboard-student-portal.png), [aulas](design/referencia/my-classes-student-portal.png), [biblioteca](design/referencia/my-library-student-portal.png), [progresso](design/referencia/my-progress-student-portal.png), [mensagens](design/referencia/messages-student-portal.png), [conta](design/referencia/my-account-student-portal.png) |
| Entrada | Login e onboarding do aluno | [login](design/referencia/login-escola.png), [onboarding](design/referencia/student-onboarding-escola.png) |

As demais (dashboard admin, alunos, perfil do aluno, agenda, financeiro, relatórios e configurações) já têm correspondente nas telas da tabela acima. Ao reaproveitar, corrigir o que a versão anterior tinha de ruim: valores dos KPIs estourando os cards, nomes cortados nas listas, textos em inglês e moeda em euro.

## 4. Regras de negócio

1. Matrícula só existe com aluno e turma; matrícula ativa duplicada é impedida (índice único parcial) e turma lotada retorna `409`.
2. Criar turma valida o **conflito de agenda do instrutor** (`400`). Excluir turma com matrículas ativas retorna `409`; turma com histórico é arquivada.
3. "Criar matrícula + primeira cobrança + decrementar vaga" é **atômica** (`prisma.$transaction`); a vaga sob concorrência usa `SELECT ... FOR UPDATE`.
4. Um job mensal gera as cobranças; um lembrete avisa 24 h antes da aula; após N dias de atraso a cobrança vira inadimplente.
5. Excluir aluno é lógico (`enrollment_status = inactive`).
6. Instrutor só vê as próprias turmas e alunos; responsável só vê alunos vinculados em `guardians_students`.
7. Só o admin cria usuários; o novo usuário recebe um e-mail para definir a senha.
8. Tokens: acesso JWT de 15 min em memória e refresh de 7 dias em cookie `HttpOnly; Secure; SameSite=Strict`, nunca em `localStorage`.
9. Limites: 100 requisições por minuto no geral e 5 por minuto no login.

## 5. Dados e arquitetura

```mermaid
flowchart TB
    W["Next.js: painel admin, instrutor, portal PWA"] -->|"HTTPS + JWT"| A["NestJS + Fastify: guards, serviços, jobs"]
    W -->|"WSS Socket.IO"| A
    A --> P[("PostgreSQL via Prisma")]
    A --> R[("Redis: cache, BullMQ, pub/sub")]
    A --> S["Cloudflare R2 ou S3: URLs assinadas"]
```

Relações centrais: `users` 1:1 com `students` e `instructors` (aluno menor pode não ter `user`); `guardians_students` N:N; `classes` ← `enrollments` → `payments`; `classes` → `class_sessions` → `attendance`; `students` → `assessments`; `events` ← `event_registrations`. São cerca de 14 tabelas. O schema SQL, as rotas `/api/v1`, a estrutura de pastas, a segurança, os testes e o DevOps estão na [ARQUITETURA.md](ARQUITETURA.md).

## 6. Identidade visual

**Estilo "Melodic Enterprise":** estrutura funcional do Material Design 3 com estética clássica-moderna, a elegância de um conservatório.

![O logo do Music School Admin](assets/logo.svg)

**Logo:** três notas douradas subindo numa pauta de cinco linhas, sobre o indigo profundo. A pauta lembra a música e as notas em escada lembram um gráfico de crescimento, o que o painel mostra. Arquivos: [logo.svg](assets/logo.svg) (ícone), [mark.svg](assets/mark.svg) (só o símbolo) e [banner.svg](assets/banner.svg) (os números dos cartões são ilustrativos).

| Token | Valor |
|---|---|
| Primária (Deep Indigo) | `#170338`; container e hover `#2d1b4e` |
| Secundária (Gold) | `#735c00`; container `#fed65b` (CTAs e destaques premium) |
| Fundo / cards | `#f8f9fa` / `#ffffff` |
| Texto principal / secundário | `#1a1a1a` / `#6b6b6b` |
| Sucesso / alerta / erro | `#2e7d32` / `#b45309` / `#c62828` |
| Títulos / corpo | EB Garamond (500 e 600) / Inter (400 a 600) |
| Layout | Sidebar fixa de 280 px em indigo com borda esquerda dourada no item ativo, container de até 1440 px, cards com raio 16 px e botões e campos com 8 px, grid de 8 px |

Responsividade: desktop a partir de 1440 px; tablet de 768 a 1439 px com sidebar compacta de 72 px; mobile até 767 px com navegação inferior. Os prompts de tela para o Stitch estão no [STITCH-PROMPTS.md](STITCH-PROMPTS.md) (22 telas); o prompt único original é a Parte 5 da ARQUITETURA.

## 7. Como rodar ou visualizar

Para ver o painel, abra [prototipo/music-school-admin.html](prototipo/music-school-admin.html) no navegador (arquivo único, dados fictícios, estado salvo em `localStorage` na chave `musicschool.v1`; o seletor de perfil no topo alterna entre gerência, instrutor, aluno e responsável). O produto em si ainda não tem código: ler a [ARQUITETURA.md](ARQUITETURA.md) e abrir o projeto no Stitch (link no [STITCH-PROMPTS.md](STITCH-PROMPTS.md), exige acesso). Para a implementação, a ARQUITETURA cita `docker-compose up` (Postgres, Redis e API), `npx prisma generate`, `npm run dev`, `npm run lint`, `npm run test` e `npm run test:e2e`.

## 8. Roteiro

Sprints de 7 dias, 11 no total (0 a 10), cerca de 77 dias (inferido).

| Sprint | Entrega | Pronto quando |
|---|---|---|
| 0 | Ambiente, Docker, schema Prisma inicial, Next.js e CI | `docker-compose up` sobe e o CI fica verde |
| 1 | Modelagem, usuários e auth | Login com tokens; `401` sem token |
| 2 | Design system, layout base e login (front) | Login integrado com refresh automático |
| 3 | Alunos | Listagem paginada, wizard e perfil |
| 4 | Instrutores e turmas | Conflito de horário validado; ocupação X/Y |
| 5 | Matrículas e agenda | Capacidade respeitada; calendário a partir da recorrência |
| 6 | Financeiro e jobs | Job mensal; marcar pago; relatório de inadimplência |
| 7 | Presença, materiais e avaliações | Presença por sessão, upload e notas |
| 8 | Notificações em tempo real e eventos | Aviso de pagamento e reagendamento |
| 9 | Portal do aluno e KPIs | Dashboard com dados reais; escopo de `guardian` com `403` testado |
| 10 | E2E, polimento e deploy | Produção no ar, Playwright no CI, checklist LGPD |

## 9. Pontos em aberto

- [ ] Revisar a triagem da seção 2 e definir o MVP.
- [ ] **Unificar com o app do aluno:** decidir se o app do [Geração Sonora](../geracaosonora/DOCUMENTACAO.md) é o PWA deste painel ou um app Flutter consumindo a API NestJS; os dois design systems (Sonora Aurora e Melodic Enterprise) são diferentes.
- [ ] A tabela `refresh_tokens` é citada no login, mas falta no schema SQL.
- [ ] O índice de matrícula ativa é parcial; o Prisma exige SQL manual na migration (inferido).
- [ ] Geração de `class_sessions`: não há job nem endpoint, nem regra de horizonte, feriados ou férias.
- [ ] Endpoints ausentes: instrumentos, vínculo de responsáveis fora do `POST /students`, configurações da escola, exportação e exclusão LGPD, edição de avaliações, desconto e cobrança manual, busca global.
- [ ] Criação do `user` do aluno ou responsável a partir de `POST /students` não é detalhada.
- [ ] Pagamento: `pix`, `boleto` e `card` sem gateway; "dia da cobrança" e "N dias" de inadimplência sem onde configurar.
- [ ] `notifications.type` não cobre lembretes de aula; preferências de notificação não são modeladas.
- [ ] Compatibilidade do adapter Fastify com o gateway Socket.IO não foi discutida; hospedagem do back (Railway ou Render) em aberto.
- [ ] Exportar as telas geradas no Stitch para `design/telas/` e registrar o link do projeto no [STITCH-PROMPTS.md](STITCH-PROMPTS.md).
- [ ] Decidir quais telas extras da seção 3.1 entram: **aula online** muda o produto (vídeo, gravações, custo); a biblioteca e os perfis de instrutor cabem como "depois". Os apps de aluno e instrutor entram na decisão de unificação com o Geração Sonora.
- [ ] Repasse a instrutores (`hourly_rate`) sem fluxo.

## 10. Arquivos e fontes

| Arquivo | Conteúdo |
|---|---|
| [ARQUITETURA.md](ARQUITETURA.md) | Decisões tecnológicas, arquitetura, schema SQL, API, boas práticas, 11 sprints e o prompt de UI |
| [STITCH-PROMPTS.md](STITCH-PROMPTS.md) | Design system "Melodic Enterprise" e 22 prompts de tela para o Google Stitch |
| [design/referencia/](design/referencia/) | 36 telas PNG da versão anterior (L'Harmonie), com as telas extras da seção 3.1 |
| [assets/](assets/) | Logo, símbolo e banner |
| [design/design-system.html](design/design-system.html) e [design/storybook.html](design/storybook.html) | Design system (cores, fontes, formas) e catálogo de componentes, gerados de [design/design.json](design/design.json) com `node scripts/gtw proto projeto <pasta>` |
