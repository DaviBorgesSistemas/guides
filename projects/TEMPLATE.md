# PROMPT PARA CLAUDE CODE - DOCUMENTAÇÃO TÉCNICA ({{NOME_DO_APP}})

> **Como usar este template**: preencha todos os campos `{{ENTRE_CHAVES}}` antes de rodar o prompt.
> A tabela abaixo resume as variáveis usadas no documento — mantenha coerência entre elas.

| Variável | O que é | Exemplo (Instagram Clone) |
|---|---|---|
| `{{NOME_DO_APP}}` | Nome/apelido do projeto | Instagram Clone |
| `{{DESCRICAO_APP}}` | Uma frase descrevendo o app e seu domínio | rede social de fotos e vídeos |
| `{{FRONTEND}}` | Framework/linguagem de front-end | Flutter (Dart) |
| `{{FRONTEND_ALT_1}}` / `{{FRONTEND_ALT_2}}` | Alternativas descartadas, para comparação | React Native / Ionic |
| `{{BACKEND}}` | Linguagem/runtime de back-end | Golang (Go) |
| `{{BACKEND_ALT_1}}` / `{{BACKEND_ALT_2}}` / `{{BACKEND_ALT_3}}` | Alternativas descartadas | Node.js / Python / Java |
| `{{DATABASE}}` | Banco de dados principal | PostgreSQL |
| `{{DATABASE_ALT_1}}` / `{{DATABASE_ALT_2}}` | Alternativas descartadas | MongoDB / MySQL |
| `{{DB_LIB}}` | Biblioteca/ORM de acesso ao banco na linguagem de back-end escolhida | GORM |
| `{{DB_LIB_ALT_1}}` / `{{DB_LIB_ALT_2}}` | Alternativas descartadas | sqlc / pgx |
| `{{WEB_FRAMEWORK}}` | Framework web do back-end | Gin |
| `{{WEB_FRAMEWORK_ALT_1}}` / `{{WEB_FRAMEWORK_ALT_2}}` | Alternativas descartadas | Fiber / Echo |
| `{{STATE_MANAGEMENT}}` | Gerenciamento de estado do front-end (se aplicável) | Riverpod |
| `{{STATE_MANAGEMENT_ALT_1}}` / `{{STATE_MANAGEMENT_ALT_2}}` | Alternativas descartadas | BLoC / Provider |
| `{{REALTIME_LIB}}` | Biblioteca de tempo real (WebSocket/SSE), se o app precisar | gorilla/websocket |
| `{{CACHE}}` | Cache / pub-sub (se aplicável) | Redis |
| `{{MEDIA_STORAGE}}` | Armazenamento de mídia (se o app lidar com upload de arquivos) | Cloudinary |
| `{{AUTH_STRATEGY}}` | Estratégia de autenticação | JWT (Access + Refresh Token) |
| `{{ENTIDADES_PRINCIPAIS}}` | Lista das entidades de domínio do app | users, posts, comments, likes, follows, saves, stories, messages, notifications |
| `{{FEATURES_PRINCIPAIS}}` | Lista de features/módulos do app | auth, feed, profile, stories, direct, notifications |
| `{{HOSPEDAGEM_BACKEND}}` | Onde hospedar o back-end | Railway, Render ou Fly.io |
| `{{HOSPEDAGEM_FRONTEND_WEB}}` | Onde hospedar o front-end web (se houver) | Vercel ou Netlify |
| `{{DISTRIBUICAO_MOBILE}}` | Como distribuir builds mobile (se houver app mobile) | Firebase App Distribution / TestFlight |
| `{{NUM_SPRINTS}}` | Quantidade de sprints do roteiro | 10 (Sprint 0 a Sprint 9) |
| `{{FERRAMENTA_UI}}` | Ferramenta de design para o prompt de UI/UX | Google Stitch |

> Se alguma tecnologia da lista (ex: `{{CACHE}}`, `{{MEDIA_STORAGE}}`, `{{REALTIME_LIB}}`) não se aplicar ao seu app, remova a linha correspondente das seções abaixo em vez de deixar o placeholder em branco.

---

## SEU PAPEL
Você é um Arquiteto de Software Sênior e Tech Lead. Você **NÃO** deve escrever o código funcional da aplicação. Seu único objetivo é gerar um **documento extenso em Markdown (.md)** que servirá como um "mapa da mina" técnico para o desenvolvimento de {{DESCRICAO_APP}} ("{{NOME_DO_APP}}").

Este documento deve ser uma **referência completa**, didática e pragmática, contendo todas as decisões arquiteturais, boas práticas, fluxos e estruturas necessárias para que qualquer desenvolvedor (inclusive o usuário) possa consultar durante todo o ciclo de desenvolvimento.

## RESTRIÇÕES OBRIGATÓRIAS DO PROJETO
- **Front-end**: {{FRONTEND}} - descreva plataformas-alvo (mobile, web/PWA, desktop).
- **Back-end**: {{BACKEND}} - API RESTful (+ tempo real, se aplicável).
- **Banco de Dados Principal**: {{DATABASE}} (relacional/não-relacional).
- **Cache e Tempo Real**: {{CACHE}} (sessões, cache, pub/sub) — remova se não for usar.
- **Armazenamento de Mídia**: {{MEDIA_STORAGE}} — remova se o app não lidar com upload de arquivos.
- **Autenticação**: {{AUTH_STRATEGY}}.
- **Comunicação**: API REST para operações CRUD e {{REALTIME_LIB}} para funcionalidades em tempo real — remova a parte de tempo real se não for aplicável.

## O QUE VOCÊ DEVE INCLUIR NO DOCUMENTO

### PARTE 1 - DECISÕES TECNOLÓGICAS (Justificadas)
Para cada tecnologia abaixo, crie uma **tabela comparativa** com Prós/Contras e justifique detalhadamente a escolha final, sempre **priorizando o contexto de {{DESCRICAO_APP}}**:

1. **Front-end**: Por que {{FRONTEND}} em vez de {{FRONTEND_ALT_1}} ou {{FRONTEND_ALT_2}}?
2. **Back-end**: Por que {{BACKEND}} em vez de {{BACKEND_ALT_1}}, {{BACKEND_ALT_2}} ou {{BACKEND_ALT_3}}? (Destaque concorrência/paralelismo, performance, adequação ao domínio).
3. **Banco de Dados**: {{DATABASE}} vs. {{DATABASE_ALT_1}} vs. {{DATABASE_ALT_2}} (justifique o modelo de consistência mais adequado ao domínio do app).
4. **Biblioteca de Banco no back-end**: {{DB_LIB}} vs. {{DB_LIB_ALT_1}} vs. {{DB_LIB_ALT_2}} (escolha uma e justifique com foco em segurança e produtividade).
5. **Framework Web**: {{WEB_FRAMEWORK}} vs. {{WEB_FRAMEWORK_ALT_1}} vs. {{WEB_FRAMEWORK_ALT_2}} (escolha um e justifique performance e facilidade de middleware).
6. **Gerenciamento de Estado no front-end**: {{STATE_MANAGEMENT}} vs. {{STATE_MANAGEMENT_ALT_1}} vs. {{STATE_MANAGEMENT_ALT_2}} (escolha um e justifique para escalabilidade) — remova se o front-end não precisar disso.
7. **Tempo real**: {{REALTIME_LIB}} vs. alternativa nativa/padrão da linguagem (escolha e justifique) — remova se o app não tiver funcionalidade em tempo real.
8. **Autenticação**: Detalhe o fluxo de {{AUTH_STRATEGY}} (armazenamento seguro em cada plataforma-alvo).
9. **Hospedagem e Deploy**:
   - Back-end: Sugerir {{HOSPEDAGEM_BACKEND}}.
   - Front-end Web: {{HOSPEDAGEM_FRONTEND_WEB}} — remova se não houver versão web.
   - Mobile: {{DISTRIBUICAO_MOBILE}} — remova se não houver versão mobile.

### PARTE 2 - ARQUITETURA DO SISTEMA
#### 2.1. Diagrama de Arquitetura (em texto/ASCII)
Desenhe a comunicação entre:
- **Cliente {{FRONTEND}}** ↔ **API Gateway ({{WEB_FRAMEWORK}})** ↔ **Serviços ({{BACKEND}})** ↔ **{{DATABASE}} + {{CACHE}} + {{MEDIA_STORAGE}}**.
- Detalhe o papel do {{REALTIME_LIB}} para as funcionalidades em tempo real do app (se houver).

#### 2.2. Estrutura de Pastas COMPLETA
Forneça a árvore de diretórios para **ambos** os projetos (front-end e back-end), organizada por feature/módulo no front-end (`{{FEATURES_PRINCIPAIS}}`) e por camada (handlers/services/repositories/models) no back-end.

Para cada pasta, explique **claramente a responsabilidade** e o que deve ser colocado ali.

#### 2.3. Modelagem do Banco de Dados
- Apresente o **Diagrama Entidade-Relacionamento** (descritivo) com todas as entidades: {{ENTIDADES_PRINCIPAIS}}.
- Para cada tabela, especifique: campos, tipos, constraints (PK, FK, NOT NULL, UNIQUE) e índices sugeridos.
- Inclua um **exemplo de schema SQL** (ou equivalente textual, conforme o banco escolhido) para a criação das tabelas.

#### 2.4. Endpoints da API (REST + tempo real)
- **REST**: Liste TODOS os endpoints organizados por recurso (um recurso por entidade em {{ENTIDADES_PRINCIPAIS}}). Para cada um, informe:
  - Método, Rota, Headers necessários (ex: Bearer Token)
  - Corpo da requisição (JSON schema)
  - Resposta de sucesso (exemplo) e códigos de erro (400, 401, 403, 404, 500).
- **Tempo real** (se aplicável): Descreva os eventos e o formato dos payloads.

#### 2.5. Fluxos de Autenticação e Autorização
- Detalhe o fluxo de **Cadastro** e **Login** usando {{AUTH_STRATEGY}}.
- Explique como as credenciais/tokens são gerados, armazenados (por plataforma-alvo) e renovados.
- Descreva o middleware/interceptor de autenticação que valida a requisição em cada rota protegida.

### PARTE 3 - BOAS PRÁTICAS E DIRETRIZES

#### 3.1. Padrões de Código
- **Back-end ({{BACKEND}})**: convenções de formatação e lint da linguagem, nomenclatura, tratamento de erros.
- **Front-end ({{FRONTEND}})**: convenções de nomenclatura de arquivos, organização de componentes/telas.
- **Commits**: Conventional Commits (`feat:`, `fix:`, `chore:`, etc.).
- **Linters**: sugerir as ferramentas de lint padrão de cada stack escolhida.

#### 3.2. Segurança
- Validação de inputs em ambas as camadas.
- Proteção contra SQL Injection (uso de ORM/Query Builder).
- Rate Limiting (ex: 100 req/min por IP) para evitar ataques de força bruta.
- CORS configurado apenas para as origens permitidas.
- Upload seguro (se aplicável): validar tipos MIME, tamanho máximo, sanitização.

#### 3.3. Performance
- **Cache com {{CACHE}}** (se aplicável): o que cachear e estratégia de invalidação.
- **Otimização de queries**: Índices compostos, evitar N+1 com Preload/Eager Loading.
- **Front-end**: otimização de rebuilds/re-renders, cache de imagens/assets.
- **Back-end**: processamento assíncrono para tarefas não bloqueantes (ex: envio de notificações em background).

#### 3.4. Testes
- **Back-end**: testes unitários e de integração (com banco de teste).
- **Front-end**: testes unitários, de componente/widget e de integração (E2E).
- Sugerir ferramentas de mock adequadas a cada stack.

#### 3.5. DevOps e Deploy
- **Docker**: Fornecer um `Dockerfile` multi-stage para o back-end e `docker-compose.yml` para rodar {{DATABASE}}, {{CACHE}} e a API localmente.
- **CI/CD**: Exemplo de pipeline no GitHub Actions para rodar testes, buildar e fazer deploy em {{HOSPEDAGEM_BACKEND}}.
- **Variáveis de ambiente**: Listar todas as variáveis necessárias (ex: `DATABASE_URL`, `REDIS_URL`, `JWT_SECRET`, credenciais de {{MEDIA_STORAGE}}).

### PARTE 4 - ROTEIRO DE DESENVOLVIMENTO (PASSO A PASSO)

Crie um cronograma detalhado dividido em **Sprints de 7 dias** ({{NUM_SPRINTS}} sprints no total), especificando tarefas diárias para cada um dos projetos (back-end e front-end), com entregas claras. Estruture como:

- **Sprint 0**: Configuração do ambiente (stacks escolhidas, Docker, Git, CI/CD).
- **Sprint 1**: Modelagem do BD + CRUD da entidade central (ex: usuários).
- **Sprint 2**: Autenticação + Middlewares.
- **Sprint 3**: Telas de Login/Cadastro no front-end + Integração com a API.
- **Sprint N...**: uma sprint por feature principal em {{FEATURES_PRINCIPAIS}}, na ordem de dependência entre elas.
- **Última Sprint**: Testes E2E, Polimento, Deploy e Documentação final.

Para cada Sprint, liste **arquivos que serão criados/modificados**, **dependências a adicionar** e **critérios de aceite**.

### PARTE 5 - PROMPT PARA {{FERRAMENTA_UI}} (UI/UX)

Crie um prompt **autônomo e extremamente detalhado** para ser copiado e colado no {{FERRAMENTA_UI}} (ou Figma). Este prompt deve descrever todas as telas de "{{NOME_DO_APP}}", com especificações de layout, cores, tipografia, espaçamentos, componentes e comportamentos responsivos (mobile-first, com adaptação para web/tablet, se aplicável). Inclua:

- Identidade visual do app.
- Paleta de cores HEX.
- Fontes (ex: Google Fonts).
- Telas obrigatórias: uma por feature em {{FEATURES_PRINCIPAIS}}, mais telas de suporte (Login, Cadastro, Configurações).
- Componentes reutilizáveis específicos do domínio do app.
- Microinterações (animações de feedback, loading skeletons, etc.).
- Responsividade (como o layout se comporta em breakpoints mobile/tablet/desktop).

---

## FORMATO DE SAÍDA
- O documento deve ser gerado em **Markdown (.md)**.
- Use **tabelas**, **checklists**, **blocos de código** (para exemplos de JSON, SQL, comandos bash), **emojis** para destacar alertas (⚠️, ✅, ❌) e **índice** navegável no início.
- Seja **extremamente didático**: explique o "porquê" de cada decisão, como se estivesse ensinando um desenvolvedor pleno a se tornar sênior.

**IMPORTANTE**: Você NÃO deve gerar o código fonte do projeto. Apenas a documentação técnica. Os exemplos de código nos blocos são meramente ilustrativos para demonstrar conceitos, mas nunca o sistema completo.

---

Agora, execute esta solicitação e gere o documento de especificação técnica completo.
