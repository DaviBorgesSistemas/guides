# Vistoria — Documentação Técnica

> Plataforma interna da **Fidelix & Cavalcante, Engenharia Diagnóstica** (nome de trabalho do projeto: Vistoria). Consultoria de patologia das construções: vistorias, laudos e perícias.
>
> Fontes: [escopo-plataforma.md](escopo-plataforma.md) (escopo e fases, 30/10/2026), [prototipo/](prototipo/) (site, portal do cliente e painel navegáveis, com as regras de negócio em `prototipo/dados.js`), [PESQUISA.md](PESQUISA.md) e [REFERENCIAS-WEB.md](REFERENCIAS-WEB.md) (mercado e referências).
>
> **Mudança de rumo (30/10/2026):** a versão anterior deste documento descrevia um SaaS multi-empresa de vistoria locativa, com planos e cobrança por vistoria. O produto agora é de uso interno de uma empresa só, focado em engenharia diagnóstica. Foram removidos: multi-tenant (`organization_id`), tipos de vistoria locativa, comparação entrada × saída, planos do SaaS e a landing de venda. A stack foi fechada em 30/10/2026: **Flutter (Dart) no campo e TypeScript em todo o resto** (Next.js, funções do Supabase e serviço de PDF), com Supabase/Postgres no banco. Saiu a API Go com Redis.

## Índice

- [Visão do produto](#visão-do-produto)
- [Parte 1 — Decisões tecnológicas](#parte-1--decisões-tecnológicas)
- [Parte 2 — Arquitetura do sistema](#parte-2--arquitetura-do-sistema)
  - [2.1 Diagrama](#21-diagrama)
  - [2.2 Estrutura de pastas](#22-estrutura-de-pastas)
  - [2.3 Modelagem do banco](#23-modelagem-do-banco)
  - [2.4 Regras de negócio validadas no protótipo](#24-regras-de-negócio-validadas-no-protótipo)
  - [2.5 Sincronização offline do app de campo](#25-sincronização-offline-do-app-de-campo)
  - [2.6 Autenticação e autorização](#26-autenticação-e-autorização)
  - [2.7 Geração do laudo](#27-geração-do-laudo)
- [Parte 3 — Boas práticas](#parte-3--boas-práticas)
- [Parte 4 — Roteiro por fases](#parte-4--roteiro-por-fases)
- [Guia de desenvolvimento com o Claude](#guia-de-desenvolvimento-com-o-claude)
- [Do protótipo ao sistema real](#do-protótipo-ao-sistema-real)
- [Pendências de produto](#pendências-de-produto)

---

## Visão do produto

### As quatro frentes

| Frente | Quem usa | O que faz | Tecnologia |
|---|---|---|---|
| **App de campo** | Engenheiras e arquiteta, em vistoria | Lista as vistorias do dia, registra apontamentos (patologia, local, gravidade, medida), fotos e GPS, **sem internet** | Flutter (Android + iOS) |
| **Painel da equipe** | Sócias, engenheira, arquiteta, comercial | Pedidos do site, propostas, contratos, agenda, revisão e emissão do laudo, clientes, equipe, financeiro | Next.js (área `/painel`) |
| **Portal do cliente** | Quem contratou (condomínio, proprietário, empresa) | Acompanha as etapas, aprova a proposta, assina o contrato, baixa laudos, paga por Pix | Next.js (área `/portal`) |
| **Site institucional** | Visitante | Apresenta serviços, método e equipe; medidor de fissura; formulário de pedido de orçamento | Next.js (área pública) |

O site é **institucional da empresa** (tipo A em [REFERENCIAS-WEB.md](REFERENCIAS-WEB.md)), não uma página de venda de produto.

### Papéis

Cada pessoa entra com login próprio e vê só o que cabe ao seu perfil (regras aplicadas no banco, não só na tela).

| Papel (`role`) | Quem | Pode |
|---|---|---|
| `socia` | Sócias (admin) | Tudo: financeiro, contratos de pessoas, equipe, configurações |
| `engenheira` | Engenheira civil | Vistorias, laudos, agenda, clientes atribuídos |
| `arquiteta` | Arquiteta | Vistorias, laudos e projetos em que atua |
| `comercial` | Futuro funcionário | Clientes, pedidos, propostas, contratos de serviço |
| `marketing` | Futuro funcionário | Conteúdo do site e formulários de contato |
| `cliente` | Contratante externo | Portal: só os dados do próprio cliente |

### O que o protótipo já mostra

O fluxo completo do pedido ao pagamento roda no navegador, com site, portal e painel lendo e gravando a mesma base (ver [2.4](#24-regras-de-negócio-validadas-no-protótipo)):

1. Pedido de orçamento pelo site cria o cliente e entra no painel na hora.
2. A equipe cria e envia a proposta; o cliente aprova no portal.
3. A equipe gera o contrato; o cliente assina no portal; a vistoria nasce "A agendar".
4. A equipe agenda; a vistoria avança até "Laudo entregue".
5. O painel monta o laudo com os apontamentos do campo; o cliente baixa no portal.
6. As cobranças (entrada e saldo) nascem sozinhas e o cliente paga por Pix.

---

## Parte 1 — Decisões tecnológicas

Fechada em 30/10/2026. **Duas linguagens no projeto inteiro: Dart (app de campo) e TypeScript (todo o resto).** O desenvolvimento é feito junto com o Claude, então a regra é poucas stacks, tipagem forte e tipos gerados a partir do banco, para o compilador pegar o que a revisão não pega.

| Parte | Tecnologia | Motivo |
|---|---|---|
| App de campo | Flutter (Dart) + SQLite (Drift) + Riverpod | Offline, câmera e GPS pedem app nativo; Drift dá banco local relacional e o Riverpod liga seus streams à tela. Um PWA no iOS limita o armazenamento e pode apagar fotos ainda não sincronizadas |
| Site, painel e portal | **Um só app Next.js** (App Router, TypeScript `strict`), com grupos de rota `(site)`, `(painel)` e `(portal)` | Um projeto, um deploy, componentes e identidade visual compartilhados. O site precisa de SEO (SSG); painel e portal rodam como área autenticada do mesmo app |
| Interface | Tailwind CSS + shadcn/ui, tokens da identidade do protótipo | Componentes prontos e acessíveis; os tokens (`tokens.css`) viram o tema |
| Dados no front | `supabase-js` + TanStack Query + zod | Painel e portal falam direto com o Postgres sob RLS, sem API própria para escrever |
| Backend | **Supabase**: Postgres, Auth, Row Level Security, Storage, Realtime e funções de borda (TypeScript/Deno) | Login, permissões por perfil e arquivos prontos; as regras de acesso ficam no banco |
| Serviço de PDF, assinatura e Pix | Node + TypeScript (Fastify), com Gotenberg em container | Serviço pequeno, só para o que o Supabase não resolve. Node em vez de Go evita uma terceira linguagem |
| Banco | Postgres, com JSONB só para modelos de laudo e checklists | Dados muito relacionais e financeiros (cliente → proposta → vistoria → apontamento → laudo → cobrança) |
| Tipos | `supabase gen types typescript` | O esquema do banco vira tipos TypeScript; mudou a migration, o compilador mostra o que quebrou em todo o front e no serviço |
| Assinatura digital | Autentique, ClickSign ou D4Sign | Integrar, não construir; o modelo do contrato passa por advogado |
| Cobrança | Pix por provedor (Asaas, Mercado Pago ou similar) | Simulado no protótipo; provedor a definir |
| Testes | pgTAP (RLS), Vitest, Playwright, `flutter_test` | Ver [3.4](#34-testes) |

**Por que Supabase e não a API Go da versão anterior:** a empresa é uma só, com poucos usuários e sem multi-tenant. Auth, RLS e Storage prontos economizam semanas. Como o Supabase é Postgres puro, trocar por um backend próprio depois é tranquilo.

**Por que um único Next.js:** o escopo previa React para painel e portal e Next.js só para o site, mas manter dois projetos web só se justificaria com equipes diferentes. Com o Claude, um projeto só significa menos contexto para carregar, um único `supabase-js` e um único tema.

**Por que não Mongo:** os dados são relacionais e financeiros; Postgres garante integridade entre as tabelas.

**Custo inicial estimado:** plano pago do Supabase (cerca de US$ 25/mês) e o restante em planos gratuitos (Vercel, Fly.io pequeno), mais as taxas do provedor de Pix e do de assinatura, por uso.

### Hospedagem (proposta)

| Parte | Onde |
|---|---|
| Postgres, Auth, Storage | Supabase |
| Site, painel e portal (Next.js) | Vercel (ou Cloudflare Pages) |
| Serviço de PDF, assinatura e Pix | Fly.io ou Railway |
| App | Firebase App Distribution (teste) → Play Store / App Store |

---

## Parte 2 — Arquitetura do sistema

### 2.1 Diagrama

```
 ┌────────────────────────┐        ┌───────────────────────────────────┐
 │  App de campo Flutter  │        │  Web (Vercel)                     │
 │  UI ← Riverpod ← Drift │        │  Next.js: site · painel · portal  │
 │            ▲     │     │        └──────────────┬────────────────────┘
 │            │  outbox   │                       │ supabase-js (RLS)
 │      sync engine ──────┼── RPC / funções ──┐   │
 └────────────┼───────────┘                   ▼   ▼
              │                       ┌──────────────────────────┐
              │ upload direto         │  Supabase                │
              │ (URL assinada)        │  Postgres + RLS · Auth   │
              ▼                       │  Funções de borda        │
       ┌─────────────┐                └─────┬───────────┬────────┘
       │ Storage     │◄─── PDFs ────────────┘           │ webhook / chamada
       │ (fotos,PDF) │                                  ▼
       └─────────────┘                       ┌────────────────────┐
                                             │ Serviço Node/TS    │
                                             │ PDF (Gotenberg),   │
                                             │ assinatura, Pix    │
                                             └────────────────────┘
```

Regras do desenho:
- O app de campo **nunca** espera a rede: escreve no Drift e o sync engine empurra depois.
- Arquivo binário não passa pelas funções: o app sobe direto para o Storage com URL assinada e depois registra os metadados.
- PDF é gerado fora da requisição do usuário (job), nunca no clique.
- Painel e portal conversam com o Postgres pelo `supabase-js`, e a **RLS é a camada de segurança**: o front não decide permissão.

### 2.2 Estrutura de pastas

Monorepo:

```
vistoria/
├── apps/
│   ├── campo/                # Flutter (app de campo)
│   │   └── lib/{core/{db,sync,media,theme},features/{auth,agenda,vistoria,apontamentos},shared}
│   └── web/                  # Next.js (um app só)
│       └── src/app/{(site),(painel)/{pedidos,vistorias,laudo,clientes,propostas,equipe,financeiro},(portal),lib}
├── services/
│   └── laudo/                # Node + TypeScript (Fastify): PDF, assinatura, Pix
├── packages/
│   └── db-types/             # tipos gerados do Supabase, usados por web e serviço
├── supabase/
│   ├── migrations/           # SQL numerado
│   ├── functions/            # funções de borda (sync push, webhooks)
│   └── seed.sql              # dados de exemplo (os mesmos do protótipo)
└── docker-compose.yml        # Supabase local, Gotenberg
```

Cada feature do Flutter segue `data/` (DAO e repositório), `application/` (providers Riverpod) e `presentation/`.

### 2.3 Modelagem do banco

Convenções: `id UUID` (UUIDv7, gerado no cliente nas tabelas que o app escreve), `created_at`, `updated_at`, `deleted_at` (soft delete, para o pull propagar exclusões). Os códigos legíveis do protótipo (`C-01`, `PED-007`, `P-041`, `VST-021`, `F-112`) viram uma coluna `code` gerada por sequência.

```
clients ──< orders (pedidos)
   │
   └──< proposals ──< contracts
           │
           ├──< charges (financeiro)
           └──< inspections ──< findings ──< media
                    └──< reports (versões)

profiles (equipe) ──< staff_contracts      activities (histórico, por client)
report_templates · contract_templates
```

| Tabela | Campos principais | Observações |
|---|---|---|
| `profiles` | `id` (= `auth.users.id`), `name`, `role`, `professional_registry` nullable, `client_id` nullable | `role` conforme [papéis](#papéis). Para `cliente`, `client_id` liga o login ao cadastro. Registro (CREA/CAU) e ART saem impressos no laudo |
| `clients` | `code`, `name`, `kind` (`condominio`/`apartamento`/`comercial`/`casa`), `email`, `phone`, `city`, `address`, `source` (`site`/`indicacao`) | Criado automaticamente pelo pedido do site; deduplicado por e-mail ou telefone |
| `orders` | `code`, `client_id`, `property_kind`, `city`, `message`, `received_at`, `status` (`novo`/`proposta_enviada`) | Pedido de orçamento vindo do formulário do site |
| `proposals` | `code`, `client_id`, `order_id` nullable, `service`, `amount_cents`, `status` (`rascunho`/`enviada`/`aprovada`/`recusada`), `valid_until`, `contract_status` (`nenhum`/`enviado`/`assinado`) | Validade padrão: 15 dias após o envio |
| `contracts` | `proposal_id`, `template_id`, `body` (HTML congelado), `sent_at`, `signed_at`, `signature_provider_id`, `pdf_key` | Contrato de **prestação de serviço**, gerado da proposta aprovada |
| `inspections` | `code`, `client_id`, `proposal_id` nullable, `address`, `scheduled_at` nullable, `assignee_id` nullable, `status`, `report_model` (`patologia`/`cautelar`), `art_number` nullable | `report_model` = `cautelar` quando o serviço da proposta contém "cautelar" |
| `findings` | `inspection_id`, `pathology`, `location`, `severity` (`leve`/`moderada`/`grave`), `measure_mm` nullable, `notes`, `position`, `geo` nullable | O **apontamento** do campo; é a matéria-prima do laudo |
| `media` | `finding_id`, `kind`, `storage_key`, `upload_status` (`pending`/`uploaded`), `taken_at`, `caption` | Fotos com anotação (setas, texto) |
| `reports` | `inspection_id`, `version`, `conclusion` (texto editável), `pdf_key`, `sha256`, `issued_at`, `issued_by` | Cada reemissão cria versão nova; o hash prova integridade |
| `charges` | `code`, `client_id`, `proposal_id` nullable, `description`, `amount_cents`, `due_date`, `status` (`a_receber`/`pago`/`atrasado`), `paid_at`, `method` | `atrasado` é calculado (vencida e não paga), não gravado |
| `staff_contracts` | `profile_id` ou `name`, `role_title`, `bond` (`clt`/`pj`/`estagio`/`socia`), `starts_on`, `ends_on` nullable, `file_key` | Contratos de pessoas. Sem folha de pagamento |
| `activities` | `client_id`, `origin` (`site`/`portal`/`equipe`/`campo`), `text`, `at` | Alimenta o histórico do portal e a atividade recente do painel |
| `report_templates`, `contract_templates` | `name`, `body`, `sections JSONB` | Modelos editáveis; o de laudo não existe ainda e será ajustado com o uso |

**Máquinas de estado** (transições validadas no banco ou em função, não só na tela):

```
Vistoria:  A agendar ──► Agendada ──► Realizada ──► Laudo em revisão ──► Laudo entregue
Proposta:  Rascunho ──► Enviada ──► Aprovada | Recusada
Contrato:  nenhum ──► enviado ──► assinado      (só a partir de proposta Aprovada)
Pedido:    Novo ──► Proposta enviada
Cobrança:  A receber ──► Pago                   (Atrasado = vencida e não paga)
```

**Equipe e vencimento de contrato** (regra do painel): sem `ends_on` = "Sem prazo"; vence em até 60 dias = alerta "Vence em N dias"; passou = "Vencido".

**RLS (exemplos):**

```sql
-- cliente só enxerga o que é dele
CREATE POLICY cliente_ve_proprias_propostas ON proposals FOR SELECT
USING (client_id = (SELECT client_id FROM profiles WHERE id = auth.uid()));

-- engenheira e arquiteta só veem vistorias atribuídas a elas; sócia vê todas
CREATE POLICY equipe_ve_vistorias ON inspections FOR SELECT
USING (is_socia() OR assignee_id = auth.uid());
```

### 2.4 Regras de negócio validadas no protótipo

Todas estão em `prototipo/dados.js` e valem para as três telas.

| Evento | Quem dispara | Efeito |
|---|---|---|
| Pedido de orçamento | Visitante, no site | Procura cliente por e-mail ou telefone; se não achar, cria (origem "site"). Cria pedido "Novo" e registra atividade |
| Criar proposta | Equipe | Proposta "Enviada" com validade de 15 dias; atualiza o endereço do cliente; pedido vira "Proposta enviada" |
| Enviar rascunho | Equipe | Proposta "Rascunho" vira "Enviada" e aparece no portal |
| Aprovar proposta | Cliente, no portal | Proposta "Aprovada"; **cria cobrança "Entrada, 50%" vencendo em 7 dias** |
| Gerar e enviar contrato | Equipe | `contract_status = enviado`; só habilitado com proposta aprovada |
| Assinar contrato | Cliente, no portal | `contract_status = assinado`; **cria a vistoria "A agendar"** (modelo `cautelar` se o serviço contiver "cautelar", senão `patologia`) |
| Agendar | Equipe | Define data, hora e responsável (engenheira ou arquiteta); vistoria "Agendada"; a data aparece no portal |
| Avançar vistoria | Equipe | Agendada → Realizada → Laudo em revisão → Laudo entregue |
| Laudo entregue | (automático) | **Se a vistoria tem proposta, cria cobrança "Saldo, 50%" vencendo em 10 dias** |
| Pagar por Pix | Cliente, no portal | Cobrança "Pago"; baixa no financeiro da equipe |

Todo evento acima grava uma linha em `activities`, com a origem (site, portal, equipe ou campo).

**Pendências do painel** ("Precisa da sua atenção"), calculadas por consulta: pedido novo, proposta aprovada sem contrato, vistoria sem data, laudo para revisar ou emitir (status Realizada ou Laudo em revisão) e cobrança atrasada.

**Portal do cliente:** linha do tempo de 5 etapas (Proposta aprovada, Contrato assinado, Vistoria realizada, Laudo em revisão, Laudo entregue) e um card "próximo passo" que muda conforme o estado e oferece o botão certo: ver e aprovar proposta, ler e assinar contrato, aguardar agendamento, baixar laudo. Abaixo ficam documentos (proposta, contrato, laudos), pagamentos e histórico.

**Prazos prometidos ao cliente** (no site e no texto do contrato do protótipo): resposta ao pedido em até 2 dias úteis; vistoria em até 10 dias úteis após a assinatura; laudo em até 7 dias úteis após a vistoria. Valores a confirmar com a empresa.

**Classificação por abertura** (medidor do site, faixas ilustrativas a validar com a engenheira): até 0,5 mm fissura; até 1,5 mm trinca; até 5 mm rachadura; acima disso fenda ou brecha.

### 2.5 Sincronização offline do app de campo

É a parte mais arriscada do sistema (ver riscos no [escopo](escopo-plataforma.md#fora-do-escopo-riscos-e-perguntas-em-aberto)). O protótipo **não cobre** o app de campo: o painel só lê apontamentos de exemplo, ou do `localStorage` (chave `prumo_apontamentos_v1`) se existirem. O app e o seu protótipo antigo foram removidos do repositório.

**No app**
1. Toda escrita vai para o Drift **e** para a tabela `outbox` (`entity`, `entity_id`, `op`, `payload`, `created_at`) na mesma transação.
2. O sync engine roda ao abrir o app, ao recuperar conexão e a cada N minutos com conexão.
3. **Push:** envia o outbox em lotes para uma função de borda `sync-push`. Itens confirmados saem do outbox.
4. **Pull:** `sync-pull(since)` devolve o que mudou para aquele usuário desde o cursor (`updated_at`); o app faz upsert no Drift e guarda o novo cursor. O app só baixa as vistorias atribuídas à pessoa.
5. **Mídia:** fila separada. Para cada `media` com `upload_status = pending`: URL assinada do Storage → `PUT` → confirma. Dados móveis só se o usuário permitir.

**Conflitos**

| Entidade | Estratégia | Por quê |
|---|---|---|
| `findings`, `media` | Last-write-wins por `updated_at` do cliente | Uma vistoria tem uma pessoa responsável |
| `inspections.status` | Só aceita transição válida a partir do status do servidor | Impede aparelho desatualizado de reabrir vistoria já emitida |
| Vistoria em "Laudo em revisão" ou depois | Somente leitura no app | O laudo é o documento; mudar exige nova versão pelo painel |

Se duas pessoas atuarem na mesma vistoria (arquiteta e engenheira), a unidade de posse passa a ser o **ambiente ou o apontamento**, com um responsável por unidade. Fora da primeira entrega.

### 2.6 Autenticação e autorização

- **Equipe:** Supabase Auth com e-mail e senha; `role` em `profiles`. Convite só por sócia.
- **Cliente:** o protótipo entra por e-mail ou telefone com **qualquer senha** (só demonstração). No sistema real: link mágico ou código por e-mail, ligado a `clients`, sem senha para lembrar. Forma de entrada a definir.
- **Autorização:** RLS no Postgres por `role` e por `client_id`; funções auxiliares como `is_socia()` mantêm as políticas legíveis.
- **Arquivos privados:** laudos, contratos e fotos ficam em bucket privado e são entregues por URL assinada de curta duração.
- **Auditoria:** quem emitiu cada versão do laudo e quando (`reports.issued_at`, `issued_by`) e quem assinou cada contrato.

### 2.7 Geração do laudo

O painel já mostra o laudo na tela: escolhe-se a vistoria e o modelo, edita-se a conclusão e o documento atualiza ao lado. Estrutura do documento no protótipo:

| Seção | Origem |
|---|---|
| Cabeçalho (logo, contato) | Configuração da empresa |
| Cliente, endereço, data da vistoria, responsável | `inspections` e `clients` |
| 1. Objetivo | Texto do **modelo** (`patologia` ou `cautelar`) |
| 2. Metodologia | Texto do modelo (inspeção visual, fotos, medição com fissurômetro, GPS) |
| 3. Constatações | Tabela de `findings`: patologia e observação, local, medida em mm, gravidade |
| 4. Conclusão técnica | Sugerida pela maior gravidade encontrada (grave, moderada ou leve); **editável** e guardada por laudo |
| 5. Recomendações | Uma por tipo de patologia, de um dicionário (infiltração, trinca, fissura, rachadura, umidade ascendente, eflorescência, corrosão de armadura) |
| Assinatura | Nome e registro (CREA/CAU) da profissional |

Como será no sistema real:
1. Painel pede a emissão → cria um job.
2. O serviço monta o HTML com o mesmo template e as fotos, e envia ao Gotenberg.
3. Salva o PDF no Storage, calcula `sha256`, grava em `reports` e passa a vistoria para "Laudo entregue" (o que gera a cobrança do saldo).
4. O portal passa a oferecer o download.

Hoje a conclusão padrão e as recomendações são regras fixas no código. Devem virar **conteúdo editável** (modelos de laudo), porque a empresa ainda não tem modelo próprio, nem norma definida (ABNT, IBAPE).

---

## Parte 3 — Boas práticas

### 3.1 Padrões de código

| Stack | Formatação e lint | Convenções |
|---|---|---|
| Flutter | `dart format`, `flutter_lints` | Arquivos `snake_case`, uma tela por arquivo, widgets pequenos |
| Next.js e serviço (TypeScript) | ESLint + Prettier, `strict`, zod nas bordas | Server Components por padrão; `"use client"` só onde há interação; estado de servidor com TanStack Query; sem regra de negócio no handler |
| SQL | Migrations numeradas, revisadas | Toda tabela nova nasce com RLS ativa |

Commits: Conventional Commits (`feat:`, `fix:`, `chore:`...).

### 3.2 Segurança e LGPD

- RLS ligada em **todas** as tabelas, com teste automatizado por perfil (cliente não vê dado de outro cliente).
- Validação nas duas pontas (zod no web; constraints e checks no banco).
- Fotos de imóveis e dados de clientes são dados pessoais: política de privacidade, retenção, exclusão sob pedido e bucket privado.
- Rate limit no formulário de pedido do site e no login do portal; campo anti-spam no formulário.
- Segredos (provedor de Pix, assinatura) só no serviço, nunca no front.

### 3.3 Performance

- **App:** fotos comprimidas no aparelho (lado maior 2048 px, JPEG ~80%) antes do upload.
- **Pull:** paginado na primeira sincronização de um aparelho novo.
- **Postgres:** índices em `(status)`, `(client_id)` e `(updated_at)` nas tabelas que o app baixa.

### 3.4 Testes

| Camada | O quê | Ferramenta |
|---|---|---|
| Banco | Políticas RLS por perfil; máquinas de estado | pgTAP ou testes SQL |
| Regras de negócio | Os eventos de [2.4](#24-regras-de-negócio-validadas-no-protótipo): cobrança de entrada e saldo, vistoria nascendo na assinatura | Testes de integração sobre o banco local |
| Flutter sync | Outbox, push/pull com API falsa, perda de conexão no meio | `flutter_test` + Drift em memória |
| Web e serviço | Unidade (Vitest) e o fluxo pedido → proposta → contrato → laudo → pagamento | Vitest + Playwright |

### 3.5 DevOps

- `docker-compose.yml` local: Supabase (CLI), Gotenberg.
- GitHub Actions: lint e testes; migrations aplicadas em staging antes de produção.
- Ambientes: `local`, `staging` e `producao`.

---

## Parte 4 — Roteiro por fases

As fases seguem o [escopo](escopo-plataforma.md#fases-e-entregas). Como o desenvolvimento será feito junto com o Claude (ver o [guia](#guia-de-desenvolvimento-com-o-claude)), os sprints abaixo têm tamanho **a ajustar** conforme o ritmo real. Os sprints 3 a 5 (offline) são a prova de conceito e devem ser feitos primeiro.

| Fase | Sprint | Entregas | Critério de aceite |
|---|---|---|---|
| **1. Base (MVP)** | 0 | Monorepo, Supabase local, migrations base, CI, tokens de design da identidade | Tudo sobe com um comando e o CI passa |
| | 1 | Auth, `profiles` e papéis, RLS base, seed com os dados do protótipo | Cada papel entra e vê só o que deve |
| | 2 | Clientes e vistorias no painel (cadastro, agenda, atribuição) | Vistoria atribuída aparece para a pessoa certa |
| | 3 | App de campo: login, agenda offline, pull | Vistorias do dia aparecem em modo avião |
| | 4 | App de campo: apontamentos, outbox e push | Vistoria feita offline sobe ao reconectar, sem perda |
| | 5 | Fotos: câmera, compressão, fila de upload, galeria no painel | 100 fotos tiradas offline sobem sozinhas |
| | 6 | Modelos de laudo e laudo em PDF (serviço + Gotenberg) | PDF com fotos e identidade gerado em menos de 1 min |
| **2. Operação** | 7 | Pedidos, propostas e contratos de serviço com assinatura digital | Proposta aprovada gera contrato assinado |
| | 8 | Portal do cliente: linha do tempo, documentos, aprovação e assinatura | Cliente acompanha e assina sem falar com a equipe |
| | 9 | Financeiro: cobranças de entrada e saldo, Pix, baixa automática | Pagamento no portal baixa no painel |
| **3. Crescimento** | 10 | Site institucional com captação ligada aos pedidos | Pedido do site vira cliente no painel |
| | 11 | Equipe e contratos de pessoas com alerta de vencimento; relatórios gerenciais | Alerta de contrato vencendo aparece no painel |
| | 12 | Testes ponta a ponta, LGPD, produção, builds de loja | Ambiente de produção no ar |

O protótipo já fixou as telas e as regras das sprints 7 a 11; o que falta lá é o app de campo (sprints 3 a 5) e o PDF real (sprint 6).

---

## Guia de desenvolvimento com o Claude

Este documento é o contrato de trabalho. A cada sessão, o Claude deve ler este arquivo, o [escopo](escopo-plataforma.md) e o `prototipo/dados.js` antes de escrever código.

**Ordem de trabalho**
1. **Prova de conceito do offline primeiro** (sprints 3 a 5): vistoria offline, foto, reconexão e sync sem perda. É o maior risco e o protótipo não o cobre; se falhar, a arquitetura muda.
2. **Banco antes de tela:** migration, RLS e teste da política vêm antes de qualquer componente.
3. **Uma fatia vertical por vez** (banco → função → tela → teste), na ordem dos sprints. Nada de construir todas as tabelas e depois todas as telas.

**Regras para o Claude**
- Toda tabela nova nasce com RLS ligada e um teste por perfil (`socia`, `engenheira`, `arquiteta`, `cliente`).
- Regra de negócio fica no banco ou em função, nunca só no front. As regras de [2.4](#24-regras-de-negócio-validadas-no-protótipo) têm um teste cada.
- Depois de mexer no esquema, regenerar os tipos (`supabase gen types`) antes de mexer no código.
- Segredos (Pix, assinatura, `service_role`) só no serviço ou nas funções, nunca no front nem no app.
- Textos da interface em português do Brasil, copiados do protótipo quando existirem.
- Não alterar contrato, política de privacidade nem texto jurídico sem sinalizar para revisão de advogado.
- Escopo fechado: o que não está no [escopo](escopo-plataforma.md) ou nas [pendências](#pendências-de-produto) é perguntado, não inventado.

**Critério de pronto (por fatia):** migration aplicada, política RLS testada, tipos gerados, tela funcionando com dados reais do seed, teste do fluxo passando e `lint` limpo.

## Do protótipo ao sistema real

O protótipo é HTML, CSS e JavaScript puros, com `localStorage` como banco. Serve para validar fluxo e texto com a cliente; **não é para evoluir em cima**. O que aproveitar e o que trocar:

| No protótipo | No sistema real |
|---|---|
| `dados.js` (semente, ações, status) | Migrations, seed e funções do banco; os textos e as regras migram para os testes |
| `localStorage` + evento `storage` entre abas | Supabase com Realtime |
| Login com qualquer senha, atalhos de demonstração | Supabase Auth; portal com link mágico ou código |
| Barra "Ver como" e botão "Reiniciar dados" | Removidos; viram o ambiente de staging com dados de exemplo |
| Pix simulado ("Já paguei") | Provedor de cobrança com webhook de pagamento |
| Download de `.txt` de exemplo | PDF real do laudo, da proposta e do contrato |
| Contrato como texto fixo no diálogo | Modelo editável revisado por advogado, assinatura por provedor |
| Conclusão e recomendações fixas no código | Conteúdo editável dentro dos modelos de laudo |
| Dados de exemplo: "Nome da sócia", CNPJ `00.000.000/0001-00`, `exemplo.com.br`, fotos do Unsplash | Dados reais da empresa e fotos das vistorias (a lista de fotos está em `shared/img/fotos/FONTES.txt`) |
| Atualização da tela por redesenho total | Componentes React (Next.js) com estado de servidor |

**Identidade visual** (de `prototipo/shared/tokens.css`): azul-marinho `#0C2543` (fundo da logo) e dourado `#E3B714`; Montserrat nos rótulos, Inter no corpo e Source Serif 4 nos títulos grandes; gravidade com cores semânticas (leve verde, moderada âmbar, grave vermelha). Os mesmos tokens devem alimentar o tema do app Flutter.

---

## Pendências de produto

Decisões que mudam este documento:

- [x] **Natureza do produto:** uso interno da Fidelix & Cavalcante, sem multi-tenant nem revenda (30/10/2026)
- [x] **Site:** institucional da empresa, com formulário de pedido ligado ao cadastro de clientes (30/10/2026)
- [x] **Quem desenvolve:** desenvolvimento junto com o Claude
- [ ] **Nome definitivo** do sistema e domínio. "Vistoria" é nome de trabalho; o protótipo usa o nome da empresa
- [ ] **Modelo de laudo:** a empresa não tem; definir seções, normas (ABNT, IBAPE) e se `cautelar` e `patologia` bastam como modelos iniciais
- [ ] **Prazos e orçamento** do desenvolvimento
- [ ] **Cobrança:** Pix, boleto ou cartão, e qual provedor; confirmar a regra de 50% na aprovação e 50% na entrega do laudo
- [ ] **Assinatura:** Autentique, ClickSign ou D4Sign; revisão do contrato por advogado
- [x] **Stack:** Flutter + Next.js + Supabase + serviço Node/TypeScript (30/10/2026)
- [ ] **Entrada do cliente no portal:** link mágico, código ou senha
- [ ] **Prazos prometidos** (2, 10 e 7 dias úteis) e faixas de classificação da fissura: validar com a engenheira
- [ ] **Volume esperado** de vistorias e laudos por mês nos primeiros 12 meses
- [ ] **Nota fiscal:** integração com a contabilidade, em fase posterior
