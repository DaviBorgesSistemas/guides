# Guia de Estudo: RabbitMQ, Kafka e ActiveMQ

## Índice

1. [Introdução à mensageria](#1-introdução-à-mensageria)
2. [Conceitos fundamentais](#2-conceitos-fundamentais)
3. [RabbitMQ](#3-rabbitmq)
4. [Kafka](#4-kafka)
5. [ActiveMQ](#5-activemq)
6. [Comparação entre RabbitMQ, Kafka e ActiveMQ](#6-comparação-entre-rabbitmq-kafka-e-activemq)
7. [Quando utilizar cada um](#7-quando-utilizar-cada-um)
8. [Onde utilizar cada um](#8-onde-utilizar-cada-um)
9. [Erros comuns de escolha](#9-erros-comuns-de-escolha)
10. [Guia rápido de decisão](#10-guia-rápido-de-decisão)
11. [Conclusão](#11-conclusão)

---

# 1. Introdução à mensageria

Mensageria é um modelo de comunicação entre sistemas no qual as informações são trocadas por meio de mensagens enviadas a um intermediário, chamado de **broker**.

Em vez de um sistema depender diretamente de outro para continuar seu processamento, ele envia uma mensagem e segue seu fluxo. Outro sistema pode consumir essa mensagem depois, de forma assíncrona.

## Benefícios da mensageria

- Desacoplamento entre sistemas
- Melhor resiliência
- Processamento assíncrono
- Escalabilidade
- Distribuição de carga
- Facilidade de integração entre aplicações

## Exemplo prático

Imagine um sistema de compras:

Quando uma compra é aprovada, o sistema pode precisar:

- enviar e-mail
- atualizar CRM
- disparar antifraude
- gerar nota fiscal
- registrar evento analítico

Sem mensageria, tudo isso poderia acontecer na mesma requisição.

Com mensageria, o sistema apenas publica uma mensagem, e outros serviços processam suas partes separadamente.

---

# 2. Conceitos fundamentais

## Producer

É o sistema que envia a mensagem.

## Consumer

É o sistema que recebe e processa a mensagem.

## Broker

É o intermediário que recebe, armazena e entrega as mensagens.

## Queue

É uma fila de mensagens. Em geral, representa trabalho a ser processado.

## Topic

É um canal lógico de publicação e assinatura.

## ACK

É a confirmação de que a mensagem foi processada.

## Durabilidade

Capacidade de a mensagem sobreviver a falhas, geralmente por persistência em disco.

## Retry

Nova tentativa de processamento em caso de erro.

## DLQ (Dead Letter Queue)

Fila para mensagens que falharam repetidamente ou não puderam ser processadas.

## Ordenação

Capacidade de manter a ordem das mensagens durante consumo.

## Retenção

Tempo ou volume de armazenamento das mensagens, mesmo após consumo.

## Replay

Capacidade de reler mensagens antigas.

---

# 3. RabbitMQ

## O que é

RabbitMQ é um **message broker** voltado principalmente para **filas**, **roteamento de mensagens** e integração assíncrona tradicional.

Sua identidade principal está em distribuir mensagens de forma eficiente entre filas e consumidores.

## Modelo mental

No RabbitMQ, o produtor geralmente publica em um **exchange**, e esse exchange roteia a mensagem para uma ou mais filas.

### Tipos clássicos de exchange

- `direct`
- `topic`
- `fanout`
- `headers`

## Exchanges

### Direct

Roteia mensagens por correspondência exata da chave.

### Topic

Roteia por padrões, como `pedido.*` ou `cliente.#`.

### Fanout

Replica para todas as filas associadas.

### Headers

Roteia com base em cabeçalhos da mensagem.

## Tipos de fila

### Classic Queue

Modelo tradicional.

### Quorum Queue

Fila replicada e mais resiliente, baseada em consenso.

### Streams

RabbitMQ também oferece streams, mas esse não é seu uso mais clássico.

## Pontos fortes

- Excelente para filas de trabalho
- Roteamento rico e flexível
- Boa modelagem de retry e DLQ
- Simples de entender comparado ao Kafka
- Muito útil em microsserviços e integrações operacionais

## Casos de uso comuns

- envio de e-mails
- geração de PDF
- processamento de arquivos
- filas de jobs
- integração assíncrona entre sistemas
- tarefas em background

## Limitações

- Replay histórico não é seu foco clássico
- Menos natural para backbone de eventos em larga escala
- Não é a primeira escolha para analytics em tempo real

---

# 4. Kafka

## O que é

Kafka é uma **plataforma distribuída de event streaming**.

Diferentemente de um broker de filas clássico, Kafka trabalha como um **log distribuído, particionado, replicado e persistente**.

## Modelo mental

No Kafka:

- produtores escrevem em topics
- topics são divididos em partições
- eventos são armazenados em ordem dentro da partição
- consumidores leem por offset
- consumir não apaga o dado

## Conceitos centrais

### Topic

Canal lógico onde eventos são publicados.

### Partition

Divisão do topic que permite escala e paralelismo.

### Offset

Posição do evento dentro da partição.

### Consumer Group

Grupo de consumidores que divide a leitura das partições.

## Grande diferencial

O grande diferencial do Kafka é que os eventos podem ficar armazenados por um período de retenção, permitindo:

- replay
- reprocessamento
- backfill
- reconstrução de estado
- novos consumidores lendo histórico

## Pontos fortes

- Altíssimo throughput
- Escalabilidade horizontal
- Retenção e replay nativos
- Ótimo para eventos de negócio
- Excelente para plataformas de dados
- Permite múltiplos consumidores independentes

## Casos de uso comuns

- trilha de eventos de negócio
- analytics em tempo real
- integração entre domínios
- CDC (Change Data Capture)
- event sourcing
- backbone de eventos
- ingestão de dados

## Limitações

- Curva conceitual maior
- Mais complexo para fila simples
- Retry costuma exigir mais desenho arquitetural
- Ordenação é por partição, não global

---

# 5. ActiveMQ

## O que é

ActiveMQ é uma família de brokers da Apache voltada à mensageria corporativa, muito associada ao ecossistema **Java/JMS**.

É importante separar:

- **ActiveMQ Classic**
- **ActiveMQ Artemis**

## 5.1. ActiveMQ Classic

É a versão tradicional do ActiveMQ.

### Características

- Forte presença em ambientes legados
- Muito associado a JMS
- Amplo uso em aplicações corporativas Java
- Multi-protocolo

### Onde aparece

- sistemas legados
- integrações enterprise
- middleware corporativo
- aplicações antigas com JMS

## 5.2. ActiveMQ Artemis

É a linha mais moderna do ecossistema ActiveMQ.

### Características

- Alto desempenho
- Clustering
- Broker multi-protocolo
- Boa integração com ecossistema enterprise
- Muito utilizado em cenários Java/Jakarta Messaging

### Onde aparece

- empresas grandes
- bancos
- telecom
- seguradoras
- sistemas enterprise modernos com JMS/Jakarta

## Pontos fortes do Artemis

- Bom desempenho
- Arquitetura moderna
- Multi-protocolo
- Muito forte em cenários corporativos

## Limitações

- Pode ser desnecessário para sistemas simples
- Em projetos cloud-native novos, RabbitMQ ou Kafka podem fazer mais sentido dependendo do caso
- O nome "ActiveMQ" gera confusão quando não se distingue Classic de Artemis

---

# 6. Comparação entre RabbitMQ, Kafka e ActiveMQ

| Critério              | RabbitMQ                 | Kafka                              | ActiveMQ / Artemis           |
| --------------------- | ------------------------ | ---------------------------------- | ---------------------------- |
| Natureza principal    | Broker de mensagens      | Plataforma de event streaming      | Broker enterprise            |
| Modelo mental         | Filas + exchanges        | Log particionado                   | Filas e tópicos corporativos |
| Replay histórico      | Limitado no uso clássico | Nativo                             | Menos central                |
| Roteamento            | Muito forte              | Menos flexível que broker clássico | Forte no estilo enterprise   |
| Throughput massivo    | Bom                      | Excelente                          | Bom a muito bom              |
| JMS / Java enterprise | Não é foco               | Não é foco                         | Forte                        |
| Work queue            | Excelente                | Possível, mas nem sempre ideal     | Muito bom                    |
| Event backbone        | Bom em alguns casos      | Excelente                          | Menos típico                 |
| Curva conceitual      | Menor                    | Maior                              | Média                        |

---

# 7. Quando utilizar cada um

## Use RabbitMQ quando

A necessidade principal for:

- fila de tarefas
- processamento assíncrono operacional
- retries simples
- DLQ
- roteamento rico
- baixa complexidade de adoção

### Exemplos

- fila de envio de e-mail
- geração de boleto
- processamento de documentos
- atualização assíncrona de cadastro
- worker de background

## Use Kafka quando

A necessidade principal for:

- fluxo contínuo de eventos
- retenção longa
- replay
- múltiplos consumidores independentes
- alta escala
- streaming de dados

### Exemplos

- eventos de compra
- eventos de login
- eventos de transações financeiras
- analytics em tempo real
- antifraude
- ingestão para data lake
- CDC

## Use ActiveMQ Artemis quando

A necessidade principal for:

- mensageria enterprise
- ecossistema Java/JMS
- múltiplos protocolos
- integração corporativa
- modernização de legado ActiveMQ

### Exemplos

- middleware corporativo
- integrações B2B
- sistemas Java enterprise
- aplicações que dependem de JMS/Jakarta Messaging

## Use ActiveMQ Classic quando

A necessidade principal for:

- manter compatibilidade com legado
- operar em ambiente já consolidado com Classic

---

# 8. Onde utilizar cada um

## 8.1. Em microsserviços

### RabbitMQ

Muito bom para:

- comandos assíncronos
- jobs
- filas de trabalho
- comunicação operacional entre serviços

### Kafka

Muito bom para:

- eventos de domínio
- notificação para múltiplos serviços
- backbone de eventos
- integração entre domínios

### Artemis

Muito bom para:

- microsserviços em ambiente enterprise Java
- sistemas com JMS
- cenários com integração corporativa

---

## 8.2. Em bancos e grandes empresas

### RabbitMQ

Bom para:

- filas operacionais
- tarefas assíncronas
- processamento interno
- notificações

### Kafka

Bom para:

- trilha de eventos
- antifraude
- observabilidade de negócio
- analytics
- integração com plataforma de dados

### ActiveMQ / Artemis

Bom para:

- integrações legadas
- middleware corporativo
- sistemas Java enterprise
- fluxo corporativo com JMS

---

## 8.3. Em e-commerce

### RabbitMQ

- envio de e-mails
- atualização de estoque
- processamento de pedidos
- geração de etiqueta

### Kafka

- tracking de eventos de navegação
- eventos de compra
- analytics
- recomendação
- integração omnichannel

### Artemis

- menos comum como primeira escolha em e-commerce moderno
- mais provável em empresas com forte legado Java enterprise

---

## 8.4. Em plataformas de dados

### RabbitMQ

Não costuma ser a melhor escolha como espinha dorsal de dados.

### Kafka

É uma das principais escolhas para:

- ingestão contínua
- streaming
- CDC
- replicação de eventos
- integração com data lake / lakehouse

### Artemis

Pode fazer parte da integração enterprise, mas não é o mais comum como backbone analítico em larga escala.

---

# 9. Erros comuns de escolha

## 1. Usar Kafka como se fosse apenas uma fila simples

Funciona, mas pode adicionar complexidade desnecessária.

## 2. Usar RabbitMQ como event store corporativo

Não é seu papel mais natural.

## 3. Falar "ActiveMQ" sem distinguir Classic e Artemis

Isso causa confusão técnica e arquitetural.

## 4. Achar que a ferramenta resolve tudo sozinha

Sem idempotência, observabilidade, retries bem modelados e tratamento de falhas, qualquer solução pode falhar.

## 5. Exigir ordenação global sem necessidade

Na prática, o ideal costuma ser ordem por chave de negócio.

---

# 10. Guia rápido de decisão

## Escolha RabbitMQ se a mensagem significa:

**"alguém precisa executar essa tarefa"**

### Exemplos

- processar pagamento em background
- enviar e-mail
- gerar documento
- integrar serviço operacional

---

## Escolha Kafka se a mensagem significa:

**"esse evento aconteceu e pode interessar a vários sistemas agora e depois"**

### Exemplos

- pedido criado
- pagamento aprovado
- transação realizada
- limite alterado
- login realizado

---

## Escolha ActiveMQ Artemis se a mensagem significa:

**"preciso de mensageria corporativa clássica, forte em Java/JMS e integrações enterprise"**

### Exemplos

- integração entre sistemas corporativos Java
- middleware empresarial
- ambiente multi-protocolo com dependência de JMS

---

# 11. Conclusão

## Resumo final

### RabbitMQ

Escolha quando o foco for:

- filas
- tasks
- jobs
- retries
- DLQ
- integração assíncrona operacional

### Kafka

Escolha quando o foco for:

- eventos em escala
- retenção
- replay
- analytics
- backbone de eventos
- streaming

### ActiveMQ / Artemis

Escolha quando o foco for:

- mensageria enterprise
- Java/JMS
- integração corporativa
- múltiplos protocolos
- modernização de legado

## Frase final para memorizar

- **RabbitMQ** = fila de trabalho e roteamento
- **Kafka** = eventos, retenção e streaming
- **ActiveMQ / Artemis** = mensageria enterprise e JMS
