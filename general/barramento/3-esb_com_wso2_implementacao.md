# Implementando ESB com WSO2

> Como aplicar os conceitos do Barramento de Serviço Corporativo usando a plataforma WSO2.  
> Referência: `guia_barramento_servico_corporativo_esb.md` + `guia_completo_wso2.md`

---

## Índice

1. [Mapeamento ESB → WSO2](#1-mapeamento-esb--wso2)
2. [Arquitetura geral](#2-arquitetura-geral)
3. [Roteamento com WSO2 MI](#3-roteamento-com-wso2-mi)
4. [Transformação de dados com WSO2 MI](#4-transformação-de-dados-com-wso2-mi)
5. [Conversão de protocolo REST → SOAP](#5-conversão-de-protocolo-rest--soap)
6. [Orquestração de serviços](#6-orquestração-de-serviços)
7. [Mediação e padrões de integração](#7-mediação-e-padrões-de-integração)
8. [Segurança com WSO2 API Manager e Identity Server](#8-segurança-com-wso2-api-manager-e-identity-server)
9. [Circuit Breaker e resiliência](#9-circuit-breaker-e-resiliência)
10. [Tratamento de erros](#10-tratamento-de-erros)
11. [Idempotência e reprocessamento](#11-idempotência-e-reprocessamento)
12. [Contratos e versionamento](#12-contratos-e-versionamento)
13. [Observabilidade e rastreabilidade](#13-observabilidade-e-rastreabilidade)
14. [Comunicação assíncrona com filas](#14-comunicação-assíncrona-com-filas)
15. [Governança com API Manager](#15-governança-com-api-manager)
16. [Alta disponibilidade](#16-alta-disponibilidade)
17. [CI/CD para integrações WSO2](#17-cicd-para-integrações-wso2)
18. [Exemplo completo ponta a ponta](#18-exemplo-completo-ponta-a-ponta)
19. [Checklist de implementação](#19-checklist-de-implementação)

---

# 1. Mapeamento ESB → WSO2

Cada capacidade do ESB tem um produto ou mecanismo correspondente na plataforma WSO2.

| Capacidade do ESB | Produto WSO2 | Componente |
|---|---|---|
| Gateway de entrada | WSO2 API Manager | API Gateway |
| Roteamento | WSO2 MI | Sequence, Router mediator |
| Transformação de dados | WSO2 MI | PayloadFactory, DataMapper, XSLT mediator |
| Conversão de protocolo | WSO2 MI | Proxy Service, API + endpoint SOAP |
| Orquestração | WSO2 MI | Sequence com múltiplos `<call>` e agregação |
| Validação de contrato | WSO2 MI | Validate mediator, Schema validation |
| Segurança (autenticação) | WSO2 API Manager + Identity Server | OAuth2, JWT, mTLS |
| Segurança (autorização) | WSO2 API Manager | Scopes, subscriptions |
| Auditoria e logs | WSO2 MI + API Manager | Log mediator, audit logs |
| Tratamento de erro | WSO2 MI | `<faultSequence>`, Property mediator |
| Circuit Breaker | WSO2 MI | Endpoint suspension config |
| Retry | WSO2 MI | Endpoint retry config |
| Filas e mensageria | WSO2 MI | JMS connector, RabbitMQ connector |
| Enrichment | WSO2 MI | Enrich mediator |
| Splitter | WSO2 MI | Iterate mediator |
| Aggregator | WSO2 MI | Aggregate mediator |
| Correlation ID | WSO2 MI | Property mediator + UUID |
| Versionamento | WSO2 API Manager | API versioning, lifecycle |
| Governança | WSO2 API Manager | Publisher, lifecycle, portal |
| Catálogo de serviços | WSO2 API Manager | Service Catalog |
| Rate limiting | WSO2 API Manager | Throttling policies |
| Observabilidade | WSO2 API Manager + MI | Analytics, Prometheus, Jaeger |
| CI/CD | apictl + MI CLI | Export/import, pipelines |

---

# 2. Arquitetura geral

A arquitetura WSO2 cobrindo as responsabilidades do ESB corporativo:

```text
                    ┌───────────────────────────────────────┐
                    │             Consumidores               │
                    │   App Mobile / Portal / CRM / ERP     │
                    └──────────────────┬────────────────────┘
                                       │ HTTPS + Bearer Token
                                       ▼
                    ┌───────────────────────────────────────┐
                    │        WSO2 API Manager Gateway        │
                    │  ─────────────────────────────────── │
                    │  Validação de token (OAuth2/JWT)       │
                    │  Validação de subscription             │
                    │  Controle de scopes                    │
                    │  Rate limiting / throttling            │
                    │  Registro de métricas e auditoria      │
                    │  Roteamento para backend               │
                    └──────────────────┬────────────────────┘
                                       │
               ┌───────────────────────┼───────────────────────┐
               │                       │                       │
               ▼                       ▼                       ▼
   ┌───────────────────┐  ┌──────────────────────┐  ┌─────────────────┐
   │  WSO2 MI           │  │  Microsserviço       │  │  API externa    │
   │  (camada de ESB)   │  │  (serviço moderno)   │  │  (parceiro)     │
   │ ─────────────────  │  └──────────────────────┘  └─────────────────┘
   │ Roteamento         │
   │ Transformação      │
   │ Conversão          │
   │ Orquestração       │
   │ Enriquecimento     │
   │ Tratamento de erro │
   │ Logs e auditoria   │
   └─────────┬──────────┘
             │
    ┌────────┴─────────────────────────────┐
    │                                      │
    ▼                                      ▼
┌──────────────────┐            ┌──────────────────────┐
│  Sistema legado  │            │  Banco / Fila / Arq.  │
│  (SOAP/mainframe)│            │  (DB, RabbitMQ, SFTP) │
└──────────────────┘            └──────────────────────┘

                    ┌───────────────────────────────────────┐
                    │       WSO2 Identity Server             │
                    │  ─────────────────────────────────── │
                    │  Emissão de tokens OAuth2/OIDC         │
                    │  Validação de JWT                      │
                    │  MFA, SSO, Federação de identidade     │
                    │  Gestão de usuários e aplicações       │
                    └───────────────────────────────────────┘
```

**Responsabilidade de cada camada:**

| Camada | Responsabilidade |
|---|---|
| API Manager Gateway | Entrada dos consumidores, segurança, throttling, roteamento para MI ou backends diretos |
| WSO2 MI | Mediação corporativa: transformação, roteamento, orquestração, integração com legados |
| Identity Server | Identidade: autenticação, emissão de token, MFA, SSO, federação |
| Sistemas provedores | Execução da regra de negócio final |

---

# 3. Roteamento com WSO2 MI

## 3.1 Roteamento estático (endpoint fixo)

```xml
<api xmlns="http://ws.apache.org/ns/synapse"
     name="CartaoAPI"
     context="/cartao">

    <resource methods="GET" uri-template="/limite">
        <inSequence>
            <call>
                <endpoint>
                    <address uri="http://sistema-cartoes:8080/limite"/>
                </endpoint>
            </call>
            <respond/>
        </inSequence>
    </resource>
</api>
```

## 3.2 Roteamento baseado em conteúdo (Content-Based Router)

Encaminha para destinos diferentes conforme o conteúdo da mensagem.

```xml
<api xmlns="http://ws.apache.org/ns/synapse"
     name="ProdutoRouter"
     context="/solicitacao">

    <resource methods="POST" uri-template="/">
        <inSequence>
            <switch source="json-eval($.produto)">

                <case regex="CARTAO">
                    <call>
                        <endpoint>
                            <address uri="http://sistema-cartoes:8080/solicitacao"/>
                        </endpoint>
                    </call>
                </case>

                <case regex="CONTA">
                    <call>
                        <endpoint>
                            <address uri="http://core-bancario:8080/conta"/>
                        </endpoint>
                    </call>
                </case>

                <case regex="BENEFICIO">
                    <call>
                        <endpoint>
                            <address uri="http://beneficios:8080/solicitacao"/>
                        </endpoint>
                    </call>
                </case>

                <default>
                    <payloadFactory media-type="json">
                        <format>{"codigo": "PRODUTO_NAO_SUPORTADO", "mensagem": "Produto não reconhecido."}</format>
                    </payloadFactory>
                    <property name="HTTP_SC" value="400" scope="axis2"/>
                    <respond/>
                </default>
            </switch>
            <respond/>
        </inSequence>
    </resource>
</api>
```

## 3.3 Roteamento por versão do serviço

O API Manager cuida do roteamento por versão. Basta publicar duas versões da mesma API apontando para backends diferentes:

```text
Versão v1 → http://mi-interno:8290/cartao/v1/...
Versão v2 → http://mi-interno:8290/cartao/v2/...
```

No MI, duas APIs com contextos distintos:

```xml
<!-- Versão v1 -->
<api context="/cartao/v1" name="CartaoAPIv1">...</api>

<!-- Versão v2 -->
<api context="/cartao/v2" name="CartaoAPIv2">...</api>
```

## 3.4 Roteamento por disponibilidade (failover endpoint)

```xml
<endpoint name="CartaoEndpointHA">
    <failover>
        <endpoint>
            <address uri="http://sistema-cartoes-1:8080/limite"/>
        </endpoint>
        <endpoint>
            <address uri="http://sistema-cartoes-2:8080/limite"/>
        </endpoint>
    </failover>
</endpoint>
```

Se o primeiro endpoint falhar, o MI automaticamente tenta o segundo.

---

# 4. Transformação de dados com WSO2 MI

## 4.1 PayloadFactory — transformação simples

Converte campos e formato do payload.

**Entrada (JSON do App):**

```json
{
  "cpf": "12345678900",
  "valor": 500.00
}
```

**Saída esperada pelo sistema legado (XML):**

```xml
<transferencia>
  <documento>12345678900</documento>
  <valorTransacao>500.00</valorTransacao>
</transferencia>
```

**Configuração no MI:**

```xml
<payloadFactory media-type="xml">
    <format>
        <transferencia xmlns="">
            <documento>$1</documento>
            <valorTransacao>$2</valorTransacao>
        </transferencia>
    </format>
    <args>
        <arg evaluator="json" expression="$.cpf"/>
        <arg evaluator="json" expression="$.valor"/>
    </args>
</payloadFactory>
```

## 4.2 PayloadFactory — transformação de XML para JSON

**Entrada (XML do legado):**

```xml
<consultarLimiteResponse>
    <valorLimite>5000.00</valorLimite>
    <valorDisponivel>3200.00</valorDisponivel>
    <statusCartao>ATIVO</statusCartao>
</consultarLimiteResponse>
```

**Saída (JSON para o App):**

```xml
<payloadFactory media-type="json">
    <format>
        {
            "limite": $1,
            "disponivel": $2,
            "status": "$3"
        }
    </format>
    <args>
        <arg evaluator="xml" expression="//valorLimite"/>
        <arg evaluator="xml" expression="//valorDisponivel"/>
        <arg evaluator="xml" expression="//statusCartao"/>
    </args>
</payloadFactory>
```

## 4.3 XSLT mediator — transformações complexas

Para transformações XML mais elaboradas, use XSLT:

```xml
<xslt key="gov:cartao/transformacoes/consultarLimite.xslt"/>
```

Arquivo `consultarLimite.xslt`:

```xml
<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0"
    xmlns:xsl="http://www.w3.org/1999/XSL/Transform">

    <xsl:output method="xml" indent="yes"/>

    <xsl:template match="/">
        <soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/"
                          xmlns:car="http://sistema.cartoes.interno">
            <soapenv:Body>
                <car:ConsultarLimite>
                    <car:cpf>
                        <xsl:value-of select="//cpf"/>
                    </car:cpf>
                    <car:canal>
                        <xsl:value-of select="//canal"/>
                    </car:canal>
                </car:ConsultarLimite>
            </soapenv:Body>
        </soapenv:Envelope>
    </xsl:template>
</xsl:stylesheet>
```

## 4.4 DataMapper mediator — mapeamento visual

O DataMapper permite mapear campos visualmente no Integration Studio.

Uso típico:

```xml
<datamapper
    config="gov:cartao/mapeamentos/consultarLimiteMapper.dmc"
    inputSchema="gov:cartao/schemas/entrada.json"
    outputSchema="gov:cartao/schemas/saida.json"
    inputType="JSON"
    outputType="JSON"/>
```

O arquivo `.dmc` é gerado pelo Integration Studio ao montar o mapeamento campo a campo na interface visual.

## 4.5 Modelo canônico com Property mediator

Para armazenar valores extraídos e reutilizá-los ao longo da sequência:

```xml
<!-- Extrair e guardar o CPF no contexto -->
<property name="cpfCliente"
          expression="json-eval($.cpf)"
          scope="default"
          type="STRING"/>

<!-- Mais adiante na sequência, usar o CPF guardado -->
<payloadFactory media-type="json">
    <format>{"documento": "$1"}</format>
    <args>
        <arg expression="$ctx:cpfCliente"/>
    </args>
</payloadFactory>
```

---

# 5. Conversão de protocolo REST → SOAP

Este é um dos casos de uso mais comuns do ESB. O App faz uma chamada REST moderna; o MI converte para SOAP e chama o sistema legado.

## 5.1 Exemplo completo

**Fluxo:**

```text
App Mobile
  GET /cartao/limite?cpf=12345678900
    │
    ▼
API Manager Gateway
  (valida token, scope, throttling)
    │
    ▼
WSO2 MI
  (transforma GET REST → SOAP)
    │
    ▼
Sistema Legado SOAP
  (retorna XML)
    │
    ▼
WSO2 MI
  (transforma XML SOAP → JSON)
    │
    ▼
App Mobile
  {"limite": 5000.00, "disponivel": 3200.00}
```

**API no MI:**

```xml
<api xmlns="http://ws.apache.org/ns/synapse"
     name="CartaoLimiteAPI"
     context="/cartao">

    <resource methods="GET" uri-template="/limite">
        <inSequence>

            <!-- Capturar CPF da query string -->
            <property name="cpf"
                      expression="get-property('query.param.cpf')"
                      scope="default"/>

            <!-- Log de entrada -->
            <log level="custom">
                <property name="SERVICO" value="consultar-limite"/>
                <property name="CPF" expression="$ctx:cpf"/>
            </log>

            <!-- Montar envelope SOAP -->
            <payloadFactory media-type="xml">
                <format>
                    <soapenv:Envelope
                        xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/"
                        xmlns:car="http://sistema.cartoes.interno.com">
                        <soapenv:Header/>
                        <soapenv:Body>
                            <car:ConsultarLimite>
                                <car:cpf>$1</car:cpf>
                            </car:ConsultarLimite>
                        </soapenv:Body>
                    </soapenv:Envelope>
                </format>
                <args>
                    <arg expression="$ctx:cpf"/>
                </args>
            </payloadFactory>

            <!-- Definir SOAPAction -->
            <header name="SOAPAction"
                    value="urn:ConsultarLimite"
                    scope="transport"/>

            <!-- Chamar sistema legado -->
            <call>
                <endpoint name="SistemaCartoesSOAP">
                    <address uri="http://sistema-cartoes-legado:7070/ws/CartaoService"
                             format="soap11"/>
                </endpoint>
            </call>

            <!-- Transformar resposta SOAP → JSON -->
            <payloadFactory media-type="json">
                <format>
                    {
                        "limite": $1,
                        "disponivel": $2,
                        "status": "$3"
                    }
                </format>
                <args>
                    <arg evaluator="xml"
                         expression="//ConsultarLimiteResponse/valorLimite"/>
                    <arg evaluator="xml"
                         expression="//ConsultarLimiteResponse/valorDisponivel"/>
                    <arg evaluator="xml"
                         expression="//ConsultarLimiteResponse/statusCartao"/>
                </args>
            </payloadFactory>

            <respond/>
        </inSequence>

        <faultSequence>
            <sequence key="GlobalFaultSequence"/>
        </faultSequence>
    </resource>
</api>
```

## 5.2 Conversão SOAP → REST (sentido inverso)

Quando um sistema legado chama o MI via SOAP e o destino é uma API REST:

```xml
<api context="/legado/notificar" name="NotificacaoAdapter">
    <resource methods="POST">
        <inSequence>
            <!-- Extrair dados do SOAP -->
            <property name="cpf"
                      expression="//notificarRequest/cpf/text()"
                      scope="default"/>
            <property name="mensagem"
                      expression="//notificarRequest/mensagem/text()"
                      scope="default"/>

            <!-- Montar JSON para API REST de notificações -->
            <payloadFactory media-type="json">
                <format>
                    {
                        "destinatario": "$1",
                        "conteudo": "$2",
                        "canal": "PUSH"
                    }
                </format>
                <args>
                    <arg expression="$ctx:cpf"/>
                    <arg expression="$ctx:mensagem"/>
                </args>
            </payloadFactory>

            <header name="Content-Type"
                    value="application/json"
                    scope="transport"/>

            <call>
                <endpoint>
                    <address uri="http://servico-notificacoes:9090/api/notificacao"/>
                </endpoint>
            </call>

            <!-- Montar resposta SOAP de confirmação -->
            <payloadFactory media-type="xml">
                <format>
                    <soapenv:Envelope
                        xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/">
                        <soapenv:Body>
                            <notificarResponse>
                                <protocolo>$1</protocolo>
                                <status>ENVIADO</status>
                            </notificarResponse>
                        </soapenv:Body>
                    </soapenv:Envelope>
                </format>
                <args>
                    <arg evaluator="json" expression="$.protocolo"/>
                </args>
            </payloadFactory>

            <respond/>
        </inSequence>
    </resource>
</api>
```

---

# 6. Orquestração de serviços

O MI pode coordenar múltiplas chamadas em sequência para compor uma resposta consolidada.

## 6.1 Exemplo: solicitação de cartão

**Fluxo orquestrado pelo MI:**

```text
POST /solicitacao/cartao
  │
  ├─► 1. Consultar cadastro do cliente
  ├─► 2. Consultar motor antifraude
  ├─► 3. Consultar análise de crédito
  ├─► 4. Solicitar emissão no sistema de cartões
  ├─► 5. Registrar ocorrência no CRM
  └─► 6. Disparar notificação
```

**Implementação no MI:**

```xml
<api xmlns="http://ws.apache.org/ns/synapse"
     name="SolicitacaoCartaoAPI"
     context="/solicitacao">

    <resource methods="POST" uri-template="/cartao">
        <inSequence>

            <!-- Gerar Correlation ID -->
            <property name="correlationId"
                      expression="get-property('MessageID')"
                      scope="default"/>

            <!-- Guardar payload original -->
            <property name="payloadOriginal"
                      expression="json-eval($)"
                      scope="default"/>

            <property name="cpf"
                      expression="json-eval($.cpf)"
                      scope="default"/>

            <!-- 1. Consultar cadastro -->
            <payloadFactory media-type="json">
                <format>{"cpf": "$1"}</format>
                <args><arg expression="$ctx:cpf"/></args>
            </payloadFactory>
            <call>
                <endpoint>
                    <address uri="http://sistema-cadastro:8080/cliente"/>
                </endpoint>
            </call>
            <property name="dadosCadastro"
                      expression="json-eval($)"
                      scope="default"/>

            <!-- 2. Consultar antifraude -->
            <payloadFactory media-type="json">
                <format>{"cpf": "$1", "canal": "APP_MOBILE"}</format>
                <args><arg expression="$ctx:cpf"/></args>
            </payloadFactory>
            <call>
                <endpoint>
                    <address uri="http://motor-antifraude:8080/avaliar"/>
                </endpoint>
            </call>
            <property name="resultadoAntifraude"
                      expression="json-eval($.resultado)"
                      scope="default"/>

            <!-- Bloquear se antifraude reprovar -->
            <filter xpath="$ctx:resultadoAntifraude = 'REPROVADO'">
                <then>
                    <payloadFactory media-type="json">
                        <format>
                            {
                                "codigo": "SOLICITACAO_REPROVADA",
                                "mensagem": "Solicitação não aprovada pela análise de risco."
                            }
                        </format>
                    </payloadFactory>
                    <property name="HTTP_SC" value="422" scope="axis2"/>
                    <respond/>
                </then>
            </filter>

            <!-- 3. Análise de crédito -->
            <payloadFactory media-type="json">
                <format>{"cpf": "$1", "produtoSolicitado": "CARTAO_CREDITO"}</format>
                <args><arg expression="$ctx:cpf"/></args>
            </payloadFactory>
            <call>
                <endpoint>
                    <address uri="http://motor-credito:8080/analisar"/>
                </endpoint>
            </call>
            <property name="limiteAprovado"
                      expression="json-eval($.limiteAprovado)"
                      scope="default"/>

            <!-- 4. Solicitar emissão no sistema de cartões -->
            <payloadFactory media-type="json">
                <format>
                    {
                        "cpf": "$1",
                        "limiteAprovado": $2,
                        "correlationId": "$3"
                    }
                </format>
                <args>
                    <arg expression="$ctx:cpf"/>
                    <arg expression="$ctx:limiteAprovado"/>
                    <arg expression="$ctx:correlationId"/>
                </args>
            </payloadFactory>
            <call>
                <endpoint>
                    <address uri="http://sistema-cartoes:8080/emitir"/>
                </endpoint>
            </call>
            <property name="numeroCartao"
                      expression="json-eval($.numeroCartao)"
                      scope="default"/>

            <!-- 5. Registrar no CRM (assíncrono — não bloqueia resposta) -->
            <clone>
                <target>
                    <sequence>
                        <payloadFactory media-type="json">
                            <format>
                                {
                                    "cpf": "$1",
                                    "evento": "CARTAO_SOLICITADO",
                                    "correlationId": "$2"
                                }
                            </format>
                            <args>
                                <arg expression="$ctx:cpf"/>
                                <arg expression="$ctx:correlationId"/>
                            </args>
                        </payloadFactory>
                        <call>
                            <endpoint>
                                <address uri="http://crm:8080/ocorrencia"/>
                            </endpoint>
                        </call>
                    </sequence>
                </target>
            </clone>

            <!-- 6. Retornar resposta consolidada -->
            <payloadFactory media-type="json">
                <format>
                    {
                        "protocolo": "$1",
                        "numeroCartao": "$2",
                        "limiteAprovado": $3,
                        "status": "EM_PROCESSAMENTO",
                        "mensagem": "Cartão em processo de emissão."
                    }
                </format>
                <args>
                    <arg expression="$ctx:correlationId"/>
                    <arg expression="$ctx:numeroCartao"/>
                    <arg expression="$ctx:limiteAprovado"/>
                </args>
            </payloadFactory>

            <respond/>
        </inSequence>

        <faultSequence>
            <sequence key="GlobalFaultSequence"/>
        </faultSequence>
    </resource>
</api>
```

## 6.2 Scatter-Gather (chamadas paralelas com Aggregate)

Consultar múltiplos sistemas em paralelo e consolidar as respostas:

```xml
<resource methods="GET" uri-template="/visao-cliente">
    <inSequence>
        <property name="cpf"
                  expression="get-property('query.param.cpf')"
                  scope="default"/>

        <!-- Clonar e chamar os três sistemas em paralelo -->
        <clone>
            <!-- Chamada 1: Cartões -->
            <target>
                <sequence>
                    <payloadFactory media-type="json">
                        <format>{"cpf": "$1"}</format>
                        <args><arg expression="$ctx:cpf"/></args>
                    </payloadFactory>
                    <call>
                        <endpoint>
                            <address uri="http://sistema-cartoes:8080/cartoes"/>
                        </endpoint>
                    </call>
                    <property name="origem" value="CARTOES" scope="default"/>
                </sequence>
            </target>

            <!-- Chamada 2: Conta -->
            <target>
                <sequence>
                    <payloadFactory media-type="json">
                        <format>{"cpf": "$1"}</format>
                        <args><arg expression="$ctx:cpf"/></args>
                    </payloadFactory>
                    <call>
                        <endpoint>
                            <address uri="http://core-bancario:8080/conta"/>
                        </endpoint>
                    </call>
                    <property name="origem" value="CONTA" scope="default"/>
                </sequence>
            </target>

            <!-- Chamada 3: Investimentos -->
            <target>
                <sequence>
                    <payloadFactory media-type="json">
                        <format>{"cpf": "$1"}</format>
                        <args><arg expression="$ctx:cpf"/></args>
                    </payloadFactory>
                    <call>
                        <endpoint>
                            <address uri="http://investimentos:8080/posicao"/>
                        </endpoint>
                    </call>
                    <property name="origem" value="INVESTIMENTOS" scope="default"/>
                </sequence>
            </target>
        </clone>

        <!-- Aguardar todas as respostas e agregar -->
        <aggregate>
            <completeCondition>
                <messageCount min="3" max="3"/>
            </completeCondition>
            <onComplete expression="json-eval($)" enclosingElementProperty="dados">
                <payloadFactory media-type="json">
                    <format>{"visaoConsolidada": $1}</format>
                    <args><arg expression="$ctx:dados"/></args>
                </payloadFactory>
                <respond/>
            </onComplete>
        </aggregate>
    </inSequence>
</resource>
```

---

# 7. Mediação e padrões de integração

## 7.1 Enrich mediator (Message Enricher)

Adiciona dados externos ao payload antes de encaminhar:

```xml
<!-- Guardar payload original -->
<enrich>
    <source type="body" clone="true"/>
    <target type="property" property="payloadOriginal"/>
</enrich>

<!-- Buscar dados adicionais do cliente -->
<call>
    <endpoint>
        <address uri="http://sistema-cadastro:8080/cliente/segmento?cpf={uri.var.cpf}"/>
    </endpoint>
</call>

<!-- Guardar o segmento retornado -->
<property name="segmento"
          expression="json-eval($.segmento)"
          scope="default"/>

<!-- Restaurar payload original e adicionar segmento -->
<enrich>
    <source type="property" property="payloadOriginal" clone="false"/>
    <target type="body"/>
</enrich>

<payloadFactory media-type="json">
    <format>
        {
            "cpf": "$1",
            "valor": $2,
            "segmento": "$3"
        }
    </format>
    <args>
        <arg evaluator="json" expression="$.cpf"/>
        <arg evaluator="json" expression="$.valor"/>
        <arg expression="$ctx:segmento"/>
    </args>
</payloadFactory>
```

## 7.2 Iterate mediator (Splitter)

Divide uma mensagem com lista em mensagens individuais:

```xml
<iterate expression="json-eval($.transacoes)"
         preservePayload="true"
         attachPath="json-eval($.transacoes)">
    <target>
        <sequence>
            <!-- Processar cada transação individualmente -->
            <call>
                <endpoint>
                    <address uri="http://sistema-financeiro:8080/transacao"/>
                </endpoint>
            </call>
        </sequence>
    </target>
</iterate>
```

## 7.3 Validate mediator (validação de contrato)

Valida o JSON de entrada contra um JSON Schema antes de processar:

```xml
<validate>
    <schema key="gov:schemas/solicitacaoCartao.json"/>
    <on-fail>
        <payloadFactory media-type="json">
            <format>
                {
                    "codigo": "CONTRATO_INVALIDO",
                    "mensagem": "Payload fora do contrato esperado.",
                    "detalhe": "$1"
                }
            </format>
            <args>
                <arg expression="$ctx:ERROR_MESSAGE"/>
            </args>
        </payloadFactory>
        <property name="HTTP_SC" value="400" scope="axis2"/>
        <respond/>
    </on-fail>
</validate>
```

Schema `gov:schemas/solicitacaoCartao.json`:

```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "type": "object",
  "required": ["cpf", "produtoSolicitado", "canal"],
  "properties": {
    "cpf": {
      "type": "string",
      "pattern": "^[0-9]{11}$"
    },
    "produtoSolicitado": {
      "type": "string",
      "enum": ["CARTAO_CREDITO", "CARTAO_DEBITO", "CARTAO_MULTIPLO"]
    },
    "canal": {
      "type": "string",
      "enum": ["APP_MOBILE", "PORTAL_WEB", "ATENDIMENTO"]
    }
  }
}
```

## 7.4 Wire Tap — auditoria sem impacto no fluxo

```xml
<!-- Clonar mensagem para auditoria sem interromper o fluxo principal -->
<clone>
    <!-- Ramo de auditoria (fire-and-forget) -->
    <target>
        <sequence>
            <payloadFactory media-type="json">
                <format>
                    {
                        "correlationId": "$1",
                        "servico": "$2",
                        "canal": "$3",
                        "timestamp": "$4",
                        "payload": "$5"
                    }
                </format>
                <args>
                    <arg expression="$ctx:correlationId"/>
                    <arg expression="$ctx:nomeServico"/>
                    <arg expression="$ctx:canal"/>
                    <arg expression="get-property('SYSTEM_DATE', 'yyyy-MM-dd HH:mm:ss')"/>
                    <arg expression="$ctx:payloadMascarado"/>
                </args>
            </payloadFactory>
            <call>
                <endpoint>
                    <address uri="http://auditoria:8080/registro"/>
                </endpoint>
            </call>
        </sequence>
    </target>

    <!-- Ramo principal continua normalmente -->
    <target>
        <sequence>
            <call>
                <endpoint key="DestinoEndpoint"/>
            </call>
            <respond/>
        </sequence>
    </target>
</clone>
```

---

# 8. Segurança com WSO2 API Manager e Identity Server

## 8.1 Fluxo completo de autenticação

```text
1. App Mobile autentica no WSO2 Identity Server
   POST /oauth2/token
   grant_type=client_credentials
   client_id=app-cartoes-mobile
   client_secret=<secret>

2. Identity Server valida credenciais e emite JWT
   {
     "access_token": "eyJhbGciOiJSUzI1NiJ9...",
     "token_type": "Bearer",
     "expires_in": 3600,
     "scope": "cartao:leitura"
   }

3. App chama a API via API Manager Gateway
   GET /cartao/v2/limite?cpf=...
   Authorization: Bearer eyJhbGciOiJSUzI1NiJ9...

4. API Manager valida o JWT
   - Verifica assinatura (JWKS do IS)
   - Verifica expiração (exp)
   - Verifica audience (aud)
   - Verifica scope (cartao:leitura)
   - Verifica subscription da aplicação na API

5. API Manager encaminha para MI (se válido)

6. MI processa e retorna
```

## 8.2 Definindo escopos por operação no API Manager

No Publisher, associe escopos a cada resource:

```text
GET  /limite    → cartao:leitura
POST /solicitar → cartao:escrita
PUT  /status    → cartao:escrita
GET  /extrato   → cartao:leitura
```

A aplicação consumidora só consegue invocar operações que o token inclua no campo `scope`.

## 8.3 Rate limiting por canal

No Traffic Manager, crie políticas diferenciadas:

```text
Plano APP_MOBILE:    5.000 req/min por aplicação
Plano PORTAL_WEB:    2.000 req/min por aplicação
Plano PARCEIRO:        500 req/min por aplicação
Plano BACKOFFICE:    1.000 req/min por aplicação
```

## 8.4 mTLS entre MI e sistemas internos

Para chamadas do MI a sistemas críticos, configure endpoint com certificado de cliente:

```xml
<endpoint name="SistemaCartoesMTLS">
    <address uri="https://sistema-cartoes-seguro:8443/ws/CartaoService">
        <enableMTLS>true</enableMTLS>
    </address>
</endpoint>
```

No `deployment.toml` do MI, referencie o keystore com o certificado de cliente:

```toml
[keystore.primary]
file_name = "mi-client.jks"
type      = "JKS"
password  = "$env{MI_KEYSTORE_PASSWORD}"
alias     = "mi-client"
key_password = "$env{MI_KEY_PASSWORD}"
```

## 8.5 Mascaramento de dados sensíveis nos logs

No MI, ao logar dados, aplique mascaramento explicitamente:

```xml
<!-- Mascarar CPF antes de logar -->
<script language="js"><![CDATA[
    var payload = mc.getPayloadJSON();
    var cpf = payload.cpf;
    var cpfMascarado = cpf.substring(0, 3) + ".***.***-**";
    mc.setProperty("cpfLog", cpfMascarado);
]]></script>

<log level="custom">
    <property name="SERVICO"     value="consultar-limite"/>
    <property name="CPF"         expression="$ctx:cpfLog"/>
    <property name="CORRELATION" expression="$ctx:correlationId"/>
</log>
```

---

# 9. Circuit Breaker e resiliência

## 9.1 Configuração de Circuit Breaker no endpoint do MI

O WSO2 MI implementa Circuit Breaker via **endpoint suspension** e **error handling**.

```xml
<endpoint name="SistemaCartoesEndpoint">
    <address uri="http://sistema-cartoes:8080/limite">
        <timeout>
            <!-- Timeout de 5 segundos -->
            <duration>5000</duration>
            <responseAction>fault</responseAction>
        </timeout>
        <suspendOnFailure>
            <!-- Suspender após 5 falhas -->
            <errorCodes>101500,101501,101506,101507,101508</errorCodes>
            <initialDuration>30000</initialDuration>   <!-- 30s aberto -->
            <progressionFactor>1.5</progressionFactor> <!-- backoff progressivo -->
            <maximumDuration>60000</maximumDuration>   <!-- máx 60s aberto -->
        </suspendOnFailure>
        <markForSuspension>
            <!-- Marcar para suspensão após 3 falhas -->
            <errorCodes>101500,101501,101506</errorCodes>
            <retriesBeforeSuspension>3</retriesBeforeSuspension>
            <retryDelay>1000</retryDelay>
        </markForSuspension>
    </address>
</endpoint>
```

**Como funciona:**

```text
Chamadas normais → circuito fechado, passam pelo endpoint
Após 3 falhas → endpoint marcado para suspensão
Após 5 falhas → endpoint suspenso por 30 segundos
Durante suspensão → chamadas caem direto no faultSequence
Após 30 segundos → MI testa novamente
Se funcionar → volta ao normal
Se falhar → suspende por 30 * 1.5 = 45 segundos (progressão)
```

## 9.2 Fallback no faultSequence

```xml
<faultSequence>
    <property name="errorCode"    expression="get-property('ERROR_CODE')"/>
    <property name="errorMessage" expression="get-property('ERROR_MESSAGE')"/>

    <log level="custom">
        <property name="TIPO"      value="ERRO_TECNICO"/>
        <property name="CODIGO"    expression="$ctx:errorCode"/>
        <property name="SERVICO"   value="sistema-cartoes"/>
        <property name="CORRELATION" expression="$ctx:correlationId"/>
    </log>

    <!-- Tentar endpoint de contingência se disponível -->
    <filter xpath="$ctx:errorCode = '101507'">
        <then>
            <!-- Timeout — tentar cache ou resposta degradada -->
            <call>
                <endpoint>
                    <address uri="http://cache-cartoes:8080/limite/fallback"/>
                </endpoint>
            </call>
        </then>
        <else>
            <!-- Outros erros — retornar erro padronizado -->
            <payloadFactory media-type="json">
                <format>
                    {
                        "codigo": "SERVICO_INDISPONIVEL",
                        "mensagem": "Serviço temporariamente indisponível.",
                        "correlationId": "$1"
                    }
                </format>
                <args>
                    <arg expression="$ctx:correlationId"/>
                </args>
            </payloadFactory>
            <property name="HTTP_SC" value="503" scope="axis2"/>
            <respond/>
        </else>
    </filter>
</faultSequence>
```

## 9.3 Retry com backoff

```xml
<endpoint name="SistemaCartoesComRetry">
    <address uri="http://sistema-cartoes:8080/limite">
        <timeout>
            <duration>3000</duration>
            <responseAction>fault</responseAction>
        </timeout>
        <markForSuspension>
            <errorCodes>101500,101501</errorCodes>
            <retriesBeforeSuspension>3</retriesBeforeSuspension>
            <retryDelay>2000</retryDelay>
        </markForSuspension>
    </address>
</endpoint>
```

---

# 10. Tratamento de erros

## 10.1 Sequência global de erro

Crie uma sequência reutilizável para padronizar todos os erros:

```xml
<sequence xmlns="http://ws.apache.org/ns/synapse"
          name="GlobalFaultSequence">

    <!-- Capturar informações do erro -->
    <property name="errorCode"    expression="get-property('ERROR_CODE')"/>
    <property name="errorMessage" expression="get-property('ERROR_MESSAGE')"/>
    <property name="errorDetail"  expression="get-property('ERROR_DETAIL')"/>

    <!-- Classificar erro -->
    <switch source="$ctx:errorCode">

        <!-- Timeout -->
        <case regex="101507|101508">
            <property name="tipoErro"      value="TIMEOUT"/>
            <property name="codigoRetorno" value="SERVICO_INDISPONIVEL"/>
            <property name="httpStatus"    value="503"/>
        </case>

        <!-- Conexão recusada / sistema fora -->
        <case regex="101500|101501|101506">
            <property name="tipoErro"      value="SISTEMA_FORA"/>
            <property name="codigoRetorno" value="SERVICO_INDISPONIVEL"/>
            <property name="httpStatus"    value="503"/>
        </case>

        <!-- Contrato inválido -->
        <case regex="101503">
            <property name="tipoErro"      value="CONTRATO_INVALIDO"/>
            <property name="codigoRetorno" value="REQUISICAO_INVALIDA"/>
            <property name="httpStatus"    value="400"/>
        </case>

        <!-- Erro interno -->
        <default>
            <property name="tipoErro"      value="ERRO_INTERNO"/>
            <property name="codigoRetorno" value="ERRO_INTERNO"/>
            <property name="httpStatus"    value="500"/>
        </default>
    </switch>

    <!-- Logar sem expor detalhes internos -->
    <log level="custom">
        <property name="TIPO_ERRO"   expression="$ctx:tipoErro"/>
        <property name="CODIGO"      expression="$ctx:errorCode"/>
        <property name="CORRELATION" expression="$ctx:correlationId"/>
    </log>

    <!-- Retornar resposta padronizada -->
    <payloadFactory media-type="json">
        <format>
            {
                "codigo": "$1",
                "mensagem": "Não foi possível completar a operação no momento.",
                "correlationId": "$2"
            }
        </format>
        <args>
            <arg expression="$ctx:codigoRetorno"/>
            <arg expression="$ctx:correlationId"/>
        </args>
    </payloadFactory>

    <property name="HTTP_SC" expression="$ctx:httpStatus" scope="axis2"/>
    <respond/>
</sequence>
```

## 10.2 Diferenciando erro técnico de erro negocial

O erro negocial vem com HTTP 200 ou 4xx do próprio sistema provedor, não como falha de comunicação:

```xml
<call>
    <endpoint key="SistemaCartoesEndpoint"/>
</call>

<!-- Verificar se o sistema provedor retornou erro negocial -->
<filter xpath="//statusCodigo = 'CARTAO_BLOQUEADO' or //statusCodigo = 'CLIENTE_INELEGIVEL'">
    <then>
        <!-- Erro negocial — preservar código e propagar -->
        <property name="codigoNegocial"
                  expression="//statusCodigo/text()"/>
        <property name="mensagemNegocial"
                  expression="//statusMensagem/text()"/>

        <payloadFactory media-type="json">
            <format>
                {
                    "codigo": "$1",
                    "mensagem": "$2",
                    "correlationId": "$3"
                }
            </format>
            <args>
                <arg expression="$ctx:codigoNegocial"/>
                <arg expression="$ctx:mensagemNegocial"/>
                <arg expression="$ctx:correlationId"/>
            </args>
        </payloadFactory>

        <property name="HTTP_SC" value="422" scope="axis2"/>
        <respond/>
    </then>
</filter>
```

---

# 11. Idempotência e reprocessamento

## 11.1 Controle de idempotência com armazenamento

O MI não tem controle de idempotência nativo, mas pode ser implementado com um banco ou cache:

```xml
<resource methods="POST" uri-template="/pagamento">
    <inSequence>

        <!-- Extrair ID de idempotência enviado pelo consumidor -->
        <property name="idempotencyKey"
                  expression="get-property('transport', 'X-Idempotency-Key')"
                  scope="default"/>

        <!-- Verificar se já foi processado -->
        <payloadFactory media-type="json">
            <format>{"chave": "$1"}</format>
            <args><arg expression="$ctx:idempotencyKey"/></args>
        </payloadFactory>
        <call>
            <endpoint>
                <address uri="http://cache-idempotencia:8080/verificar"/>
            </endpoint>
        </call>

        <property name="jaProcessado"
                  expression="json-eval($.processado)"
                  scope="default"/>

        <!-- Se já processado, retornar resultado anterior -->
        <filter xpath="$ctx:jaProcessado = 'true'">
            <then>
                <property name="resultadoAnterior"
                          expression="json-eval($.resultado)"
                          scope="default"/>
                <payloadFactory media-type="json">
                    <format>$1</format>
                    <args><arg expression="$ctx:resultadoAnterior"/></args>
                </payloadFactory>
                <respond/>
            </then>
        </filter>

        <!-- Processar normalmente e registrar resultado -->
        <!-- ... chamadas ao backend ... -->

        <!-- Salvar resultado para futuras chamadas idempotentes -->
        <!-- ... call ao cache salvando resultado ... -->

        <respond/>
    </inSequence>
</resource>
```

## 11.2 Comunicação assíncrona com Dead Letter Queue

Ver seção 14 para filas. O reprocessamento assíncrono é feito enviando para fila e consumindo com retry configurado.

---

# 12. Contratos e versionamento

## 12.1 Versionamento de API no API Manager

Publicar nova versão a partir de uma existente:

```text
Publisher > API > Create New Version
Versão nova: v2
Copiar configurações da v1: Sim
Manter v1 publicada: Sim (durante período de transição)
```

A URL muda automaticamente:

```text
https://gateway.empresa.com/cartao/v1/limite   ← versão antiga
https://gateway.empresa.com/cartao/v2/limite   ← versão nova
```

## 12.2 Ciclo de vida controlado no API Manager

```text
Publisher > API > Lifecycle

CREATED     → API criada, não visível no portal
PUBLISHED   → visível e consumível
DEPRECATED  → visível mas com aviso de descontinuação
RETIRED     → removida do portal, chamadas retornam erro
```

## 12.3 Header de depreciação automático

Configure uma mediation policy no API Manager para injetar header de aviso:

```xml
<sequence xmlns="http://ws.apache.org/ns/synapse"
          name="DeprecationWarningPolicy">
    <header name="Deprecation"
            value="true"
            scope="transport"/>
    <header name="Sunset"
            value="Sat, 31 Dec 2026 23:59:59 GMT"
            scope="transport"/>
    <header name="Link"
            value="&lt;https://portal.empresa.com/cartao/v2&gt;; rel=&quot;successor-version&quot;"
            scope="transport"/>
</sequence>
```

## 12.4 Exportar e versionar OpenAPI com apictl

```bash
# Exportar definição OpenAPI da API no API Manager
apictl export api \
  --name CartaoAPI \
  --version v1 \
  --environment producao \
  --format yaml

# Resultado: CartaoAPI_v1.zip contendo o openapi.yaml
# Versionar o arquivo no Git junto com o código
git add apis/cartao/v1/openapi.yaml
git commit -m "feat: adiciona CartaoAPI v1 openapi"
```

---

# 13. Observabilidade e rastreabilidade

## 13.1 Correlation ID automático no MI

Sequência de inicialização que garante Correlation ID em toda requisição:

```xml
<sequence name="InicializacaoSequence">

    <!-- Verificar se consumidor enviou Correlation ID -->
    <property name="correlationIdHeader"
              expression="get-property('transport', 'X-Correlation-Id')"
              scope="default"/>

    <!-- Gerar novo se não veio no header -->
    <filter xpath="$ctx:correlationIdHeader = '' or not($ctx:correlationIdHeader)">
        <then>
            <property name="correlationId"
                      expression="get-property('MessageID')"
                      scope="default"/>
        </then>
        <else>
            <property name="correlationId"
                      expression="$ctx:correlationIdHeader"
                      scope="default"/>
        </else>
    </filter>

    <!-- Propagar nos headers das chamadas internas -->
    <header name="X-Correlation-Id"
            expression="$ctx:correlationId"
            scope="transport"/>

    <!-- Identificar canal de origem -->
    <property name="canal"
              expression="get-property('transport', 'X-Canal')"
              scope="default"/>

    <log level="custom">
        <property name="EVENTO"      value="REQUISICAO_RECEBIDA"/>
        <property name="CORRELATION" expression="$ctx:correlationId"/>
        <property name="CANAL"       expression="$ctx:canal"/>
    </log>
</sequence>
```

## 13.2 Log estruturado

Configure o log4j2 do MI para emitir JSON:

Arquivo `log4j2.properties`:

```properties
appender.CARBON_CONSOLE.type = Console
appender.CARBON_CONSOLE.name = CARBON_CONSOLE
appender.CARBON_CONSOLE.layout.type = JsonTemplateLayout
appender.CARBON_CONSOLE.layout.eventTemplateUri = classpath:EcsLayout.json
```

Resultado de cada log:

```json
{
  "timestamp": "2026-05-21T14:03:01.012Z",
  "level": "INFO",
  "logger": "org.apache.synapse",
  "message": "REQUISICAO_RECEBIDA",
  "correlationId": "550e8400-e29b-41d4-a716-446655440000",
  "canal": "APP_MOBILE",
  "servico": "consultar-limite"
}
```

## 13.3 Métricas com Prometheus

No `deployment.toml` do MI:

```toml
[mediation]
flow.statistics.enable = true
flow.statistics.capture_all = true

[[synapse_handlers]]
name = "MetricHandler"
class = "org.wso2.micro.integrator.observability.metric.handler.PrometheusMetricHandler"
```

Expose o endpoint:

```toml
[internal_apis.api]
name = "PrometheusApi"
protocol = "https"
```

Acesse métricas em:

```text
https://mi-host:9164/metric
```

Exemplos de métricas expostas:

```text
wso2_mi_service_requests_total{service="CartaoLimiteAPI",method="GET",status="200"} 12543
wso2_mi_service_request_duration_seconds{service="CartaoLimiteAPI",quantile="0.95"} 0.312
wso2_mi_service_request_duration_seconds{service="CartaoLimiteAPI",quantile="0.99"} 0.890
```

## 13.4 Tracing com Jaeger (OpenTelemetry)

No `deployment.toml` do MI:

```toml
[mediation]
flow.statistics.enable = true

[opentelemetry]
enable = true
type = "jaeger"
hostname = "jaeger-agent"
port = 6831
```

No `deployment.toml` do API Manager:

```toml
[apim.analytics]
enable = true

[apim.open_telemetry]
remote_url = "http://jaeger:14268/api/traces"
```

## 13.5 Dashboard Grafana recomendado

```text
Painel: ESB Corporativo — WSO2 MI
────────────────────────────────────────
Chamadas totais por serviço (últimas 1h)
Taxa de erro técnico por serviço
Taxa de erro negocial por serviço
Latência P50 / P95 / P99 por serviço
Chamadas em andamento
Endpoints suspensos (Circuit Breaker aberto)
────────────────────────────────────────
Painel: API Manager Gateway
────────────────────────────────────────
Chamadas por API e versão
Taxa de rejeição (token inválido, throttling)
Latência por API
Consumo por aplicação
```

---

# 14. Comunicação assíncrona com filas

## 14.1 Publicar mensagem em RabbitMQ via MI

```xml
<api context="/notificacao" name="NotificacaoAsyncAPI">
    <resource methods="POST">
        <inSequence>

            <!-- Aceitar a solicitação imediatamente -->
            <property name="correlationId"
                      expression="get-property('MessageID')"
                      scope="default"/>

            <!-- Publicar na fila RabbitMQ -->
            <call>
                <endpoint>
                    <address uri="rabbitmq://notificacoes?rabbitmq.server.host.name=rabbitmq&amp;rabbitmq.server.port=5672&amp;rabbitmq.queue.name=notificacoes-pendentes&amp;rabbitmq.server.user.name=esb&amp;rabbitmq.server.password=$env{RABBIT_PASSWORD}"/>
                </endpoint>
            </call>

            <!-- Retornar 202 Accepted -->
            <payloadFactory media-type="json">
                <format>
                    {
                        "protocolo": "$1",
                        "status": "ACEITO",
                        "mensagem": "Solicitação recebida e será processada."
                    }
                </format>
                <args><arg expression="$ctx:correlationId"/></args>
            </payloadFactory>
            <property name="HTTP_SC" value="202" scope="axis2"/>
            <respond/>
        </inSequence>
    </resource>
</api>
```

## 14.2 Consumir fila RabbitMQ e processar

```xml
<inboundEndpoint xmlns="http://ws.apache.org/ns/synapse"
                 name="NotificacaoConsumer"
                 sequence="ProcessarNotificacaoSequence"
                 onError="GlobalFaultSequence"
                 protocol="rabbitmq"
                 suspend="false">
    <parameters>
        <parameter name="sequential">true</parameter>
        <parameter name="rabbitmq.connection.factory">AMQPConnectionFactory</parameter>
        <parameter name="rabbitmq.server.host.name">rabbitmq</parameter>
        <parameter name="rabbitmq.server.port">5672</parameter>
        <parameter name="rabbitmq.server.user.name">esb</parameter>
        <parameter name="rabbitmq.server.password">$env{RABBIT_PASSWORD}</parameter>
        <parameter name="rabbitmq.queue.name">notificacoes-pendentes</parameter>
        <parameter name="rabbitmq.queue.auto.ack">false</parameter>
        <!-- Dead Letter Queue após 3 falhas -->
        <parameter name="rabbitmq.message.max.dead.lettered.count">3</parameter>
        <parameter name="rabbitmq.queue.dead.letter.exchange">notificacoes-dlq</parameter>
    </parameters>
</inboundEndpoint>
```

## 14.3 Dead Letter Queue — tratamento de mensagens com erro

```xml
<!-- Consumidor da Dead Letter Queue para análise manual ou reprocessamento -->
<inboundEndpoint name="NotificacaoDLQConsumer"
                 sequence="AnalisarErroSequence"
                 protocol="rabbitmq"
                 suspend="false">
    <parameters>
        <parameter name="rabbitmq.queue.name">notificacoes-dlq</parameter>
        <!-- demais parâmetros de conexão -->
    </parameters>
</inboundEndpoint>

<sequence name="AnalisarErroSequence">
    <log level="custom">
        <property name="EVENTO"  value="MENSAGEM_DLQ"/>
        <property name="MOTIVO"  expression="$trp:x-death-reason"/>
        <property name="FILA"    expression="$trp:x-first-death-queue"/>
    </log>
    <!-- Salvar em banco para análise ou notificar equipe de operações -->
    <call>
        <endpoint>
            <address uri="http://monitoramento:8080/alerta-dlq"/>
        </endpoint>
    </call>
</sequence>
```

---

# 15. Governança com API Manager

## 15.1 Catálogo de serviços (Service Catalog)

O MI pode registrar serviços automaticamente no API Manager via Service Catalog.

No `deployment.toml` do MI:

```toml
[[service_catalog]]
apim_host = "https://api-manager:9443"
enable = true
username = "mi-service-account"
password = "$env{APIM_SERVICE_CATALOG_PASSWORD}"
```

Após isso, ao implantar uma API ou Proxy Service no MI, ela aparece automaticamente no catálogo do API Manager para ser publicada como API.

## 15.2 Lifecycle de API com aprovação

Configure no Publisher para exigir aprovação antes de publicar:

```text
Publisher > API > Lifecycle > Enable Approval Required

Fluxo:
CREATED → (solicitação de publicação) → APROVAÇÃO PENDENTE → PUBLISHED
```

Quem pode aprovar: usuário com papel `Internal/publisher` ou papel customizado.

## 15.3 Visibilidade controlada

```text
API pública:    visível para todos no Developer Portal
API interna:    visível apenas para determinados tenants ou roles
API restrita:   visível apenas para aplicações específicas
```

Configuração no Publisher:

```text
Design > Visibility: Public | Restricted | Private
```

---

# 16. Alta disponibilidade

## 16.1 MI em cluster

O WSO2 MI pode rodar em cluster stateless com load balancer na frente.

```text
                Load Balancer
                     │
        ┌────────────┼────────────┐
        ▼            ▼            ▼
   MI Instância 1  MI Instância 2  MI Instância 3
        │            │            │
        └────────────┼────────────┘
                     │
              Sistemas provedores
```

No `deployment.toml` de cada instância do MI:

```toml
[server]
hostname = "mi-cluster.empresa.com"

[clustering]
enable = true
domain = "wso2.mi.domain"
```

## 16.2 API Manager distribuído

Para produção de alto volume:

```text
                 Load Balancer Externo
                        │
                API Gateway Cluster
               ┌─────────┴──────────┐
           GW Node 1           GW Node 2
                        │
                 Control Plane
                        │
              Traffic Manager Cluster
                        │
                   Key Manager
                   (WSO2 IS)
                        │
              PostgreSQL / Oracle DB
```

No `deployment.toml` do Gateway (modo separado):

```toml
[apim]
gateway_type = "Regular"

[apim.event_hub]
enable = true
service_url = "https://control-plane:9443/services/"
username = "$env{APIM_USERNAME}"
password = "$env{APIM_PASSWORD}"
```

## 16.3 Kubernetes — deploy do MI

`mi-deployment.yaml`:

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: wso2-mi
  namespace: integrations
spec:
  replicas: 3
  selector:
    matchLabels:
      app: wso2-mi
  template:
    metadata:
      labels:
        app: wso2-mi
    spec:
      containers:
        - name: wso2-mi
          image: wso2/wso2mi:4.3.0
          ports:
            - containerPort: 8290
            - containerPort: 8253
          env:
            - name: JAVA_OPTS
              value: "-Xms512m -Xmx1024m"
          envFrom:
            - secretRef:
                name: mi-secrets
          volumeMounts:
            - name: mi-config
              mountPath: /home/wso2carbon/wso2mi-4.3.0/conf/deployment.toml
              subPath: deployment.toml
            - name: mi-artifacts
              mountPath: /home/wso2carbon/wso2mi-4.3.0/repository/deployment/server/carbonapps
          readinessProbe:
            httpGet:
              path: /healthz
              port: 9154
              scheme: HTTPS
            initialDelaySeconds: 30
            periodSeconds: 10
          livenessProbe:
            httpGet:
              path: /healthz
              port: 9154
              scheme: HTTPS
            initialDelaySeconds: 60
            periodSeconds: 30
      volumes:
        - name: mi-config
          configMap:
            name: mi-deployment-toml
        - name: mi-artifacts
          persistentVolumeClaim:
            claimName: mi-artifacts-pvc
---
apiVersion: v1
kind: Service
metadata:
  name: wso2-mi-service
  namespace: integrations
spec:
  selector:
    app: wso2-mi
  ports:
    - name: http
      port: 8290
      targetPort: 8290
    - name: https
      port: 8253
      targetPort: 8253
---
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: wso2-mi-hpa
  namespace: integrations
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: wso2-mi
  minReplicas: 2
  maxReplicas: 8
  metrics:
    - type: Resource
      resource:
        name: cpu
        target:
          type: Utilization
          averageUtilization: 70
```

---

# 17. CI/CD para integrações WSO2

## 17.1 Estrutura de projeto MI no Git

```text
integracoes/
├── cartao/
│   ├── CartaoLimiteAPI.xml
│   ├── SolicitacaoCartaoAPI.xml
│   ├── endpoints/
│   │   ├── SistemaCartoesEndpoint.xml
│   │   └── SistemaCartoesSOAPEndpoint.xml
│   ├── sequences/
│   │   └── GlobalFaultSequence.xml
│   └── schemas/
│       └── solicitacaoCartao.json
├── notificacao/
│   └── NotificacaoAsyncAPI.xml
└── Dockerfile
```

## 17.2 Pipeline de CI/CD para MI (GitHub Actions)

```yaml
name: Deploy WSO2 MI

on:
  push:
    branches: [main]
    paths:
      - 'integracoes/**'

jobs:
  build-and-deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3

      - name: Instalar MI CLI
        run: |
          curl -sSL https://github.com/wso2/micro-integrator/releases/download/v4.3.0/wso2mi-4.3.0-linux.tar.gz \
            | tar -xz
          export PATH=$PATH:$PWD/wso2mi-4.3.0/bin

      - name: Validar configurações XML
        run: |
          mi-cli validate --path integracoes/

      - name: Executar testes de integração
        run: |
          mvn test -pl integration-tests

      - name: Empacotar Carbon Application (.car)
        run: |
          mi-cli car --project integracoes/ \
                     --output CartaoIntegracao.car \
                     --version ${{ github.sha }}

      - name: Deploy em Homologação
        env:
          MI_HML_HOST: ${{ secrets.MI_HML_HOST }}
          MI_HML_USER: ${{ secrets.MI_HML_USER }}
          MI_HML_PASS: ${{ secrets.MI_HML_PASS }}
        run: |
          mi-cli add env homologacao \
            --mi https://$MI_HML_HOST:9164
          mi-cli login homologacao -u $MI_HML_USER -p $MI_HML_PASS
          mi-cli deploy capp --file CartaoIntegracao.car -e homologacao

      - name: Smoke test homologação
        run: |
          curl -f https://${{ secrets.MI_HML_HOST }}:9164/health || exit 1

      - name: Deploy em Produção (manual gate)
        if: github.event.inputs.deploy_prod == 'true'
        run: |
          mi-cli deploy capp --file CartaoIntegracao.car -e producao
```

## 17.3 Pipeline de CI/CD para API Manager (apictl)

```yaml
name: Deploy API WSO2

on:
  push:
    branches: [main]
    paths:
      - 'apis/**'

jobs:
  deploy-api:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3

      - name: Instalar apictl
        run: |
          curl -sSL https://github.com/wso2/product-apim-tooling/releases/download/v4.3.0/apictl-4.3.0-linux-x64.tar.gz \
            | tar -xz
          export PATH=$PATH:$PWD

      - name: Configurar ambientes
        run: |
          apictl add env homologacao --apim https://${{ secrets.APIM_HML_HOST }}:9443
          apictl add env producao    --apim https://${{ secrets.APIM_PRD_HOST }}:9443

      - name: Login homologação
        run: |
          apictl login homologacao \
            -u ${{ secrets.APIM_USER }} \
            -p ${{ secrets.APIM_HML_PASS }} \
            -k

      - name: Importar API em homologação
        run: |
          apictl import api \
            --file apis/cartao/CartaoAPI_v2.zip \
            --environment homologacao \
            --update

      - name: Publicar API em homologação
        run: |
          apictl change-status api \
            --action Publish \
            --name CartaoAPI \
            --version v2 \
            --environment homologacao
```

---

# 18. Exemplo completo ponta a ponta

Cenário: **App Mobile consulta limite de cartão** via WSO2.

## 18.1 Fluxo

```text
App Mobile
  GET /cartao/v2/limite?cpf=12345678900
  Authorization: Bearer <JWT>
     │
     ▼
WSO2 API Manager Gateway (gateway.empresa.com:8243)
  ✓ Valida JWT assinado pelo WSO2 IS
  ✓ Verifica subscription: App_CartoesMobile assina CartaoAPI v2
  ✓ Verifica scope: cartao:leitura ∈ token
  ✓ Aplica throttling: plano APP_MOBILE (5000 req/min)
  ✓ Registra métrica de chamada
     │
     ▼
WSO2 MI (mi-interno.empresa.com:8290)
  → /cartao/v2/limite (CartaoLimiteAPI)
  ✓ Gera/propaga Correlation ID
  ✓ Loga entrada (CPF mascarado)
  ✓ Valida CPF (não vazio, 11 dígitos)
  ✓ Monta envelope SOAP
  ✓ Chama Sistema de Cartões SOAP (endpoint com Circuit Breaker)
  ✓ Recebe resposta XML
  ✓ Transforma XML → JSON
  ✓ Loga saída com tempo de resposta
     │
     ▼
App Mobile
  HTTP 200
  {
    "limite": 5000.00,
    "disponivel": 3200.00,
    "status": "ATIVO",
    "correlationId": "550e8400-e29b-41d4-a716-446655440000"
  }
  X-Correlation-Id: 550e8400-e29b-41d4-a716-446655440000
```

## 18.2 Em caso de falha no sistema de cartões

```text
WSO2 MI chama sistema de cartões
  → Timeout após 5 segundos

MI registra falha no endpoint
  → 3ª falha em 60 segundos → endpoint suspenso por 30s

faultSequence executada:
  → Log de erro técnico com Correlation ID
  → Resposta padronizada ao App:
     HTTP 503
     {
       "codigo": "SERVICO_INDISPONIVEL",
       "mensagem": "Serviço temporariamente indisponível.",
       "correlationId": "550e8400-e29b-41d4-a716-446655440000"
     }

API Manager registra erro no analytics
Alerta Prometheus dispara (taxa de erro > threshold)
Equipe de operações notificada via Alertmanager
```

---

# 19. Checklist de implementação

## ESB com WSO2 — checklist completo

### Infraestrutura

```text
[ ] WSO2 MI instalado e rodando (mín. 2 instâncias)
[ ] WSO2 API Manager instalado (gateway + control plane)
[ ] WSO2 Identity Server configurado como Key Manager
[ ] Load balancer configurado na frente do Gateway
[ ] Load balancer configurado na frente do MI
[ ] Banco externo configurado (PostgreSQL / Oracle)
[ ] Certificados TLS reais em todos os componentes
[ ] Hostname corporativo configurado (não localhost)
[ ] Separação de ambientes: DEV / HML / PRD
[ ] Health checks configurados
[ ] Autoscaling configurado (se Kubernetes)
```

### Segurança

```text
[ ] Senha padrão admin/admin alterada
[ ] OAuth2 + JWT configurado no Identity Server
[ ] Scopes definidos por operação de API
[ ] mTLS configurado para chamadas a sistemas críticos
[ ] Mascaramento de dados sensíveis nos logs
[ ] Secrets em cofre (Vault / Secrets Manager)
[ ] Rate limiting por aplicação e por canal
[ ] Auditoria habilitada
[ ] Acesso administrativo restrito (Publisher, Carbon)
[ ] Integração com IAM/AD corporativo
```

### Integrações MI

```text
[ ] Correlation ID propagado em todas as rotas
[ ] GlobalFaultSequence definida e reutilizada
[ ] Timeout configurado em todos os endpoints externos
[ ] Circuit Breaker configurado (suspendOnFailure)
[ ] Retry configurado com backoff
[ ] Validação de contrato (Validate mediator) nas entradas
[ ] Transformações testadas (JSON↔XML, REST↔SOAP)
[ ] Dead Letter Queue configurada para filas assíncronas
[ ] Log estruturado habilitado (JSON)
[ ] Schemas armazenados no Registry
```

### Governança (API Manager)

```text
[ ] Lifecycle configurado por API (CREATED → PUBLISHED → DEPRECATED → RETIRED)
[ ] Versionamento explícito em todas as APIs
[ ] OpenAPI exportado e versionado no Git
[ ] Esteira CI/CD com apictl para promoção DEV → HML → PRD
[ ] Rate limiting configurado por aplicação
[ ] Developer Portal ativo com documentação das APIs
[ ] Service Catalog integrado com MI
[ ] Policies de aprovação para publicação em produção
```

### Observabilidade

```text
[ ] Prometheus coletando métricas do MI e API Manager
[ ] Grafana com dashboards de chamadas, erros e latência
[ ] Logs centralizados (ELK / Loki / Splunk)
[ ] Tracing distribuído (Jaeger / Zipkin)
[ ] Alertas configurados (erros, latência, Circuit Breaker)
[ ] Correlation ID aparece em todos os logs
[ ] Runbook documentado para incidentes comuns
[ ] SLA definido e monitorado por serviço
```
