# Guia completo de estudo sobre WSO2

> Material consolidado em um único bloco Markdown para estudo posterior.  
> Foco principal: **WSO2 API Manager**, **WSO2 Identity Server** e **WSO2 Integrator: Micro Integrator**.

---

## Sumário

1. [Visão geral](#1-visão-geral)
2. [O que é WSO2](#2-o-que-é-wso2)
3. [Licenciamento e custo](#3-licenciamento-e-custo)
4. [Quando usar WSO2](#4-quando-usar-wso2)
5. [Principais produtos WSO2](#5-principais-produtos-wso2)
6. [Arquitetura do WSO2 API Manager](#6-arquitetura-do-wso2-api-manager)
7. [Conceitos essenciais](#7-conceitos-essenciais)
8. [Instalação local do WSO2 API Manager](#8-instalação-local-do-wso2-api-manager)
9. [Instalação com Docker](#9-instalação-com-docker)
10. [Instalação em Kubernetes](#10-instalação-em-kubernetes)
11. [Como implementar uma API no WSO2 API Manager](#11-como-implementar-uma-api-no-wso2-api-manager)
12. [Configuração do WSO2](#12-configuração-do-wso2)
13. [Configurando segurança de APIs](#13-configurando-segurança-de-apis)
14. [Padrões de implantação](#14-padrões-de-implantação)
15. [Instalação do WSO2 Identity Server](#15-instalação-do-wso2-identity-server)
16. [Instalação do WSO2 Integrator: MI](#16-instalação-do-wso2-integrator-mi)
17. [Exemplo completo de arquitetura](#17-exemplo-completo-de-arquitetura)
18. [CI/CD com WSO2](#18-cicd-com-wso2)
19. [Observabilidade](#19-observabilidade)
20. [Checklist de produção](#20-checklist-de-produção)
21. [Erros comuns](#21-erros-comuns)
22. [Roteiro recomendado de estudo](#22-roteiro-recomendado-de-estudo)
23. [Resumo executivo](#23-resumo-executivo)
24. [Links oficiais úteis](#24-links-oficiais-úteis)

---

# 1. Visão geral

A forma mais correta de entender **WSO2** é: ele não é “um sistema único”, mas uma **plataforma de produtos para APIs, integração e identidade**.

Na prática, quando alguém fala “vamos usar WSO2”, normalmente está falando de um destes blocos:

| Produto | Para que serve |
|---|---|
| **WSO2 API Manager / API-M** | Criar, publicar, proteger, versionar, monetizar, limitar e monitorar APIs. |
| **WSO2 Identity Server / IS** | IAM/CIAM: login, SSO, OAuth2, OpenID Connect, SAML, MFA, gestão de usuários e federação de identidade. |
| **WSO2 Integrator: MI / Micro Integrator** | Integração entre sistemas: REST, SOAP, filas, bancos, transformação de payload, orquestração e mediação. |
| **Ferramentas auxiliares** | API Controller `apictl`, MI CLI, Helm charts, Docker, Integration Control Plane, observabilidade etc. |

Em uma visão empresarial, WSO2 pode ser usado como uma plataforma para:

- Exposição segura de APIs.
- Gestão de identidade e autenticação.
- Integração entre sistemas legados e modernos.
- Governança de consumo.
- Controle de tráfego.
- Padronização de contratos.
- Observabilidade de APIs.
- Integração com esteiras CI/CD.

---

# 2. O que é WSO2

WSO2 é uma plataforma open-source/enterprise voltada para **arquiteturas orientadas a API, integração e identidade**.

Ela é muito usada quando a empresa precisa:

- Expor serviços internos como APIs.
- Controlar acesso a APIs.
- Aplicar autenticação e autorização.
- Transformar mensagens.
- Integrar sistemas legados.
- Padronizar o consumo de serviços.
- Centralizar a governança de APIs.
- Integrar aplicações internas, parceiros, canais digitais e microsserviços.

Uma arquitetura típica pode ser representada assim:

```text
Aplicativos / Portais / Parceiros / Canais Digitais
                |
                v
        WSO2 API Manager
                |
        -----------------
        |               |
   WSO2 Identity     WSO2 Integrator
      Server              MI
        |               |
        -----------------
                |
                v
     Serviços internos, legados, bancos,
     filas, ERPs, CRMs, microsserviços etc.
```

O **API Manager** é o ponto de entrada das APIs.

O **Identity Server** cuida da autenticação e autorização.

O **Micro Integrator** cuida da integração, transformação e orquestração entre sistemas.

---

# 3. Licenciamento e custo

## 3.1 WSO2 é gratuito?

**Sim.** Todos os produtos WSO2 são distribuídos sob licença **Apache 2.0** e podem ser usados em produção sem nenhum custo de licença.

WSO2 **não tem divisão community vs. enterprise**: o produto open-source é idêntico ao produto enterprise em funcionalidades — não há feature bloqueada ou plano pago necessário para desbloquear recursos.

```text
Licença: Apache 2.0
  - Pode usar livremente, inclusive em produção
  - Pode modificar e redistribuir
  - Não há cláusula "open core" que reserve features para assinantes
  - O código-fonte está público no GitHub da WSO2
```

## 3.2 O que é a assinatura paga (WSO2 Subscription)?

A assinatura não desbloqueia funcionalidades — ela fornece **serviços em torno do produto**:

| O que é gratuito (Apache 2.0) | O que exige assinatura paga |
|---|---|
| WSO2 API Manager completo | Suporte comercial com SLA (24/7) |
| WSO2 Identity Server completo | Patches de segurança antecipados |
| WSO2 Micro Integrator completo | WSO2 Updates Tool (atualizações gerenciadas) |
| Uso em produção sem limite de APIs ou usuários | Acesso ao portal de suporte oficial WSO2 |
| Código-fonte e Docker images públicas | Consultoria e treinamento certificado |

## 3.3 Implicações práticas para projetos

```text
Para laboratório / estudo:
  - Baixe do GitHub ou Docker Hub, use gratuitamente sem restrição.

Para produção pequena / média:
  - Pode usar 100% open-source sem custo de licença.
  - Patches de segurança precisam ser acompanhados manualmente (GitHub releases).
  - Suporte depende da comunidade (Stack Overflow, fóruns WSO2).

Para produção corporativa crítica:
  - Assinatura recomendada para patches antecipados e suporte SLA.
  - O custo é de serviço, não de produto.
```

## 3.4 Como obter os produtos gratuitamente

```bash
# Docker Hub — imagens oficiais gratuitas
docker pull wso2/wso2am:4.3.0          # API Manager
docker pull wso2/wso2is:7.0.0          # Identity Server
docker pull wso2/wso2mi:4.3.0          # Micro Integrator

# GitHub — código-fonte
# https://github.com/wso2/product-apim
# https://github.com/wso2/product-is
# https://github.com/wso2/micro-integrator
```

> **Atenção:** As imagens no Docker Hub oficial (`wso2/`) são as versões open-source gratuitas.
> As imagens em `docker.wso2.com` exigem conta WSO2 (assinatura).

---

# 4. Quando usar WSO2

Use WSO2 quando você precisa de uma ou mais das capacidades abaixo.

## 3.1 Gateway de APIs

WSO2 API Manager pode ser usado para:

- Expor APIs REST.
- Expor APIs SOAP.
- Expor APIs GraphQL.
- Expor WebSocket APIs.
- Expor SSE ou WebHooks, dependendo da necessidade.
- Proteger APIs com OAuth2.
- Proteger APIs com JWT.
- Proteger APIs com API Key.
- Proteger APIs com mTLS.
- Proteger APIs com Basic Auth, quando aplicável.
- Controlar tráfego com rate limiting.
- Aplicar políticas de segurança.
- Aplicar políticas de governança.

## 3.2 Portal de APIs

O Developer Portal do WSO2 permite:

- Que times internos descubram APIs.
- Que parceiros acessem documentação.
- Que consumidores criem aplicações.
- Que aplicações assinem APIs.
- Que credenciais sejam geradas.
- Que contratos sejam consultados.
- Que APIs sejam testadas ou documentadas.

## 3.3 Gestão de identidade

WSO2 Identity Server pode ser usado para:

- Login centralizado.
- SSO.
- MFA.
- Federação de identidade.
- OAuth2.
- OpenID Connect.
- SAML.
- Gestão de usuários.
- Integração com AD.
- Integração com LDAP.
- Integração com Azure AD, Keycloak, Okta, Auth0 ou outros provedores.
- Controle de consentimento.
- Autenticação adaptativa.

## 3.4 Integração entre sistemas

WSO2 Integrator: MI pode ser usado para:

- Converter SOAP para REST.
- Converter REST para SOAP.
- Transformar XML em JSON.
- Transformar JSON em XML.
- Integrar com filas.
- Integrar com bancos de dados.
- Integrar com arquivos.
- Integrar com ERPs.
- Integrar com CRMs.
- Integrar com sistemas legados.
- Fazer roteamento de chamadas.
- Fazer mediação de mensagens.
- Fazer orquestração entre vários sistemas.

## 3.5 Governança

WSO2 ajuda na governança de APIs com:

- Versionamento de APIs.
- Ciclo de vida de APIs.
- Controle de visibilidade.
- Aprovações via workflow.
- Auditoria.
- Monitoramento.
- Rate limiting.
- Controle por aplicação.
- Controle por assinatura.
- Publicação e descontinuação controlada.

---

# 5. Principais produtos WSO2

## 4.1 WSO2 API Manager

É o produto mais conhecido da WSO2.

Ele permite:

- Criar APIs.
- Publicar APIs.
- Proteger APIs.
- Consumir APIs.
- Monitorar APIs.
- Governar APIs.
- Controlar tráfego.
- Versionar contratos.
- Gerenciar consumidores.
- Gerenciar aplicações.
- Gerenciar assinaturas.
- Aplicar políticas de segurança.

Principais recursos:

- API Gateway.
- API Publisher.
- Developer Portal.
- Key Manager.
- Traffic Manager.
- Rate limiting.
- OAuth2.
- JWT.
- API Key.
- mTLS.
- API lifecycle.
- API products.
- API revisions.
- Workflows.
- Mediation policies.
- Documentação de APIs.
- Assinatura de APIs por aplicações.
- Governança e CI/CD via `apictl`.

## 4.2 WSO2 Identity Server

É o produto de identidade da WSO2.

Ele serve para:

- Autenticação.
- Autorização.
- Federação de identidade.
- MFA.
- Gestão de usuários.
- Consentimento.
- SSO.
- Integração com aplicações.
- Gestão de provedores de identidade.
- Gestão de aplicações confiáveis.

Suporta padrões como:

- OAuth2.
- OpenID Connect.
- SAML 2.0.
- SCIM.
- FIDO/passkeys, dependendo da versão e configuração.
- MFA.
- OTP por e-mail ou SMS.
- User stores LDAP, AD e JDBC.

## 4.3 WSO2 Integrator: Micro Integrator

É o produto de integração.

Ele pode funcionar como:

- Camada de integração de microsserviços.
- ESB centralizado.
- Motor de mediação.
- Adaptador entre sistemas.
- Camada de transformação de mensagens.
- Orquestrador de chamadas.

O MI conecta sistemas, transforma mensagens, roteia chamadas, aplica mediações e expõe integrações como APIs reutilizáveis.

Ele pode ser usado com:

- REST.
- SOAP.
- WebSockets.
- Conectores.
- Bancos de dados.
- Filas.
- Arquivos.
- Sistemas legados.
- Sistemas externos.

---

# 6. Arquitetura do WSO2 API Manager

Uma arquitetura completa do API Manager costuma ter estes componentes:

| Componente | Função |
|---|---|
| **API Publisher** | Portal usado por desenvolvedores/provedores para criar, configurar, versionar, testar e publicar APIs. |
| **Developer Portal** | Portal usado por consumidores para descobrir APIs, criar aplicações, assinar APIs e gerar chaves. |
| **Gateway** | Camada que recebe as chamadas reais das APIs, valida tokens, aplica políticas e encaminha para o backend. |
| **Key Manager** | Gera, valida e revoga tokens; gerencia OAuth2, escopos, aplicações e credenciais. |
| **Traffic Manager** | Controla rate limiting, throttling e políticas de tráfego. |
| **Service Catalog** | Catálogo onde serviços podem ser registrados para facilitar criação de APIs. |
| **Analytics / Observabilidade** | Dashboards e métricas de consumo, erros, latência e uso. |

Em implantação simples, tudo pode rodar em um único nó.

Em produção, é comum separar:

- Gateway.
- Control Plane.
- Traffic Manager.
- Key Manager.
- Banco de dados.
- Identity Server.
- Observabilidade.
- Load balancers.
- Certificados.
- Logs centralizados.

Arquitetura simplificada:

```text
Consumidores
   |
   v
Load Balancer
   |
   v
API Gateway
   |
   | valida token, assinatura, escopo e limite
   v
Backends / MI / Microsserviços
```

Arquitetura mais completa:

```text
                  +---------------------+
                  |   Developer Portal  |
                  +---------------------+
                            |
                  +---------------------+
                  |    API Publisher    |
                  +---------------------+
                            |
                  +---------------------+
                  |   Control Plane     |
                  +---------------------+
                            |
       ---------------------------------------------
       |                                           |
+--------------+                           +----------------+
| API Gateway  |                           | Traffic Manager|
+--------------+                           +----------------+
       |
       v
+----------------+
| Backends / MI  |
+----------------+

+----------------+
| Key Manager /  |
| Identity Server|
+----------------+
```

---

# 7. Conceitos essenciais

## 6.1 API

É o contrato publicado para consumo.

A API pode esconder a complexidade do backend, padronizar acesso e aplicar segurança.

Exemplo:

```text
GET /clientes/{cpf}
POST /cartoes
PUT /limites/{id}
```

## 6.2 Backend endpoint

É o serviço real chamado pelo Gateway.

Pode ser:

- REST.
- SOAP.
- Mock.
- Microsserviço.
- Legacy.
- Endpoint interno.
- Endpoint externo.

## 6.3 Context

É o caminho base da API.

Exemplo:

```text
/cliente
/cartoes
/pagamentos
```

## 6.4 Version

É a versão da API.

Exemplo:

```text
v1
1.0.0
2.0.0
```

## 6.5 Resource

É cada recurso/path dentro da API.

Exemplo:

```text
GET /clientes/{cpf}
POST /cartoes
PUT /limites/{id}
DELETE /agendamentos/{id}
```

## 6.6 Application

No WSO2, uma aplicação representa o consumidor da API.

Ela possui:

- Consumer key.
- Consumer secret.
- Tokens.
- Assinaturas.
- Plano de consumo.

## 6.7 Subscription

É a assinatura de uma aplicação em uma API.

Sem assinatura, normalmente a aplicação não consome a API.

Exemplo:

```text
Aplicação AppMobileBRB assina ClienteAPI v1.
Aplicação PortalParceiro assina PagamentosAPI v2.
```

## 6.8 Throttling / Rate limiting

É o controle de quantidade de requisições por tempo.

Pode ser aplicado por:

- API.
- Aplicação.
- Assinatura.
- Usuário.
- Tenant.
- Política customizada.

Exemplo:

```text
Bronze: 100 requisições por minuto
Silver: 1.000 requisições por minuto
Gold: 10.000 requisições por minuto
```

## 6.9 Lifecycle

O ciclo de vida de uma API pode passar por estados como:

```text
CREATED
PRE-RELEASED
PUBLISHED
BLOCKED
DEPRECATED
RETIRED
```

Um fluxo comum:

```text
Criada -> Publicada -> Depreciada -> Retirada
```

## 6.10 Scopes

Scopes controlam permissões de acesso.

Exemplo:

```text
cliente_leitura
cliente_escrita
cartao_consulta
cartao_alteracao
```

Uso:

```text
GET /clientes/{cpf}      -> cliente_leitura
POST /clientes           -> cliente_escrita
PUT /cartoes/{id}/limite -> cartao_alteracao
```

---

# 8. Instalação local do WSO2 API Manager

## 7.1 Pré-requisitos

Para ambiente local/laboratório:

- Java instalado.
- `JAVA_HOME` configurado.
- Máquina com memória suficiente.
- Navegador com JavaScript habilitado.
- Portas livres.
- Permissão para executar scripts.
- Espaço em disco.

Portas importantes:

```text
9443 -> Console/portais HTTPS
8243 -> Gateway HTTPS
8280 -> Gateway HTTP
```

A documentação oficial recomenda JDK compatível com a versão do produto e informa que H2 é adequado para desenvolvimento/testes, mas banco externo é recomendado para produção.

## 7.2 Instalação via ZIP

Passos:

1. Baixar o WSO2 API Manager.
2. Extrair o `.zip`.
3. Definir o diretório extraído como `<API-M_HOME>`.
4. Configurar `JAVA_HOME`.
5. Acessar a pasta `bin`.
6. Executar o servidor.

Exemplo em Linux/macOS:

```bash
cd <API-M_HOME>/bin
sh api-manager.sh
```

Para executar em background:

```bash
sh api-manager.sh start
```

Para parar:

```bash
sh api-manager.sh stop
```

No Windows:

```bat
cd <API-M_HOME>\bin
api-manager.bat --run
```

## 7.3 Acesso aos portais

Após subir o servidor, use:

```text
https://localhost:9443/publisher
https://localhost:9443/devportal
https://localhost:9443/admin
https://localhost:9443/carbon
```

Credenciais padrão de laboratório:

```text
Usuário: admin
Senha: admin
```

> Em produção, a senha padrão deve ser alterada imediatamente.

---

# 9. Instalação com Docker

Para laboratório rápido:

```bash
docker pull wso2/wso2am:4.7.0

docker run -it \
  -p 9443:9443 \
  -p 8243:8243 \
  -p 8280:8280 \
  --name wso2am \
  wso2/wso2am:4.7.0
```

Depois acesse:

```text
https://localhost:9443/publisher
https://localhost:9443/devportal
```

## 8.1 Observações importantes sobre Docker

Para estudo, esse modelo é suficiente.

Para produção, não basta subir o container padrão.

Você deve configurar:

- Banco externo.
- Certificados reais.
- Secrets.
- Volumes ou estratégia de persistência quando necessário.
- Logs centralizados.
- Monitoring.
- Health checks.
- Imagem homologada.
- Atualizações de segurança.
- Rede adequada.
- DNS.
- Load balancer.
- Configuração por ambiente.

---

# 10. Instalação em Kubernetes

Para Kubernetes, a abordagem recomendada é via **Helm charts**.

Fluxo típico:

```bash
helm repo add wso2 https://helm.wso2.com
helm repo update
```

Depois você escolhe o chart conforme o padrão desejado:

- All-in-One.
- All-in-One HA.
- Simple scalable.
- Distributed.
- Fully distributed.
- Com Identity Server como Key Manager.

## 9.1 Componentes comuns em Kubernetes

Uma implantação em Kubernetes pode envolver:

- Deployments.
- StatefulSets, quando aplicável.
- Services.
- Ingress.
- Gateway API.
- ConfigMaps.
- Secrets.
- Persistent Volumes.
- Horizontal Pod Autoscaler.
- Jobs de inicialização.
- Cert-manager.
- Observabilidade.
- Service mesh, se adotado pela empresa.

## 9.2 Quando usar Kubernetes

Use Kubernetes quando a empresa precisa de:

- Alta disponibilidade.
- Escalabilidade horizontal.
- Separação de componentes.
- Padronização de deploy.
- Automação.
- Observabilidade.
- Gestão de configuração por ambiente.
- Integração com GitOps.
- Resiliência operacional.

---

# 11. Como implementar uma API no WSO2 API Manager

O ciclo básico é:

```text
1. Criar ou importar definição da API
2. Configurar endpoint/backend
3. Configurar segurança
4. Configurar recursos e métodos
5. Configurar políticas
6. Fazer deploy no Gateway
7. Publicar no Developer Portal
8. Criar aplicação consumidora
9. Assinar a API
10. Gerar token/chave
11. Invocar a API
12. Monitorar consumo
```

## 10.1 Criando API manualmente

No Publisher:

```text
Publisher > REST API > Start From Scratch
```

Campos comuns:

```text
Name: Cliente API
Context: /cliente
Version: 1.0.0
Endpoint: https://backend.empresa.com/clientes
```

Depois:

```text
Create & Publish
```

Isso cria a API, publica no Developer Portal e faz deploy no Gateway.

## 10.2 Criando API por OpenAPI

Você pode importar um arquivo Swagger/OpenAPI.

Exemplo:

```yaml
openapi: 3.0.1
info:
  title: Cliente API
  version: 1.0.0
paths:
  /clientes/{cpf}:
    get:
      summary: Consulta cliente por CPF
      parameters:
        - name: cpf
          in: path
          required: true
          schema:
            type: string
      responses:
        "200":
          description: OK
```

Fluxo:

```text
Publisher > REST API > Import OpenAPI
```

## 10.3 Publicando no Developer Portal

Após publicar, a API aparece no Developer Portal:

```text
https://localhost:9443/devportal
```

O consumidor entra, cria uma aplicação, assina a API e gera credenciais.

## 10.4 Gerando token

Exemplo com client credentials:

```bash
curl -k -X POST \
  -u "<CONSUMER_KEY>:<CONSUMER_SECRET>" \
  -d "grant_type=client_credentials" \
  "https://localhost:9443/oauth2/token"
```

Resposta esperada:

```json
{
  "access_token": "eyJ4NXQiOi...",
  "scope": "default",
  "token_type": "Bearer",
  "expires_in": 3600
}
```

## 10.5 Consumindo a API

Exemplo:

```bash
curl -k -X GET \
  "https://localhost:8243/cliente/1.0.0/clientes/12345678900" \
  -H "Authorization: Bearer <ACCESS_TOKEN>"
```

## 10.6 O que acontece internamente

Quando a API é chamada:

```text
1. O consumidor chama o Gateway.
2. O Gateway verifica se a API existe.
3. O Gateway valida o token.
4. O Gateway valida a aplicação.
5. O Gateway valida a subscription.
6. O Gateway valida os scopes.
7. O Gateway aplica rate limiting.
8. O Gateway encaminha para o backend.
9. O backend responde.
10. O Gateway retorna a resposta ao consumidor.
```

---

# 12. Configuração do WSO2

A configuração principal dos produtos WSO2 modernos costuma ficar no arquivo:

```text
<PRODUCT_HOME>/repository/conf/deployment.toml
```

Esse arquivo concentra configurações como:

- Hostname.
- Portas.
- Banco de dados.
- Keystore.
- Truststore.
- Super admin.
- CORS.
- Cache.
- User store.
- Configurações de segurança.
- Configurações do Gateway.
- Configurações de integrações.

## 11.1 Configuração básica do servidor

Exemplo conceitual:

```toml
[server]
hostname = "api.empresa.com"
node_ip = "10.0.0.10"
offset = 0

[super_admin]
username = "admin"
password = "$env{ADMIN_PASSWORD}"
create_admin_account = true
```

## 11.2 Port offset

Quando você quer rodar mais de uma instância no mesmo servidor, usa `offset`.

Exemplo:

```toml
[server]
offset = 1
```

Se a porta padrão é `9443`, com offset `1` ela vira `9444`.

## 11.3 Banco de dados

Em produção, evite H2.

Use banco externo, como:

- PostgreSQL.
- Oracle.
- MySQL.
- Microsoft SQL Server.

Exemplo conceitual com PostgreSQL:

```toml
[database.apim_db]
type = "postgre"
url = "jdbc:postgresql://db.empresa.com:5432/apimgt_db"
username = "apim_user"
password = "$env{APIM_DB_PASSWORD}"
driver = "org.postgresql.Driver"

[database.shared_db]
type = "postgre"
url = "jdbc:postgresql://db.empresa.com:5432/shared_db"
username = "shared_user"
password = "$env{SHARED_DB_PASSWORD}"
driver = "org.postgresql.Driver"
```

## 11.4 Certificados e keystores

Você deve configurar:

- Keystore TLS do servidor.
- Truststore.
- Certificado público.
- Cadeia da autoridade certificadora.
- Certificados de backends HTTPS.
- mTLS, quando aplicável.

Exemplo conceitual:

```toml
[keystore.tls]
file_name = "wso2carbon.jks"
type = "JKS"
password = "$env{KEYSTORE_PASSWORD}"
alias = "wso2carbon"
key_password = "$env{KEY_PASSWORD}"

[truststore]
file_name = "client-truststore.jks"
type = "JKS"
password = "$env{TRUSTSTORE_PASSWORD}"
```

Em produção, não use o certificado padrão `wso2carbon` para tráfego real.

## 11.5 CORS

Exemplo conceitual:

```toml
[cors]
allow_origins = ["https://app.empresa.com"]
allow_methods = ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"]
allow_headers = ["authorization", "content-type"]
allow_credentials = false
```

## 11.6 Logs

Arquivos comuns:

```text
<PRODUCT_HOME>/repository/logs/wso2carbon.log
<PRODUCT_HOME>/repository/logs/http_access.log
```

Boas práticas:

- Enviar logs para ELK.
- Enviar logs para OpenSearch.
- Enviar logs para Splunk.
- Enviar logs para Grafana Loki.
- Mascarar dados sensíveis.
- Separar logs de auditoria.
- Controlar rotação.
- Não registrar tokens completos.
- Não registrar senhas.
- Não registrar dados pessoais desnecessários.

---

# 13. Configurando segurança de APIs

## 12.1 OAuth2/JWT

É o modelo mais comum.

Fluxo:

```text
Aplicação consumidora
        |
        | client_id/client_secret
        v
Token endpoint
        |
        | access_token
        v
API Gateway
        |
        | valida token, escopos, assinatura e subscription
        v
Backend
```

## 12.2 API Key

Mais simples, útil para consumo controlado por chave.

Pode ser usado em cenários como:

- APIs internas simples.
- Parceiros com integração controlada.
- APIs de baixa criticidade.
- Cenários em que OAuth2 seria excessivo.

## 12.3 Mutual TLS

Usado quando o cliente precisa apresentar certificado.

Indicado para:

- Bancos.
- Open Finance/Open Banking.
- Integrações B2B.
- Sistemas críticos.
- Parceiros externos.
- APIs de alta criticidade.

## 12.4 Scopes

Exemplo:

```text
cartao_consulta
cartao_alteracao
cliente_leitura
cliente_escrita
```

Você pode associar scopes a recursos:

```text
GET /clientes/{cpf}      -> cliente_leitura
POST /clientes           -> cliente_escrita
PUT /cartoes/{id}/limite -> cartao_alteracao
```

## 12.5 Rate limiting

Exemplo de políticas:

```text
Bronze: 100 req/min
Silver: 1.000 req/min
Gold: 10.000 req/min
Parceiro externo: 500 req/min
App interno: 5.000 req/min
```

Objetivos:

- Proteger o backend.
- Evitar abuso.
- Controlar uso por consumidor.
- Evitar saturação.
- Aplicar planos de consumo.
- Criar limites diferenciados por aplicação.

## 12.6 Segurança administrativa

Boas práticas:

- Trocar senha padrão.
- Criar usuários nominais.
- Evitar uso compartilhado do usuário `admin`.
- Usar MFA.
- Integrar com IAM corporativo.
- Aplicar menor privilégio.
- Segregar papéis.
- Auditar alterações.
- Restringir acesso ao Publisher/Admin.
- Expor publicamente apenas o necessário.

---

# 14. Padrões de implantação

## 13.1 All-in-One

Tudo no mesmo runtime:

```text
Publisher
Developer Portal
Gateway
Key Manager
Traffic Manager
```

Uso recomendado:

- Desenvolvimento.
- Testes.
- POC.
- Treinamento.
- Laboratório.

Não recomendado para produção crítica, pois vira ponto único de falha.

## 13.2 All-in-One HA

Dois ou mais nós idênticos atrás de load balancer.

```text
Load Balancer
   |       |
Node 1   Node 2
```

Uso recomendado:

- Produção pequena/média.
- Menor complexidade.
- Alta disponibilidade básica.

## 13.3 Distribuído

Componentes separados:

```text
Load Balancer
   |
Gateway Nodes
   |
Control Plane
   |
Traffic Manager
   |
Databases
```

Uso recomendado:

- Produção.
- Alto volume.
- Separação de responsabilidades.
- Segurança mais forte.
- Escalabilidade independente.

## 13.4 Com Identity Server como Key Manager

Arquitetura comum quando a empresa já usa IAM centralizado:

```text
API Manager
   |
   | delega autenticação/autorização
   v
Identity Server
```

Uso recomendado:

- SSO corporativo.
- Login centralizado.
- Federação com AD/LDAP/Azure AD/Keycloak/Okta.
- MFA.
- Gestão de usuários fora do API Manager.

---

# 15. Instalação do WSO2 Identity Server

## 14.1 Instalação local

Passos:

```bash
# 1. Instalar JDK
# 2. Baixar WSO2 Identity Server
# 3. Extrair
# 4. Entrar na pasta bin

cd <IS_HOME>/bin

# Linux/macOS
sh wso2server.sh
```

No Windows:

```bat
cd <IS_HOME>\bin
wso2server.bat
```

Console:

```text
https://localhost:9443/console
```

Credenciais padrão:

```text
admin / admin
```

## 14.2 Configuração básica de aplicação no Identity Server

Fluxo típico:

```text
Console > Applications > New Application
```

Escolha:

```text
Standard-Based Application
```

Configure:

```text
Protocol: OpenID Connect
Callback URL: https://app.empresa.com/callback
Allowed grant types:
  - Authorization Code
  - Client Credentials
  - Refresh Token
```

Depois você obterá:

```text
Client ID
Client Secret
```

Endpoints comuns:

```text
Authorization endpoint
Token endpoint
UserInfo endpoint
JWKS endpoint
Logout endpoint
```

## 14.3 Integração com aplicação

Fluxo Authorization Code:

```text
Usuário acessa aplicação
        |
Aplicação redireciona para WSO2 IS
        |
Usuário autentica
        |
WSO2 IS retorna authorization code
        |
Aplicação troca code por token
        |
Aplicação usa access_token/id_token
```

## 14.4 Boas práticas no Identity Server

- Usar HTTPS real.
- Configurar callback URLs restritas.
- Não usar wildcard sem necessidade.
- Ativar MFA para usuários administrativos.
- Integrar com diretório corporativo.
- Definir expiração de tokens.
- Definir refresh token com cuidado.
- Configurar claims corretamente.
- Padronizar aplicações.
- Auditar autenticações.
- Monitorar tentativas inválidas.
- Revisar políticas de senha.
- Revisar políticas de bloqueio.

---

# 16. Instalação do WSO2 Integrator: MI

## 15.1 Instalação local

Passos:

```bash
# 1. Instalar JDK compatível
# 2. Baixar o WSO2 Integrator: MI
# 3. Extrair o ZIP
# 4. Configurar JAVA_HOME
# 5. Acessar a pasta bin

cd <MI_HOME>/bin
sh micro-integrator.sh
```

## 15.2 Desenvolvimento com MI

Você pode desenvolver integrações usando:

- MI for VS Code.
- Integration Studio.
- Projetos Maven.
- Carbon Applications `.car`.
- Conectores.
- Templates.
- APIs.
- Proxy services.
- Sequences.
- Endpoints.
- Data services.

## 15.3 Exemplo de integração

Cenário:

```text
App chama API REST
        |
WSO2 API Manager protege a API
        |
API Manager chama MI
        |
MI transforma payload e chama SOAP legado
        |
MI converte resposta para JSON
        |
API Manager retorna para o app
```

## 15.4 Quando usar MI

Use MI quando precisar:

- Integrar sistemas com protocolos diferentes.
- Transformar payloads.
- Orquestrar múltiplas chamadas.
- Chamar legado SOAP.
- Expor legado como REST.
- Criar adapters.
- Aplicar mediações.
- Integrar com banco, filas ou arquivos.
- Centralizar integrações reutilizáveis.

---

# 17. Exemplo completo de arquitetura

Imagine uma API de consulta de cartão:

```text
GET /cartoes/{cpf}
```

## 16.1 Componentes

```text
App Mobile
   |
   | HTTPS + Bearer Token
   v
WSO2 API Manager Gateway
   |
   | valida token, subscription, rate limit, scope
   v
WSO2 Integrator MI
   |
   | transforma JSON -> SOAP
   v
Sistema legado de cartões
```

## 16.2 Segurança

```text
Identity Server:
  - autentica cliente
  - emite token OIDC/OAuth2

API Manager:
  - valida token
  - valida escopo cartao_consulta
  - aplica rate limit
  - registra métricas

MI:
  - transforma mensagem
  - chama legado
  - trata erro técnico
```

## 16.3 Fluxo

```text
1. Cliente autentica no app.
2. App recebe access_token.
3. App chama API no API Gateway.
4. Gateway valida token.
5. Gateway valida assinatura da aplicação na API.
6. Gateway valida escopo.
7. Gateway aplica rate limiting.
8. Gateway encaminha para MI.
9. MI transforma a requisição.
10. MI chama o backend legado.
11. MI transforma a resposta.
12. Gateway retorna resposta ao app.
```

## 16.4 Exemplo de responsabilidades

| Camada | Responsabilidade |
|---|---|
| App Mobile | Consumir a API e apresentar resultado ao cliente. |
| Identity Server | Autenticar e emitir token. |
| API Manager | Proteger, publicar e controlar consumo da API. |
| Micro Integrator | Adaptar e transformar mensagens para o legado. |
| Sistema legado | Executar a regra de negócio final. |

---

# 18. CI/CD com WSO2

Para API Manager, a ferramenta principal é o **API Controller**, conhecido como `apictl`.

Ele permite:

- Exportar APIs.
- Importar APIs.
- Promover APIs entre ambientes.
- Automatizar deploys.
- Integrar com pipelines.
- Gerenciar aplicações.
- Trabalhar com ambientes DEV/HML/PRD.

Fluxo comum:

```text
DEV -> HML -> PRD
```

Exemplo conceitual:

```bash
apictl add env dev \
  --apim https://dev-apim.empresa.com

apictl login dev \
  -u admin \
  -p '<senha>'

apictl export api \
  -n ClienteAPI \
  -v 1.0.0 \
  -e dev

apictl import api \
  -f ClienteAPI_1.0.0.zip \
  -e hml
```

## 17.1 Esteira real

Em uma esteira real:

```text
1. Desenvolvedor altera OpenAPI.
2. Pipeline valida contrato.
3. Pipeline executa testes.
4. Pipeline empacota API.
5. Pipeline importa no ambiente de homologação.
6. Equipe valida.
7. Aprovação.
8. Pipeline promove para produção.
```

## 17.2 Boas práticas de CI/CD

- Versionar OpenAPI em Git.
- Evitar alterações manuais diretamente em produção.
- Usar variáveis por ambiente.
- Separar endpoints DEV/HML/PRD.
- Automatizar testes de contrato.
- Automatizar testes de segurança.
- Controlar aprovação de publicação.
- Manter rastreabilidade.
- Usar rollback quando possível.
- Documentar mudanças de versão.

---

# 19. Observabilidade

Você deve monitorar:

| Métrica | Por quê |
|---|---|
| Latência por API | Identificar lentidão no Gateway ou backend. |
| Erros 4xx | Problemas de autenticação, autorização, contrato ou consumo. |
| Erros 5xx | Falha no Gateway, MI ou backend. |
| Taxa de requisições | Dimensionamento e rate limit. |
| Uso por aplicação | Governança e cobrança interna. |
| Tokens inválidos | Possível problema de integração ou segurança. |
| Timeouts | Backend lento ou rede instável. |
| Uso de CPU/memória | Capacidade do runtime. |
| Pool de conexões | Gargalos com banco/backend. |

## 18.1 Logs importantes

- `wso2carbon.log`.
- `http_access.log`.
- Logs do Gateway.
- Logs do MI.
- Logs do Identity Server.
- Logs de auditoria.
- Logs de autenticação.
- Logs de erro de backend.

## 18.2 Ferramentas possíveis

- ELK.
- OpenSearch.
- Splunk.
- Grafana Loki.
- Prometheus.
- Grafana.
- APM corporativo.
- SIEM corporativo.

## 18.3 Cuidados

- Não logar tokens completos.
- Não logar senhas.
- Não logar CPF ou dados sensíveis sem mascaramento.
- Controlar retenção.
- Configurar alertas.
- Separar erro de aplicação e erro de infraestrutura.
- Criar dashboards por API.
- Criar dashboards por consumidor.
- Criar dashboards por backend.

---

# 20. Checklist de produção

## 19.1 Infraestrutura

- Definir se será VM, Docker ou Kubernetes.
- Separar ambientes: DEV, HML, PRD.
- Usar load balancer.
- Usar DNS corporativo.
- Usar certificados válidos.
- Usar banco externo.
- Ter backup e restore testado.
- Ter monitoramento.
- Ter logs centralizados.
- Ter estratégia de atualização.
- Ter rollback definido.
- Ter sizing inicial.
- Ter teste de carga.

## 19.2 Segurança

- Trocar senha padrão `admin/admin`.
- Desabilitar usuários de teste.
- Usar secrets ou vault.
- Não versionar senhas.
- Configurar TLS corretamente.
- Usar certificados corporativos.
- Aplicar mTLS para integrações críticas.
- Definir escopos por operação.
- Aplicar rate limiting.
- Ativar auditoria.
- Mascarar dados sensíveis nos logs.
- Integrar com AD/LDAP/IAM corporativo.
- Usar MFA para administradores.
- Restringir acesso aos consoles administrativos.
- Fazer hardening do sistema operacional/container.
- Revisar dependências e atualizações de segurança.

## 19.3 Banco de dados

- Criar bancos separados conforme produto/componente.
- Configurar pool.
- Criar usuário com permissões mínimas.
- Instalar driver JDBC.
- Testar conexão.
- Configurar backup.
- Monitorar crescimento.
- Testar restore.
- Monitorar locks.
- Monitorar conexões ativas.
- Definir estratégia de manutenção.

## 19.4 Performance

- Ajustar heap JVM.
- Ajustar conexões HTTP.
- Ajustar pool JDBC.
- Configurar timeouts.
- Evitar payloads gigantes.
- Usar cache com critério.
- Testar carga antes de produção.
- Medir latência de backend.
- Configurar keep-alive.
- Separar Gateway em nós próprios quando necessário.
- Escalar horizontalmente quando necessário.

## 19.5 Governança

- Padronizar nomes de APIs.
- Padronizar versionamento.
- Definir lifecycle.
- Definir quem cria APIs.
- Definir quem aprova APIs.
- Definir quem publica APIs.
- Definir escopos.
- Definir políticas.
- Definir naming convention de aplicações.
- Automatizar promoção via CI/CD.
- Manter OpenAPI versionado em Git.
- Documentar depreciação.
- Comunicar consumidores sobre breaking changes.

---

# 21. Erros comuns

## 20.1 Subir em produção com H2

Erro clássico.

H2 é prático para laboratório, mas produção deve usar banco corporativo.

## 20.2 Usar certificado padrão

O certificado `wso2carbon` serve para laboratório.

Em produção, use certificado real.

## 20.3 Não configurar hostname

Se o hostname fica `localhost`, callbacks, tokens, portais e gateways podem apresentar problemas.

## 20.4 Não separar Gateway de Control Plane

Para produção com alto volume, o Gateway deve escalar de forma independente.

## 20.5 Não configurar timeouts

Sem timeout, uma lentidão no backend pode virar fila, saturação e indisponibilidade.

## 20.6 Não definir escopos

Sem escopos, o token pode liberar mais acesso do que deveria.

## 20.7 Não versionar APIs

Alterar contrato sem versionamento quebra consumidores.

## 20.8 Não ter esteira

Alteração manual em produção aumenta risco e reduz rastreabilidade.

## 20.9 Não monitorar

Sem monitoramento, problemas só são percebidos quando o usuário reclama.

## 20.10 Não revisar logs sensíveis

Logs podem expor tokens, CPF, dados pessoais ou informações internas.

---

# 22. Roteiro recomendado de estudo

Para aprender e implementar, siga esta ordem:

```text
1. Instalar API Manager All-in-One local
2. Criar uma API REST simples
3. Publicar no Developer Portal
4. Criar aplicação e gerar token
5. Consumir via curl/Postman
6. Configurar rate limit e scopes
7. Integrar com Identity Server
8. Criar uma integração no MI
9. Colocar API Manager na frente do MI
10. Evoluir para Docker/Kubernetes
11. Configurar banco externo, certificados, logs e CI/CD
12. Desenhar arquitetura produtiva distribuída
```

## 21.1 Laboratório sugerido

### Laboratório 1: API simples

Objetivo:

- Subir API Manager.
- Criar API de exemplo.
- Publicar.
- Gerar token.
- Consumir API.

### Laboratório 2: Segurança

Objetivo:

- Criar scopes.
- Associar scopes a recursos.
- Gerar token.
- Testar acesso permitido e negado.

### Laboratório 3: Rate limiting

Objetivo:

- Criar política de throttling.
- Associar à API.
- Testar limite de requisições.

### Laboratório 4: Identity Server

Objetivo:

- Subir WSO2 IS.
- Criar aplicação OIDC.
- Autenticar usuário.
- Obter token.
- Validar uso com API Manager.

### Laboratório 5: Micro Integrator

Objetivo:

- Criar integração simples.
- Expor REST.
- Chamar backend.
- Transformar resposta.
- Consumir pelo API Manager.

### Laboratório 6: CI/CD

Objetivo:

- Exportar API com `apictl`.
- Versionar em Git.
- Importar em outro ambiente.
- Automatizar pipeline simples.

---

# 23. Resumo executivo

WSO2 é uma plataforma forte para cenários empresariais em que você precisa:

- Expor APIs com segurança.
- Controlar consumo.
- Integrar sistemas.
- Centralizar identidade.
- Aplicar governança.
- Padronizar contratos.
- Monitorar tráfego.
- Automatizar publicação de APIs.

A combinação mais comum é:

```text
WSO2 API Manager
  -> Publicação, gateway, portal, segurança, throttling e governança de APIs

WSO2 Identity Server
  -> Login, OAuth2, OIDC, SAML, MFA, federação e gestão de usuários

WSO2 Integrator: MI
  -> Integração, transformação, roteamento e orquestração entre sistemas
```

Para ambiente corporativo real, a recomendação prática é:

```text
API Manager distribuído ou HA
Banco externo
Certificados reais
Secrets seguros
Integração com IAM corporativo
Logs centralizados
Monitoramento
Esteira CI/CD com apictl
Separação clara entre DEV/HML/PRD
```

---

# 24. Links oficiais úteis

## WSO2 API Manager

- Documentação principal:  
  https://apim.docs.wso2.com/

- Conceitos principais:  
  https://apim.docs.wso2.com/en/latest/get-started/key-concepts/

- Arquitetura:  
  https://apim.docs.wso2.com/en/latest/get-started/apim-architecture/

- Quick Start:  
  https://apim.docs.wso2.com/en/latest/get-started/api-manager-quick-start-guide/

- Instalação:  
  https://apim.docs.wso2.com/en/latest/install-and-setup/install/

- Deployment patterns:  
  https://apim.docs.wso2.com/en/latest/get-started/deployment-patterns/

- API Controller / apictl:  
  https://apim.docs.wso2.com/en/latest/reference/apictl/wso2-api-controller/

## WSO2 Identity Server

- Documentação principal:  
  https://is.docs.wso2.com/

- Quick setup:  
  https://is.docs.wso2.com/en/latest/get-started/quick-set-up/

- Quick start:  
  https://is.docs.wso2.com/en/latest/get-started/quick-start-guide/

- Configuration catalog:  
  https://is.docs.wso2.com/en/latest/references/configuration-catalog/

## WSO2 Integrator: Micro Integrator

- Documentação principal:  
  https://mi.docs.wso2.com/

- Introdução:  
  https://mi.docs.wso2.com/en/latest/get-started/introduction/

- Instalação:  
  https://mi.docs.wso2.com/en/latest/install-and-setup/install/installing-mi/

## Docker

- Imagem Docker do API Manager:  
  https://hub.docker.com/r/wso2/wso2am

## Observação final

As versões e comandos podem variar conforme a versão exata do produto WSO2 adotada pela empresa.

Antes de instalar em ambiente corporativo, valide sempre:

- Versão oficial adotada.
- Compatibilidade de Java.
- Banco homologado.
- Modelo de implantação.
- Requisitos de segurança.
- Requisitos de alta disponibilidade.
- Padrões internos de infraestrutura.
- Requisitos de observabilidade.
- Política de atualizações.
