# Barramento de Serviço Corporativo (ESB)

## Guia estruturado e exaustivo para estudo

---

## Índice

1. [Conceito de ESB](#1-conceito-de-esb)
2. [Problema que o ESB resolve](#2-problema-que-o-esb-resolve)
3. [O que o ESB faz na prática](#3-o-que-o-esb-faz-na-prática)
4. [Arquitetura básica de um ESB](#4-arquitetura-básica-de-um-esb)
5. [Componentes comuns de um ESB](#5-componentes-comuns-de-um-esb)
6. [Tipos de comunicação suportados](#6-tipos-de-comunicação-suportados)
7. [ESB e SOA](#7-esb-e-soa)
8. [Exemplos práticos](#8-exemplos-práticos)
9. [Principais padrões usados em ESB](#9-principais-padrões-usados-em-esb)
10. [Benefícios do ESB](#10-benefícios-do-esb)
11. [Riscos e desvantagens do ESB](#11-riscos-e-desvantagens-do-esb)
12. [ESB x API Gateway](#12-esb-x-api-gateway)
13. [ESB x Message Broker](#13-esb-x-message-broker)
14. [ESB x Event Bus](#14-esb-x-event-bus)
15. [ESB e microsserviços](#15-esb-e-microsserviços)
16. [Quando usar ESB](#16-quando-usar-esb)
17. [Quando evitar ESB](#17-quando-evitar-esb)
18. [Tipos de ESB](#18-tipos-de-esb)
19. [Fluxo detalhado de uma requisição em um ESB](#19-fluxo-detalhado-de-uma-requisição-em-um-esb)
20. [Contratos em um ESB](#20-contratos-em-um-esb)
21. [Versionamento de serviços](#21-versionamento-de-serviços)
22. [Tratamento de erros](#22-tratamento-de-erros)
23. [Reprocessamento](#23-reprocessamento)
24. [Idempotência](#24-idempotência)
25. [Segurança e LGPD](#25-segurança-e-lgpd)
26. [Governança de serviços](#26-governança-de-serviços)
27. [Observabilidade](#27-observabilidade)
28. [Boas práticas de arquitetura](#28-boas-práticas-de-arquitetura)
29. [ESB em arquitetura moderna](#29-esb-em-arquitetura-moderna)
30. [Comparação geral com outras tecnologias](#30-comparação-geral-com-outras-tecnologias)
31. [Exemplo de decisão arquitetural](#31-exemplo-de-decisão-arquitetural)
32. [Checklist para avaliar necessidade de ESB](#32-checklist-para-avaliar-necessidade-de-esb)
33. [Como documentar uma integração com ESB](#33-como-documentar-uma-integração-com-esb)
34. [Exemplo de regra de negócio envolvendo ESB](#34-exemplo-de-regra-de-negócio-envolvendo-esb)
35. [Principais erros em projetos com ESB](#35-principais-erros-em-projetos-com-esb)
36. [Resumo executivo](#36-resumo-executivo)
37. [Glossário rápido](#37-glossário-rápido)
38. [Fontes de referência para estudo](#38-fontes-de-referência-para-estudo)
39. [Circuit Breaker no ESB](#39-circuit-breaker-no-esb)
40. [Ferramentas e plataformas de ESB](#40-ferramentas-e-plataformas-de-esb)
41. [Exemplos de código com Apache Camel](#41-exemplos-de-código-com-apache-camel)
42. [Exemplos de código com MuleSoft](#42-exemplos-de-código-com-mulesoft)
43. [Exemplos de configuração WSO2 Micro Integrator](#43-exemplos-de-configuração-wso2-micro-integrator)
44. [Testes em projetos com ESB](#44-testes-em-projetos-com-esb)
45. [Padrões avançados de integração](#45-padrões-avançados-de-integração)
46. [ESB e BPMN — integração com orquestração de processos](#46-esb-e-bpmn--integração-com-orquestração-de-processos)
47. [Alta disponibilidade e escalabilidade](#47-alta-disponibilidade-e-escalabilidade)

---

# 1. Conceito de ESB

**ESB** significa **Enterprise Service Bus**.

Em português, é normalmente chamado de:

- **Barramento de Serviço Corporativo**;
- **Barramento Corporativo de Serviços**;
- **Barramento de Integração Corporativa**.

De forma simples:

> **ESB é uma camada de integração responsável por permitir que sistemas diferentes conversem entre si de forma padronizada, governada, segura e reutilizável.**

Ele atua como um intermediário entre sistemas consumidores e sistemas provedores.

Em vez de um sistema chamar diretamente vários outros sistemas, ele chama o ESB. O ESB então interpreta a requisição, aplica validações, transforma dados, decide o destino correto, chama o sistema provedor e devolve a resposta.

Representação simples:

```text
Sistema consumidor
        │
        ▼
      ESB
        │
        ▼
Sistema provedor
```

Exemplo:

```text
App Mobile → ESB → Sistema de Cartões
```

O ESB pode ser entendido como um **mediador de integrações corporativas**.

Ele não é apenas uma tecnologia específica. É principalmente um **padrão arquitetural de integração**, que pode ser implementado com diferentes produtos, plataformas ou frameworks.

---

# 2. Problema que o ESB resolve

Em empresas grandes, é comum existirem muitos sistemas diferentes.

Exemplos:

```text
App Mobile
Portal Web
CRM
ERP
Sistema de Cartões
Sistema Bancário
Sistema de Pagamentos
Sistema Antifraude
Sistema de Notificações
Data Warehouse
Sistema de Benefícios
Sistema de Seguros
Sistema de Atendimento
```

Sem uma camada de integração, os sistemas tendem a se conectar diretamente uns aos outros.

Esse modelo é chamado de **integração ponto a ponto**.

Exemplo:

```text
App Mobile ───── Sistema de Cartões
App Mobile ───── CRM
App Mobile ───── Antifraude
Portal Web ───── Sistema de Cartões
Portal Web ───── CRM
ERP ──────────── Sistema Bancário
CRM ──────────── Sistema de Notificações
Sistema de Cartões ───── Sistema de Pagamentos
Sistema de Pagamentos ── Sistema Contábil
```

## 2.1 Problemas da integração ponto a ponto

Quando cada sistema conversa diretamente com vários outros, surgem diversos problemas.

| Problema | Explicação |
|---|---|
| Muitas integrações duplicadas | Cada sistema cria sua própria forma de se comunicar com os demais |
| Alto acoplamento | Um sistema passa a depender fortemente dos detalhes técnicos do outro |
| Baixa reutilização | Cada integração nasce isolada e pouco reaproveitável |
| Manutenção difícil | Uma mudança em um sistema pode quebrar vários consumidores |
| Falta de governança | Cada time pode criar padrões diferentes de contrato, erro e segurança |
| Regras espalhadas | Transformações e validações ficam duplicadas em vários sistemas |
| Pouca rastreabilidade | Fica difícil saber onde uma chamada falhou |
| Dificuldade de monitoramento | Não existe um ponto central de observação das integrações |
| Integrações frágeis | Mudanças em contrato, protocolo ou infraestrutura causam impacto direto |

## 2.2 Como o ESB ajuda

O ESB entra como uma camada intermediária.

```text
App Mobile       ┐
Portal Web       ├──► ESB ───► Sistemas corporativos
CRM              │
ERP              ┘
```

A ideia é que os sistemas consumidores não precisem conhecer todos os detalhes técnicos dos sistemas provedores.

Eles passam a conversar com o barramento.

O barramento cuida de:

```text
Roteamento
Transformação
Segurança
Validação
Auditoria
Conversão de protocolo
Tratamento de erro
Monitoramento
```

Com isso, a empresa reduz o acoplamento entre sistemas.

---

# 3. O que o ESB faz na prática

O ESB normalmente executa várias funções de integração.

---

## 3.1 Roteamento

O ESB decide **para onde enviar uma mensagem**.

Exemplo:

```text
Solicitação: consultar limite do cartão
Origem: App Mobile
Destino escolhido pelo ESB: Sistema de Cartões
```

O roteamento pode ser simples ou complexo.

### Tipos de roteamento

| Tipo de roteamento | Explicação |
|---|---|
| Estático | Sempre envia para o mesmo destino |
| Dinâmico | Decide o destino conforme uma regra |
| Baseado em conteúdo | Analisa os dados da mensagem |
| Baseado em política | Considera regras de segurança, ambiente, canal ou prioridade |
| Baseado em versão | Envia para a versão correta do serviço |
| Baseado em disponibilidade | Redireciona se um provedor estiver indisponível |

Exemplo de roteamento baseado em conteúdo:

```text
Se produto = Cartão de Crédito
  enviar para Sistema de Cartões

Se produto = Conta Corrente
  enviar para Core Bancário

Se produto = Benefício
  enviar para Plataforma de Benefícios
```

---

## 3.2 Transformação de dados

Sistemas diferentes podem usar formatos diferentes.

Um sistema pode enviar:

```json
{
  "cpf": "12345678900",
  "valor": 100.00
}
```

Outro sistema pode esperar:

```xml
<cliente>
  <documento>12345678900</documento>
  <valorTransacao>100.00</valorTransacao>
</cliente>
```

O ESB pode transformar os dados entre diferentes formatos.

Exemplos:

```text
JSON → XML
XML → JSON
CSV → JSON
SOAP → REST
Formato legado → formato corporativo
Formato interno → formato externo
```

Também pode transformar nomes de campos.

Exemplo:

```text
cpf → documento
valor → valorTransacao
dataNascimento → birthDate
idCliente → customerId
```

---

## 3.3 Conversão de protocolo

Nem todos os sistemas usam o mesmo protocolo de comunicação.

Um sistema moderno pode usar REST.

Um sistema legado pode usar SOAP.

Outro pode usar fila, arquivo, banco de dados, FTP ou mensageria.

O ESB pode atuar como tradutor de protocolo.

Exemplos:

```text
REST → SOAP
SOAP → REST
HTTP → JMS
Arquivo → API
Fila → Web service
Banco de dados → Evento
FTP → Serviço interno
```

Exemplo prático:

```text
1. App Mobile chama uma API REST no ESB.
2. ESB converte a chamada para SOAP.
3. ESB envia a requisição para o sistema legado.
4. Sistema legado responde em XML.
5. ESB transforma XML em JSON.
6. App Mobile recebe uma resposta moderna e padronizada.
```

---

## 3.4 Mediação

Mediação é o conjunto de ações que o ESB executa entre a origem e o destino.

Exemplos de mediação:

| Mediação | Exemplo |
|---|---|
| Validação | Verificar campos obrigatórios |
| Segurança | Validar token, certificado ou autorização |
| Enriquecimento | Buscar dados adicionais em outro sistema |
| Transformação | Converter campos, tipos e formatos |
| Roteamento | Escolher o destino correto |
| Filtro | Bloquear mensagens inválidas |
| Agregação | Juntar respostas de vários sistemas |
| Split | Dividir uma mensagem em várias |
| Tratamento de erro | Reprocessar ou enviar para fila de erro |
| Auditoria | Registrar dados técnicos e transacionais |

Exemplo:

```text
Mensagem original:
CPF

ESB enriquece a mensagem com:
Nome do cliente
Segmento
Conta
Produto
Canal
Permissões
```

---

## 3.5 Orquestração de serviços

O ESB pode coordenar várias chamadas para concluir uma operação.

Exemplo: solicitação de cartão.

```text
1. App envia solicitação para o ESB.
2. ESB valida dados básicos.
3. ESB consulta cadastro do cliente.
4. ESB consulta sistema antifraude.
5. ESB consulta motor de crédito.
6. ESB envia proposta para o sistema de cartões.
7. ESB grava evento no CRM.
8. ESB aciona serviço de notificação.
9. ESB retorna resultado para o App.
```

Nesse caso, o consumidor faz uma única chamada, mas o ESB coordena várias integrações internas.

Representação:

```text
App Mobile
   │
   ▼
ESB
   ├──► Cadastro
   ├──► Antifraude
   ├──► Crédito
   ├──► Cartões
   ├──► CRM
   └──► Notificação
```

---

## 3.6 Segurança

O ESB pode aplicar segurança de forma centralizada.

Exemplos:

| Recurso de segurança | Função |
|---|---|
| Autenticação | Verificar quem está chamando |
| Autorização | Verificar se o consumidor pode acessar o serviço |
| Criptografia | Proteger dados em trânsito |
| Assinatura digital | Garantir integridade da mensagem |
| Certificado digital | Identificar sistemas de forma segura |
| Mascaramento | Ocultar dados sensíveis em logs |
| Rate limit | Limitar volume de chamadas |
| Auditoria | Registrar quem chamou, quando e por qual canal |

Em ambientes corporativos, isso é importante porque nem todos os sistemas têm o mesmo padrão de segurança.

O ESB ajuda a padronizar esses controles.

---

## 3.7 Monitoramento e rastreabilidade

Um ESB maduro normalmente registra informações técnicas e transacionais.

Exemplos:

| Informação | Exemplo |
|---|---|
| Sistema de origem | App Mobile |
| Serviço chamado | Consultar limite |
| Data e hora | 21/05/2026 10:35 |
| Identificador transacional | ID único da requisição |
| Status | Sucesso, erro técnico ou erro negocial |
| Tempo de resposta | 350 ms |
| Destino acionado | Sistema de Cartões |
| Payload mascarado | Dados sensíveis ocultados |
| Erro retornado | Timeout, contrato inválido, indisponibilidade |

Isso permite responder perguntas como:

```text
A chamada chegou ao ESB?
O ESB chamou o sistema de destino?
O sistema de destino respondeu?
Onde ocorreu o erro?
Quanto tempo demorou?
Foi erro técnico ou erro de negócio?
A mensagem foi reprocessada?
Qual canal originou a chamada?
Qual consumidor está com maior volume de erro?
```

---

# 4. Arquitetura básica de um ESB

Uma arquitetura simplificada pode ser representada assim:

```text
                ┌─────────────────────┐
                │     Consumidores     │
                │ App, Web, CRM, ERP   │
                └──────────┬──────────┘
                           │
                           ▼
                ┌─────────────────────┐
                │         ESB          │
                │─────────────────────│
                │ Entrada / Adapters   │
                │ Validação            │
                │ Segurança            │
                │ Transformação        │
                │ Roteamento           │
                │ Orquestração         │
                │ Logs / Auditoria     │
                │ Tratamento de erro   │
                └──────────┬──────────┘
                           │
                           ▼
                ┌─────────────────────┐
                │      Provedores      │
                │ Legados, APIs, DBs   │
                │ Filas, Core, SaaS    │
                └─────────────────────┘
```

## 4.1 Consumidores

São os sistemas que chamam serviços por meio do ESB.

Exemplos:

```text
Aplicativo mobile
Portal web
Sistema de atendimento
CRM
ERP
Sistema de parceiros
Backoffice
Canais digitais
```

## 4.2 ESB

É a camada intermediária.

Responsável por:

```text
Receber requisições
Validar dados
Aplicar segurança
Transformar mensagens
Converter protocolos
Roteiar chamadas
Orquestrar integrações
Registrar logs
Tratar erros
Retornar respostas
```

## 4.3 Provedores

São os sistemas que executam a capacidade final.

Exemplos:

```text
Sistema de cartões
Core bancário
Sistema de crédito
Sistema antifraude
Sistema de seguros
Sistema de benefícios
ERP
CRM
Mainframe
Banco de dados
Sistema legado
```

---

# 5. Componentes comuns de um ESB

---

## 5.1 Adapters ou conectores

São componentes que permitem ao ESB se conectar com diferentes tecnologias.

Exemplos:

```text
HTTP Adapter
SOAP Adapter
REST Adapter
JMS Adapter
Database Adapter
File Adapter
FTP/SFTP Adapter
MQ Adapter
SAP Adapter
Mainframe Adapter
E-mail Adapter
Kafka Adapter
```

Eles evitam que cada sistema precise implementar todos os protocolos diretamente.

---

## 5.2 Message Broker

O broker é responsável pelo tratamento das mensagens.

Ele pode:

```text
Receber mensagens
Persistir mensagens
Encaminhar mensagens
Controlar filas
Garantir entrega
Tratar reprocessamento
Gerenciar assinantes
```

Nem todo broker é um ESB, mas muitos ESBs possuem recursos de broker.

---

## 5.3 Motor de transformação

Responsável por converter dados de um formato para outro.

Exemplos:

```text
Campo "documento" vira "cpf"
Campo "valorSolicitado" vira "amount"
Data "21/05/2026" vira "2026-05-21"
XML vira JSON
Objeto interno vira contrato externo
```

---

## 5.4 Motor de regras

Permite aplicar decisões.

Exemplos:

```text
Se canal = App e valor > 10.000
Então exigir autenticação adicional

Se sistema de destino estiver indisponível
Então enviar para fila de contingência

Se cliente for PJ
Então rotear para serviço corporativo

Se produto = Cartão
Então chamar sistema de cartões
```

---

## 5.5 Repositório de serviços

Em arquiteturas SOA, o ESB pode trabalhar com um catálogo de serviços.

Exemplo:

```text
Serviço: Consultar Cliente
Versão: v1
Contrato: SOAP
Destino: Sistema de Cadastro

Serviço: Consultar Cliente
Versão: v2
Contrato: REST
Destino: API Corporativa
```

Esse repositório ajuda a controlar:

```text
Serviços existentes
Versões disponíveis
Consumidores autorizados
Contratos publicados
Políticas de acesso
SLA
Documentação
```

---

## 5.6 Monitoramento, logs e auditoria

Responsável por rastrear as chamadas.

Exemplo de log:

```text
ID transacional: 987654
Origem: App Mobile
Serviço: Transferência de Limite
Destino: Sistema de Cartões
Status: Erro
Motivo: Timeout no provedor
Tempo total: 5.000 ms
Data/hora: 21/05/2026 14:03
```

---

## 5.7 Tratamento de erro

O ESB pode tratar falhas de forma padronizada.

| Tipo de erro | Tratamento possível |
|---|---|
| Timeout | Tentar novamente |
| Sistema fora do ar | Enviar para fila de contingência |
| Payload inválido | Rejeitar com erro de contrato |
| Erro negocial | Retornar mensagem padronizada |
| Erro técnico | Registrar log e acionar monitoramento |
| Falha intermitente | Reprocessar automaticamente |
| Erro de autorização | Bloquear chamada e registrar auditoria |

---

# 6. Tipos de comunicação suportados

---

## 6.1 Comunicação síncrona

O consumidor envia uma requisição e espera a resposta.

```text
App → ESB → Sistema
App ← ESB ← Sistema
```

Exemplos:

```text
Consultar limite disponível
Consultar status do cartão
Validar senha
Buscar dados cadastrais
Validar elegibilidade
Consultar saldo
```

Características:

| Aspecto | Síncrono |
|---|---|
| Tempo de resposta | Imediato |
| Usuário espera? | Sim |
| Indicado para | Consultas e validações em tempo real |
| Risco | Timeout, indisponibilidade percebida pelo usuário |
| Exemplo | App consulta limite e precisa exibir na tela |

---

## 6.2 Comunicação assíncrona

O consumidor envia uma mensagem, mas não precisa esperar o processamento terminar.

```text
Sistema A → ESB → Fila → Sistema B
```

Exemplos:

```text
Enviar e-mail
Gerar relatório
Registrar evento no CRM
Processar lote
Notificar atualização cadastral
Reprocessar transações
```

Características:

| Aspecto | Assíncrono |
|---|---|
| Tempo de resposta | Não imediato |
| Usuário espera? | Normalmente não |
| Indicado para | Processamentos demorados ou desacoplados |
| Benefício | Mais resiliência e menor dependência em tempo real |
| Exemplo | Envio de SMS após aprovação de cadastro |

---

## 6.3 Publicação e assinatura

Um sistema publica um evento, e vários consumidores podem reagir.

```text
Evento: Cartão desbloqueado

ESB/Event Bus ──► CRM
              ├─► Notificações
              ├─► Auditoria
              └─► Data Lake
```

Exemplo:

```text
1. Sistema de cartões publica evento "Cartão desbloqueado".
2. CRM registra ocorrência.
3. Sistema de notificações envia push.
4. Data Lake armazena evento para analytics.
5. Auditoria registra a ação.
```

---

# 7. ESB e SOA

O ESB ficou muito associado à **SOA**, ou **Service-Oriented Architecture**.

Em português:

> **Arquitetura Orientada a Serviços**.

Na SOA, a empresa expõe capacidades de negócio como serviços reutilizáveis.

Exemplos:

```text
Consultar Cliente
Consultar Cartão
Alterar Status do Cartão
Gerar Boleto
Enviar Notificação
Validar Biometria
Registrar Ocorrência no CRM
Consultar Limite
Solicitar Segunda Via
Validar Elegibilidade
```

O ESB atua como a camada que:

```text
Publica serviços
Padroniza contratos
Controla acesso
Transforma mensagens
Orquestra chamadas
Roteia requisições
Monitora integrações
```

A relação é:

```text
SOA = estilo arquitetural orientado a serviços
ESB = uma forma comum de implementar a integração entre esses serviços
```

---

# 8. Exemplos práticos

---

## 8.1 Exemplo prático: consulta de limite de cartão

Imagine a funcionalidade **Consultar Limite** em um aplicativo.

### Sem ESB

```text
App chama diretamente o Sistema de Cartões.
```

Problemas:

```text
App precisa conhecer endpoint interno
App precisa entender contrato legado
App precisa tratar erro técnico do provedor
App precisa lidar com autenticação interna
App pode quebrar se o sistema de cartões mudar
```

### Com ESB

```text
App → ESB → Sistema de Cartões
```

Fluxo:

```text
1. Cliente acessa "Consultar Limite" no app.
2. App chama o serviço corporativo no ESB.
3. ESB autentica a origem da chamada.
4. ESB valida o contrato recebido.
5. ESB transforma o payload do app para o formato do sistema legado.
6. ESB chama o Sistema de Cartões.
7. Sistema de Cartões retorna a resposta.
8. ESB transforma a resposta para o padrão do app.
9. ESB registra logs e auditoria.
10. App exibe o limite ao cliente.
```

Benefício:

```text
O app não precisa conhecer a complexidade do sistema legado.
```

---

## 8.2 Exemplo prático: solicitação de cartão

Fluxo possível:

```text
App Mobile
   │
   ▼
ESB
   ├──► Cadastro de Cliente
   ├──► Motor Antifraude
   ├──► Análise de Crédito
   ├──► Sistema de Cartões
   ├──► CRM
   └──► Serviço de Notificação
```

Passo a passo:

```text
1. O cliente solicita um cartão pelo app.
2. O app envia os dados para o ESB.
3. O ESB valida o contrato da solicitação.
4. O ESB consulta o cadastro do cliente.
5. O ESB chama o sistema antifraude.
6. O ESB consulta análise de crédito.
7. O ESB envia a proposta para o sistema de cartões.
8. O ESB registra a ocorrência no CRM.
9. O ESB aciona SMS, e-mail ou push.
10. O ESB retorna o resultado consolidado para o app.
```

---

## 8.3 Exemplo prático: alteração de status de cartão

```text
Portal Web
   │
   ▼
ESB
   │
   ├── Valida contrato
   ├── Verifica autorização do canal
   ├── Transforma dados
   ├── Chama sistema de cartões
   ├── Registra auditoria
   └── Retorna resposta padronizada
```

Fluxo:

```text
1. Usuário web seleciona um novo status para o cartão.
2. Portal envia solicitação ao ESB.
3. ESB valida os campos obrigatórios.
4. ESB verifica se o portal está autorizado.
5. ESB transforma a requisição para o contrato do sistema de cartões.
6. ESB encaminha a solicitação.
7. Sistema de cartões processa a alteração.
8. ESB recebe resposta.
9. ESB registra logs técnicos e transacionais.
10. Portal exibe a confirmação ao usuário.
```

---

# 9. Principais padrões usados em ESB

---

## 9.1 Canonical Data Model

É um modelo de dados corporativo comum.

Exemplo:

```text
Sistema A usa: cpfCliente
Sistema B usa: documento
Sistema C usa: taxId
Modelo canônico usa: cpf
```

O ESB converte os modelos específicos para um padrão comum.

Vantagem:

```text
Reduz a necessidade de criar transformação exclusiva para cada par de sistemas.
```

Risco:

```text
Se o modelo canônico ficar grande demais, burocrático ou distante da realidade dos domínios, ele vira gargalo.
```

---

## 9.2 Content-Based Router

O destino é escolhido conforme o conteúdo da mensagem.

Exemplo:

```text
Se tipoSolicitacao = "CARTAO"
  enviar para Sistema de Cartões

Se tipoSolicitacao = "CONTA"
  enviar para Core Bancário

Se tipoSolicitacao = "BENEFICIO"
  enviar para Sistema de Benefícios
```

---

## 9.3 Message Translator

Transforma uma mensagem de um formato para outro.

Exemplos:

```text
JSON do App → XML do legado
SOAP do legado → JSON da API
CSV de lote → Objeto corporativo
Campo "documento" → Campo "cpf"
```

---

## 9.4 Message Filter

Bloqueia mensagens que não devem seguir.

Exemplos:

```text
Se CPF vazio → rejeitar
Se token inválido → rejeitar
Se canal não autorizado → rejeitar
Se payload fora do contrato → rejeitar
Se assinatura inválida → rejeitar
```

---

## 9.5 Message Enricher

Adiciona informações antes de encaminhar.

Exemplo:

```text
Mensagem original:
CPF

ESB consulta cadastro e adiciona:
Nome
Segmento
Conta
Produto
Elegibilidade
```

---

## 9.6 Splitter

Divide uma mensagem em várias.

Exemplo:

```text
Arquivo com 10.000 transações
ESB divide em 10.000 mensagens individuais
```

---

## 9.7 Aggregator

Junta várias respostas em uma única resposta.

Exemplo:

```text
ESB consulta:
- Sistema de Cartões
- Sistema de Conta
- Sistema de Investimentos

Depois retorna:
Visão consolidada do cliente
```

---

## 9.8 Dead Letter Queue

Fila para mensagens que não puderam ser processadas.

Exemplo:

```text
Mensagem falhou 3 vezes
ESB envia para fila de erro
Equipe analisa ou reprocessa
```

---

## 9.9 Retry Pattern

Permite nova tentativa em caso de falha temporária.

Exemplo:

```text
Tentativa 1: timeout
Aguardar 5 segundos
Tentativa 2: timeout
Aguardar 30 segundos
Tentativa 3: sucesso
```

---

## 9.10 Correlation Identifier

Identificador usado para rastrear a transação ponta a ponta.

Exemplo:

```text
Correlation ID: 123-ABC-789

App → ESB → Sistema de Cartões → CRM → Notificação
```

Com isso, todas as etapas da jornada podem ser relacionadas ao mesmo evento.

O Correlation ID deve:

```text
Ser gerado pelo ESB se o consumidor não enviar um
Ser propagado em todos os headers das chamadas subsequentes
Aparecer em todos os logs da transação
Ser retornado ao consumidor na resposta
Ter formato padronizado (UUID v4 é uma boa escolha)
```

Exemplo de propagação em header HTTP:

```text
Requisição: POST /operacao
Headers:
  X-Correlation-Id: 550e8400-e29b-41d4-a716-446655440000
  X-Canal: APP_MOBILE
  X-Consumidor: CARTOES_APP
```

---

## 9.11 Wire Tap

Copia a mensagem para um canal secundário sem interromper o fluxo principal.

Útil para:
```text
Auditoria: salvar cópia de toda mensagem processada
Debug: enviar cópia para fila de análise em tempo real
Monitoramento: analisar payload sem impactar performance
Compliance: registrar transações financeiras conforme exigido por reguladores
```

Exemplo em Camel:

```java
from("direct:pagamento")
    .wireTap("jms:queue:auditoria-pagamentos")
    .to("http://sistema-financeiro/pagamento");
```

O sistema financeiro recebe a mensagem normalmente. Paralelamente, uma cópia vai para a fila de auditoria.

---

## 9.12 Normalizer

Converte mensagens de múltiplos formatos para um formato único antes do processamento.

Exemplo:

```text
Entrada via REST  → JSON  → Normalizer → Objeto interno padronizado
Entrada via SOAP  → XML   → Normalizer → Objeto interno padronizado
Entrada via Fila  → Bytes → Normalizer → Objeto interno padronizado
Entrada via Arquivo → CSV → Normalizer → Objeto interno padronizado
```

Permite que o restante do fluxo de integração trate apenas um formato, independente de como a mensagem chegou.

---

# 10. Benefícios do ESB

---

## 10.1 Redução de acoplamento

Os sistemas deixam de depender diretamente uns dos outros.

```text
Antes:
App conhece Sistema A, B, C e D

Depois:
App conhece o ESB
ESB conhece os sistemas internos
```

---

## 10.2 Reutilização de serviços

Um serviço publicado no ESB pode ser usado por vários canais.

Exemplo:

```text
Consultar Cliente
├── App Mobile
├── Portal Web
├── CRM
└── Atendimento
```

---

## 10.3 Padronização

O ESB ajuda a padronizar:

```text
Contratos
Protocolos
Segurança
Logs
Tratamento de erro
Mensagens de resposta
Versionamento
Monitoramento
Auditoria
```

---

## 10.4 Integração com legados

Esse é um dos maiores usos do ESB.

Ele permite que sistemas modernos consumam sistemas antigos sem conhecer sua complexidade.

```text
App REST moderno
   │
   ▼
ESB
   │
   ▼
Sistema legado SOAP/mainframe/fila/arquivo
```

---

## 10.5 Governança

O ESB pode concentrar políticas corporativas.

Exemplos:

```text
Quem pode chamar determinado serviço
Qual versão está ativa
Quais sistemas estão consumindo
Qual SLA esperado
Qual volume de chamadas
Qual contrato oficial
Qual política de segurança deve ser aplicada
```

---

## 10.6 Observabilidade

Facilita investigar incidentes.

Exemplo:

```text
O cliente tentou fazer uma transferência às 14h03.
A chamada chegou ao ESB.
O ESB chamou o sistema de destino.
O sistema de destino retornou erro 500.
A mensagem foi registrada com ID transacional X.
```

---

## 10.7 Segurança centralizada

O ESB pode garantir que todas as integrações sigam um padrão mínimo de segurança.

Exemplos:

```text
Autenticação obrigatória
Autorização por consumidor
Mascaramento de dados sensíveis
Logs auditáveis
Criptografia
Certificados digitais
```

---

# 11. Riscos e desvantagens do ESB

---

## 11.1 Ponto central de falha

Se tudo passa pelo ESB e ele fica indisponível, várias jornadas podem parar.

Mitigação:

```text
Alta disponibilidade
Cluster
Balanceamento
Failover
Filas
Circuit breaker
Monitoramento ativo
Plano de contingência
```

---

## 11.2 Gargalo de performance

Se o ESB concentra chamadas demais, pode virar gargalo.

Mitigação:

```text
Escalabilidade horizontal
Separação por domínio
Cache controlado
Filas assíncronas
Rotas otimizadas
Processamento distribuído
Monitoramento de capacidade
```

---

## 11.3 Excesso de lógica no barramento

Um erro comum é colocar regra de negócio demais dentro do ESB.

O ESB deveria focar em:

```text
Integração
Mediação
Segurança
Transformação
Roteamento
Auditoria
Tratamento de erro
```

Quando ele começa a conter regras profundas de negócio, pode virar um **monolito de integração**.

Exemplo ruim:

```text
Toda regra de elegibilidade
Toda regra de produto
Toda regra de crédito
Toda regra de campanha
Todas as decisões de negócio
```

Tudo isso dentro do ESB.

Nesse caso, os sistemas de domínio ficam fracos e o barramento vira o centro da arquitetura.

---

## 11.4 Dificuldade de evolução

Se todas as mudanças precisam passar por uma equipe central do ESB, a entrega pode ficar lenta.

Mitigação:

```text
Governança clara
Esteiras DevOps
Contratos versionados
Autonomia por domínio
Integrações descentralizadas quando fizer sentido
Automação de deploy
Testes de contrato
```

---

## 11.5 Modelo canônico excessivo

Um modelo corporativo único pode parecer elegante, mas pode ficar grande, rígido e difícil de manter.

Exemplo ruim:

```text
Objeto Cliente Corporativo com 500 campos
Cada sistema usa apenas 20
Todo mundo depende de um modelo inchado
Cada mudança exige aprovação central
```

---

## 11.6 Baixa autonomia dos times

Se tudo depende do time do ESB, os times de produto podem perder velocidade.

Exemplo:

```text
Time do App precisa alterar uma jornada simples.
Mas depende de alteração no ESB.
O time do ESB está com fila de demandas.
A entrega atrasa.
```

---

# 12. ESB x API Gateway

Essa confusão é comum.

ESB e API Gateway podem coexistir, mas não são a mesma coisa.

---

## 12.1 ESB

Foco principal:

```text
Integração interna entre sistemas corporativos
Transformação de dados
Conversão de protocolo
Orquestração
Mediação
Integração com legados
```

---

## 12.2 API Gateway

Foco principal:

```text
Expor APIs para consumidores
Controlar tráfego
Autenticar chamadas
Aplicar rate limit
Gerenciar rotas HTTP
Publicar APIs externas ou internas
Centralizar entrada para frontends, apps ou parceiros
```

---

## 12.3 Comparação

| Critério | ESB | API Gateway |
|---|---|---|
| Principal objetivo | Integração corporativa | Exposição e gestão de APIs |
| Público | Sistemas internos | Canais, apps, parceiros, frontends |
| Transformação complexa | Forte | Limitada ou moderada |
| Conversão de protocolo | Forte | Normalmente HTTP/REST/gRPC |
| Orquestração | Comum | Menos recomendada |
| Integração com legado | Muito comum | Possível, mas não é o foco |
| Controle de tráfego | Possível | Forte |
| Portal de desenvolvedor | Não necessariamente | Comum |
| Rate limit | Possível | Comum |
| Versionamento de API | Possível | Forte |

---

## 12.4 Uso conjunto

Em arquiteturas corporativas, é comum usar os dois.

```text
App / Parceiro
   │
   ▼
API Gateway
   │
   ▼
ESB / Camada de Integração
   │
   ▼
Sistemas internos
```

Exemplo:

```text
App chama API Gateway.
API Gateway valida token e aplica rate limit.
API Gateway chama serviço interno.
Serviço interno chama ESB para integrar com legado.
ESB transforma REST em SOAP.
Sistema legado responde.
ESB padroniza resposta.
API Gateway devolve resposta ao app.
```

---

# 13. ESB x Message Broker

---

## 13.1 Message Broker

Exemplos conceituais:

```text
RabbitMQ
ActiveMQ
IBM MQ
Apache Kafka em alguns usos
Azure Service Bus
Amazon SQS/SNS
```

Foco:

```text
Filas
Mensageria
Entrega assíncrona
Publish/subscribe
Persistência de mensagens
Distribuição de mensagens
```

---

## 13.2 ESB

Foco:

```text
Mediação
Transformação
Roteamento
Orquestração
Conversão de protocolo
Governança de serviços
Integração com sistemas heterogêneos
```

---

## 13.3 Diferença principal

```text
Broker = transporte/mensageria
ESB = integração/mediação/orquestração
```

Um ESB pode usar um broker internamente, mas um broker sozinho não é necessariamente um ESB.

---

# 14. ESB x Event Bus

---

## 14.1 Event Bus

Foco:

```text
Publicar eventos
Distribuir eventos
Desacoplar produtores e consumidores
Permitir reação assíncrona
```

Exemplo:

```text
Evento: Cliente cadastrado

Consumidores:
- CRM
- Notificação
- Antifraude
- Data Lake
- Auditoria
```

---

## 14.2 ESB

Foco:

```text
Integração orientada a serviços
Mediação entre sistemas
Transformação de dados
Orquestração de chamadas
Conversão de protocolo
```

---

## 14.3 Diferença principal

```text
Event Bus = distribuição de eventos
ESB = mediação de serviços e integrações
```

---

# 15. ESB e microsserviços

Em microsserviços, há uma recomendação comum:

```text
Evitar colocar inteligência centralizada demais em um barramento.
```

Isso porque cada microsserviço deve ter autonomia sobre seu domínio.

---

## 15.1 Mau uso em microsserviços

```text
Microserviço A
Microserviço B
Microserviço C

Todos dependem do ESB para:
- Regras de negócio
- Transformações centrais
- Decisões de fluxo
- Orquestrações obrigatórias
```

Problema:

```text
O ESB vira o centro da arquitetura.
Os microsserviços ficam anêmicos.
A autonomia dos times diminui.
A evolução fica lenta.
```

---

## 15.2 Melhor abordagem

```text
API Gateway para entrada
Mensageria/eventos para desacoplamento
Integrações por domínio
ESB apenas onde houver necessidade real de mediação corporativa ou legado
```

Exemplo moderno:

```text
App Mobile
   │
   ▼
API Gateway
   │
   ▼
Microserviço de Cartões
   │
   ├──► Event Bus → CRM / Notificações / Data Lake
   │
   └──► ESB → Sistema legado de cartões
```

Nesse desenho, o ESB não é o centro de tudo.

Ele é usado onde faz sentido: integração com legado, transformação pesada, protocolo antigo ou governança corporativa.

---

# 16. Quando usar ESB

ESB faz bastante sentido quando a empresa possui:

```text
Muitos sistemas legados
Muitos protocolos diferentes
Necessidade forte de transformação de dados
Integrações corporativas reutilizáveis
Governança centralizada
Processos de negócio que atravessam vários sistemas
Necessidade de auditoria e rastreabilidade
Comunicação síncrona e assíncrona
Ambiente híbrido com sistemas antigos e modernos
```

## 16.1 Bons casos de uso

| Caso | Por que ESB ajuda |
|---|---|
| App moderno consumindo sistema legado | O ESB traduz protocolo e contrato |
| Vários canais usando os mesmos serviços | O ESB promove reuso |
| Integração entre CRM, ERP e core bancário | O ESB reduz acoplamento |
| Processos com várias chamadas internas | O ESB pode orquestrar |
| Serviços com exigência de auditoria | O ESB centraliza rastreabilidade |
| Migração gradual de legados | O ESB permite encapsular sistemas antigos |
| Integração com arquivos, filas e APIs | O ESB padroniza entrada e saída |
| Necessidade de transformação complexa | O ESB centraliza conversão de dados |

---

# 17. Quando evitar ESB

ESB pode não ser a melhor escolha quando:

```text
A arquitetura é pequena
Existem poucos sistemas
As integrações são simples
Todos os serviços já usam APIs modernas
A empresa quer alta autonomia por domínio
O barramento viraria gargalo organizacional
A necessidade é apenas expor APIs
A necessidade é apenas trocar eventos
```

Nesses casos, pode ser melhor usar:

```text
API Gateway
Mensageria simples
Event Bus
Kafka
iPaaS
Integrações diretas bem governadas
Service Mesh
Orquestradores específicos
```

---

# 18. Tipos de ESB

---

## 18.1 ESB centralizado

Um barramento principal concentra as integrações.

```text
Todos os sistemas → ESB Corporativo → Sistemas internos
```

Vantagens:

```text
Governança forte
Padronização
Monitoramento central
Reutilização de serviços
Visão corporativa
```

Riscos:

```text
Gargalo técnico
Gargalo organizacional
Dependência centralizada
Maior impacto em falhas
```

---

## 18.2 ESB distribuído

Há múltiplos barramentos ou runtimes por domínio.

```text
ESB Cartões
ESB Benefícios
ESB Seguros
ESB Corporativo
```

Vantagens:

```text
Mais autonomia
Menos concentração
Melhor escalabilidade organizacional
Separação por domínio
```

Riscos:

```text
Governança mais complexa
Possível duplicidade de padrões
Dificuldade de rastreabilidade se mal implementado
```

---

## 18.3 Lightweight ESB

Plataformas mais leves, orientadas a rotas de integração.

Exemplos de tecnologias associadas a esse estilo:

```text
Apache Camel
Mule runtime
WSO2
Fuse
Spring Integration
```

---

## 18.4 iPaaS

iPaaS significa **Integration Platform as a Service**.

É uma plataforma de integração em nuvem, geralmente usada para conectar:

```text
SaaS
APIs
Bancos
Arquivos
ERPs
CRMs
Serviços cloud
```

Pode substituir ou complementar um ESB, principalmente em cenários cloud e SaaS.

---

# 19. Fluxo detalhado de uma requisição em um ESB

Exemplo: **alterar status de cartão**.

```text
1. Canal consumidor envia requisição.
2. ESB recebe a mensagem.
3. ESB autentica o consumidor.
4. ESB valida autorização.
5. ESB valida contrato da mensagem.
6. ESB gera ID transacional.
7. ESB registra log de entrada.
8. ESB transforma o payload para modelo canônico.
9. ESB aplica regras de roteamento.
10. ESB transforma o modelo canônico para o contrato do provedor.
11. ESB chama o sistema de cartões.
12. ESB recebe a resposta.
13. ESB interpreta erro técnico ou negocial.
14. ESB transforma a resposta para o contrato do consumidor.
15. ESB registra log de saída.
16. ESB retorna resposta ao canal.
```

Representação:

```text
Consumidor
   │
   ▼
Recepção no ESB
   │
   ▼
Autenticação e autorização
   │
   ▼
Validação de contrato
   │
   ▼
Transformação
   │
   ▼
Roteamento
   │
   ▼
Chamada ao provedor
   │
   ▼
Tratamento da resposta
   │
   ▼
Log e auditoria
   │
   ▼
Resposta ao consumidor
```

---

# 20. Contratos em um ESB

Um ponto essencial é o contrato.

O contrato define:

```text
Endpoint
Operação
Campos obrigatórios
Campos opcionais
Tipos de dados
Formato da mensagem
Códigos de erro
Regras de validação
Versão
SLA
Segurança
```

Exemplo simplificado:

```json
{
  "servico": "alterarStatusCartao",
  "versao": "v1",
  "entrada": {
    "cpf": "string",
    "idCartao": "string",
    "novoStatus": "string"
  },
  "saida": {
    "protocolo": "string",
    "status": "string",
    "mensagem": "string"
  }
}
```

## 20.1 Por que contratos são importantes?

Porque eles definem o acordo entre consumidor e provedor.

Sem contrato claro:

```text
Consumidores enviam campos diferentes
Provedores interpretam dados de forma diferente
Erros ficam imprevisíveis
Mudanças quebram integrações
Testes ficam frágeis
```

Com contrato claro:

```text
Todos conhecem o formato esperado
Campos obrigatórios são explícitos
Erros são padronizados
Versões podem ser controladas
Testes ficam mais confiáveis
```

---

# 21. Versionamento de serviços

Um ESB precisa lidar bem com versões.

Exemplo:

```text
v1 - usa CPF e número do cartão
v2 - usa CPF, ID do cartão e canal de origem
v3 - inclui autenticação forte
```

## 21.1 Boas práticas

```text
Não quebrar consumidores antigos sem planejamento
Manter versionamento explícito
Documentar consumidores por versão
Definir política de descontinuação
Monitorar uso antes de remover versão antiga
Comunicar mudanças com antecedência
Criar testes de contrato
```

## 21.2 Exemplo de estratégia

```text
Serviço: Consultar Cartão

Versão v1:
- Consumida pelo Portal antigo
- Mantida até 31/12/2026

Versão v2:
- Consumida pelo App novo
- Contrato oficial atual

Versão v3:
- Em homologação
- Inclui novos campos de segurança
```

## 21.3 Estratégias de versioning na URL

```text
Versão no path (mais comum em REST):
GET /esb/v1/cartao/limite
GET /esb/v2/cartao/limite

Versão no header:
GET /esb/cartao/limite
Accept: application/vnd.empresa.cartao+json;version=2

Versão como query param (menos recomendado):
GET /esb/cartao/limite?version=2
```

A versão no path é a mais visível e fácil de rotear no ESB.

## 21.4 Ciclo de vida de uma versão

```text
DESENVOLVIMENTO  → versão em construção, não exposta
HOMOLOGAÇÃO      → versão testável por consumidores autorizados
PRODUÇÃO         → versão disponível para todos os consumidores
DEPRECIADA       → versão funcional mas desencorajada (aviso nos headers)
DESCONTINUADA    → versão removida, retorna erro orientado
```

Header de aviso de depreciação:

```text
HTTP/1.1 200 OK
Deprecation: true
Sunset: Sat, 31 Dec 2026 23:59:59 GMT
Link: <https://portal.empresa.com/api/cartao/v2>; rel="successor-version"
```

## 21.5 Mudanças que quebram contrato (breaking changes)

```text
Remover campo obrigatório da resposta
Renomear campo existente
Mudar tipo de dado de um campo (string → número)
Mudar semântica de um código de retorno
Adicionar validação que antes não existia
Mudar a URL do serviço
```

Para essas mudanças, sempre criar uma nova versão.

## 21.6 Mudanças que não quebram contrato (non-breaking changes)

```text
Adicionar campo opcional na entrada
Adicionar campo novo na resposta
Adicionar novo código de retorno antes não documentado
Melhorar performance sem mudar contrato
Adicionar campo de auditoria interno não exposto
```

Para essas mudanças, pode-se atualizar a versão existente com cuidado.

---

# 22. Tratamento de erros

Um bom ESB separa erros técnicos de erros negociais.

---

## 22.1 Erro técnico

Exemplos:

```text
Timeout
Sistema indisponível
Falha de rede
Erro 500
Falha de autenticação técnica
Contrato inválido
Falha de transformação
```

Resposta típica:

```json
{
  "codigo": "ERRO_TECNICO",
  "mensagem": "Não foi possível concluir a operação no momento."
}
```

---

## 22.2 Erro negocial

Exemplos:

```text
Cartão bloqueado
Cliente não elegível
Limite insuficiente
CPF inválido
Funcionalidade indisponível para o produto
Cliente inadimplente
```

Resposta típica:

```json
{
  "codigo": "CLIENTE_NAO_ELEGIVEL",
  "mensagem": "Cliente não possui elegibilidade para esta operação."
}
```

---

## 22.3 Boas práticas para erro

```text
Não expor stack trace ao consumidor
Não expor detalhes internos de infraestrutura
Diferenciar erro técnico de erro negocial
Registrar logs completos para suporte
Retornar mensagens padronizadas
Usar códigos de erro documentados
Permitir rastreio por ID transacional
```

---

# 23. Reprocessamento

Em integrações assíncronas, o ESB pode permitir reprocessamento.

Exemplo:

```text
Mensagem enviada para sistema de notificação
Sistema estava indisponível
ESB tenta novamente após 5 minutos
Falha novamente
ESB tenta novamente após 15 minutos
Falha novamente
ESB envia para fila de erro
```

## 23.1 Boas práticas

```text
Definir quantidade máxima de tentativas
Definir intervalo entre tentativas
Evitar duplicidade
Garantir idempotência
Registrar motivo da falha
Permitir reprocessamento manual controlado
Separar fila de erro técnica e negocial quando necessário
```

---

# 24. Idempotência

Idempotência significa que a mesma operação pode ser recebida mais de uma vez sem causar duplicidade indevida.

Exemplo:

```text
Solicitação de desbloqueio de cartão enviada duas vezes.

Resultado correto:
O cartão permanece desbloqueado.
Não são gerados dois protocolos indevidos.
Não são enviados alertas duplicados.
```

Em ESB, isso é importante porque mensagens podem ser reenviadas em caso de timeout ou falha parcial.

## 24.1 Exemplo prático

```text
1. App envia solicitação de pagamento.
2. ESB envia para sistema financeiro.
3. Sistema financeiro processa, mas a resposta demora.
4. App recebe timeout e tenta novamente.
5. Sem idempotência, o pagamento pode ser duplicado.
6. Com idempotência, o sistema reconhece que a operação já foi processada.
```

## 24.2 Como garantir idempotência

```text
Usar identificador único da transação
Registrar operações processadas
Validar duplicidade antes de executar
Retornar o mesmo resultado para chamadas repetidas
Definir janela de idempotência
```

---

# 25. Segurança e LGPD

Em ambientes com dados pessoais, o ESB deve ter atenção especial.

Dados sensíveis comuns:

```text
CPF
Nome
Telefone
E-mail
Dados de cartão
Dados transacionais
Dados biométricos
Dados financeiros
Endereço
Dados de autenticação
```

## 25.1 Boas práticas

```text
Mascarar dados sensíveis em logs
Criptografar tráfego
Controlar acesso por sistema consumidor
Registrar auditoria
Evitar persistência desnecessária de payload completo
Definir retenção de logs
Usar correlação transacional sem expor dados pessoais
Proteger certificados e credenciais
Aplicar princípio do menor privilégio
```

## 25.2 Exemplo de mascaramento

Em vez de registrar:

```text
CPF: 12345678900
Cartão: 4111111111111111
```

Registrar:

```text
CPF: 123.***.***-**
Cartão: 411111******1111
```

## 25.3 Autenticação no ESB com OAuth2 e JWT

Em arquiteturas modernas, o ESB valida tokens JWT emitidos por um Identity Provider (IdP).

Fluxo:

```text
1. App autentica no IdP (WSO2 IS, Keycloak, Azure AD)
2. IdP emite token JWT com claims do consumidor
3. App envia requisição ao ESB com o token no header
4. ESB valida assinatura do JWT (via JWKS endpoint do IdP)
5. ESB extrai claims: consumidor, canal, permissões, expiração
6. ESB autoriza ou rejeita a chamada
7. ESB propaga identidade nas chamadas internas (sem expor o token externo)
```

Exemplo de header:

```text
Authorization: Bearer eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9...
X-Correlation-Id: 550e8400-e29b-41d4-a716-446655440000
```

Claims esperados no JWT:

```json
{
  "sub": "app-cartoes-mobile",
  "iss": "https://idp.empresa.com",
  "aud": "esb-corporativo",
  "exp": 1748823600,
  "scope": "cartao:leitura cartao:escrita",
  "canal": "APP_MOBILE",
  "tenant": "BR"
}
```

Validações que o ESB faz no JWT:

```text
Assinatura válida (usando chave pública do IdP via JWKS)
Token não expirado (exp)
Issuer correto (iss)
Audience correto (aud)
Scope adequado para o serviço chamado
Canal autorizado para o serviço
```

## 25.4 mTLS — autenticação mútua entre sistemas internos

Para comunicação entre o ESB e sistemas internos, o **mTLS** (mutual TLS) garante que ambos os lados se autentiquem.

```text
ESB apresenta certificado de cliente ao provedor
Provedor valida que o certificado é de um ESB autorizado
Provedor apresenta certificado de servidor ao ESB
ESB valida que está falando com o sistema correto
```

Isso evita que sistemas não autorizados chamem provedores diretamente, contornando o ESB.

## 25.5 Boas práticas de segurança por camada

| Camada | Prática |
|---|---|
| Transporte | TLS 1.2+ em todas as conexões |
| Autenticação externa | OAuth2 + JWT validado no ESB |
| Autenticação interna | mTLS ou token de serviço interno |
| Autorização | Validar scope/permissão por serviço |
| Dados em log | Mascarar CPF, cartão, senha, biometria |
| Secrets | Armazenar em cofre (Vault, AWS Secrets Manager) |
| Certificados | Rotação automatizada antes do vencimento |
| Auditoria | Registrar toda chamada com consumidor e resultado |

---

# 26. Governança de serviços

Um ESB corporativo precisa de governança clara.

Perguntas importantes:

```text
Quem pode publicar um serviço?
Quem aprova um novo contrato?
Quem mantém a documentação?
Como é feito o versionamento?
Como consumidores são cadastrados?
Como é definido SLA?
Quem monitora falhas?
Como ocorre sustentação?
Como são tratadas mudanças emergenciais?
Quem aprova descontinuação de versão?
Como são realizados testes de contrato?
```

Sem governança, o ESB vira apenas um amontoado de integrações.

## 26.1 Elementos de governança

```text
Catálogo de serviços
Política de versionamento
Política de segurança
Política de logs
Padrão de erro
Padrão de contrato
Esteira de homologação
Monitoramento operacional
Responsáveis por serviço
SLA por serviço
Documentação técnica
Documentação negocial
```

---

# 27. Observabilidade

Um ESB deve oferecer visão operacional.

Indicadores importantes:

```text
Quantidade de chamadas por serviço
Tempo médio de resposta
Taxa de erro técnico
Taxa de erro negocial
Volume por canal
Volume por consumidor
Serviços mais lentos
Sistemas de destino indisponíveis
Mensagens em fila
Mensagens em erro
Mensagens reprocessadas
Picos de utilização
Tempo de transformação
Tempo no provedor
Tempo total da jornada
```

## 27.1 Exemplo de painel

```text
Serviço: Consultar Limite
Chamadas hoje: 120.000
Sucesso: 98,7%
Erro técnico: 0,5%
Erro negocial: 0,8%
Tempo médio: 280 ms
P95: 900 ms
P99: 1.800 ms
```

## 27.2 Rastreabilidade ponta a ponta

Exemplo:

```text
Correlation ID: ABC-123

14:03:01.000 - App enviou requisição
14:03:01.012 - ESB recebeu requisição
14:03:01.015 - ESB validou contrato
14:03:01.018 - ESB transformou payload (JSON → XML)
14:03:01.022 - ESB chamou sistema de cartões
14:03:01.890 - Sistema de cartões respondeu (868ms)
14:03:01.893 - ESB transformou resposta (XML → JSON)
14:03:01.895 - App recebeu resposta
Total: 895ms
```

## 27.3 Tracing distribuído com OpenTelemetry

O **OpenTelemetry** é o padrão aberto atual para tracing, métricas e logs distribuídos.

Conceitos:
```text
Trace   → rastreamento completo de uma transação, do início ao fim
Span    → cada operação dentro do trace (chamada HTTP, transformação, query DB)
Context → propagação do trace entre sistemas via headers
```

Exemplo de trace:

```text
Trace: 550e8400-e29b-41d4-a716-446655440000
│
├── Span: ESB.receberRequisicao        (0ms - 5ms)
├── Span: ESB.validarContrato          (5ms - 8ms)
├── Span: ESB.transformarPayload       (8ms - 15ms)
├── Span: ESB.chamarSistemaCartoes     (15ms - 883ms)
│   └── Span: SistemaCartoes.consultar (20ms - 878ms)
├── Span: ESB.transformarResposta      (883ms - 890ms)
└── Span: ESB.retornarResposta         (890ms - 895ms)
```

Configuração com OpenTelemetry em Java (Apache Camel):

```java
// Dependência: opentelemetry-api, camel-opentelemetry
OpenTelemetrySdk sdk = OpenTelemetrySdk.builder()
    .setTracerProvider(
        SdkTracerProvider.builder()
            .addSpanProcessor(
                BatchSpanProcessor.builder(
                    OtlpGrpcSpanExporter.builder()
                        .setEndpoint("http://jaeger:4317")
                        .build())
                .build())
            .build())
    .build();

// Camel automaticamente cria spans para cada step da rota
CamelContext context = new DefaultCamelContext();
context.addService(new OpenTelemetryTracer());
```

Ferramentas de visualização de traces:

```text
Jaeger    → open-source, fácil de subir com Docker
Zipkin    → open-source, integração nativa com Spring
Datadog   → comercial, integrado com métricas e logs
Dynatrace → enterprise, análise automática de causa raiz
Grafana Tempo → open-source, integra com Loki e Prometheus
```

## 27.4 Stack de observabilidade recomendada para ESB

```text
Logs       → Elasticsearch + Logstash + Kibana (ELK) ou Loki + Grafana
Métricas   → Prometheus + Grafana
Tracing    → OpenTelemetry + Jaeger ou Grafana Tempo
Alertas    → Alertmanager (Prometheus) ou PagerDuty
Dashboards → Grafana
```

Exemplo de log estruturado (JSON):

```json
{
  "timestamp": "2026-05-21T14:03:01.012Z",
  "level": "INFO",
  "correlationId": "550e8400-e29b-41d4-a716-446655440000",
  "traceId": "abc123",
  "spanId": "def456",
  "servico": "consultarLimite",
  "canal": "APP_MOBILE",
  "consumidor": "CARTOES_APP",
  "destino": "SistemaCartoes",
  "statusHttp": 200,
  "tempoMs": 868,
  "cpf": "123.***.***-**"
}
```

Log estruturado facilita busca, filtragem e criação de dashboards.

---

# 28. Boas práticas de arquitetura

---

## 28.1 Não colocar toda regra de negócio no ESB

O ESB deve mediar, transformar e rotear.

Regras de negócio profundas devem ficar preferencialmente nos sistemas donos do domínio.

Exemplo:

```text
Regra de elegibilidade de cartão → Sistema de Cartões ou Motor de Elegibilidade
Transformação de CPF/documento → ESB
```

---

## 28.2 Evitar acoplamento ao modelo interno do legado

O consumidor não deve conhecer o contrato do legado.

Ruim:

```text
App envia exatamente o XML esperado pelo mainframe.
```

Bom:

```text
App envia contrato moderno.
ESB transforma para o legado.
```

---

## 28.3 Usar contratos estáveis

Mudanças no provedor não devem quebrar consumidores.

```text
Consumidor → Contrato corporativo estável
ESB → Adaptação para provedor interno
```

---

## 28.4 Separar integrações por domínio

Evita um barramento gigante e difícil de manter.

```text
Domínio Cartões
Domínio Contas
Domínio Benefícios
Domínio Seguros
Domínio CRM
```

---

## 28.5 Ter estratégia de erro

Toda integração deve definir:

```text
O que acontece em timeout?
Pode reprocessar?
Existe fila de erro?
Existe fallback?
Qual mensagem retorna ao usuário?
O erro é técnico ou negocial?
Há código padronizado?
Há log para suporte?
```

---

## 28.6 Evitar transformação desnecessária

Nem toda chamada precisa de um modelo canônico complexo.

Exemplo:

```text
Se origem e destino já usam JSON compatível,
talvez não faça sentido transformar para XML interno e depois voltar.
```

---

## 28.7 Monitorar desde o início

Não tratar monitoramento como etapa final.

Toda integração deveria nascer com:

```text
Log de entrada
Log de saída
ID de correlação
Tempo de resposta
Status da chamada
Erro técnico
Erro negocial
Canal de origem
Sistema de destino
```

---

# 29. ESB em arquitetura moderna

Hoje, muitas empresas não abandonaram completamente o ESB.

Elas passaram a usá-lo de forma mais seletiva.

Arquiteturas modernas costumam combinar:

```text
API Gateway
ESB
Mensageria
Event Bus
Kafka
Microsserviços
iPaaS
Service Mesh
BPM/Workflow
```

Exemplo:

```text
App Mobile
   │
   ▼
API Gateway
   │
   ▼
Microsserviço de Cartões
   │
   ├──► Event Bus → Notificações / CRM / Data Lake
   │
   └──► ESB → Sistema legado de cartões
```

Nesse desenho, o ESB não é o centro de tudo.

Ele é usado onde faz sentido:

```text
Integração com legado
Transformação pesada
Protocolo antigo
Governança corporativa
Reuso entre vários canais
Orquestração de integrações internas
```

---

# 30. Comparação geral com outras tecnologias

| Tecnologia | Melhor uso |
|---|---|
| ESB | Integração corporativa, legados, transformação, orquestração |
| API Gateway | Exposição, segurança e gestão de APIs |
| Message Broker | Filas e comunicação assíncrona |
| Event Bus | Distribuição de eventos entre produtores e consumidores |
| Kafka | Streaming, eventos em alto volume, processamento distribuído |
| BPM/Workflow | Processo de negócio longo, com estados e aprovações |
| Service Mesh | Comunicação técnica entre microsserviços |
| iPaaS | Integração cloud/SaaS com conectores prontos |

---

# 31. Exemplo de decisão arquitetural

---

## 31.1 Caso 1: expor uma API para o app consultar limite

Melhor candidato:

```text
API Gateway + serviço de backend
```

ESB pode entrar se houver legado por trás.

---

## 31.2 Caso 2: converter REST para SOAP e chamar sistema legado

Melhor candidato:

```text
ESB
```

---

## 31.3 Caso 3: publicar evento para vários consumidores

Melhor candidato:

```text
Event Bus ou Kafka
```

---

## 31.4 Caso 4: processar arquivo de lote e chamar vários sistemas

Melhor candidato:

```text
ESB ou plataforma de integração
```

---

## 31.5 Caso 5: controlar autenticação, rate limit e portal de APIs

Melhor candidato:

```text
API Gateway / API Management
```

---

## 31.6 Caso 6: coordenar uma jornada longa com aprovação humana

Melhor candidato:

```text
BPM / Workflow Engine
```

---

# 32. Checklist para avaliar necessidade de ESB

Use estas perguntas:

```text
Há mais de um sistema envolvido?
Os sistemas usam protocolos diferentes?
Há necessidade de transformação de dados?
Há sistemas legados?
Há necessidade de reuso por vários canais?
Há necessidade de roteamento dinâmico?
Há necessidade de orquestração?
Há exigência forte de auditoria?
Há comunicação assíncrona?
Há necessidade de reprocessamento?
Há contratos corporativos padronizados?
Há necessidade de governança centralizada?
Há necessidade de integração com arquivos, filas ou bancos?
Há consumidores internos e externos diferentes?
```

Se várias respostas forem “sim”, ESB pode fazer sentido.

Se a necessidade for apenas publicar APIs REST modernas, talvez API Gateway seja suficiente.

---

# 33. Como documentar uma integração com ESB

Para uma demanda funcional, é importante documentar pelo menos os pontos abaixo.

---

## 33.1 Dados gerais

```text
Nome do serviço
Objetivo
Sistema consumidor
Sistema provedor
Canal de origem
Tipo de comunicação: síncrona ou assíncrona
Protocolo de entrada
Protocolo de saída
Ambiente: desenvolvimento, homologação ou produção
```

---

## 33.2 Contrato

```text
Campos de entrada
Campos obrigatórios
Campos opcionais
Tipos de dados
Regras de validação
Campos de saída
Códigos de retorno
Mensagens de erro
Versão do contrato
Formato do payload
```

---

## 33.3 Regras de integração

```text
Roteamento
Transformação
Enriquecimento
Validações
Segurança
Timeout
Retry
Fallback
Reprocessamento
Logs
Auditoria
Mascaramento de dados
```

---

## 33.4 Requisitos não funcionais

```text
SLA
Tempo máximo de resposta
Disponibilidade
Volume esperado
Pico de chamadas
Retenção de logs
Mascaramento de dados
Criptografia
Monitoramento
Escalabilidade
Janela de manutenção
```

---

# 34. Exemplo de regra de negócio envolvendo ESB

Exemplo de regras escritas no modo imperativo:

```text
1. O sistema deve enviar a solicitação de consulta de limite ao Barramento de Serviço Corporativo sempre que o cliente acessar a funcionalidade de consulta de limite no aplicativo.

2. O Barramento de Serviço Corporativo deve validar o contrato da requisição recebida, verificando a presença dos campos obrigatórios, o formato dos dados e a autorização do canal consumidor.

3. O Barramento de Serviço Corporativo deve transformar a requisição recebida no modelo esperado pelo sistema provedor responsável pela consulta de limite.

4. O Barramento de Serviço Corporativo deve rotear a solicitação para o sistema de cartões responsável pelo produto do cliente.

5. O Barramento de Serviço Corporativo deve registrar logs técnicos e transacionais da requisição, incluindo identificador único, canal de origem, data, hora, serviço acionado, status da operação e tempo de resposta.

6. Em caso de indisponibilidade do sistema provedor, o Barramento de Serviço Corporativo deve retornar erro técnico padronizado ao canal consumidor, sem expor detalhes internos da infraestrutura.

7. Em caso de erro negocial retornado pelo sistema provedor, o Barramento de Serviço Corporativo deve preservar o código negocial e retornar a mensagem parametrizada correspondente ao canal consumidor.
```

---

# 35. Principais erros em projetos com ESB

---

## 35.1 Transformar o ESB em dono do negócio

O ESB não deve virar o lugar onde todas as regras de negócio moram.

Erro:

```text
Todas as decisões de produto ficam no ESB.
```

Melhor:

```text
O sistema dono do domínio decide.
O ESB apenas media, transforma e roteia.
```

---

## 35.2 Criar um modelo canônico gigante

Modelo canônico deve ajudar, não travar a evolução.

Erro:

```text
Objeto Cliente com centenas de campos.
Todos os serviços dependem dele.
Cada mudança exige negociação corporativa.
```

---

## 35.3 Fazer tudo síncrono

Nem toda integração precisa responder em tempo real.

Erro:

```text
Processamentos demorados sendo feitos enquanto o usuário espera na tela.
```

Melhor:

```text
Usar comunicação assíncrona para notificações, logs, relatórios e processamentos desacoplados.
```

---

## 35.4 Ignorar idempotência

Reprocessamento sem idempotência pode gerar duplicidade.

Erro:

```text
Mensagem reenviada gera dois pagamentos.
```

Melhor:

```text
Usar identificador único e controle de duplicidade.
```

---

## 35.5 Não monitorar

Sem rastreabilidade, o ESB vira uma caixa-preta.

Erro:

```text
Ninguém sabe se a falha ocorreu no app, no ESB ou no provedor.
```

Melhor:

```text
Usar logs, métricas, tracing e ID de correlação.
```

---

## 35.6 Não versionar contratos

Mudanças sem versionamento quebram consumidores.

Erro:

```text
Alterar campo obrigatório sem comunicar consumidores.
```

Melhor:

```text
Criar nova versão e manter compatibilidade por período definido.
```

---

## 35.7 Centralizar todas as mudanças em uma única equipe

Isso cria fila, dependência e lentidão.

Erro:

```text
Todos os times dependem de uma única equipe para qualquer ajuste.
```

Melhor:

```text
Criar padrões, automação, governança e autonomia controlada por domínio.
```

---

# 36. Resumo executivo

O **Barramento de Serviço Corporativo (ESB)** é uma camada de integração usada para conectar sistemas diferentes dentro de uma organização.

Ele atua como intermediário entre consumidores e provedores de serviço.

Suas principais responsabilidades são:

```text
Roteamento
Transformação de dados
Conversão de protocolo
Validação
Segurança
Orquestração
Logs
Auditoria
Tratamento de erros
Reprocessamento
Monitoramento
```

Ele é especialmente útil em empresas com:

```text
Muitos sistemas
Sistemas legados
Protocolos diferentes
Necessidade de governança
Necessidade de rastreabilidade
Integrações reutilizáveis
Processos que atravessam vários sistemas
```

Porém, se usado de forma excessivamente centralizada, pode se tornar um gargalo técnico e organizacional.

Em arquiteturas modernas, o ESB costuma conviver com:

```text
API Gateway
Mensageria
Event Bus
Kafka
Microsserviços
iPaaS
Service Mesh
BPM
```

A melhor forma de usar ESB hoje é de maneira seletiva, principalmente quando há necessidade real de:

```text
Mediação corporativa
Integração com legado
Transformação complexa
Conversão de protocolo
Auditoria centralizada
Reuso de serviços internos
```

Em uma frase:

> **ESB é a camada que permite que sistemas corporativos heterogêneos conversem de forma padronizada, governada e reutilizável, reduzindo acoplamento e complexidade nas integrações.**

---

# 37. Glossário rápido

| Termo | Significado |
|---|---|
| ESB | Enterprise Service Bus, barramento de serviços corporativo |
| SOA | Arquitetura orientada a serviços |
| API Gateway | Camada de entrada e gestão de APIs |
| Message Broker | Componente de mensageria e filas |
| Event Bus | Barramento de eventos |
| Payload | Corpo da mensagem enviada |
| Endpoint | Endereço de um serviço |
| Roteamento | Decisão de destino da mensagem |
| Transformação | Conversão de dados ou formato |
| Orquestração | Coordenação de várias chamadas |
| Mediação | Ações intermediárias aplicadas pelo ESB |
| Idempotência | Capacidade de processar repetição sem duplicidade indevida |
| Retry | Nova tentativa automática após falha |
| Dead Letter Queue | Fila de mensagens com erro |
| Correlation ID | Identificador usado para rastrear uma transação |
| SLA | Acordo de nível de serviço |
| Legado | Sistema antigo ainda utilizado |
| Contrato | Definição formal de entrada, saída, erros e regras de um serviço |
| Modelo canônico | Modelo de dados corporativo comum |
| Observabilidade | Capacidade de monitorar, rastrear e diagnosticar sistemas |

---

# 38. Fontes de referência para estudo

Estas fontes ajudam a aprofundar o tema:

- IBM — Enterprise Service Bus: https://www.ibm.com/think/topics/esb
- AWS — What is an Enterprise Service Bus: https://aws.amazon.com/what-is/enterprise-service-bus/
- AWS — Event-driven architecture: https://aws.amazon.com/event-driven-architecture/
- Microsoft — API Gateway pattern: https://learn.microsoft.com/en-us/azure/architecture/microservices/design/gateway
- Enterprise Integration Patterns: https://www.enterpriseintegrationpatterns.com/
- Red Hat — ESB Services Guide: https://docs.redhat.com/
- MuleSoft — What is Mule ESB: https://www.mulesoft.com/integration/what-is-mule-esb

---

## Observação final

Para estudar este conteúdo, uma boa sequência é:

```text
1. Entender o problema do ponto a ponto.
2. Entender o papel do ESB como mediador.
3. Estudar roteamento, transformação e conversão de protocolo.
4. Comparar ESB com API Gateway, Broker e Event Bus.
5. Estudar riscos e boas práticas.
6. Aplicar o conceito em exemplos reais de integração corporativa.
7. Praticar com Apache Camel ou WSO2 Micro Integrator.
8. Estudar Circuit Breaker, idempotência e testes de contrato.
```

---

# 39. Circuit Breaker no ESB

O **Circuit Breaker** (disjuntor) é um padrão de resiliência que evita que o ESB continue chamando um sistema que está com problemas, poupando recursos e acelerando a resposta de erro ao consumidor.

## 39.1 Estados do Circuit Breaker

```text
FECHADO (Closed)
  ↓ muitas falhas detectadas
ABERTO (Open)
  ↓ após tempo de espera
SEMI-ABERTO (Half-Open)
  ↓ chamada de teste bem-sucedida
FECHADO (Closed)
```

| Estado | Comportamento |
|---|---|
| Fechado | Chamadas passam normalmente; falhas são contadas |
| Aberto | Chamadas são bloqueadas imediatamente sem chegar ao provedor |
| Semi-aberto | Uma chamada de teste é permitida para verificar se o provedor voltou |

## 39.2 Por que usar no ESB

Sem Circuit Breaker:

```text
Sistema de cartões fica lento
Todas as chamadas aguardam timeout de 30 segundos
Threads do ESB ficam presas
ESB fica sobrecarregado
Todos os canais que dependem do ESB são afetados
```

Com Circuit Breaker:

```text
Sistema de cartões fica lento
ESB detecta falhas consecutivas
ESB abre o disjuntor
Chamadas subsequentes retornam erro rápido (ex: 200ms)
ESB permanece responsivo para outros serviços
Após 30 segundos, ESB testa se o sistema voltou
```

## 39.3 Configuração típica

```text
Threshold de abertura: 5 falhas consecutivas
Timeout de espera no estado aberto: 30 segundos
Número de chamadas no estado semi-aberto: 1
Janela de avaliação: 60 segundos
```

## 39.4 Exemplo de resposta com circuito aberto

```json
{
  "codigo": "SERVICO_INDISPONIVEL",
  "mensagem": "Serviço temporariamente indisponível. Tente novamente em instantes.",
  "correlationId": "ABC-123"
}
```

O consumidor recebe esta resposta rapidamente, sem esperar timeout.

## 39.5 Circuit Breaker x Retry

Eles se complementam, mas têm papéis diferentes:

| Padrão | Quando usar |
|---|---|
| Retry | Para falhas transitórias isoladas (ex: pacote perdido) |
| Circuit Breaker | Para falhas sistêmicas no provedor (ex: sistema fora do ar) |

Combinação recomendada:

```text
Tentativa 1: falha
Retry após 1s → Tentativa 2: falha
Retry após 5s → Tentativa 3: falha
Circuit Breaker detecta threshold atingido → abre circuito
Próximas chamadas retornam erro imediato por 30s
```

---

# 40. Ferramentas e plataformas de ESB

Existem diversas plataformas que implementam capacidades de ESB. Conhecê-las ajuda a entender as possibilidades práticas.

## 40.1 Apache Camel

Open-source, baseado em Java. Implementa os **Enterprise Integration Patterns** (EIP) de forma nativa.

```text
Pontos fortes:
- Mais de 300 componentes (adapters)
- DSL fluente em Java, Kotlin, Yaml ou XML
- Leve e embedável em qualquer aplicação
- Integração com Spring Boot, Quarkus
- Comunidade ativa

Pontos fracos:
- Sem interface visual nativa
- Curva de aprendizado em padrões de integração
- Monitoramento depende de ferramentas externas (Hawtio, Prometheus)
```

Casos de uso:
```text
Integração entre sistemas internos
Processamento de arquivos (CSV, XML, JSON)
Consumo e publicação em filas (Kafka, RabbitMQ, JMS)
Transformação de dados
Roteamento baseado em conteúdo
```

## 40.2 MuleSoft (Anypoint Platform)

Plataforma comercial com interface visual, amplo suporte a conectores e iPaaS.

```text
Pontos fortes:
- Interface visual (Anypoint Studio)
- Marketplace de conectores prontos (Salesforce, SAP, Oracle, etc.)
- Suporte a deploy cloud, on-premise e híbrido
- Governança, monitoramento e portal de API integrados
- Runtime Manager para operações

Pontos fracos:
- Custo elevado de licenciamento
- Vendor lock-in
- Infraestrutura pesada para casos simples
```

## 40.3 WSO2 Micro Integrator

Open-source (com suporte comercial). Implementa mediação, orquestração e transformação via configuração XML ou DSL.

```text
Pontos fortes:
- Open-source com suporte enterprise disponível
- Integra com WSO2 API Manager e Identity Server
- Suporte a REST, SOAP, JMS, File, DB
- Deploy como container (Docker/Kubernetes)
- Integration Studio como IDE

Pontos fracos:
- Configuração em XML pode ser verbosa
- Comunidade menor que Apache Camel
- Curva de aprendizado na plataforma WSO2
```

## 40.4 IBM App Connect / IBM MQ

Focado em ambientes enterprise de grande porte, especialmente com mainframe e IBM MQ.

```text
Casos comuns:
- Integração com mainframe via IBM MQ
- Ambientes bancários legados
- Processamento de alto volume com filas IBM MQ
```

## 40.5 Azure Integration Services

Conjunto de serviços da Microsoft para integração em nuvem:

```text
Azure Logic Apps → orquestração e automação de fluxos
Azure Service Bus → mensageria e filas
Azure API Management → gateway e gestão de APIs
Azure Event Grid → distribuição de eventos
Azure Data Factory → integração e pipelines de dados
```

## 40.6 AWS Integration Services

```text
Amazon SQS → filas
Amazon SNS → publicação e assinatura
Amazon EventBridge → event bus
AWS Step Functions → orquestração de fluxos
Amazon API Gateway → gestão de APIs
AWS AppSync → APIs GraphQL
```

## 40.7 Comparativo rápido de plataformas

| Plataforma | Tipo | Custo | Deploy | Melhor para |
|---|---|---|---|---|
| Apache Camel | Open-source | Gratuito | Embedado / container | Devs Java, integração leve |
| MuleSoft | Comercial | Alto | Cloud / on-prem / híbrido | Grandes empresas com budget |
| WSO2 MI | Open-source + suporte | Gratuito / pago | Container / on-prem | ESB corporativo com API Manager |
| IBM App Connect | Comercial | Alto | On-prem / cloud | Ambiente IBM / mainframe |
| Azure Integration | Cloud | Pago por uso | Cloud Azure | Empresas Microsoft / Azure |
| AWS Integration | Cloud | Pago por uso | Cloud AWS | Empresas AWS |

---

# 41. Exemplos de código com Apache Camel

Apache Camel usa o conceito de **rotas** para definir o fluxo de integração.

## 41.1 Rota básica: consumir REST e enviar para fila

```java
from("rest:get:cartao/limite/{cpf}")
    .log("Consultando limite para CPF: ${header.cpf}")
    .setHeader("Authorization", constant("Bearer token-interno"))
    .to("http://sistema-cartoes/limite?cpf=${header.cpf}")
    .unmarshal().json(LimiteResponse.class)
    .marshal().json()
    .to("jms:queue:limite-consultado");
```

## 41.2 Rota com transformação de JSON para XML (SOAP)

```java
from("rest:post:pagamento")
    .unmarshal().json(PagamentoRequest.class)
    .process(exchange -> {
        PagamentoRequest req = exchange.getIn().getBody(PagamentoRequest.class);
        String xml = "<pagamento>"
            + "<cpf>" + req.getCpf() + "</cpf>"
            + "<valor>" + req.getValor() + "</valor>"
            + "</pagamento>";
        exchange.getIn().setBody(xml);
        exchange.getIn().setHeader("Content-Type", "text/xml");
    })
    .to("cxf://http://sistema-legado/PagamentoService?wsdlURL=classpath:pagamento.wsdl");
```

## 41.3 Rota com Circuit Breaker (usando Resilience4j)

```java
from("rest:get:cartao/{id}")
    .circuitBreaker()
        .resilience4jConfiguration()
            .failureRateThreshold(50)
            .waitDurationInOpenState(30000)
            .slidingWindowSize(10)
        .end()
        .to("http://sistema-cartoes/cartao/${header.id}")
    .onFallback()
        .setBody(constant("{\"codigo\":\"SERVICO_INDISPONIVEL\",\"mensagem\":\"Tente novamente em instantes.\"}"))
        .setHeader("Content-Type", constant("application/json"))
    .end();
```

## 41.4 Rota com Content-Based Router

```java
from("direct:processar-solicitacao")
    .choice()
        .when(jsonpath("$.produto").isEqualTo("CARTAO"))
            .to("direct:rota-cartao")
        .when(jsonpath("$.produto").isEqualTo("CONTA"))
            .to("direct:rota-conta")
        .when(jsonpath("$.produto").isEqualTo("BENEFICIO"))
            .to("direct:rota-beneficio")
        .otherwise()
            .setBody(constant("{\"erro\":\"Produto não suportado\"}"))
    .end();
```

## 41.5 Rota com Splitter e Aggregator

```java
// Splitter: divide lote em mensagens individuais
from("file:entrada/lote?noop=true")
    .unmarshal().csv()
    .split(body())
        .parallelProcessing()
        .to("direct:processar-transacao")
    .end();

// Aggregator: consolida resultados
from("direct:processar-transacao")
    .to("http://sistema-financeiro/transacao")
    .aggregate(constant(true), new ArrayListAggregationStrategy())
        .completionSize(100)
        .completionTimeout(5000)
    .to("direct:salvar-resultado");
```

## 41.6 Correlation ID automático

```java
from("rest:post:operacao")
    .process(exchange -> {
        String correlationId = exchange.getIn().getHeader("X-Correlation-Id", String.class);
        if (correlationId == null) {
            correlationId = UUID.randomUUID().toString();
        }
        exchange.getIn().setHeader("X-Correlation-Id", correlationId);
        MDC.put("correlationId", correlationId);
    })
    .log("Operacao recebida. CorrelationId: ${header.X-Correlation-Id}")
    .to("direct:processar");
```

---

# 42. Exemplos de código com MuleSoft

MuleSoft usa XML para definir fluxos no Anypoint Studio, mas também suporta configuração visual.

## 42.1 Fluxo básico REST → transformação → SOAP

```xml
<flow name="consultarLimiteFlow">
    <http:listener config-ref="HTTP_Listener_config" path="/cartao/limite"/>

    <logger message="CPF recebido: #[attributes.queryParams.cpf]" level="INFO"/>

    <set-variable variableName="cpf" value="#[attributes.queryParams.cpf]"/>

    <ee:transform doc:name="JSON para SOAP">
        <ee:message>
            <ee:set-payload><![CDATA[%dw 2.0
output application/xml
---
{
  consultarLimiteRequest: {
    cpf: vars.cpf
  }
}]]></ee:set-payload>
        </ee:message>
    </ee:transform>

    <wsc:consume config-ref="SistemaCartoes_WSC_Config"
                 operation="consultarLimite"/>

    <ee:transform doc:name="SOAP para JSON">
        <ee:message>
            <ee:set-payload><![CDATA[%dw 2.0
output application/json
---
{
  limite: payload.body.consultarLimiteResponse.valorLimite,
  disponivel: payload.body.consultarLimiteResponse.valorDisponivel
}]]></ee:set-payload>
        </ee:message>
    </ee:transform>
</flow>
```

## 42.2 Tratamento de erro padronizado

```xml
<error-handler name="Global_Error_Handler">
    <on-error-propagate type="HTTP:TIMEOUT">
        <ee:transform>
            <ee:message>
                <ee:set-payload><![CDATA[%dw 2.0
output application/json
---
{
  codigo: "TIMEOUT",
  mensagem: "O serviço não respondeu no tempo esperado.",
  correlationId: correlationId
}]]></ee:set-payload>
            </ee:message>
        </ee:transform>
        <http:request-config>
            <http:response statusCode="504"/>
        </http:request-config>
    </on-error-propagate>

    <on-error-propagate type="ANY">
        <ee:transform>
            <ee:message>
                <ee:set-payload><![CDATA[%dw 2.0
output application/json
---
{
  codigo: "ERRO_INTERNO",
  mensagem: "Não foi possível processar a solicitação.",
  correlationId: correlationId
}]]></ee:set-payload>
            </ee:message>
        </ee:transform>
        <http:request-config>
            <http:response statusCode="500"/>
        </http:request-config>
    </on-error-propagate>
</error-handler>
```

---

# 43. Exemplos de configuração WSO2 Micro Integrator

WSO2 MI usa XML (Synapse DSL) para definir proxies, APIs e sequências de mediação.

## 43.1 API REST simples com transformação

```xml
<api xmlns="http://ws.apache.org/ns/synapse"
     name="CartaoAPI"
     context="/cartao">

    <resource methods="GET" uri-template="/limite">
        <inSequence>
            <log level="custom">
                <property name="MSG" value="Consultando limite de cartão"/>
            </log>

            <payloadFactory media-type="xml">
                <format>
                    <soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/"
                                      xmlns:car="http://sistema.cartoes.com">
                        <soapenv:Body>
                            <car:ConsultarLimite>
                                <car:cpf>$1</car:cpf>
                            </car:ConsultarLimite>
                        </soapenv:Body>
                    </soapenv:Envelope>
                </format>
                <args>
                    <arg evaluator="xml" expression="get-property('query.param.cpf')"/>
                </args>
            </payloadFactory>

            <header name="Action" value="urn:consultarLimite"/>
            <send>
                <endpoint>
                    <address uri="http://sistema-cartoes:8080/ws/CartaoService"
                             format="soap11"/>
                </endpoint>
            </send>
        </inSequence>

        <outSequence>
            <payloadFactory media-type="json">
                <format>
                    {
                        "limite": "$1",
                        "disponivel": "$2"
                    }
                </format>
                <args>
                    <arg evaluator="xml"
                         expression="//consultarLimiteResponse/valorLimite"/>
                    <arg evaluator="xml"
                         expression="//consultarLimiteResponse/valorDisponivel"/>
                </args>
            </payloadFactory>
            <send/>
        </outSequence>

        <faultSequence>
            <payloadFactory media-type="json">
                <format>
                    {"codigo": "ERRO_TECNICO", "mensagem": "Falha ao consultar limite."}
                </format>
            </payloadFactory>
            <property name="HTTP_SC" value="500" scope="axis2"/>
            <send/>
        </faultSequence>
    </resource>
</api>
```

## 43.2 Sequência com Circuit Breaker e retry

```xml
<sequence name="chamarSistemaCartoes">
    <call-template target="retry-template">
        <with-param name="maxRetries" value="3"/>
        <with-param name="retryDelay" value="2000"/>
        <with-param name="endpoint" value="CartaoEndpoint"/>
    </call-template>
</sequence>

<template name="retry-template">
    <parameter name="maxRetries"/>
    <parameter name="retryDelay"/>
    <parameter name="endpoint"/>
    <sequence>
        <property name="retryCount" value="0" scope="default"/>
        <iterate expression="1 to $func:maxRetries" sequential="true">
            <target>
                <sequence>
                    <call>
                        <endpoint key="{$func:endpoint}"/>
                    </call>
                    <filter xpath="get-property('ERROR_CODE') = ''">
                        <then>
                            <!-- sucesso, interrompe iteração -->
                            <property name="STOP_ITERATION" value="true"/>
                        </then>
                        <else>
                            <property name="WAITING"
                                      expression="$func:retryDelay"
                                      scope="default"/>
                        </else>
                    </filter>
                </sequence>
            </target>
        </iterate>
    </sequence>
</template>
```

---

# 44. Testes em projetos com ESB

Testar integrações via ESB requer estratégias específicas porque há múltiplos sistemas envolvidos.

## 44.1 Tipos de teste

| Tipo | O que verifica | Ferramentas |
|---|---|---|
| Teste unitário de rota | Lógica de transformação isolada | Camel Test, MUnit |
| Teste de contrato | Se o contrato do serviço está sendo respeitado | Pact, Spring Cloud Contract |
| Teste de integração | Fluxo completo com sistemas reais ou mocks | Testcontainers, WireMock |
| Teste de carga | Capacidade do ESB sob volume | JMeter, Gatling, k6 |
| Teste de resiliência | Comportamento em falhas (timeout, queda de sistema) | Chaos Monkey, Toxiproxy |

## 44.2 Teste unitário com Apache Camel (JUnit)

```java
@ExtendWith(CamelExtension.class)
class ConsultarLimiteRouteTest {

    @Produce("direct:consultarLimite")
    ProducerTemplate producer;

    @EndpointInject("mock:sistemaCartoes")
    MockEndpoint mockCartoes;

    @Test
    void deveTransformarRespostaDoSistemaDeCartoes() throws Exception {
        mockCartoes.expectedMessageCount(1);
        mockCartoes.returnReplyBody(
            constant("{\"valorLimite\": 5000.00, \"valorDisponivel\": 3200.00}")
        );

        Map<String, Object> body = Map.of("cpf", "12345678900");
        String resultado = producer.requestBody(body, String.class);

        JsonNode json = new ObjectMapper().readTree(resultado);
        assertEquals(5000.00, json.get("limite").asDouble());
        assertEquals(3200.00, json.get("disponivel").asDouble());

        mockCartoes.assertIsSatisfied();
    }
}
```

## 44.3 Teste de contrato com Pact

O Pact garante que consumidor e provedor estão alinhados no contrato.

```java
// Lado consumidor: define expectativas
@Pact(consumer = "AppMobile", provider = "ESB-CartaoService")
public RequestResponsePact consultarLimitePact(PactDslWithProvider builder) {
    return builder
        .given("cliente com limite disponível")
        .uponReceiving("GET /cartao/limite com CPF válido")
            .path("/cartao/limite")
            .method("GET")
            .query("cpf=12345678900")
        .willRespondWith()
            .status(200)
            .body(new PactDslJsonBody()
                .numberType("limite", 5000.00)
                .numberType("disponivel", 3200.00))
        .toPact();
}

@Test
@PactTestFor(pactMethod = "consultarLimitePact")
void consumidorRespeceitaContrato(MockServer mockServer) {
    // teste usando mockServer gerado pelo Pact
}
```

## 44.4 Mock de sistemas legados com WireMock

```java
WireMockServer wireMock = new WireMockServer(8081);
wireMock.start();

wireMock.stubFor(post(urlEqualTo("/ws/CartaoService"))
    .withHeader("SOAPAction", equalTo("urn:consultarLimite"))
    .willReturn(aResponse()
        .withStatus(200)
        .withHeader("Content-Type", "text/xml")
        .withBody("""
            <soapenv:Envelope>
              <soapenv:Body>
                <consultarLimiteResponse>
                  <valorLimite>5000.00</valorLimite>
                  <valorDisponivel>3200.00</valorDisponivel>
                </consultarLimiteResponse>
              </soapenv:Body>
            </soapenv:Envelope>
            """)));
```

## 44.5 Teste de resiliência com Toxiproxy

O Toxiproxy simula condições adversas de rede entre o ESB e os provedores.

```bash
# Criar proxy para o sistema de cartões
toxiproxy-cli create -l 0.0.0.0:8181 -u sistema-cartoes:8080 cartoes-proxy

# Simular latência de 3 segundos
toxiproxy-cli toxic add -t latency -a latency=3000 cartoes-proxy

# Simular timeout (desligar conexão)
toxiproxy-cli toxic add -t timeout -a timeout=0 cartoes-proxy

# Simular corrupção de pacotes
toxiproxy-cli toxic add -t slicer -a average_size=10 cartoes-proxy
```

Com isso, é possível validar se o ESB responde corretamente (Circuit Breaker, timeout, fallback) sob condições reais de falha.

---

# 45. Padrões avançados de integração

Além dos padrões básicos já descritos, existem padrões mais sofisticados que surgem em cenários corporativos complexos.

## 45.1 Scatter-Gather

Envia a mesma requisição para vários provedores em paralelo e agrega as respostas.

```text
Requisição: Obter visão consolidada do cliente

ESB ──► Sistema de Cartões   ─┐
    ──► Sistema de Conta      ├──► Aggregator ──► Resposta consolidada
    ──► Sistema de Seguros    ─┘
```

Útil quando:
```text
Vários sistemas detêm partes da informação
Chamadas podem ser paralelas
A resposta final depende de todas (ou da maioria) delas
```

Exemplo em Camel:

```java
from("direct:visaoCliente")
    .multicast(new ConsolidacaoAggregationStrategy())
        .parallelProcessing()
        .to("direct:cartoes", "direct:conta", "direct:seguros")
    .end()
    .marshal().json();
```

## 45.2 Claim Check (Luggage Tag)

Substitui um payload grande por uma referência (token/ID), processa internamente e retorna o payload original quando necessário.

```text
Mensagem grande (100KB de XML)
  ↓
ESB armazena payload em repositório temporário
ESB troca payload por referência: "REF-ABC-123"
Mensagem leve trafega pelos intermediários
  ↓
Sistema final requisita o payload usando "REF-ABC-123"
ESB devolve o payload completo
```

Útil para:
```text
Mensagens grandes que sobrecarregam filas
Mensagens com dados sensíveis que não devem trafegar desnecessariamente
```

## 45.3 Process Manager

Coordena um processo de negócio com múltiplos passos, mantendo estado entre chamadas.

```text
Estado: INICIADO
  ↓ chamada ao Antifraude → aprovado
Estado: ANTIFRAUDE_OK
  ↓ chamada ao Crédito → aprovado
Estado: CREDITO_OK
  ↓ chamada ao Sistema de Cartões
Estado: CARTAO_GERADO
  ↓ notificação ao cliente
Estado: CONCLUIDO
```

Diferente da orquestração simples, o Process Manager persiste estado, permite retomada após falhas e pode aguardar eventos externos (ex: aprovação humana).

## 45.4 Message Expiration

Define um tempo de vida para mensagens assíncronas.

```text
Mensagem: solicitação de segunda via de cartão
TTL: 24 horas

Se a mensagem não for processada em 24 horas:
  → Descartada automaticamente
  → Log de expiração registrado
  → Cliente notificado (se configurado)
```

Evita que mensagens antigas sejam processadas fora de contexto.

## 45.5 Envelope Wrapper

Encapsula uma mensagem em um envelope padronizado corporativo.

```text
Mensagem original:
{
  "cpf": "12345678900",
  "valor": 500.00
}

Após envelope:
{
  "cabecalho": {
    "correlationId": "ABC-123",
    "timestamp": "2026-05-21T14:03:00Z",
    "canal": "APP_MOBILE",
    "versao": "v2",
    "consumidor": "APP_CARTOES"
  },
  "corpo": {
    "cpf": "12345678900",
    "valor": 500.00
  }
}
```

---

# 46. ESB e BPMN — integração com orquestração de processos

Em alguns contextos, o ESB trabalha junto com um **motor de processos BPMN** (Business Process Model and Notation).

## 46.1 Diferença entre ESB e BPMN

| Aspecto | ESB | Motor BPMN |
|---|---|---|
| Foco | Integração técnica entre sistemas | Orquestração de processos de negócio |
| Estado | Geralmente stateless por chamada | Stateful — mantém estado do processo |
| Visibilidade | Técnica (logs, métricas) | Negocial (onde está o processo, quem aprovou) |
| Aprovação humana | Não é o foco | Suporte nativo a tarefas humanas |
| Duração | Milissegundos a segundos | Segundos a semanas |
| Exemplo | Converter REST em SOAP | Processo de aprovação de crédito em 3 etapas |

## 46.2 Arquitetura combinada

```text
Solicitação de cartão (App Mobile)
   │
   ▼
API Gateway
   │
   ▼
Motor BPMN (Camunda / Flowable / jBPM)
   │ Tarefa 1: validar dados          → ESB → Sistema de Cadastro
   │ Tarefa 2: análise antifraude     → ESB → Motor Antifraude
   │ Tarefa 3: aprovação de crédito   → ESB → Motor de Crédito
   │ Tarefa 4: aprovação humana       → Fila de trabalho (backoffice)
   │ Tarefa 5: gerar cartão           → ESB → Sistema de Cartões
   │ Tarefa 6: notificar cliente      → ESB → Serviço de Notificação
   ▼
Processo concluído
```

O BPMN controla o fluxo e o estado. O ESB executa cada integração individual.

## 46.3 Motores BPMN populares

```text
Camunda → open-source, suporte enterprise, ampla adoção
Flowable → fork do Activiti, leve e embedável
jBPM → Red Hat, integração com Drools
Activiti → base histórica, comunidade ativa
IBM Business Process Manager → enterprise IBM
Oracle BPM Suite → enterprise Oracle
```

---

# 47. Alta disponibilidade e escalabilidade

Um ESB corporativo precisa estar preparado para falhas e crescimento de volume.

## 47.1 Alta disponibilidade

```text
Estratégias:
- Cluster ativo-ativo: todas as instâncias recebem tráfego
- Cluster ativo-passivo: instância reserva assume se a ativa cair
- Load balancer na frente do cluster
- Health check contínuo
- Failover automático
```

Representação de cluster:

```text
Load Balancer
    │
    ├──► ESB Instância 1 (ativa)
    ├──► ESB Instância 2 (ativa)
    └──► ESB Instância 3 (ativa)
```

Se uma instância cair:

```text
Load Balancer detecta falha via health check
Remove instância com problema do pool
Redistribui tráfego para instâncias saudáveis
Instância problemática reinicia
Volta ao pool após passar no health check
```

## 47.2 Escalabilidade horizontal

```text
Quando o volume aumenta:
  ↓
Autoscaler detecta CPU/memória acima do threshold
Sobe nova instância do ESB
Load balancer adiciona nova instância ao pool
Tráfego é distribuído entre todas as instâncias
```

Para escalabilidade horizontal funcionar bem, o ESB deve ser **stateless** por design — não pode guardar estado de sessão local em memória.

## 47.3 Separação por domínio para escalar

Em vez de um cluster monolítico, separar por domínio permite escalar apenas o que está sob pressão:

```text
ESB Cartões       → 5 instâncias (domínio de alto volume)
ESB Benefícios    → 2 instâncias
ESB Seguros       → 2 instâncias
ESB Corporativo   → 3 instâncias (serviços compartilhados)
```

## 47.4 Métricas para monitorar capacidade

```text
CPU por instância do ESB
Memória por instância
Threads ativas / threads disponíveis
Latência P50, P95, P99 por serviço
Taxa de erro (técnico e negocial)
Tamanho das filas de entrada
Mensagens em Dead Letter Queue
Tempo de transformação por rota
Conexões abertas com provedores
```

## 47.5 Checklist de produção para ESB

```text
[ ] Cluster com no mínimo 2 instâncias
[ ] Load balancer configurado com health check
[ ] Autoscaling configurado (se cloud)
[ ] Circuit Breaker ativo para cada provedor
[ ] Timeout definido em todas as chamadas externas
[ ] Retry configurado com backoff exponencial
[ ] Dead Letter Queue para mensagens assíncronas
[ ] Logs centralizados (ELK, Splunk, Datadog)
[ ] Tracing distribuído (Jaeger, Zipkin, OpenTelemetry)
[ ] Alertas configurados para taxa de erro e latência
[ ] Mascaramento de dados sensíveis nos logs
[ ] Certificados com rotação automatizada
[ ] Secrets em cofre (Vault, AWS Secrets Manager)
[ ] Testes de carga executados antes do go-live
[ ] Runbook documentado para incidentes comuns
[ ] SLA definido e monitorado por serviço
```
