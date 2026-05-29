# Relatório de Arquitetura — Barramento de APIs Previdência BRB

> Proposta técnica baseada na análise da proposta GS3008-26.  
> Referências: `guia_barramento_servico_corporativo_esb.md`, `guia_completo_wso2.md`, `esb_com_wso2_implementacao.md`

---

## Índice

1. [Contexto do projeto](#1-contexto-do-projeto)
2. [Requisitos identificados](#2-requisitos-identificados)
3. [Decisão arquitetural](#3-decisão-arquitetural)
4. [Stack tecnológica](#4-stack-tecnológica)
5. [Arquitetura proposta](#5-arquitetura-proposta)
6. [Camada de API Gateway — Kong](#6-camada-de-api-gateway--kong)
7. [Camada de Identidade — Keycloak](#7-camada-de-identidade--keycloak)
8. [Camada de Orquestração — Node.js](#8-camada-de-orquestração--nodejs)
9. [Segurança e compliance](#9-segurança-e-compliance)
10. [Observabilidade](#10-observabilidade)
11. [Governança e versionamento](#11-governança-e-versionamento)
12. [Infraestrutura e alta disponibilidade](#12-infraestrutura-e-alta-disponibilidade)
13. [Integrações contempladas](#13-integrações-contempladas)
14. [Alinhamento ao cronograma](#14-alinhamento-ao-cronograma)
15. [Comparativo com WSO2](#15-comparativo-com-wso2)
    - 15.1 [É possível usar WSO2 gratuitamente?](#151-é-possível-usar-wso2-gratuitamente)
16. [Riscos e mitigações](#16-riscos-e-mitigações)
17. [Checklist de escopo](#17-checklist-de-escopo)

---

# 1. Contexto do projeto

A **Previdência BRB** necessita de um Barramento de APIs corporativo que sirva como camada de integração estável, governada e independente entre seus sistemas internos e consumidores externos.

O projeto foi estruturado pela GS3 Tecnologia com as seguintes premissas centrais:

```text
Consumidores externos:
  Aplicativo do participante
  Portal web
  Parceiros, seguradoras, bancos
  Plataforma de adesão digital

Sistemas internos a integrar:
  Sistema de Cadastro
  Sistema de Arrecadação
  Sistema de Benefícios
  Sistema Financeiro / Folha
  APIs externas (PIX, Boletos, Seguros, Bancos)

Requisito técnico obrigatório:
  Tecnologia open-source
  Alta disponibilidade
  Arquitetura escalável
  Compatibilidade com SQL Server
```

O objetivo não é apenas conectar sistemas — é **estabelecer uma camada de governança** que permita que os sistemas internos evoluam sem impactar consumidores externos.

---

# 2. Requisitos identificados

A seguir, os requisitos extraídos da proposta GS3008-26, organizados por categoria.

## 2.1 API Gateway

| # | Requisito |
|---|---|
| G1 | Recepção de requisições HTTPS |
| G2 | Validação de tokens OAuth2 / JWT |
| G3 | Controle de autenticação e autorização |
| G4 | Rate limiting e controle de quotas |
| G5 | Logs centralizados |
| G6 | Controle de CORS |
| G7 | Bloqueio por IP e listas de permissão |

## 2.2 Barramento / Orquestração

| # | Requisito |
|---|---|
| O1 | Roteamento inteligente para sistemas internos |
| O2 | Transformação de payload (request/response mapping) |
| O3 | Padronização de respostas |
| O4 | Tratamento centralizado de erros |
| O5 | Orquestração de múltiplas chamadas internas |
| O6 | Implementação de fallback e circuit breaker |

## 2.3 Governança e Versionamento

| # | Requisito |
|---|---|
| V1 | Estrutura de versionamento de APIs (/v1, /v2, etc.) |
| V2 | Convivência simultânea de versões |
| V3 | Gestão de ciclo de vida das APIs |
| V4 | Catálogo de APIs documentado (Swagger/OpenAPI) |
| V5 | Portal interno de desenvolvedores |

## 2.4 Segurança e Compliance

| # | Requisito |
|---|---|
| S1 | Criptografia TLS 1.2+ |
| S2 | Adequação à LGPD |
| S3 | Logs auditáveis |
| S4 | Registro de trilhas de acesso |
| S5 | Controle granular por perfil |
| S6 | Proteção contra ataques OWASP Top 10 |

## 2.5 Observabilidade e Monitoramento

| # | Requisito |
|---|---|
| M1 | Dashboard de consumo de APIs |
| M2 | Monitoramento de disponibilidade |
| M3 | Métricas de latência |
| M4 | Alertas automáticos |
| M5 | Integração com SIEM (se aplicável) |

---

# 3. Decisão arquitetural

## 3.1 Padrão adotado

O projeto **não é um ESB clássico**.

O perfil da Previdência BRB é:

```text
Sistemas internos com banco SQL Server
APIs externas REST modernas (PIX, Bancos, Seguros)
Consumidores REST (app mobile, portal, parceiros)
Sem legado SOAP pesado ou mainframe documentado
Necessidade de governança, segurança e observabilidade
Time de entrega de ~50 dias úteis
```

Esse perfil indica uma arquitetura **API Gateway + Orquestrador**, não um ESB com transformação XML/SOAP pesada.

O padrão adotado é:

```text
API Gateway (Kong)
  └── Camada de Orquestração (Node.js)
        └── Sistemas internos e APIs externas

Identidade centralizada (Keycloak)
Observabilidade (Prometheus + Grafana + Loki + Jaeger)
```

## 3.2 Princípios arquiteturais

```text
1. Separação de responsabilidades
   Gateway cuida de entrada, segurança e tráfego.
   Orquestrador cuida de lógica de integração.
   Identidade é responsabilidade do Keycloak.

2. Contrato externo estável
   Os consumidores enxergam apenas a API do Gateway.
   Mudanças internas não afetam o contrato externo.

3. Versionamento explícito
   Toda API nasce versionada (/v1, /v2).
   Versões antigas convivem até descontinuação planejada.

4. Falha controlada
   Circuit Breaker em todas as chamadas a sistemas externos.
   Fallback definido para cada integração crítica.
   Erros padronizados, sem exposição de detalhes internos.

5. Rastreabilidade ponta a ponta
   Correlation ID propagado em todas as chamadas.
   Logs estruturados em JSON.
   Tracing distribuído com Jaeger.

6. Open-source real
   Sem licença proprietária.
   Sem lock-in de plataforma.
   Todas as tecnologias com comunidade ativa e suporte de mercado.
```

---

# 4. Stack tecnológica

| Camada | Tecnologia | Versão recomendada | Licença |
|---|---|---|---|
| API Gateway | **Kong OSS** | 3.x | Apache 2.0 |
| Identidade / Auth | **Keycloak** | 24.x | Apache 2.0 |
| Orquestração | **Node.js + Fastify** | Node 22 LTS | MIT |
| Circuit Breaker | **opossum** (npm) | 8.x | Apache 2.0 |
| HTTP Client | **axios** (npm) | 1.x | MIT |
| Banco de dados | **SQL Server** | Existente | Microsoft |
| Driver SQL Server | **mssql** (npm) | 11.x | MIT |
| Documentação API | **Swagger UI + OpenAPI 3.0** | 5.x | Apache 2.0 |
| Métricas | **Prometheus + Grafana** | 2.x / 10.x | Apache 2.0 |
| Logs | **Grafana Loki + Promtail** | 3.x | AGPL 3.0 |
| Tracing | **Jaeger + OpenTelemetry** | 1.x | Apache 2.0 |
| Alertas | **Alertmanager** | 0.27.x | Apache 2.0 |
| Containers | **Docker + Docker Compose** | 26.x | Apache 2.0 |
| Orquestração container | **Kubernetes** (prod) | 1.30.x | Apache 2.0 |

### Por que essa stack e não WSO2?

```text
WSO2 é a escolha certa quando há:
  Legado SOAP pesado (mainframe, sistemas dos anos 2000)
  Transformações XML/XSLT complexas
  Protocolos como JMS, MQ, SFTP centralizados
  Time especializado em plataforma WSO2

O projeto Previdência BRB tem:
  Sistemas internos com SQL Server (acesso via API Node.js)
  APIs externas REST modernas (PIX, Bancos, Seguros)
  Consumidores REST (app, portal, parceiros)
  Prazo apertado (~50 dias úteis)
  Requisito de open-source sem pressão de licença

Resultado:
  Kong + Keycloak + Node.js entrega o mesmo resultado
  com menor complexidade operacional,
  menor custo de infraestrutura,
  e maior disponibilidade de profissionais no mercado.
```

---

# 5. Arquitetura proposta

```text
                    ┌──────────────────────────────────────────┐
                    │               Consumidores                │
                    │  App Participante  │  Portal Web          │
                    │  Parceiros         │  Plataforma Adesão   │
                    │  Bancos / Seguros  │  Integrações futuras │
                    └──────────────────┬───────────────────────┘
                                       │ HTTPS / TLS 1.2+
                                       ▼
                    ┌──────────────────────────────────────────┐
                    │            Kong API Gateway               │
                    │  ──────────────────────────────────────  │
                    │  TLS 1.2+ termination                     │
                    │  Validação JWT (Keycloak JWKS)            │
                    │  Autenticação OAuth2                      │
                    │  Rate limiting / Quotas por consumidor    │
                    │  CORS                                     │
                    │  Bloqueio por IP / ACL                    │
                    │  Plugins OWASP (request-validator)        │
                    │  Logs de acesso centralizados             │
                    │  Métricas Prometheus                      │
                    │  Tracing OpenTelemetry → Jaeger           │
                    └──────────────────┬───────────────────────┘
                                       │
                                       ▼
                    ┌──────────────────────────────────────────┐
                    │       Orquestrador — Node.js (Fastify)    │
                    │  ──────────────────────────────────────  │
                    │  Roteamento inteligente por domínio       │
                    │  Transformação de payload                 │
                    │  Padronização de respostas                │
                    │  Orquestração de múltiplas chamadas       │
                    │  Circuit Breaker (opossum) por sistema    │
                    │  Fallback configurado por integração      │
                    │  Tratamento centralizado de erros         │
                    │  Correlation ID propagado                 │
                    │  Mascaramento LGPD nos logs               │
                    │  Métricas Prometheus customizadas         │
                    └──────┬───────────────────────────────────┘
                           │
       ┌───────────────────┼────────────────────────────────┐
       │                   │                                │
       ▼                   ▼                                ▼
┌────────────┐   ┌──────────────────┐           ┌──────────────────┐
│  Cadastro  │   │  Arrecadação     │           │   Benefícios     │
│ SQL Server │   │  SQL Server      │           │   SQL Server     │
└────────────┘   └──────────────────┘           └──────────────────┘
       │                   │                                │
       ▼                   ▼                                ▼
┌────────────┐   ┌──────────────────┐           ┌──────────────────┐
│ Financeiro │   │  APIs Externas   │           │  Plataforma      │
│ Folha      │   │  PIX / Boleto    │           │  Adesão Digital  │
│ SQL Server │   │  Bancos / Seguros│           │                  │
└────────────┘   └──────────────────┘           └──────────────────┘

  ┌──────────────────────┐     ┌────────────────────────────────────┐
  │       Keycloak        │     │          Observabilidade            │
  │  ─────────────────── │     │  ──────────────────────────────── │
  │  OAuth2 / OIDC / JWT  │     │  Prometheus    → métricas          │
  │  MFA                  │     │  Grafana       → dashboards        │
  │  SSO                  │     │  Grafana Loki  → logs              │
  │  Gestão de clientes   │     │  Jaeger        → tracing           │
  │  Gestão de escopos    │     │  Alertmanager  → alertas           │
  │  JWKS endpoint        │     │                                    │
  └──────────────────────┘     └────────────────────────────────────┘
```

---

# 6. Camada de API Gateway — Kong

## 6.1 Responsabilidades

O Kong é a **única porta de entrada** de todos os consumidores. Nenhum sistema interno é acessado diretamente.

```text
Toda chamada externa passa pelo Kong.
O Kong valida, controla e registra antes de encaminhar.
O orquestrador Node.js nunca é acessado diretamente.
```

## 6.2 Plugins utilizados

| Plugin Kong | Requisito atendido |
|---|---|
| `jwt` | G2 — Validação de JWT emitido pelo Keycloak |
| `oauth2` | G3 — Fluxo OAuth2 completo |
| `rate-limiting` | G4 — Rate limiting por consumidor e por API |
| `cors` | G6 — Controle de CORS por origem |
| `ip-restriction` | G7 — Bloqueio por IP / allowlist |
| `acl` | S5 — Controle granular por perfil/grupo |
| `request-validator` | S6 — Validação de schema de entrada (OWASP) |
| `response-transformer` | O3 — Injeção de headers padronizados |
| `bot-detection` | S6 — Proteção básica contra bots |
| `prometheus` | M1/M3 — Métricas de consumo e latência |
| `opentelemetry` | M2 — Tracing distribuído via Jaeger |
| `file-log` / `http-log` | G5/S3/S4 — Logs de acesso e trilhas de auditoria |
| `request-termination` | V3 — Bloquear rotas em manutenção ou descontinuadas |

## 6.3 Estrutura de rotas

```text
/v1/cadastro/*        → orquestrador → Sistema Cadastro
/v1/arrecadacao/*     → orquestrador → Sistema Arrecadação
/v1/beneficios/*      → orquestrador → Sistema Benefícios
/v1/financeiro/*      → orquestrador → Sistema Financeiro
/v1/pagamentos/pix/*  → orquestrador → API PIX externa
/v1/pagamentos/boleto/* → orquestrador → API Boleto externa
/v1/seguros/*         → orquestrador → API Seguros externa
/v1/adesao/*          → orquestrador → Plataforma Adesão
```

## 6.4 Configuração declarativa (deck)

O Kong suporta configuração via arquivo YAML versionável no Git:

```yaml
# kong.yaml
_format_version: "3.0"

services:
  - name: orquestrador
    url: http://orquestrador:3000
    plugins:
      - name: prometheus
      - name: opentelemetry
        config:
          endpoint: http://jaeger:4318/v1/traces

routes:
  - name: cadastro-v1
    service: orquestrador
    paths: ["/v1/cadastro"]
    strip_path: false
    plugins:
      - name: jwt
      - name: rate-limiting
        config:
          minute: 1000
          policy: local
      - name: cors
        config:
          origins: ["https://app.previdenciabrb.com.br"]
          methods: ["GET", "POST", "PUT", "PATCH"]
          headers: ["Authorization", "Content-Type", "X-Correlation-Id"]
```

---

# 7. Camada de Identidade — Keycloak

## 7.1 Responsabilidades

```text
Emitir tokens JWT assinados (RS256)
Validar credenciais de aplicações consumidoras
Controlar escopos por operação
MFA para acessos administrativos
SSO entre portais internos
Expor JWKS endpoint (Kong valida tokens via JWKS)
```

## 7.2 Configuração de Realm

```text
Realm: previdencia-brb

Clients (aplicações consumidoras):
  app-participante     → grant: authorization_code + PKCE
  portal-interno       → grant: authorization_code
  parceiro-seguradora  → grant: client_credentials
  parceiro-banco       → grant: client_credentials
  plataforma-adesao    → grant: authorization_code

Escopos por domínio:
  cadastro:leitura
  cadastro:escrita
  arrecadacao:leitura
  arrecadacao:escrita
  beneficios:leitura
  beneficios:escrita
  financeiro:leitura
  pagamentos:pix
  pagamentos:boleto
  seguros:consulta
```

## 7.3 Fluxo de autenticação — App Participante

```text
1. App abre tela de login
2. Redireciona para Keycloak (Authorization Code + PKCE)
3. Participante autentica (usuário/senha + MFA opcional)
4. Keycloak emite access_token JWT + refresh_token
5. App usa access_token no header: Authorization: Bearer <token>
6. Kong valida assinatura via JWKS e verifica escopos
7. Kong encaminha para orquestrador se válido
```

## 7.4 Fluxo de autenticação — Parceiro (machine-to-machine)

```text
1. Parceiro autentica com client_id + client_secret
   POST /realms/previdencia-brb/protocol/openid-connect/token
   grant_type=client_credentials

2. Keycloak emite access_token com escopos do parceiro

3. Parceiro usa token nas chamadas à API

4. Kong valida e controla rate limit por client_id
```

---

# 8. Camada de Orquestração — Node.js

## 8.1 Responsabilidades

O orquestrador é onde vive a **lógica de integração**:

```text
Receber a requisição já autenticada do Kong
Rotear para o sistema interno correto
Transformar payload quando necessário
Orquestrar múltiplas chamadas quando um endpoint
  depende de mais de um sistema
Aplicar Circuit Breaker em cada sistema externo
Padronizar a resposta antes de devolver ao Kong
Tratar erros de forma centralizada
Propagar Correlation ID em todas as chamadas
Mascarar dados sensíveis nos logs (LGPD)
```

## 8.2 Estrutura do projeto

```text
orquestrador/
├── src/
│   ├── routes/
│   │   ├── v1/
│   │   │   ├── cadastro.routes.js
│   │   │   ├── arrecadacao.routes.js
│   │   │   ├── beneficios.routes.js
│   │   │   ├── financeiro.routes.js
│   │   │   └── pagamentos.routes.js
│   ├── services/
│   │   ├── cadastro.service.js
│   │   ├── arrecadacao.service.js
│   │   ├── beneficios.service.js
│   │   ├── financeiro.service.js
│   │   ├── pix.service.js
│   │   ├── boleto.service.js
│   │   └── seguros.service.js
│   ├── orchestrators/
│   │   └── adesao.orchestrator.js   ← orquestra cadastro + beneficios + financeiro
│   ├── middleware/
│   │   ├── correlationId.js         ← gera / propaga X-Correlation-Id
│   │   ├── errorHandler.js          ← tratamento centralizado de erros
│   │   ├── lgpdMask.js              ← mascaramento CPF / conta / dados pessoais
│   │   └── requestLogger.js         ← log estruturado JSON
│   ├── circuit/
│   │   └── breakers.js              ← uma instância opossum por sistema externo
│   ├── db/
│   │   └── sqlserver.js             ← pool de conexões SQL Server (mssql)
│   └── config/
│       └── index.js                 ← variáveis de ambiente
├── openapi/
│   └── previdencia-brb-v1.yaml
├── test/
│   ├── unit/
│   └── integration/
└── docker-compose.yml
```

## 8.3 Correlation ID

```javascript
// middleware/correlationId.js
import { randomUUID } from 'crypto'

export function correlationIdMiddleware(req, reply, done) {
  const id = req.headers['x-correlation-id'] || randomUUID()
  req.correlationId = id
  reply.header('X-Correlation-Id', id)
  done()
}
```

## 8.4 Circuit Breaker por sistema

```javascript
// circuit/breakers.js
import CircuitBreaker from 'opossum'

const defaultOptions = {
  timeout: 5000,               // 5s para considerar falha
  errorThresholdPercentage: 50, // abre com 50% de erros
  resetTimeout: 30000,          // testa novamente após 30s
  volumeThreshold: 5,           // mínimo de chamadas para avaliar
}

export const breakerCadastro      = new CircuitBreaker(callCadastro, defaultOptions)
export const breakerArrecadacao   = new CircuitBreaker(callArrecadacao, defaultOptions)
export const breakerBeneficios    = new CircuitBreaker(callBeneficios, defaultOptions)
export const breakerFinanceiro    = new CircuitBreaker(callFinanceiro, defaultOptions)
export const breakerPix           = new CircuitBreaker(callPix, { ...defaultOptions, timeout: 10000 })
export const breakerSeguradora    = new CircuitBreaker(callSeguradora, defaultOptions)

// Expor eventos para métricas Prometheus
breakerCadastro.on('open',     () => counter.inc({ sistema: 'cadastro',    estado: 'aberto' }))
breakerCadastro.on('close',    () => counter.inc({ sistema: 'cadastro',    estado: 'fechado' }))
breakerCadastro.on('halfOpen', () => counter.inc({ sistema: 'cadastro',    estado: 'semi-aberto' }))
```

## 8.5 Tratamento centralizado de erros

```javascript
// middleware/errorHandler.js
export function errorHandler(error, req, reply) {
  const correlationId = req.correlationId

  // Circuit breaker aberto
  if (error.code === 'EOPENBREAKER') {
    return reply.status(503).send({
      codigo: 'SERVICO_INDISPONIVEL',
      mensagem: 'Serviço temporariamente indisponível.',
      correlationId,
    })
  }

  // Timeout
  if (error.code === 'ETIMEDOUT' || error.message?.includes('timeout')) {
    return reply.status(504).send({
      codigo: 'TIMEOUT',
      mensagem: 'O serviço não respondeu no tempo esperado.',
      correlationId,
    })
  }

  // Erro negocial vindo do sistema interno (4xx)
  if (error.response?.status >= 400 && error.response?.status < 500) {
    return reply.status(error.response.status).send({
      codigo: error.response.data?.codigo || 'REQUISICAO_INVALIDA',
      mensagem: error.response.data?.mensagem || 'Dados inválidos.',
      correlationId,
    })
  }

  // Erro interno genérico
  req.log.error({ err: error, correlationId }, 'Erro interno não tratado')
  return reply.status(500).send({
    codigo: 'ERRO_INTERNO',
    mensagem: 'Não foi possível processar a solicitação.',
    correlationId,
  })
}
```

## 8.6 Orquestração de múltiplas chamadas — exemplo adesão

```javascript
// orchestrators/adesao.orchestrator.js
export async function processarAdesao(dadosAdesao, correlationId) {

  // 1. Validar cadastro do participante
  const cadastro = await breakerCadastro.fire({
    cpf: dadosAdesao.cpf,
    correlationId,
  })

  if (!cadastro.elegivel) {
    throw { response: { status: 422, data: {
      codigo: 'PARTICIPANTE_INELEGIVEL',
      mensagem: 'Participante não elegível para adesão.',
    }}}
  }

  // 2. Consultar plano de benefícios em paralelo com cálculo financeiro
  const [plano, simulacao] = await Promise.all([
    breakerBeneficios.fire({ cpf: dadosAdesao.cpf, correlationId }),
    breakerFinanceiro.fire({ cpf: dadosAdesao.cpf, salario: dadosAdesao.salarioBruto, correlationId }),
  ])

  // 3. Registrar adesão
  const adesao = await breakerArrecadacao.fire({
    cpf: dadosAdesao.cpf,
    planoId: plano.id,
    contribuicao: simulacao.contribuicaoSugerida,
    correlationId,
  })

  return {
    protocolo: adesao.protocolo,
    plano: plano.nome,
    contribuicaoMensal: simulacao.contribuicaoSugerida,
    dataEfetivacao: adesao.dataEfetivacao,
  }
}
```

## 8.7 Mascaramento LGPD nos logs

```javascript
// middleware/lgpdMask.js
const CAMPOS_SENSIVEIS = ['cpf', 'senha', 'conta', 'agencia', 'cartao', 'telefone', 'email']

export function mascarar(obj) {
  if (!obj || typeof obj !== 'object') return obj
  const result = { ...obj }
  for (const campo of CAMPOS_SENSIVEIS) {
    if (result[campo]) {
      result[campo] = mascararValor(campo, result[campo])
    }
  }
  return result
}

function mascararValor(campo, valor) {
  if (campo === 'cpf')    return String(valor).replace(/(\d{3})\d{6}(\d{2})/, '$1.***.***-$2')
  if (campo === 'cartao') return String(valor).replace(/\d(?=\d{4})/g, '*')
  if (campo === 'email')  return String(valor).replace(/(.{2}).+(@.+)/, '$1***$2')
  return '***'
}
```

---

# 9. Segurança e compliance

## 9.1 Mapa de requisitos atendidos

| Requisito | Como é atendido |
|---|---|
| TLS 1.2+ (S1) | Kong termina TLS com certificado da Previdência BRB |
| OAuth2 / JWT (G2/G3) | Keycloak emite tokens; Kong valida via JWKS |
| Controle granular por perfil (S5) | Escopos Keycloak + plugin ACL do Kong |
| LGPD (S2) | Mascaramento no orquestrador; logs sem dados pessoais |
| Logs auditáveis (S3) | Kong file-log + http-log; logs estruturados JSON |
| Trilhas de acesso (S4) | Toda chamada registrada com client_id, IP, timestamp, rota, status |
| OWASP Top 10 (S6) | Plugin request-validator (injection), rate-limiting (DoS), bot-detection |
| Rate limiting (G4) | Plugin rate-limiting do Kong por consumer e por rota |
| Bloqueio por IP (G7) | Plugin ip-restriction do Kong |

## 9.2 LGPD — dados que não devem aparecer nos logs

```text
CPF              → mascarar: 123.***.***-45
Número de conta  → mascarar: ****5678
E-mail           → mascarar: pa***@email.com
Telefone         → mascarar: (61) 9****-1234
Dados bancários  → não logar
Senhas           → nunca logar
Tokens JWT       → logar apenas os primeiros 20 caracteres
```

## 9.3 OWASP Top 10 — controles implementados

| Risco OWASP | Controle |
|---|---|
| A01 Broken Access Control | OAuth2 + escopos Keycloak |
| A02 Cryptographic Failures | TLS 1.2+, tokens RS256 |
| A03 Injection | request-validator (schema JSON Schema) |
| A04 Insecure Design | separação Gateway / Orquestrador / Sistemas internos |
| A05 Security Misconfiguration | configuração declarativa versionada no Git |
| A06 Vulnerable Components | pipeline CI verificando dependências (npm audit) |
| A07 Auth Failures | JWT expiração curta (15min access_token), refresh_token controlado |
| A09 Security Logging | logs estruturados, trilha completa de acesso |
| A10 SSRF | orquestrador não aceita URLs dinâmicas de entrada |

---

# 10. Observabilidade

## 10.1 Stack completa

```text
Prometheus   → coleta métricas do Kong, Node.js e Keycloak
Grafana      → dashboards de visualização
Grafana Loki → agregação de logs estruturados JSON
Promtail     → agente de coleta de logs (Kong + Node.js)
Jaeger       → tracing distribuído ponta a ponta
Alertmanager → alertas por e-mail / webhook / Slack
```

## 10.2 Correlation ID ponta a ponta

```text
Consumidor → Kong → Orquestrador → Sistema interno
              │          │               │
              └──────────┴───────────────┘
                   X-Correlation-Id propagado
                   em todos os logs e traces
```

Exemplo de log estruturado JSON:

```json
{
  "timestamp": "2026-05-21T14:03:01.012Z",
  "level": "INFO",
  "correlationId": "550e8400-e29b-41d4-a716-446655440000",
  "servico": "cadastro",
  "operacao": "consultar-participante",
  "consumidor": "app-participante",
  "statusHttp": 200,
  "tempoMs": 145,
  "cpf": "123.***.***-00"
}
```

## 10.3 Dashboards Grafana recomendados

**Dashboard 1 — Visão Geral do Barramento:**

```text
Requisições totais por API (últimas 1h)
Taxa de erro 4xx por API
Taxa de erro 5xx por API
Latência P50 / P95 / P99
Consumidores com maior volume
Rotas com maior taxa de erro
```

**Dashboard 2 — Circuit Breakers:**

```text
Estado atual de cada circuit breaker (Fechado / Aberto / Semi-aberto)
Histórico de abertura de circuito por sistema
Tempo médio em estado aberto
Chamadas bloqueadas por circuito aberto
```

**Dashboard 3 — Segurança e Auditoria:**

```text
Tokens rejeitados (inválido / expirado)
Requisições bloqueadas por rate limiting
IPs bloqueados
Tentativas de autenticação inválidas (Keycloak)
```

## 10.4 Alertas configurados

| Alerta | Condição | Severidade |
|---|---|---|
| Alta taxa de erro | `error_rate > 5%` por 5 minutos | Critical |
| Latência alta | `p95_latency > 2s` por 5 minutos | Warning |
| Circuit Breaker aberto | qualquer breaker aberto > 30s | Critical |
| Indisponibilidade | healthcheck falhou 3x consecutivas | Critical |
| Rate limit atingido | > 100 bloqueios/min | Warning |
| Token inválido em massa | > 50 rejeições/min | Warning |

---

# 11. Governança e versionamento

## 11.1 Versionamento de APIs

Todas as APIs nascem com versão explícita no path:

```text
https://api.previdenciabrb.com.br/v1/cadastro/participante
https://api.previdenciabrb.com.br/v2/cadastro/participante
```

## 11.2 Ciclo de vida de cada versão

```text
DESENVOLVIMENTO  → branch de feature, sem tráfego real
HOMOLOGAÇÃO      → ambiente HML, testes internos e de parceiros
PRODUÇÃO         → versão ativa, consumidores em uso
DEPRECIADA       → funcional, com header Deprecation + Sunset
DESCONTINUADA    → retorna HTTP 410 Gone com link para nova versão
```

Header de depreciação (injetado pelo Kong via response-transformer):

```text
Deprecation: true
Sunset: Sat, 31 Dec 2026 23:59:59 GMT
Link: <https://api.previdenciabrb.com.br/v2/cadastro>; rel="successor-version"
```

## 11.3 Portal de desenvolvedores

O portal interno usa **Swagger UI** servindo o arquivo `openapi.yaml` versionado no Git.

```text
https://portal.previdenciabrb.com.br/docs

Conteúdo:
  Lista de todas as APIs disponíveis
  Documentação de cada endpoint (parâmetros, exemplos, erros)
  Autenticação interativa (Try it out)
  Política de versionamento e depreciação
  Contatos de suporte
```

## 11.4 OpenAPI como contrato

O arquivo `openapi.yaml` é a **fonte de verdade** do contrato:

```text
Versionado no Git junto com o código
Validado no pipeline de CI (lint + schema check)
Importado pelo Kong via deck para configurar rotas
Servido pelo Swagger UI no portal
Usado nos testes de contrato (jest + supertest)
```

---

# 12. Infraestrutura e alta disponibilidade

## 12.1 Topologia de produção

```text
                    Load Balancer (Nginx / AWS ALB)
                           │
              ┌────────────┼────────────┐
              ▼            ▼            ▼
         Kong Node 1   Kong Node 2   Kong Node 3
              │            │            │
              └────────────┼────────────┘
                           │
              ┌────────────┼────────────┐
              ▼            ▼            ▼
          Orq. Node 1  Orq. Node 2  Orq. Node 3
              │
        ┌─────┴──────┐
        ▼            ▼
   Kong DB        Keycloak DB
  (PostgreSQL)   (PostgreSQL)

  SQL Server     Keycloak Cluster
  (existente)    (2 instâncias)
```

## 12.2 Requisitos mínimos por componente

| Componente | CPU | RAM | Instâncias mínimas |
|---|---|---|---|
| Kong Gateway | 2 vCPU | 512 MB | 2 (HA) |
| Orquestrador Node.js | 1 vCPU | 256 MB | 2 (HA) |
| Keycloak | 2 vCPU | 1 GB | 2 (HA) |
| PostgreSQL (Kong DB) | 2 vCPU | 2 GB | 1 + backup |
| PostgreSQL (Keycloak DB) | 2 vCPU | 2 GB | 1 + backup |
| Prometheus | 2 vCPU | 2 GB | 1 |
| Grafana | 1 vCPU | 512 MB | 1 |
| Loki | 2 vCPU | 1 GB | 1 |
| Jaeger | 1 vCPU | 512 MB | 1 |

## 12.3 Docker Compose — ambiente de desenvolvimento

```yaml
version: "3.9"

services:
  kong-db:
    image: postgres:16
    environment:
      POSTGRES_DB: kong
      POSTGRES_USER: kong
      POSTGRES_PASSWORD: ${KONG_DB_PASSWORD}
    volumes:
      - kong-db-data:/var/lib/postgresql/data

  kong-migration:
    image: kong:3.7
    command: kong migrations bootstrap
    environment:
      KONG_DATABASE: postgres
      KONG_PG_HOST: kong-db
      KONG_PG_USER: kong
      KONG_PG_PASSWORD: ${KONG_DB_PASSWORD}
    depends_on:
      - kong-db

  kong:
    image: kong:3.7
    environment:
      KONG_DATABASE: postgres
      KONG_PG_HOST: kong-db
      KONG_PG_USER: kong
      KONG_PG_PASSWORD: ${KONG_DB_PASSWORD}
      KONG_PROXY_LISTEN: "0.0.0.0:8000, 0.0.0.0:8443 ssl"
      KONG_ADMIN_LISTEN: "0.0.0.0:8001"
      KONG_PLUGINS: "bundled,opentelemetry"
      KONG_TRACING_INSTRUMENTATIONS: "all"
      KONG_TRACING_SAMPLING_RATE: "1.0"
    ports:
      - "8000:8000"
      - "8443:8443"
      - "8001:8001"
    depends_on:
      - kong-migration

  keycloak-db:
    image: postgres:16
    environment:
      POSTGRES_DB: keycloak
      POSTGRES_USER: keycloak
      POSTGRES_PASSWORD: ${KEYCLOAK_DB_PASSWORD}
    volumes:
      - keycloak-db-data:/var/lib/postgresql/data

  keycloak:
    image: quay.io/keycloak/keycloak:24.0
    command: start-dev
    environment:
      KC_DB: postgres
      KC_DB_URL: jdbc:postgresql://keycloak-db:5432/keycloak
      KC_DB_USERNAME: keycloak
      KC_DB_PASSWORD: ${KEYCLOAK_DB_PASSWORD}
      KEYCLOAK_ADMIN: admin
      KEYCLOAK_ADMIN_PASSWORD: ${KEYCLOAK_ADMIN_PASSWORD}
    ports:
      - "8080:8080"
    depends_on:
      - keycloak-db

  orquestrador:
    build: ./orquestrador
    environment:
      PORT: 3000
      CADASTRO_URL: http://sistema-cadastro
      ARRECADACAO_URL: http://sistema-arrecadacao
      BENEFICIOS_URL: http://sistema-beneficios
      FINANCEIRO_URL: http://sistema-financeiro
      PIX_URL: ${PIX_EXTERNO_URL}
      DB_SERVER: ${SQL_SERVER_HOST}
      DB_DATABASE: ${SQL_SERVER_DB}
      DB_USER: ${SQL_SERVER_USER}
      DB_PASSWORD: ${SQL_SERVER_PASSWORD}
    ports:
      - "3000:3000"

  prometheus:
    image: prom/prometheus:v2.52.0
    volumes:
      - ./observabilidade/prometheus.yml:/etc/prometheus/prometheus.yml
    ports:
      - "9090:9090"

  grafana:
    image: grafana/grafana:10.4.0
    ports:
      - "3001:3000"
    volumes:
      - grafana-data:/var/lib/grafana

  loki:
    image: grafana/loki:3.0.0
    ports:
      - "3100:3100"

  jaeger:
    image: jaegertracing/all-in-one:1.57
    ports:
      - "16686:16686"
      - "4318:4318"

volumes:
  kong-db-data:
  keycloak-db-data:
  grafana-data:
```

---

# 13. Integrações contempladas

| Sistema | Tipo | Protocolo | Observações |
|---|---|---|---|
| Sistema de Cadastro | Interno | REST / SQL Server | Consulta e atualização de participantes |
| Sistema de Arrecadação | Interno | REST / SQL Server | Contribuições, competências, débitos |
| Sistema de Benefícios | Interno | REST / SQL Server | Planos, elegibilidade, cálculo de benefício |
| Sistema Financeiro / Folha | Interno | REST / SQL Server | Folha, consignações, repasses |
| API PIX | Externa | REST (Banco Central) | Circuit breaker com timeout de 10s |
| API Boleto | Externa | REST (banco emissor) | Circuit breaker, fallback para reemissão |
| APIs Bancos | Externa | REST | Autenticação OAuth2 por banco |
| APIs Seguradoras | Externa | REST | Contratos, sinistros, prêmios |
| Plataforma Adesão Digital | Interna | REST | Orquestração com cadastro + benefícios + financeiro |
| Aplicativo do Participante | Consumidor | REST | Principal canal digital |

---

# 14. Alinhamento ao cronograma

| Sprint (PDF) | Período | Entrega | Tecnologias |
|---|---|---|---|
| **Sprint 1** — Arquitetura e Desenho | 18/05 → 29/05/2026 | Diagrama final aprovado, decisões técnicas registradas, OpenAPI v1 base, ambiente Docker local funcionando, Keycloak com realm configurado | Kong + Keycloak + Node.js (setup) |
| **Gate 1** — Aprovação Previdência BRB | 01/06 → 05/06/2026 | Apresentação da arquitetura e validação | — |
| **Sprint 2 e 3** — Núcleo do Barramento | 08/06 → 03/07/2026 | Kong com todos os plugins configurados, Keycloak integrado, Orquestrador Node.js com rotas dos 7 sistemas, circuit breaker em todos os sistemas externos, tratamento de erros, correlation ID, logs estruturados, testes de integração | Kong + Keycloak + Node.js completo |
| **Gate 2** — Aprovação | 06/07 → 10/07/2026 | Demonstração do barramento funcionando ponta a ponta | — |
| **Sprint 4** — Implantação e Testes | 13/07 → 24/07/2026 | Deploy no ambiente do cliente, testes de carga, observabilidade completa (Prometheus + Grafana + Loki + Jaeger), ajustes de performance, testes de segurança | Docker/K8s, stack de observabilidade |
| **Gate 3** — Aprovação | 27/07 → 31/07/2026 | Validação em ambiente produtivo | — |
| **Sprint 5** — Documentação e KT | 03/08 → 14/08/2026 | Portal Swagger publicado, runbook de operações, dashboards Grafana documentados, transferência de conhecimento para time da Previdência BRB | Swagger UI, Grafana, documentação |
| **Encerramento** | 18/08 → 07/10/2026 | Avaliação final conjunta | — |

---

# 15. Comparativo com WSO2

WSO2 foi considerado e descartado para este projeto. Razões:

| Critério | WSO2 (MI + APIM) | Kong + Keycloak + Node.js |
|---|---|---|
| Curva de aprendizado | Alta — XML Synapse, plataforma fechada | Baixa — tecnologias mainstream |
| Custo de infra | Alto — JVM ~2GB RAM por instância | Baixo — Kong ~256MB, Node.js ~128MB |
| Velocidade de entrega | Menor — configuração XML verbosa | Maior — código Node.js direto |
| Perfil de legado | Ideal para SOAP/mainframe/JMS | Não se aplica ao projeto |
| Perfil de APIs REST | Possível, mas excessivo | Natural |
| SQL Server | Possível, não nativo | Total — driver `mssql` npm |
| Open-source real | Apache 2.0 gratuito; patches antecipados e suporte exigem assinatura paga | 100% open-source sem pressão de assinatura |
| Profissionais no mercado | Escasso | Amplo (Node.js + Kong + Keycloak) |
| LGPD / mascaramento | Configuração XML | Código Node.js flexível |
| Customização de orquestração | Via XML Synapse | Via código Node.js direto |

**Conclusão:** WSO2 seria a escolha certa se o projeto tivesse sistemas legados SOAP, mainframe ou filas JMS/MQ. O projeto da Previdência BRB é REST-first com SQL Server — Kong + Keycloak + Node.js entrega o mesmo resultado com menor complexidade, menor custo e maior velocidade.

## 15.1 É possível usar WSO2 gratuitamente?

**Sim.** Todos os produtos WSO2 são licenciados sob **Apache 2.0** e podem ser usados em produção sem nenhum custo de licença.

WSO2 **não tem divisão community vs. enterprise**: o produto open-source é o mesmo produto enterprise — todas as funcionalidades estão disponíveis gratuitamente.

| O que é gratuito | O que é pago (Subscription) |
|---|---|
| WSO2 API Manager completo | Suporte comercial SLA (24/7) |
| WSO2 Identity Server completo | Patches de segurança antecipados |
| WSO2 Micro Integrator completo | Atualizações gerenciadas (WSO2 Updates) |
| Uso em produção, sem limite de APIs ou usuários | Consultoria e treinamento oficial |
| Código-fonte público no GitHub | Acesso ao portal de suporte WSO2 |

```text
Resumo:
  - Licença: Apache 2.0 — pode usar, modificar e distribuir livremente
  - Funcionalidades: 100% disponíveis sem assinatura
  - O que a assinatura paga adiciona: suporte, patches antecipados, SLA
  - Sem cláusula "open core" que bloqueia features avançadas
```

### Por que o comparativo da tabela acima menciona "pressão para suporte pago"?

O modelo de negócio da WSO2 é baseado em vender suporte e serviços em torno do produto open-source. Na prática, para uso em produção corporativa, a pressão existe na forma de:

- **Patches de segurança**: versões sem assinatura recebem patches com atraso ou precisam aplicar manualmente a partir do GitHub
- **WSO2 Updates Tool**: a ferramenta de update automatizado exige conta/assinatura
- **Documentação e suporte**: o suporte oficial é pago; a comunidade existe mas é menor que Kong ou Keycloak

### Impacto no projeto Previdência BRB

Mesmo sendo gratuito, WSO2 continuaria sendo a escolha errada para este projeto, pelos motivos técnicos já listados (SOAP/JMS, peso JVM, curva de aprendizado, velocidade de entrega). A questão de custo de licença é irrelevante — a decisão é técnica e de prazo, não financeira.

---

# 16. Riscos e mitigações

| Risco | Probabilidade | Impacto | Mitigação |
|---|---|---|---|
| APIs dos sistemas internos não existem (acesso direto ao SQL Server) | Alta | Alto | Orquestrador acessa SQL Server via `mssql`; não depende de APIs dos sistemas legados |
| Sistemas externos (PIX, Bancos) com instabilidade | Média | Alto | Circuit Breaker + fallback em todas as integrações externas |
| Time sem experiência em Kong | Baixa | Médio | Kong tem curva suave; configuração declarativa via `deck`; documentação oficial completa |
| Prazo apertado (50 dias úteis) | Média | Alto | Stack lean (sem plataformas pesadas); entregas incrementais por sprint com gates de aprovação |
| SQL Server sem API — acesso direto | Alta | Baixo | Driver `mssql` maduro e battle-tested no ecossistema Node.js |
| Certificados TLS em ambiente do cliente | Média | Médio | Levantar com cliente na Sprint 1; se não houver CA, usar Let's Encrypt |
| Dados sensíveis em logs | Média | Alto | Middleware `lgpdMask.js` aplicado antes de qualquer log; auditoria no Sprint 4 |

---

# 17. Checklist de escopo

Mapeamento de cada item do escopo da proposta GS3008-26 com a solução proposta:

## Camada de API Gateway

```text
[✓] a) Recepção de requisições HTTPS       → Kong com TLS 1.2+
[✓] b) Validação de tokens OAuth2 / JWT    → Plugin jwt + Keycloak JWKS
[✓] c) Controle de autenticação e autorização → Keycloak escopos + plugin ACL
[✓] d) Rate limiting e controle de quotas  → Plugin rate-limiting
[✓] e) Logs centralizados                  → Plugin file-log + Loki
[✓] f) Controle de CORS                    → Plugin cors
[✓] g) Bloqueio por IP e listas de permissão → Plugin ip-restriction
```

## Camada de Barramento / Orquestração

```text
[✓] a) Roteamento inteligente              → Routes Node.js por domínio
[✓] b) Transformação de payload            → Services Node.js
[✓] c) Padronização de respostas           → errorHandler + response pattern
[✓] d) Tratamento centralizado de erros    → middleware errorHandler.js
[✓] e) Orquestração de múltiplas chamadas  → orchestrators/ (ex: adesao.orchestrator.js)
[✓] f) Fallback e circuit breaker          → opossum por sistema externo
```

## Governança e Versionamento

```text
[✓] a) Versionamento (/v1, /v2, etc.)      → Rotas Kong + Node.js versionadas
[✓] b) Convivência simultânea de versões   → Kong suporta múltiplas rotas por versão
[✓] c) Gestão de ciclo de vida             → Kong + response-transformer (Deprecation header)
[✓] d) Catálogo OpenAPI documentado        → openapi.yaml versionado no Git
[✓] e) Portal interno de desenvolvedores   → Swagger UI servindo openapi.yaml
```

## Segurança e Compliance

```text
[✓] a) Criptografia TLS 1.2+               → Kong termina TLS com certificado real
[✓] b) Adequação à LGPD                    → lgpdMask.js + política de retenção de logs
[✓] c) Logs auditáveis                     → Logs estruturados JSON + Loki
[✓] d) Registro de trilhas de acesso       → Kong http-log (IP, client_id, rota, status, timestamp)
[✓] e) Controle granular por perfil        → Escopos Keycloak + plugin ACL Kong
[✓] f) Proteção OWASP Top 10              → request-validator + rate-limiting + jwt + bot-detection
```

## Observabilidade e Monitoramento

```text
[✓] a) Dashboard de consumo de APIs        → Grafana + métricas Kong Prometheus
[✓] b) Monitoramento de disponibilidade    → Alertmanager + healthcheck
[✓] c) Métricas de latência                → Prometheus (P50/P95/P99 por rota)
[✓] d) Alertas automáticos                 → Alertmanager (e-mail / webhook)
[✓] e) Integração com SIEM (se aplicável)  → Logs Loki exportáveis via syslog / HTTP para SIEM
```

## Integrações

```text
[✓] a) Sistema de Cadastro                 → cadastro.service.js + SQL Server
[✓] b) Sistema de Arrecadação             → arrecadacao.service.js + SQL Server
[✓] c) Sistema de Benefícios              → beneficios.service.js + SQL Server
[✓] d) Sistema Financeiro / Folha         → financeiro.service.js + SQL Server
[✓] e) APIs externas (PIX, Boleto, etc.)  → services com circuit breaker dedicado
[✓] f) Aplicativo do Participante         → consumidor via Kong (OAuth2 PKCE)
[✓] g) Plataforma de Adesão Digital       → adesao.orchestrator.js (orquestração)
```

## Requisitos técnicos

```text
[✓] Alta disponibilidade                   → Kong cluster + Node.js cluster + Keycloak cluster
[✓] Arquitetura escalável                  → Horizontal scaling via Docker / Kubernetes
[✓] Tecnologia open-source                 → Kong OSS + Keycloak + Node.js + Prometheus + Grafana
[✓] Compatibilidade com SQL Server         → driver mssql (npm) no orquestrador Node.js
```
