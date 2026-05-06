# Guia de Estudo: Arquitetura de Mensageria Assíncrona com Kafka

> Material de estudo sobre arquitetura de mensageria assíncrona, eventos, filas, pub/sub, Kafka, boas práticas, padrões arquiteturais, desenho de tópicos, idempotência, retry, DLQ, observabilidade e exemplos práticos.

---

## Sumário

1. [O que é mensageria assíncrona](#1-o-que-é-mensageria-assíncrona)
2. [O problema que ela resolve](#2-o-problema-que-ela-resolve)
3. [Síncrono vs assíncrono](#3-síncrono-vs-assíncrono)
4. [Conceitos fundamentais](#4-conceitos-fundamentais)
5. [Modelos de mensageria](#5-modelos-de-mensageria)
6. [Kafka em alto nível](#6-kafka-em-alto-nível)
7. [Componentes principais do Kafka](#7-componentes-principais-do-kafka)
8. [Kafka não é apenas uma fila](#8-kafka-não-é-apenas-uma-fila)
9. [Ordem das mensagens](#9-ordem-das-mensagens)
10. [Retenção e compactação](#10-retenção-e-compactação)
11. [Replicação e alta disponibilidade](#11-replicação-e-alta-disponibilidade)
12. [Garantias de entrega](#12-garantias-de-entrega)
13. [Idempotência](#13-idempotência)
14. [Retry](#14-retry)
15. [DLQ - Dead Letter Queue](#15-dlq---dead-letter-queue)
16. [Backpressure e consumer lag](#16-backpressure-e-consumer-lag)
17. [Escalabilidade com partições](#17-escalabilidade-com-partições)
18. [Rebalance](#18-rebalance)
19. [Commit de offset](#19-commit-de-offset)
20. [Payload: evento rico ou evento magro](#20-payload-evento-rico-ou-evento-magro)
21. [Schema e contrato de eventos](#21-schema-e-contrato-de-eventos)
22. [Formatos de serialização](#22-formatos-de-serialização)
23. [Outbox Pattern](#23-outbox-pattern)
24. [Inbox Pattern](#24-inbox-pattern)
25. [Sagas](#25-sagas)
26. [CQRS](#26-cqrs)
27. [Event Sourcing](#27-event-sourcing)
28. [Stream Processing](#28-stream-processing)
29. [Kafka Connect](#29-kafka-connect)
30. [CDC com Kafka](#30-cdc-com-kafka)
31. [Arquitetura exemplo com Kafka](#31-arquitetura-exemplo-com-kafka)
32. [Quando usar Kafka](#32-quando-usar-kafka)
33. [Quando não usar Kafka](#33-quando-não-usar-kafka)
34. [Kafka vs RabbitMQ](#34-kafka-vs-rabbitmq)
35. [Eventual consistency](#35-eventual-consistency)
36. [Desenho de tópicos](#36-desenho-de-tópicos)
37. [Granularidade de tópicos](#37-granularidade-de-tópicos)
38. [Chave de particionamento](#38-chave-de-particionamento)
39. [Segurança](#39-segurança)
40. [Observabilidade](#40-observabilidade)
41. [Governança de eventos](#41-governança-de-eventos)
42. [Erros comuns](#42-erros-comuns)
43. [Exemplo completo: transferência de limite](#43-exemplo-completo-transferência-de-limite)
44. [Arquitetura recomendada para producer](#44-arquitetura-recomendada-para-producer)
45. [Arquitetura recomendada para consumer](#45-arquitetura-recomendada-para-consumer)
46. [Request/response com Kafka](#46-requestresponse-com-kafka)
47. [Mensageria e transações distribuídas](#47-mensageria-e-transações-distribuídas)
48. [Tempo de evento vs tempo de processamento](#48-tempo-de-evento-vs-tempo-de-processamento)
49. [Mensagens fora de ordem](#49-mensagens-fora-de-ordem)
50. [Como decidir entre síncrono e assíncrono](#50-como-decidir-entre-síncrono-e-assíncrono)
51. [Checklist de desenho de solução Kafka](#51-checklist-de-desenho-de-solução-kafka)
52. [Modelo recomendado de evento](#52-modelo-recomendado-de-evento)
53. [Tópicos exemplo para domínio de cartões](#53-tópicos-exemplo-para-domínio-de-cartões)
54. [Fluxo com retry e DLQ](#54-fluxo-com-retry-e-dlq)
55. [Como testar arquitetura assíncrona](#55-como-testar-arquitetura-assíncrona)
56. [Resumo mental](#56-resumo-mental)
57. [Frases-chave](#57-frases-chave)
58. [Referências para aprofundamento](#58-referências-para-aprofundamento)

---

# 1. O que é mensageria assíncrona

A arquitetura de mensageria assíncrona é um modelo em que sistemas **não conversam diretamente esperando uma resposta imediata**.

Em vez disso, um sistema publica uma mensagem, evento, comando ou tarefa em um intermediário, como:

- Broker;
- Fila;
- Tópico;
- Barramento;
- Plataforma de eventos.

Outro sistema consome essa mensagem quando puder.

O Kafka é um dos exemplos mais fortes desse modelo, principalmente quando o objetivo é trabalhar com:

- Alto volume de eventos;
- Processamento distribuído;
- Resiliência;
- Rastreabilidade;
- Baixo acoplamento entre sistemas;
- Reprocessamento;
- Streaming em tempo real.

A ideia central é:

> O sistema que produz um fato não precisa conhecer diretamente todos os sistemas interessados nesse fato.

---

# 2. O problema que ela resolve

Imagine um sistema de cartões em que, após uma compra, você precisa:

1. Autorizar a transação.
2. Atualizar saldo ou limite.
3. Gerar notificação push.
4. Registrar evento no CRM.
5. Atualizar antifraude.
6. Alimentar data lake.
7. Gerar histórico no app.
8. Enviar SMS/e-mail.
9. Atualizar indicadores operacionais.

Em uma arquitetura **síncrona pura**, o sistema de autorização teria que chamar vários serviços diretamente:

```text
Autorizador
   ├── chama Serviço de Limite
   ├── chama Serviço de Notificação
   ├── chama Serviço de CRM
   ├── chama Serviço Antifraude
   ├── chama Serviço de Histórico
   ├── chama Serviço de BI
   └── chama Serviço de E-mail/SMS
```

O problema é que isso cria dependência direta.

Se o serviço de notificação estiver lento, o fluxo principal pode sofrer.

Se o CRM estiver fora, talvez a autorização fique comprometida.

Se um serviço novo precisar do mesmo dado, o autorizador precisa ser alterado.

Na mensageria assíncrona, o sistema principal publica um evento:

```text
Autorizador → Evento: CompraAutorizada
```

E os demais sistemas consomem de forma independente:

```text
CompraAutorizada
   ├── Serviço de Notificação consome
   ├── Serviço de CRM consome
   ├── Serviço de Histórico consome
   ├── Serviço Antifraude consome
   ├── Serviço de BI consome
   └── Serviço de SMS/E-mail consome
```

O sistema que publica não precisa saber quem vai consumir.

---

# 3. Síncrono vs assíncrono

## 3.1 Modelo síncrono

No modelo síncrono, um sistema chama outro e espera resposta.

Exemplo:

```text
App → API de Pagamento → API de Notificação → API de CRM → Resposta ao App
```

O usuário só recebe resposta depois que todos responderem.

Isso pode gerar:

- Maior tempo de resposta;
- Forte dependência entre sistemas;
- Propagação de falhas;
- Dificuldade de escalar partes isoladas;
- Fluxos frágeis quando existem muitas integrações.

## 3.2 Modelo assíncrono

No modelo assíncrono:

```text
App → API de Pagamento → Resposta ao App

Depois:
API de Pagamento → publica evento PagamentoConfirmado
Notificação consome
CRM consome
BI consome
```

O fluxo principal termina mais rápido. Os efeitos colaterais acontecem depois.

Benefícios:

- Menor acoplamento;
- Mais resiliência;
- Possibilidade de reprocessamento;
- Escala independente dos consumidores;
- Menor dependência entre sistemas;
- Facilidade de adicionar novos consumidores.

---

# 4. Conceitos fundamentais

## 4.1 Mensagem

Uma mensagem é um pacote de dados enviado entre sistemas.

Exemplo:

```json
{
  "eventId": "evt-123",
  "eventType": "CompraAutorizada",
  "timestamp": "2026-05-05T10:30:00-03:00",
  "cpf": "00000000000",
  "cartaoId": "card-789",
  "valor": 150.75,
  "estabelecimento": "Mercado XPTO",
  "status": "AUTORIZADA"
}
```

A mensagem pode representar:

- Um **comando**: faça algo.
- Um **evento**: algo aconteceu.
- Uma **notificação**: alguém precisa saber disso.
- Uma **tarefa**: processe isso quando puder.

---

## 4.2 Evento

Evento é uma mensagem que descreve algo que **já aconteceu**.

Exemplos:

```text
ClienteCadastrado
CompraAutorizada
PagamentoConfirmado
SenhaAlterada
DispositivoAutorizado
CartaoBloqueado
LimiteTransferido
BoletoGerado
```

Evento geralmente deve ser escrito no passado ou como fato consumado.

Melhor:

```text
CompraAutorizada
CartaoBloqueado
SenhaRedefinida
```

Pior:

```text
AutorizarCompra
BloquearCartao
RedefinirSenha
```

Esses últimos parecem comandos.

---

## 4.3 Comando

Comando representa uma ordem para que alguém execute uma ação.

Exemplos:

```text
EnviarEmail
GerarBoleto
BloquearCartao
ReprocessarProposta
ValidarDocumento
```

Diferença prática:

```text
Comando: BloquearCartao
Evento: CartaoBloqueado
```

O comando pede uma ação.

O evento informa que a ação ocorreu.

---

## 4.4 Broker

Broker é o intermediário da mensageria.

Ele recebe mensagens dos produtores e disponibiliza para consumidores.

Exemplos de brokers e plataformas:

```text
Apache Kafka
RabbitMQ
Amazon SQS
Google Pub/Sub
Azure Service Bus
NATS
ActiveMQ
Apache Pulsar
```

Kafka é mais voltado para **event streaming**, alto volume e retenção de eventos.

RabbitMQ é mais tradicionalmente usado para filas, roteamento e entrega de tarefas.

---

# 5. Modelos de mensageria

## 5.1 Fila tradicional

Na fila, uma mensagem normalmente é consumida por **um consumidor**.

```text
Fila: enviar-email

Mensagem 1 → Consumidor A
Mensagem 2 → Consumidor B
Mensagem 3 → Consumidor A
```

Boa para distribuição de tarefas.

Exemplos:

```text
Enviar e-mails pendentes
Processar boletos
Gerar arquivos
Executar jobs
```

---

## 5.2 Publish/Subscribe

No modelo pub/sub, uma mensagem publicada pode ser recebida por **vários assinantes**.

```text
Evento: CompraAutorizada
   ├── Serviço de Notificação
   ├── Serviço de CRM
   ├── Serviço de Antifraude
   └── Serviço de BI
```

É muito bom para eventos de negócio.

---

## 5.3 Event Streaming

É o modelo em que eventos ficam registrados em um log distribuído e podem ser lidos ou reprocessados várias vezes.

Kafka se encaixa muito bem aqui.

No Kafka, os eventos são armazenados em **topics**.

Diferentemente de filas tradicionais, os eventos não são apagados imediatamente depois do consumo. Eles permanecem por um tempo definido por configuração de retenção.

Isso permite que outro consumidor leia depois, ou que um serviço reprocesse eventos antigos.

---

# 6. Kafka em alto nível

Kafka é uma plataforma distribuída de streaming de eventos.

Arquitetura simplificada:

```text
          ┌──────────────┐
          │  Producer A  │
          └──────┬───────┘
                 │
                 ▼
        ┌───────────────────┐
        │   Kafka Cluster   │
        │                   │
        │ Topic: compras    │
        │  ├─ Partition 0   │
        │  ├─ Partition 1   │
        │  └─ Partition 2   │
        └───────────────────┘
                 │
     ┌───────────┼───────────┐
     ▼           ▼           ▼
 Consumer     Consumer     Consumer
 Notificação  CRM          BI
```

Kafka trabalha com:

- Producers;
- Consumers;
- Topics;
- Partitions;
- Brokers;
- Offsets;
- Consumer groups;
- Replicação;
- Retenção;
- Stream processing.

---

# 7. Componentes principais do Kafka

## 7.1 Producer

Producer é quem publica mensagens no Kafka.

Exemplos:

```text
Serviço de Cartão → publica evento CartaoBloqueado
Serviço de Pagamento → publica evento PagamentoConfirmado
Serviço de Login → publica evento LoginRealizado
Serviço de Antifraude → publica evento RiscoDetectado
```

O producer escolhe:

- Em qual tópico publicar;
- Qual chave usar;
- Qual payload enviar;
- Quais headers enviar;
- Qual nível de confirmação espera do Kafka;
- Como tratar erro e retry.

Exemplo conceitual:

```json
{
  "topic": "cartoes.eventos",
  "key": "cartao-123",
  "value": {
    "eventType": "CartaoBloqueado",
    "cartaoId": "cartao-123",
    "motivo": "Suspeita de fraude"
  }
}
```

A chave é muito importante.

No Kafka, eventos com a mesma chave tendem a ir para a mesma partição, e a ordem é garantida dentro da partição.

Isso é essencial quando você precisa preservar sequência por:

- Cliente;
- Conta;
- Cartão;
- Proposta;
- Contrato;
- Pedido.

---

## 7.2 Consumer

Consumer é quem lê mensagens do Kafka.

Exemplos:

```text
Serviço de Notificação consome CompraAutorizada
Serviço de CRM consome CartaoBloqueado
Serviço de BI consome PagamentoConfirmado
Serviço Antifraude consome LoginRealizado
```

No Kafka, o consumer puxa dados do broker.

Ele informa o offset a partir do qual quer ler e recebe um bloco de registros.

Esse modelo de leitura dá controle ao consumidor e permite reprocessamento quando necessário.

---

## 7.3 Topic

Topic é uma categoria lógica de eventos.

Exemplos:

```text
transacoes.autorizadas
cartoes.eventos
clientes.eventos
notificacoes.comandos
login.eventos
pagamentos.eventos
propostas.renegociacao
```

Um tópico pode ter:

- Vários produtores;
- Vários consumidores;
- Várias partições;
- Política própria de retenção;
- Política própria de compactação;
- Permissões próprias.

---

## 7.4 Partition

Partition é uma divisão física/lógica de um tópico.

Exemplo:

```text
Topic: transacoes.autorizadas

Partition 0
Partition 1
Partition 2
Partition 3
```

Cada partição é um log ordenado.

```text
Partition 0:
offset 0 → evento A
offset 1 → evento B
offset 2 → evento C
offset 3 → evento D
```

Kafka escala porque distribui partições entre brokers e consumidores.

---

## 7.5 Broker

Broker é um servidor Kafka.

Um cluster Kafka geralmente tem vários brokers:

```text
Kafka Cluster
   ├── Broker 1
   ├── Broker 2
   ├── Broker 3
   └── Broker 4
```

As partições são distribuídas entre os brokers.

Exemplo:

```text
Broker 1: compras-0, clientes-1
Broker 2: compras-1, clientes-2
Broker 3: compras-2, clientes-0
```

Isso permite escala horizontal.

---

## 7.6 Cluster

Cluster é o conjunto de brokers Kafka trabalhando juntos.

Objetivos do cluster:

- Alta disponibilidade;
- Distribuição de carga;
- Replicação;
- Tolerância a falhas;
- Escalabilidade;
- Distribuição de partições.

---

## 7.7 Offset

Offset é a posição de uma mensagem dentro de uma partição.

Exemplo:

```text
Topic: compras
Partition: 0

Offset 0 → Compra A
Offset 1 → Compra B
Offset 2 → Compra C
Offset 3 → Compra D
```

O consumer usa offset para saber de onde continuar.

O offset funciona como um marcador de progresso do consumidor.

---

## 7.8 Consumer Group

Consumer group é um grupo de consumidores da mesma aplicação trabalhando juntos.

Exemplo:

```text
Topic: compras
Partitions: P0, P1, P2

Consumer Group: servico-notificacao
   ├── Consumer 1 lê P0
   ├── Consumer 2 lê P1
   └── Consumer 3 lê P2
```

Dentro de um mesmo consumer group, cada partição é consumida por apenas um consumidor por vez.

Isso permite paralelismo com controle.

Agora veja outro grupo:

```text
Consumer Group: servico-crm
   ├── Consumer 1 lê P0
   ├── Consumer 2 lê P1
   └── Consumer 3 lê P2
```

O grupo de CRM lê os mesmos eventos de forma independente do grupo de notificação.

Isso é muito poderoso:

```text
Topic: compras
   ├── Grupo notificacao
   ├── Grupo crm
   ├── Grupo antifraude
   ├── Grupo data-lake
   └── Grupo auditoria
```

Cada grupo mantém seu próprio progresso.

---

# 8. Kafka não é apenas uma fila

Essa é uma das confusões mais comuns.

Fila tradicional:

```text
Mensagem é consumida → normalmente some da fila
```

Kafka:

```text
Mensagem é publicada no log → consumidores avançam seus offsets
```

A mensagem não some só porque um consumidor leu.

Ela permanece conforme a política de retenção.

Isso permite:

- Reprocessamento;
- Novos consumidores lendo histórico;
- Auditoria;
- Replay de eventos;
- Reconstrução de projeções;
- Alimentação de data lake;
- Processamento em tempo real.

---

# 9. Ordem das mensagens

Kafka garante ordem **dentro de uma partição**, não no tópico inteiro.

Exemplo:

```text
Topic: cartoes.eventos
Partition 0:
  1. CartaoSolicitado
  2. CartaoEmitido
  3. CartaoEntregue
  4. CartaoAtivado
```

Se todos os eventos do mesmo cartão usarem a mesma key:

```text
key = cartaoId
```

Eles cairão na mesma partição e manterão ordem.

Mas se você não definir key, ou usar keys diferentes, eventos relacionados podem cair em partições diferentes.

Nesse caso, a ordem global não é garantida.

Regra prática:

```text
Precisa ordenar por cliente? Use customerId como key.
Precisa ordenar por cartão? Use cardId como key.
Precisa ordenar por conta? Use accountId como key.
Precisa ordenar por proposta? Use proposalId como key.
```

---

# 10. Retenção e compactação

## 10.1 Retenção

Kafka armazena eventos por um tempo ou tamanho configurado.

Exemplos:

```text
reter por 7 dias
reter por 30 dias
reter por 1 ano
reter até atingir 500 GB
reter para sempre, dependendo do caso
```

A retenção é uma das características que diferencia Kafka de filas tradicionais.

Ela permite que um novo consumidor comece a ler eventos antigos, desde que eles ainda estejam no período de retenção.

## 10.2 Log compaction

Além da retenção por tempo ou tamanho, Kafka pode usar **compactação de log**.

Em um tópico compactado, Kafka mantém, em linhas gerais, o valor mais recente por chave.

Exemplo:

```text
key: cliente-1 → nome: João
key: cliente-1 → nome: João Silva
key: cliente-1 → nome: João S. Silva
```

Com compactação, o Kafka pode preservar o último estado conhecido daquela chave.

Bom para tópicos de estado:

```text
clientes.estado
cartoes.estado
contas.estado
dispositivos.estado
```

Não é a melhor opção para trilha histórica completa, porque eventos antigos podem ser compactados.

---

# 11. Replicação e alta disponibilidade

Kafka replica partições para tolerar falhas.

Exemplo:

```text
Topic: compras
Partition 0
   ├── Leader: Broker 1
   ├── Replica: Broker 2
   └── Replica: Broker 3
```

Um broker é o líder da partição.

Os demais mantêm cópias.

Se o broker líder cair, outro pode assumir.

Conceitos importantes:

```text
Leader
Followers
ISR - In-Sync Replicas
```

Exemplo:

```text
Partition 0
   Leader: Broker 1
   ISR: Broker 1, Broker 2, Broker 3
```

Quando o producer publica uma mensagem, ele envia para o leader.

O leader replica para os followers.

Configurações importantes:

```text
acks=0
acks=1
acks=all
min.insync.replicas=2
replication.factor=3
```

Interpretação:

- `acks=0`: producer não espera confirmação.
- `acks=1`: espera confirmação do leader.
- `acks=all`: espera confirmação das réplicas sincronizadas necessárias.
- `replication.factor=3`: três cópias.
- `min.insync.replicas=2`: pelo menos duas réplicas sincronizadas para aceitar escrita.

Para sistemas críticos, normalmente se usa algo próximo de:

```text
replication.factor=3
min.insync.replicas=2
acks=all
```

Isso aumenta segurança, mas pode aumentar latência.

---

# 12. Garantias de entrega

Existem três conceitos principais.

## 12.1 At most once

A mensagem é entregue no máximo uma vez.

Pode perder mensagem.

Fluxo típico:

```text
consumer lê mensagem
consumer confirma offset
consumer processa
```

Se cair depois de confirmar offset e antes de processar, a mensagem não será reprocessada.

Uso:

```text
métricas não críticas
telemetria descartável
eventos de baixa importância
```

---

## 12.2 At least once

A mensagem é entregue pelo menos uma vez.

Não perde mensagem, mas pode duplicar.

Fluxo típico:

```text
consumer lê mensagem
consumer processa
consumer confirma offset
```

Se cair depois de processar e antes de confirmar offset, a mensagem será reprocessada.

Uso comum:

```text
pagamentos
notificações
atualização de status
integrações críticas
```

Mas exige idempotência.

---

## 12.3 Exactly once

A mensagem é processada exatamente uma vez, dentro de determinadas condições.

No Kafka, exatamente uma vez envolve:

- Produtor idempotente;
- Transações;
- Consumidores configurados corretamente;
- Leitura apenas de mensagens confirmadas;
- Controle de efeitos colaterais.

Ponto importante:

> Exactly once não elimina a necessidade de pensar em idempotência no seu banco, API externa ou regra de negócio.

Exemplo: se o consumer envia SMS e depois cai antes de commitar offset, ele pode enviar SMS novamente.

Kafka pode controlar duplicidade dentro do ecossistema Kafka, mas não controla automaticamente efeitos colaterais fora dele.

---

# 13. Idempotência

Idempotência é a capacidade de executar a mesma operação mais de uma vez sem causar efeito duplicado.

Exemplo ruim:

```text
Evento: TransferenciaRealizada
Consumer debita R$ 100
Evento reprocessado
Consumer debita mais R$ 100
```

Resultado errado: débito duplicado.

Exemplo correto:

```text
Evento possui eventId = evt-123
Consumer verifica se evt-123 já foi processado
Se sim, ignora
Se não, processa e registra evt-123
```

Tabela de controle:

```text
processed_events
   ├── event_id
   ├── consumer_name
   ├── processed_at
```

Pseudo lógica:

```text
iniciar transação
  verificar se event_id já existe
  se existe: ignorar
  se não existe:
      aplicar regra de negócio
      gravar event_id como processado
commit
```

Idempotência é uma das práticas mais importantes em arquitetura assíncrona.

---

# 14. Retry

Retry é tentativa de reprocessamento quando algo falha.

Exemplo:

```text
Consumer tenta enviar notificação
API de push está fora
Consumer tenta novamente
```

Mas retry precisa ser controlado.

## 14.1 Retry imediato

```text
falhou → tenta novamente agora
```

Bom para falhas muito rápidas.

Ruim se o sistema externo está indisponível.

## 14.2 Retry com backoff

```text
1ª tentativa: agora
2ª tentativa: após 10 segundos
3ª tentativa: após 1 minuto
4ª tentativa: após 5 minutos
```

Melhor para instabilidades temporárias.

## 14.3 Retry topic

Você cria tópicos específicos para retry.

```text
pagamentos.eventos
pagamentos.retry.1m
pagamentos.retry.5m
pagamentos.retry.30m
pagamentos.dlq
```

Fluxo:

```text
Consumer falha
→ envia para pagamentos.retry.1m
→ tenta novamente
→ se falhar, envia para pagamentos.retry.5m
→ se falhar, envia para pagamentos.retry.30m
→ se falhar, envia para DLQ
```

---

# 15. DLQ - Dead Letter Queue

DLQ é o local para mensagens que não puderam ser processadas depois de várias tentativas.

Exemplo:

```text
pagamentos.dlq
notificacoes.dlq
crm.dlq
```

Uma mensagem pode ir para DLQ quando:

- Payload inválido;
- Schema incompatível;
- Dado obrigatório ausente;
- Erro de regra de negócio não recuperável;
- Serviço externo rejeitou definitivamente;
- Número máximo de tentativas foi atingido.

A DLQ deve guardar contexto:

```json
{
  "originalTopic": "pagamentos.eventos",
  "originalKey": "pagamento-123",
  "errorMessage": "Campo valor ausente",
  "attempts": 5,
  "failedAt": "2026-05-05T10:30:00-03:00",
  "payload": {
    "eventType": "PagamentoConfirmado"
  }
}
```

DLQ sem monitoramento vira cemitério de mensagem.

Ela precisa de:

- Dashboard;
- Alerta;
- Dono;
- Processo operacional;
- Critério de reprocessamento;
- Critério de descarte;
- Registro de tratamento.

---

# 16. Backpressure e consumer lag

Backpressure acontece quando os produtores geram mensagens mais rápido do que consumidores conseguem processar.

Exemplo:

```text
Producer publica 10.000 eventos/s
Consumer processa 2.000 eventos/s
Lag cresce
```

Lag é a distância entre o último offset produzido e o último offset consumido.

```text
Log end offset: 1.000.000
Consumer offset: 700.000
Lag: 300.000
```

Lag alto pode indicar:

- Consumer lento;
- Poucas instâncias;
- Poucas partições;
- Banco externo lento;
- API externa instável;
- Mensagens pesadas;
- Processamento ineficiente;
- Rebalance frequente;
- Gargalo de rede;
- Problemas de commit.

---

# 17. Escalabilidade com partições

Kafka escala consumo por partição.

Exemplo:

```text
Topic com 3 partições
Consumer group com 1 consumer → 1 consumer lê as 3 partições
Consumer group com 3 consumers → cada consumer lê 1 partição
Consumer group com 5 consumers → 3 trabalham, 2 ficam ociosos
```

Regra importante:

```text
Número máximo de consumidores ativos em um consumer group ≤ número de partições
```

Se você quer paralelizar mais, precisa de mais partições.

Mas partições demais também têm custo:

- Mais arquivos;
- Mais metadados;
- Mais rebalanceamento;
- Mais memória;
- Mais complexidade operacional;
- Mais esforço de replicação;
- Maior tempo de recuperação.

---

# 18. Rebalance

Rebalance acontece quando Kafka redistribui partições entre consumidores.

Exemplo:

```text
Consumer 1 caiu
Consumer 2 assume suas partições
```

Ou:

```text
Subiu Consumer 3
Kafka redistribui as partições
```

Durante rebalance, pode haver pausa temporária no consumo.

Causas comuns:

- Consumer caiu;
- Nova instância subiu;
- Instância ficou travada;
- Tempo de heartbeat expirou;
- Alteração no número de partições;
- Deploy frequente;
- Problemas de rede;
- Processamento muito demorado sem heartbeat.

---

# 19. Commit de offset

Commit é quando o consumer registra:

> processei até aqui.

Exemplo:

```text
li offset 10
processei com sucesso
commit offset 11
```

Detalhe importante:

O offset commitado normalmente representa o próximo offset que o consumidor pretende ler, não necessariamente o último processado.

## 19.1 Auto commit

Kafka commita automaticamente.

Mais simples, mas arriscado se o processamento falhar depois do commit.

## 19.2 Manual commit

A aplicação commita depois de processar.

Mais seguro para regra de negócio crítica.

Fluxo recomendado para muitos cenários:

```text
1. Consumer lê mensagem
2. Valida schema
3. Processa regra
4. Persiste resultado
5. Registra idempotência
6. Commita offset
```

---

# 20. Payload: evento rico ou evento magro

Existem duas estratégias.

## 20.1 Evento rico

O evento carrega todos os dados necessários.

```json
{
  "eventType": "CompraAutorizada",
  "compraId": "123",
  "clienteId": "456",
  "cartaoId": "789",
  "valor": 150.75,
  "moeda": "BRL",
  "estabelecimento": "Mercado XPTO",
  "dataHora": "2026-05-05T10:30:00-03:00"
}
```

Vantagens:

- Consumer não precisa chamar API adicional;
- Menor acoplamento;
- Melhor para reprocessamento;
- Melhor para data lake/auditoria;
- Preserva melhor o estado do momento do evento.

Desvantagens:

- Payload maior;
- Risco de expor dados sensíveis;
- Mudanças de schema precisam de cuidado;
- Pode duplicar informações.

## 20.2 Evento magro

O evento carrega só identificadores.

```json
{
  "eventType": "CompraAutorizada",
  "compraId": "123"
}
```

O consumer busca detalhes em uma API.

Vantagens:

- Payload menor;
- Menos duplicação de dados;
- Menos exposição de dados sensíveis.

Desvantagens:

- Consumer fica acoplado à API;
- Reprocessamento pode trazer estado atual, não estado do momento do evento;
- A API pode estar fora;
- Pode aumentar latência e carga;
- Pode criar efeito cascata em incidentes.

## 20.3 Regra prática

Para evento de integração, geralmente é melhor carregar dados suficientes para o consumidor trabalhar sem depender do produtor.

Para dados muito sensíveis, pesados ou voláteis, use evento mais enxuto e controle acesso via API.

---

# 21. Schema e contrato de eventos

Mensagens assíncronas precisam de contrato.

Exemplo de contrato:

```json
{
  "eventId": "string",
  "eventType": "CompraAutorizada",
  "eventVersion": 1,
  "occurredAt": "datetime",
  "producer": "servico-autorizador",
  "data": {
    "compraId": "string",
    "clienteId": "string",
    "cartaoId": "string",
    "valor": "decimal",
    "moeda": "string"
  }
}
```

Campos recomendados:

```text
eventId
eventType
eventVersion
correlationId
causationId
occurredAt
publishedAt
producer
schemaVersion
tenantId, se aplicável
payload/data
```

## 21.1 eventId

Identificador único do evento.

Usado para:

- Idempotência;
- Rastreabilidade;
- Deduplicação;
- Auditoria.

## 21.2 correlationId

Identifica a jornada completa.

Exemplo:

```text
Solicitação de cartão
   ├── ClientePreCadastrado
   ├── DocumentoEnviado
   ├── BiometriaValidada
   ├── PropostaCriada
   ├── CartaoEmitido
   └── CartaoEntregue
```

Todos podem compartilhar o mesmo `correlationId`.

## 21.3 causationId

Indica qual evento causou outro evento.

Exemplo:

```text
Evento A: PagamentoConfirmado
causou
Evento B: NotaFiscalGerada
```

## 21.4 eventVersion

Permite evoluir contrato.

```json
{
  "eventType": "CompraAutorizada",
  "eventVersion": 2
}
```

Boas práticas:

- Não remover campos usados;
- Não mudar significado de campo existente;
- Preferir adicionar campos opcionais;
- Versionar mudanças incompatíveis;
- Validar contrato antes de publicar;
- Ter testes de contrato entre produtores e consumidores.

---

# 22. Formatos de serialização

## 22.1 JSON

Vantagens:

- Fácil de ler;
- Simples de debugar;
- Muito usado em APIs;
- Bom para começar.

Desvantagens:

- Mais verboso;
- Tipagem mais fraca;
- Contrato pode ficar informal.

## 22.2 Avro

Vantagens:

- Muito usado com Kafka;
- Bom suporte a schema evolution;
- Binário e eficiente;
- Integra bem com Schema Registry.

Desvantagens:

- Menos legível diretamente;
- Exige mais infraestrutura;
- Requer maior maturidade do time.

## 22.3 Protobuf

Vantagens:

- Compacto;
- Forte contrato;
- Muito usado em sistemas de alta performance.

Desvantagens:

- Evolução de schema exige disciplina;
- Debug menos direto que JSON;
- Requer tooling.

## 22.4 Regra prática

Para times iniciando: JSON com contrato bem definido pode ser suficiente.

Para escala maior e governança forte: Avro ou Protobuf com Schema Registry costuma ser melhor.

---

# 23. Outbox Pattern

Um dos problemas mais importantes:

```text
Serviço grava no banco
Serviço publica no Kafka
```

E se gravar no banco com sucesso, mas falhar ao publicar no Kafka?

Exemplo:

```text
1. Atualiza status da proposta para APROVADA
2. Falha antes de publicar PropostaAprovada
```

O banco diz que aprovou, mas ninguém fica sabendo.

O Outbox Pattern resolve isso.

Fluxo:

```text
1. Serviço inicia transação no banco
2. Atualiza regra de negócio
3. Grava evento em tabela outbox
4. Commit
5. Processo separado lê outbox
6. Publica no Kafka
7. Marca evento como publicado
```

Exemplo:

```text
Tabela proposta
   id = 123
   status = APROVADA

Tabela outbox
   event_id = evt-999
   event_type = PropostaAprovada
   payload = {...}
   published = false
```

Depois:

```text
Outbox Publisher lê published=false
Publica no Kafka
Marca published=true
```

Benefício:

> Mudança de estado e registro do evento ficam na mesma transação do banco.

---

# 24. Inbox Pattern

O Inbox Pattern é o equivalente do lado consumidor.

Ele evita processar o mesmo evento duas vezes.

Fluxo:

```text
1. Consumer recebe evento
2. Verifica se eventId já está na inbox
3. Se já existe, ignora
4. Se não existe, processa
5. Grava eventId na inbox
6. Commit
```

Muito útil para consumidores críticos.

---

# 25. Sagas

Sagas são usadas para processos distribuídos com várias etapas, onde não existe uma única transação ACID envolvendo todos os sistemas.

Exemplo: solicitação de cartão.

```text
1. Cliente solicita cartão
2. Valida cadastro
3. Valida biometria
4. Consulta antifraude
5. Cria proposta
6. Emite cartão
7. Notifica cliente
```

Cada etapa pode publicar eventos:

```text
ClientePreCadastrado
DocumentoValidado
BiometriaAprovada
PropostaAprovada
CartaoEmitido
ClienteNotificado
```

Se algo falhar, uma ação compensatória pode ser executada:

```text
PropostaReprovada
CadastroBloqueado
EmissaoCancelada
```

## 25.1 Saga coreografada

Cada serviço reage a eventos.

```text
Cadastro publica ClienteCadastrado
Biometria consome e publica BiometriaAprovada
Proposta consome e publica PropostaCriada
Cartão consome e publica CartaoEmitido
```

Vantagem:

- Menos centralização;
- Alto desacoplamento.

Desvantagem:

- Fluxo fica espalhado;
- Difícil visualizar;
- Difícil governar em processos muito complexos.

## 25.2 Saga orquestrada

Existe um orquestrador coordenando o processo.

```text
Orquestrador
   ├── manda validar cadastro
   ├── manda validar biometria
   ├── manda criar proposta
   ├── manda emitir cartão
   └── manda notificar cliente
```

Vantagem:

- Fluxo centralizado;
- Mais fácil auditar;
- Melhor para processos de negócio complexos.

Desvantagem:

- Orquestrador pode virar ponto de acoplamento;
- Requer cuidado para não virar “monolito de fluxo”.

---

# 26. CQRS

CQRS significa separar escrita e leitura.

Exemplo:

```text
Comando: SolicitarCartao
Banco transacional: grava proposta
Evento: PropostaCriada
Consumer: atualiza visão de consulta
```

Arquitetura:

```text
Sistema transacional
   └── publica eventos
          └── consumidores atualizam projeções de leitura
```

Projeções:

```text
Tela do app
Consulta do gerente
Dashboard operacional
CRM
Data lake
```

Vantagem:

- Escrita otimizada para consistência;
- Leitura otimizada para consulta;
- Escala independente;
- Permite múltiplas visões do mesmo dado.

---

# 27. Event Sourcing

Event Sourcing é quando o estado do sistema é derivado dos eventos.

Em vez de armazenar apenas:

```text
Cartão status = BLOQUEADO
```

Você armazena:

```text
CartaoSolicitado
CartaoEmitido
CartaoAtivado
CartaoBloqueado
```

O estado atual é reconstruído a partir da sequência.

Vantagens:

- Auditoria completa;
- Replay;
- Histórico fiel;
- Recriação de estados passados.

Desvantagens:

- Mais complexo;
- Exige versionamento forte;
- Consultas podem exigir projeções;
- Não é necessário para todo sistema.

Kafka pode ajudar em arquiteturas baseadas em eventos, mas Event Sourcing é um padrão arquitetural maior que apenas “usar Kafka”.

---

# 28. Stream Processing

Stream processing é processar eventos em fluxo contínuo.

Exemplos:

```text
Detectar fraude em tempo real
Calcular gasto por categoria
Atualizar ranking de transações
Gerar alertas de comportamento suspeito
Calcular saldo operacional
Consolidar eventos por janela de tempo
```

Exemplo conceitual:

```text
Topic: transacoes
   ↓
Stream processor agrupa por cliente e janela de 5 minutos
   ↓
Topic: alertas.fraude
```

Kafka possui recursos e APIs para processamento de streams, como Kafka Streams, além de integração com ferramentas como:

- Apache Flink;
- Spark Structured Streaming;
- ksqlDB;
- Kafka Streams;
- Apache Beam.

---

# 29. Kafka Connect

Kafka Connect é usado para integrar Kafka com sistemas externos.

Exemplos:

```text
PostgreSQL → Kafka
Oracle → Kafka
Kafka → Elasticsearch
Kafka → S3/Data Lake
Kafka → BigQuery
Kafka → MongoDB
Kafka → JDBC
```

Uso típico:

```text
Banco transacional → CDC → Kafka → Data Lake
```

Kafka Connect ajuda a padronizar integrações usando conectores reutilizáveis.

---

# 30. CDC com Kafka

CDC significa **Change Data Capture**.

CDC captura mudanças no banco e publica como eventos.

Exemplo:

```text
Tabela proposta alterada
   ↓
CDC captura
   ↓
Kafka topic: db.proposta
   ↓
Consumidores atualizam CRM, BI, auditoria
```

Ferramentas comuns:

```text
Debezium
Kafka Connect JDBC
Conectores nativos de cloud
```

CDC é útil quando sistemas legados não publicam eventos diretamente.

Mas cuidado:

> Evento de CDC não é necessariamente evento de negócio.

Exemplo de CDC:

```text
linha da tabela proposta mudou
```

Evento de negócio:

```text
PropostaAprovada
```

Evento de negócio é mais expressivo.

---

# 31. Arquitetura exemplo com Kafka

Exemplo para uma compra autorizada:

```text
[App / POS / Autorizador]
          │
          ▼
[Serviço de Autorização]
          │
          ├── grava autorização no banco
          ├── grava evento na outbox
          │
          ▼
[Outbox Publisher]
          │
          ▼
Kafka topic: transacoes.autorizadas
          │
          ├── Consumer Notificação
          ├── Consumer CRM
          ├── Consumer Antifraude
          ├── Consumer Histórico App
          ├── Consumer Data Lake
          └── Consumer Conciliação
```

Evento:

```json
{
  "eventId": "evt-20260505-0001",
  "eventType": "TransacaoAutorizada",
  "eventVersion": 1,
  "correlationId": "corr-abc",
  "occurredAt": "2026-05-05T10:30:00-03:00",
  "producer": "servico-autorizacao",
  "data": {
    "transacaoId": "tx-123",
    "clienteId": "cli-456",
    "cartaoId": "card-789",
    "valor": 150.75,
    "moeda": "BRL",
    "status": "AUTORIZADA"
  }
}
```

Consumidores:

```text
Notificação:
  envia push ao cliente

CRM:
  grava linha do tempo

Histórico:
  atualiza extrato no app

Antifraude:
  alimenta modelo de risco

Data Lake:
  armazena evento bruto

Conciliação:
  compara autorização com liquidação
```

---

# 32. Quando usar Kafka

Kafka é muito bom quando você precisa de:

```text
Alto volume de eventos
Múltiplos consumidores independentes
Reprocessamento
Histórico de eventos
Streaming em tempo real
Integração entre microsserviços
Auditoria técnica
Data pipeline
Processamento distribuído
Baixo acoplamento
Escala horizontal
```

Exemplos:

```text
Eventos de transação
Eventos de login
Eventos de antifraude
Eventos de dispositivos
Eventos de cartões
Eventos de onboarding
Eventos de CRM
Eventos de notificação
Eventos para data lake
```

---

# 33. Quando não usar Kafka

Kafka pode ser exagero quando:

```text
Você só precisa de uma fila simples
O volume é baixo
Não precisa reter eventos
Não precisa replay
A equipe não tem maturidade operacional
A ordem global é obrigatória
O fluxo é estritamente request/response
O processamento precisa ser imediatamente transacional com resposta síncrona
```

Exemplo: enviar uma única tarefa simples de fundo pode ser mais fácil com RabbitMQ, SQS ou uma fila gerenciada.

Kafka exige disciplina em:

```text
particionamento
schema
observabilidade
segurança
retenção
consumidores
retries
DLQ
idempotência
governança de tópicos
```

---

# 34. Kafka vs RabbitMQ

## 34.1 Kafka

Melhor para:

```text
Event streaming
Alto throughput
Reprocessamento
Eventos retidos
Múltiplos consumidores independentes
Data pipelines
Logs distribuídos
Processamento em tempo real
```

Modelo mental:

```text
Log de eventos distribuído
```

## 34.2 RabbitMQ

Melhor para:

```text
Filas de trabalho
Roteamento flexível
Baixa latência para tarefas
RPC assíncrono
Work queues
Mensagens que normalmente somem após consumo
```

Modelo mental:

```text
Broker de mensagens com filas e exchanges
```

## 34.3 Comparação simples

| Critério                             | Kafka                      | RabbitMQ                     |
| ------------------------------------ | -------------------------- | ---------------------------- |
| Modelo principal                     | Event streaming/log        | Message broker/fila          |
| Retenção                             | Forte, configurável        | Normalmente remove após ack  |
| Replay                               | Natural                    | Não é o foco                 |
| Throughput                           | Muito alto                 | Alto, mas depende do caso    |
| Roteamento                           | Menos flexível             | Muito flexível               |
| Ordem                                | Por partição               | Por fila, com ressalvas      |
| Múltiplos consumidores independentes | Excelente                  | Possível via exchanges/filas |
| Data pipeline                        | Excelente                  | Não é o foco principal       |
| Tarefas pontuais                     | Pode, mas nem sempre ideal | Muito bom                    |

---

# 35. Eventual consistency

Arquiteturas assíncronas geralmente trabalham com **consistência eventual**.

Significa:

```text
O dado não fica consistente em todos os sistemas imediatamente,
mas ficará consistente depois que os eventos forem processados.
```

Exemplo:

```text
Cliente faz compra
Autorização aprovada imediatamente
Histórico no app atualiza segundos depois
CRM atualiza depois
BI atualiza depois
```

Isso precisa ser aceito pelo negócio.

Perguntas importantes:

```text
Quanto atraso é aceitável?
5 segundos?
1 minuto?
1 hora?
```

Para algumas funcionalidades, atraso é aceitável.

Para outras, não.

Exemplo:

```text
Autorização de compra → precisa ser síncrona/crítica
Envio para BI → pode ser assíncrono
Registro no CRM → pode ser assíncrono, mas precisa ser garantido
Push ao cliente → pode atrasar alguns segundos
```

---

# 36. Desenho de tópicos

Um dos maiores desafios em Kafka é nomear e modelar tópicos.

## 36.1 Estratégia por domínio

```text
cartoes.eventos
clientes.eventos
transacoes.eventos
pagamentos.eventos
notificacoes.comandos
```

## 36.2 Estratégia por evento

```text
cartao-bloqueado
cartao-desbloqueado
compra-autorizada
compra-negada
```

## 36.3 Estratégia por domínio + tipo

```text
brbcard.cartoes.events.v1
brbcard.transacoes.events.v1
brbcard.notificacoes.commands.v1
```

Um bom padrão:

```text
<empresa>.<dominio>.<tipo>.<versao>
```

Exemplo:

```text
brbcard.cartoes.events.v1
brbcard.transacoes.events.v1
brbcard.clientes.events.v1
brbcard.notificacoes.commands.v1
```

Tipos comuns:

```text
events
commands
state
retry
dlq
```

---

# 37. Granularidade de tópicos

## 37.1 Poucos tópicos grandes

Exemplo:

```text
cartoes.eventos
```

Dentro dele:

```text
CartaoSolicitado
CartaoEmitido
CartaoBloqueado
CartaoDesbloqueado
CartaoCancelado
```

Vantagens:

- Menos tópicos;
- Mais fácil administrar;
- Consumidores podem ler eventos do domínio.

Desvantagens:

- Consumidor precisa filtrar;
- Contratos podem ficar variados;
- Mais risco de topic “genérico demais”.

## 37.2 Muitos tópicos específicos

Exemplo:

```text
cartao.solicitado
cartao.emitido
cartao.bloqueado
cartao.cancelado
```

Vantagens:

- Consumidores assinam só o que precisam;
- Contrato mais específico;
- Menos filtro.

Desvantagens:

- Explosão de tópicos;
- Mais governança;
- Mais manutenção.

## 37.3 Regra prática

Para domínios de negócio, um tópico por agregado/domínio costuma ser razoável:

```text
cartoes.events
transacoes.events
clientes.events
propostas.events
```

Mas eventos críticos e de alto volume podem merecer tópicos próprios:

```text
transacoes.autorizadas
transacoes.negadas
```

---

# 38. Chave de particionamento

A escolha da key define distribuição e ordem.

Exemplos:

```text
Evento de cartão → key = cartaoId
Evento de cliente → key = clienteId
Evento de conta → key = contaId
Evento de proposta → key = propostaId
Evento de transação → key = cartaoId ou contaId
```

Se escolher mal, você pode ter:

```text
perda de ordem
hot partition
baixa paralelização
consumidores ociosos
```

## 38.1 Hot partition

Acontece quando uma chave concentra eventos demais.

Exemplo ruim:

```text
key = "BRBCARD"
```

Todos os eventos vão para a mesma partição.

Melhor:

```text
key = clienteId
key = cartaoId
key = contaId
```

---

# 39. Segurança

Em Kafka, segurança envolve:

```text
Autenticação
Autorização
Criptografia em trânsito
Controle de ACL
Mascaramento de dados sensíveis
Criptografia de payload, quando necessário
Auditoria de acesso
Segregação por ambiente
```

Boas práticas:

```text
Não publicar CPF puro se não for necessário
Não publicar PAN completo de cartão
Não publicar CVV
Não publicar senha/token
Evitar dados sensíveis em tópico de amplo consumo
Usar tokenização/mascaramento
Controlar ACL por tópico
Separar produção/homologação/desenvolvimento
```

Exemplo de payload melhor:

```json
{
  "clienteId": "cli-456",
  "documentoHash": "hash-do-cpf",
  "cartaoId": "card-789",
  "ultimos4Digitos": "1234"
}
```

---

# 40. Observabilidade

Arquitetura assíncrona sem observabilidade é perigosa.

Você precisa monitorar:

```text
consumer lag
taxa de produção
taxa de consumo
erros por consumer
mensagens em retry
mensagens em DLQ
tempo médio de processamento
idade da mensagem mais antiga não processada
rebalanceamentos
throughput por tópico
tamanho dos tópicos
uso de disco
replicação fora de sincronia
```

Logs precisam conter:

```text
eventId
correlationId
topic
partition
offset
consumerGroup
eventType
tentativa
erro
tempo de processamento
```

Exemplo de log útil:

```json
{
  "level": "ERROR",
  "message": "Erro ao processar evento",
  "eventId": "evt-123",
  "correlationId": "corr-456",
  "topic": "transacoes.events",
  "partition": 2,
  "offset": 98123,
  "consumerGroup": "crm-consumer",
  "error": "Timeout ao chamar CRM"
}
```

---

# 41. Governança de eventos

Quanto mais Kafka cresce, mais governança precisa.

Perguntas importantes:

```text
Quem é dono do tópico?
Quem pode publicar?
Quem pode consumir?
Qual é o contrato?
Qual é a retenção?
Qual é a criticidade?
Existe DLQ?
Existe retry?
Existe schema?
Existe documentação?
Existe política de versionamento?
Existe mascaramento de dados?
```

Um catálogo de eventos ajuda muito.

Exemplo:

```text
Evento: CartaoBloqueado
Domínio: Cartões
Produtor: servico-cartoes
Consumidores: crm, notificacao, app-historico, data-lake
Retenção: 30 dias
Key: cartaoId
Schema: cartao-bloqueado-v1
SLA de consumo: até 1 minuto
DLQ: cartoes.dlq
```

---

# 42. Erros comuns

## 42.1 Usar Kafka como banco de dados principal sem entender as consequências

Kafka armazena eventos, mas não substitui automaticamente um banco transacional.

## 42.2 Não definir key

Sem key adequada, você perde controle de ordem por entidade.

## 42.3 Achar que Kafka garante ordem global

Kafka garante ordem por partição, não por tópico inteiro.

## 42.4 Não implementar idempotência

Mensagens podem ser reprocessadas.

Consumers precisam estar preparados.

## 42.5 Fazer commit antes de processar

Pode causar perda lógica de mensagem.

## 42.6 Payload sem versionamento

Qualquer mudança quebra consumidores.

## 42.7 DLQ sem processo de tratamento

DLQ precisa de dono, alerta e rotina.

## 42.8 Retenção mal configurada

Retenção curta demais impede replay.

Retenção longa demais pode estourar disco ou custo.

## 42.9 Número ruim de partições

Poucas partições limitam paralelismo.

Partições demais aumentam custo operacional.

## 42.10 Colocar dados sensíveis demais no evento

Kafka distribui dados para múltiplos consumidores.

Segurança precisa vir desde o desenho.

---

# 43. Exemplo completo: transferência de limite

## 43.1 Fluxo síncrono principal

```text
Cliente solicita transferência de limite
API valida elegibilidade
API valida cartão origem
API valida cartão destino
API valida valor
API executa transferência
API responde sucesso ao cliente
```

## 43.2 Eventos publicados

```text
LimiteTransferido
HistoricoSolicitacaoCriado
EventoCRMRegistrado
NotificacaoTransferenciaEnviada
```

Ou apenas o evento principal:

```text
LimiteTransferido
```

E os consumidores fazem o resto:

```text
LimiteTransferido
   ├── Consumer Histórico
   ├── Consumer CRM
   ├── Consumer Notificação
   ├── Consumer Auditoria
   └── Consumer Data Lake
```

## 43.3 Evento

```json
{
  "eventId": "evt-789",
  "eventType": "LimiteTransferido",
  "eventVersion": 1,
  "correlationId": "corr-123",
  "occurredAt": "2026-05-05T14:22:00-03:00",
  "producer": "servico-limites",
  "data": {
    "clienteId": "cli-001",
    "cartaoOrigemId": "card-001",
    "cartaoDestinoId": "card-002",
    "valorTransferido": 500.0,
    "moeda": "BRL"
  }
}
```

## 43.4 Consumidor CRM

```text
1. Lê LimiteTransferido
2. Verifica se eventId já foi processado
3. Registra linha do tempo no CRM
4. Marca eventId como processado
5. Commita offset
```

## 43.5 Consumidor Notificação

```text
1. Lê LimiteTransferido
2. Monta mensagem
3. Envia push/SMS
4. Registra processamento
5. Commita offset
```

---

# 44. Arquitetura recomendada para producer

```text
Controller/API
   ↓
Application Service
   ↓
Domain Service
   ↓
Repository grava banco
   ↓
Outbox grava evento
   ↓
Commit transacional
   ↓
Outbox Publisher publica no Kafka
```

Exemplo:

```text
POST /cartoes/{id}/bloqueio

1. Validar solicitação
2. Bloquear cartão no banco
3. Gravar CartaoBloqueado na outbox
4. Responder sucesso
5. Publicador assíncrono envia CartaoBloqueado ao Kafka
```

---

# 45. Arquitetura recomendada para consumer

```text
Kafka Consumer
   ↓
Validação de schema
   ↓
Validação de idempotência
   ↓
Regra de negócio
   ↓
Persistência/integração
   ↓
Registro de processamento
   ↓
Commit offset
```

Com tratamento de erro:

```text
Erro transitório → retry
Erro permanente → DLQ
Erro desconhecido → retry limitado + DLQ
```

Pseudo código:

```text
ao receber mensagem:

  extrair eventId, eventType, correlationId

  validar schema

  iniciar transação

    se eventId já foi processado:
        commit transação
        commit offset
        retornar

    processar regra de negócio

    registrar eventId como processado

  commit transação

  commit offset

em caso de erro transitório:
  enviar para retry topic

em caso de erro permanente:
  enviar para DLQ

em caso de erro inesperado:
  aplicar retry com limite
```

---

# 46. Request/response com Kafka

Kafka não é naturalmente request/response como HTTP.

Mas dá para implementar:

```text
servico-a.requests
servico-a.responses
correlationId
timeout
```

Exemplo:

```text
Serviço A publica comando ValidarCliente
Serviço B consome
Serviço B publica ClienteValidado
Serviço A espera resposta pelo correlationId
```

Mas cuidado: se o fluxo precisa de resposta imediata ao usuário, HTTP/gRPC pode ser mais simples.

Use Kafka para request/response apenas quando fizer sentido, como:

```text
processamento demorado
baixo acoplamento
alto volume
necessidade de auditoria/replay
```

---

# 47. Mensageria e transações distribuídas

Em sistemas distribuídos, evitar transação global costuma ser melhor.

Em vez de:

```text
transação única entre banco A, banco B, banco C e Kafka
```

Use:

```text
transações locais
eventos
outbox
saga
idempotência
compensação
```

Exemplo:

```text
Serviço de proposta aprova proposta localmente
Publica PropostaAprovada
Serviço de cartão tenta emitir cartão
Se falhar, publica EmissaoCartaoFalhou
Serviço de proposta compensa ou muda status
```

---

# 48. Tempo de evento vs tempo de processamento

Em streaming, existem dois tempos.

## 48.1 Tempo de evento

Quando o fato aconteceu.

```text
Compra ocorreu às 10:00
```

## 48.2 Tempo de processamento

Quando o sistema processou.

```text
Consumer processou às 10:05
```

Isso importa para relatórios e janelas.

Exemplo:

```text
Calcular total de compras entre 10:00 e 10:05
```

Você deve usar o tempo em que a compra ocorreu, não necessariamente o tempo em que o consumer leu.

---

# 49. Mensagens fora de ordem

Mesmo com Kafka, mensagens podem parecer fora de ordem quando:

```text
eventos usam keys diferentes
há múltiplas partições
há retry
há DLQ e reprocessamento
há producers diferentes
há relógios diferentes
```

Estratégias:

```text
usar key correta
usar versionamento por entidade
usar sequence number
validar estado atual antes de aplicar
tornar consumer tolerante a eventos atrasados
```

Exemplo:

```json
{
  "cartaoId": "card-123",
  "eventType": "CartaoBloqueado",
  "sequence": 7
}
```

Se chegar um evento com `sequence=6` depois do `sequence=7`, o consumer sabe que é antigo.

---

# 50. Como decidir entre síncrono e assíncrono

Perguntas úteis:

## 50.1 O usuário precisa da resposta agora?

Se sim, talvez síncrono.

```text
Login
Autorização de compra
Validação de senha
Consulta de saldo em tela
```

## 50.2 É efeito colateral?

Se sim, pode ser assíncrono.

```text
Enviar e-mail
Registrar no CRM
Atualizar BI
Gerar notificação
Alimentar antifraude
```

## 50.3 Pode atrasar alguns segundos?

Se sim, assíncrono.

## 50.4 Outro sistema fora do ar deve impedir o fluxo principal?

Se não, assíncrono.

## 50.5 Precisa de rastreabilidade e replay?

Se sim, Kafka é forte candidato.

Exemplo:

```text
Cliente redefine senha
```

Síncrono:

```text
validar CPF
validar token/biometria
alterar senha
responder sucesso
```

Assíncrono:

```text
enviar SMS de aviso
enviar e-mail de aviso
registrar evento no CRM
alimentar auditoria
atualizar data lake
```

Evento:

```text
SenhaRedefinida
```

Consumidores:

```text
notificacao-sms
notificacao-email
crm
auditoria
data-lake
```

---

# 51. Checklist de desenho de solução Kafka

Antes de criar um tópico/evento, responda:

```text
1. Qual problema de negócio esse evento resolve?
2. Quem é o produtor?
3. Quem são os consumidores?
4. O evento é fato ocorrido ou comando?
5. Qual será o nome do tópico?
6. Qual será a key?
7. Quantas partições?
8. Qual fator de replicação?
9. Qual retenção?
10. O tópico terá compactação?
11. Qual é o schema?
12. Qual é a versão inicial?
13. Quais campos são obrigatórios?
14. Há dados sensíveis?
15. Qual política de retry?
16. Qual DLQ?
17. Qual SLA de consumo?
18. Como medir lag?
19. Como reprocessar?
20. Como garantir idempotência?
21. Como lidar com duplicidade?
22. Como lidar com mensagem fora de ordem?
23. Quem é dono operacional?
24. Quem pode publicar?
25. Quem pode consumir?
```

---

# 52. Modelo recomendado de evento

```json
{
  "metadata": {
    "eventId": "evt-uuid",
    "eventType": "CartaoBloqueado",
    "eventVersion": 1,
    "correlationId": "corr-uuid",
    "causationId": "evt-anterior",
    "producer": "servico-cartoes",
    "occurredAt": "2026-05-05T10:30:00-03:00",
    "publishedAt": "2026-05-05T10:30:02-03:00"
  },
  "data": {
    "cartaoId": "card-123",
    "clienteId": "cli-456",
    "motivo": "SUSPEITA_FRAUDE",
    "statusAnterior": "ATIVO",
    "statusAtual": "BLOQUEADO"
  }
}
```

Headers úteis:

```text
eventId
eventType
eventVersion
correlationId
producer
contentType
schemaId
```

---

# 53. Tópicos exemplo para domínio de cartões

```text
brbcard.cartoes.events.v1
brbcard.cartoes.commands.v1
brbcard.cartoes.retry.1m
brbcard.cartoes.retry.5m
brbcard.cartoes.dlq
```

Eventos possíveis:

```text
CartaoSolicitado
CartaoEmitido
CartaoAtivado
CartaoBloqueado
CartaoDesbloqueado
CartaoCancelado
SegundaViaSolicitada
LimiteAlterado
LimiteTransferido
```

Commands possíveis:

```text
EmitirCartao
BloquearCartao
DesbloquearCartao
EnviarNotificacaoCartao
RegistrarEventoCRM
```

---

# 54. Fluxo com retry e DLQ

```text
Topic principal:
  brbcard.cartoes.events.v1

Consumer CRM:
  lê CartaoBloqueado

Se sucesso:
  commit offset

Se erro de timeout:
  publica em brbcard.cartoes.retry.1m

Se falhar de novo:
  publica em brbcard.cartoes.retry.5m

Se falhar várias vezes:
  publica em brbcard.cartoes.dlq
  gera alerta
```

Mensagem na DLQ:

```json
{
  "metadata": {
    "eventId": "evt-123",
    "eventType": "CartaoBloqueado",
    "correlationId": "corr-456"
  },
  "failure": {
    "consumer": "crm-consumer",
    "reason": "Timeout ao integrar com CRM",
    "attempts": 5,
    "failedAt": "2026-05-05T11:00:00-03:00"
  },
  "originalPayload": {
    "cartaoId": "card-123",
    "statusAtual": "BLOQUEADO"
  }
}
```

---

# 55. Como testar arquitetura assíncrona

Testes importantes:

```text
Teste de contrato do evento
Teste de producer
Teste de consumer
Teste de idempotência
Teste de retry
Teste de DLQ
Teste de reprocessamento
Teste de duplicidade
Teste de evento fora de ordem
Teste de schema antigo
Teste de consumer lag
Teste de queda do broker
Teste de indisponibilidade do sistema externo
```

Exemplo de teste de idempotência:

```gherkin
DADO QUE o evento LimiteTransferido já foi processado
QUANDO o consumer receber o mesmo eventId novamente
ENTÃO o sistema deve ignorar o reprocessamento
E não deve duplicar o registro no CRM
```

---

# 56. Resumo mental

Pense em Kafka assim:

```text
Kafka é um log distribuído de eventos.
Produtores escrevem fatos.
Consumidores leem no seu próprio ritmo.
Tópicos organizam eventos.
Partições dão escala e ordem por chave.
Offsets controlam progresso.
Consumer groups permitem múltiplas aplicações independentes.
Retenção permite replay.
Replicação dá resiliência.
Idempotência protege contra duplicidade.
DLQ protege contra mensagens problemáticas.
Outbox protege contra inconsistência entre banco e evento.
```

---

# 57. Frases-chave

A grande ideia da mensageria assíncrona é:

> O sistema que produz um fato não precisa conhecer todos os sistemas interessados nesse fato.

A grande responsabilidade é:

> Como agora o processamento é distribuído e eventual, você precisa desenhar bem idempotência, rastreabilidade, retry, DLQ, contrato e observabilidade.

Kafka é extremamente poderoso, mas ele não resolve sozinho a arquitetura.

Ele entrega a base técnica para eventos distribuídos.

A qualidade da solução vem do desenho dos eventos, das garantias de processamento, da governança e da maturidade operacional.

---

# 58. Referências para aprofundamento

Materiais úteis para estudo:

- Apache Kafka Documentation: https://kafka.apache.org/documentation/
- Apache Kafka Introduction: https://kafka.apache.org/intro
- Confluent Kafka Consumer Design: https://docs.confluent.io/kafka/design/consumer-design.html
- Confluent Delivery Semantics: https://docs.confluent.io/kafka/design/delivery-semantics.html
- Kafka Producer API: https://kafka.apache.org/41/javadoc/org/apache/kafka/clients/producer/KafkaProducer.html
- Enterprise Integration Patterns: https://www.enterpriseintegrationpatterns.com/
- Debezium Documentation: https://debezium.io/documentation/

---

## Fim

Este material foi organizado para estudo progressivo: comece pelos conceitos fundamentais, depois avance para Kafka, padrões de resiliência, modelagem de eventos, governança e exemplos práticos.
