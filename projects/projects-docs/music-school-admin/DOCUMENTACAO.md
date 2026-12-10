# Music School Admin — painel de gestão da escola de música

![Music School Admin: painel da escola de música](assets/banner.svg)

| Ficha | |
|---|---|
| Estado | especificado |
| Atualizado em | 2026-12-10 |
| Plataforma | Web desktop-first, com PWA responsivo para instrutor, aluno e responsável |
| Stack | Next.js 14+ (React, TypeScript), NestJS com Fastify, PostgreSQL, Prisma, Redis e Socket.IO |
| Código | só o protótipo navegável em [prototipo/music-school-admin.html](prototipo/music-school-admin.html); o produto ainda não tem código (há também ~30 telas geradas no Google Stitch) |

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

**MVP:** do Sprint 0 ao 6: ambiente, auth, alunos, instrutores, turmas, matrículas, agenda e financeiro com jobs. **Pronto quando** a secretaria matricula um aluno numa turma, a primeira cobrança nasce junto e o relatório de inadimplência funciona.

## 3. Telas e fluxos

14 telas previstas (Parte 5 da ARQUITETURA); o Stitch já gerou cerca de 30, sem mapeamento entre as duas contagens.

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

Responsividade: desktop a partir de 1440 px; tablet de 768 a 1439 px com sidebar compacta de 72 px; mobile até 767 px com navegação inferior. O projeto de UI no Stitch (dispositivo desktop, última atualização 2026-08-14) está registrado no [STITCH-PROMPTS.md](STITCH-PROMPTS.md), e o prompt único de UI é a Parte 5 da ARQUITETURA.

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
- [ ] Mapear as ~30 telas do Stitch para as 14 do prompt.
- [ ] Repasse a instrutores (`hourly_rate`) sem fluxo.

## 10. Arquivos e fontes

| Arquivo | Conteúdo |
|---|---|
| [ARQUITETURA.md](ARQUITETURA.md) | Decisões tecnológicas, arquitetura, schema SQL, API, boas práticas, 11 sprints e o prompt de UI |
| [STITCH-PROMPTS.md](STITCH-PROMPTS.md) | Registro do projeto de UI no Google Stitch e o design system "Melodic Enterprise" |
| [assets/](assets/) | Logo, símbolo e banner |
| [design/design-system.html](design/design-system.html) e [design/storybook.html](design/storybook.html) | Design system (cores, fontes, formas) e catálogo de componentes, gerados de [design/design.json](design/design.json) com `node scripts/gtw proto projeto <pasta>` |
