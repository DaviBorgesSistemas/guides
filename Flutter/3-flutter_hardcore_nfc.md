<a id="flutter-hardcore-nfc-guia-de-estudo-e-implementacao"></a>
# 📱 Flutter Hardcore + NFC — Guia de Estudo e Implementação

Este arquivo consolida o guia original de Flutter Hardcore + NFC com um complemento mais prático de implementação, incluindo níveis, estrutura de projeto, pacotes, exemplos de código e checklist de estudo.


<a id="indice"></a>

## Índice Ancorado

<details open>
<summary>Ver seções do guia</summary>

- [📱 Flutter Hardcore + NFC — Guia Unificado](#flutter-hardcore-nfc-guia-unificado)
  - [🧭 Visão Geral](#visao-geral)
  - [🎯 Estratégia Geral](#estrategia-geral)
- [🧰 Recursos Além do NFC que Você Pode Utilizar](#recursos-alem-do-nfc-que-voce-pode-utilizar)
  - [🔵 Bluetooth BLE](#bluetooth-ble)
  - [🔌 ESP32](#esp32)
  - [🧾 Impressora Térmica](#impressora-termica)
  - [🔌 Platform Channels](#platform-channels)
  - [🧵 Isolates](#isolates)
  - [💾 Hive](#hive)
  - [☁️ Firebase ou Supabase](#firebase-ou-supabase)
- [🧭 Estratégia de Uso dos Recursos Complementares](#estrategia-de-uso-dos-recursos-complementares)
- [🧪 Ideias de Projetos Combinando os Recursos](#ideias-de-projetos-combinando-os-recursos)
  - [🟢 Projeto 1 — Leitor NFC com Histórico Local](#projeto-1-leitor-nfc-com-historico-local)
  - [🟡 Projeto 2 — Controle de Presença com Backend](#projeto-2-controle-de-presenca-com-backend)
  - [🟡 Projeto 3 — App Flutter + ESP32 via BLE](#projeto-3-app-flutter-esp32-via-ble)
  - [🔴 Projeto 4 — NFC + Impressora Térmica](#projeto-4-nfc-impressora-termica)
  - [🔴 Projeto 5 — Sistema de Automação Física](#projeto-5-sistema-de-automacao-fisica)
- [🧱 Arquitetura Sugerida para Suportar Todos os Recursos](#arquitetura-sugerida-para-suportar-todos-os-recursos)
  - [Responsabilidade por módulo](#responsabilidade-por-modulo)
- [✅ Checklist de Evolução](#checklist-de-evolucao)
  - [Base Flutter](#base-flutter)
  - [NFC](#nfc)
  - [Bluetooth BLE](#bluetooth-ble-2)
  - [Impressora Térmica](#impressora-termica-2)
  - [Backend e Persistência](#backend-e-persistencia)
  - [Avançado](#avancado)
- [⚠️ Cuidados Importantes ao Usar Esses Recursos](#cuidados-importantes-ao-usar-esses-recursos)
- [🧠 Conceitos Principais](#conceitos-principais)
  - [🔌 Platform Channels](#platform-channels-2)
  - [📲 NFC](#nfc-2)
  - [🔵 Bluetooth BLE](#bluetooth-ble-3)
  - [🧾 Impressora Térmica](#impressora-termica-3)
  - [🧵 Isolates](#isolates-2)
- [🧱 Arquitetura Recomendada](#arquitetura-recomendada)
  - [Clean Architecture](#clean-architecture)
  - [Separação de responsabilidades](#separacao-de-responsabilidades)
- [📡 Código Base Simplificado](#codigo-base-simplificado)
  - [Bluetooth Scan](#bluetooth-scan)
  - [NFC](#nfc-3)
  - [Platform Channel](#platform-channel)
- [🟢 Nível 1 — Fundamentos](#nivel-1-fundamentos)
  - [🎯 Objetivo](#objetivo)
  - [Estude e pratique](#estude-e-pratique)
  - [Resultado esperado](#resultado-esperado)
- [🟢 Nível 2 — NFC Playground](#nivel-2-nfc-playground)
  - [🎯 Objetivo](#objetivo-2)
  - [📦 Projeto](#projeto)
  - [⚙️ Funcionalidades](#funcionalidades)
  - [🧩 Uso dos 5 cartões NFC na fase inicial](#uso-dos-5-cartoes-nfc-na-fase-inicial)
  - [Resultado esperado](#resultado-esperado-2)
- [🧠 Nível 3 — Tags Inteligentes: NFC Actions](#nivel-3-tags-inteligentes-nfc-actions)
  - [🎯 Objetivo](#objetivo-3)
  - [💡 Ideia central](#ideia-central)
  - [Exemplo de payload](#exemplo-de-payload)
  - [⚙️ Funcionalidades](#funcionalidades-2)
  - [📌 Casos de uso](#casos-de-uso)
  - [Resultado esperado](#resultado-esperado-3)
- [⚙️ Nível 4 — Automação: NFC Flow Builder](#nivel-4-automacao-nfc-flow-builder)
  - [🎯 Objetivo](#objetivo-4)
  - [📦 Projeto](#projeto-2)
  - [🏗️ Estrutura](#estrutura)
  - [🔄 Exemplo de fluxo](#exemplo-de-fluxo)
  - [📚 Aprendizados](#aprendizados)
- [🚀 Nível 5 — Integração Física com Sistemas Reais](#nivel-5-integracao-fisica-com-sistemas-reais)
  - [📦 Projeto sugerido](#projeto-sugerido)
  - [⚙️ Funcionamento](#funcionamento)
  - [📲 Ao escanear](#ao-escanear)
  - [🔧 Evoluções possíveis](#evolucoes-possiveis)
- [🧬 Nível 6 — Identidade Digital e Produto](#nivel-6-identidade-digital-e-produto)
  - [🎯 Objetivo](#objetivo-5)
  - [Exemplo de estrutura da tag](#exemplo-de-estrutura-da-tag)
  - [📱 O app consulta backend e retorna](#o-app-consulta-backend-e-retorna)
  - [📌 Aplicações](#aplicacoes)
- [🧠 Princípio Fundamental do NFC](#principio-fundamental-do-nfc)
  - [⚠️ Regra de ouro](#regra-de-ouro)
  - [✅ Exemplo ideal](#exemplo-ideal)
- [🧩 Estratégia com 5 Cartões NFC](#estrategia-com-5-cartoes-nfc)
  - [Agora, no curto prazo](#agora-no-curto-prazo)
  - [Depois, para escalar](#depois-para-escalar)
- [🔧 Hardware Necessário](#hardware-necessario)
  - [📲 NFC](#nfc-4)
  - [🔵 Bluetooth](#bluetooth)
  - [🧾 Impressora](#impressora)
  - [🔌 Platform Channel](#platform-channel-2)
- [💰 Kit Completo](#kit-completo)
  - [🟢 Básico](#basico)
  - [🔥 Ideal](#ideal)
- [💡 Projetos por Nível](#projetos-por-nivel)
  - [🟢 Iniciante](#iniciante)
  - [🟡 Intermediário](#intermediario)
  - [🔴 Avançado](#avancado-2)
  - [🟣 Profissional](#profissional)
- [⚠️ Limitações Reais](#limitacoes-reais)
- [❌ Erros Comuns](#erros-comuns)
- [🧠 Stack Recomendada](#stack-recomendada)
- [⚙️ Expansão Avançada com Flutter](#expansao-avancada-com-flutter)
  - [Bluetooth BLE](#bluetooth-ble-4)
  - [Impressora térmica](#impressora-termica-4)
  - [Platform Channels](#platform-channels-3)
  - [Isolates](#isolates-3)
- [🧠 Roadmap Prático de 30 Dias](#roadmap-pratico-de-30-dias)
  - [🔰 Semana 1 — Base](#semana-1-base)
  - [📡 Semana 2 — Bluetooth](#semana-2-bluetooth)
  - [📲 Semana 3 — NFC + Impressão](#semana-3-nfc-impressao)
  - [⚙️ Semana 4 — Avançado](#semana-4-avancado)
- [🚀 Projeto Avançado Recomendado](#projeto-avancado-recomendado)
  - [📦 NFC OS — Sistema de Automação com NFC](#nfc-os-sistema-de-automacao-com-nfc)
  - [💡 Ideia](#ideia)
  - [⚙️ Funcionalidades](#funcionalidades-3)
  - [🔄 Exemplo](#exemplo)
- [📌 Próximos Passos](#proximos-passos)
- [🎯 Resultado Final](#resultado-final)
- [🧠 Conclusão](#conclusao)
- [🛠️ Complemento Prático — Roadmap com Implementação Real](#complemento-pratico-roadmap-com-implementacao-real)
  - [Como estudar este material](#como-estudar-este-material)
- [🔧 Roadmap com Implementação Real](#roadmap-com-implementacao-real)
  - [🟢 Nível 1 — Base Flutter para Hardware](#nivel-1-base-flutter-para-hardware)
    - [Objetivo](#objetivo-6)
    - [O que implementar](#o-que-implementar)
    - [Primeira implementação obrigatória](#primeira-implementacao-obrigatoria)
    - [Resultado esperado](#resultado-esperado-4)
  - [🟢 Nível 2 — NFC Playground](#nivel-2-nfc-playground-2)
    - [Objetivo](#objetivo-7)
    - [Pacote](#pacote)
    - [Estrutura da feature](#estrutura-da-feature)
    - [Serviço NFC](#servico-nfc)
    - [Tela inicial NFC](#tela-inicial-nfc)
    - [Resultado esperado](#resultado-esperado-5)
  - [🟡 Nível 3 — NFC com JSON e Ações](#nivel-3-nfc-com-json-e-acoes)
    - [Objetivo](#objetivo-8)
    - [Exemplo de payload na tag](#exemplo-de-payload-na-tag)
    - [Criar modelo de ação](#criar-modelo-de-acao)
    - [Criar interpretador](#criar-interpretador)
    - [Criar executor de ações](#criar-executor-de-acoes)
    - [Resultado esperado](#resultado-esperado-6)
  - [🟡 Nível 4 — Histórico Local com Hive](#nivel-4-historico-local-com-hive)
    - [Objetivo](#objetivo-9)
    - [Modelo de histórico](#modelo-de-historico)
    - [Serviço de histórico](#servico-de-historico)
    - [Inicializar Hive no `main.dart`](#inicializar-hive-no-main-dart)
    - [Resultado esperado](#resultado-esperado-7)
  - [🟠 Nível 5 — Bluetooth BLE com ESP32](#nivel-5-bluetooth-ble-com-esp32)
    - [Objetivo](#objetivo-10)
    - [Pacote](#pacote-2)
    - [Estrutura](#estrutura-2)
    - [Serviço BLE inicial](#servico-ble-inicial)
    - [Tela de scan](#tela-de-scan)
    - [Resultado esperado](#resultado-esperado-8)
  - [🔴 Nível 6 — NFC + Backend](#nivel-6-nfc-backend)
    - [Objetivo](#objetivo-11)
    - [Fluxo técnico](#fluxo-tecnico)
    - [Exemplo de repository](#exemplo-de-repository)
    - [Resultado esperado](#resultado-esperado-9)
  - [🔴 Nível 7 — NFC + Impressora Térmica](#nivel-7-nfc-impressora-termica)
    - [Objetivo](#objetivo-12)
    - [Fluxo](#fluxo)
    - [Exemplo de comprovante](#exemplo-de-comprovante)
    - [Serviço inicial de impressão](#servico-inicial-de-impressao)
    - [Resultado esperado](#resultado-esperado-10)
  - [🟣 Nível 8 — Platform Channel](#nivel-8-platform-channel)
    - [Objetivo](#objetivo-13)
    - [Dart](#dart)
    - [Android Kotlin](#android-kotlin)
    - [Resultado esperado](#resultado-esperado-11)
- [📌 Evolução Prática por Projeto](#evolucao-pratica-por-projeto)
  - [Projeto 1 — NFC Playground](#projeto-1-nfc-playground)
  - [Projeto 2 — NFC Actions](#projeto-2-nfc-actions)
  - [Projeto 3 — Controle de Presença NFC](#projeto-3-controle-de-presenca-nfc)
  - [Projeto 4 — App BLE com ESP32](#projeto-4-app-ble-com-esp32)
  - [Projeto 5 — NFC + Impressora](#projeto-5-nfc-impressora)
- [✅ Nova definição dos níveis](#nova-definicao-dos-niveis)
- [🧭 Ordem Recomendada de Implementação](#ordem-recomendada-de-implementacao)
  - [Etapa 1 — Preparar o projeto](#etapa-1-preparar-o-projeto)
  - [Etapa 2 — Fazer NFC funcionar](#etapa-2-fazer-nfc-funcionar)
  - [Etapa 3 — Estruturar payload](#etapa-3-estruturar-payload)
  - [Etapa 4 — Criar ações](#etapa-4-criar-acoes)
  - [Etapa 5 — Salvar histórico](#etapa-5-salvar-historico)
  - [Etapa 6 — Integrar BLE](#etapa-6-integrar-ble)
  - [Etapa 7 — Integrar backend](#etapa-7-integrar-backend)
  - [Etapa 8 — Evoluir para produto](#etapa-8-evoluir-para-produto)
- [🧪 Checklist de Estudos por Tecnologia](#checklist-de-estudos-por-tecnologia)
  - [Flutter](#flutter)
  - [NFC](#nfc-5)
  - [Hive](#hive-2)
  - [BLE](#ble)
  - [Backend](#backend)
  - [Impressora térmica](#impressora-termica-5)
  - [Platform Channel](#platform-channel-3)
- [📚 Como transformar este guia em estudo diário](#como-transformar-este-guia-em-estudo-diario)
  - [Dia 1](#dia-1)
  - [Dia 2](#dia-2)
  - [Dia 3](#dia-3)
  - [Dia 4](#dia-4)
  - [Dia 5](#dia-5)
  - [Dia 6](#dia-6)
  - [Dia 7](#dia-7)
  - [Depois da primeira semana](#depois-da-primeira-semana)
- [🧠 Observação importante](#observacao-importante)

</details>

---
<a id="flutter-hardcore-nfc-guia-unificado"></a>
# 📱 Flutter Hardcore + NFC — Guia Unificado

<a id="visao-geral"></a>
## 🧭 Visão Geral

**Objetivo:** sair do Flutter básico e evoluir para integração real com hardware e sistema operacional, com foco especial em **NFC**, mas também preparando terreno para **Bluetooth BLE**, **impressora térmica**, **Platform Channels** e **Isolates**.

Este guia junta dois caminhos complementares:

- Um estudo hardcore de Flutter com hardware.
- Um roadmap completo de projetos com NFC.

A proposta é evoluir de aprendizado prático para projetos reais e, futuramente, produtos escaláveis.

---

<a id="estrategia-geral"></a>
## 🎯 Estratégia Geral

A progressão recomendada é:

1. Fundamentos de Flutter aplicado a hardware.
2. Leitura e escrita de NFC.
3. Interpretação inteligente de tags usando JSON e ações.
4. Automação com fluxos dinâmicos.
5. Integração com mundo real.
6. Evolução para produto escalável.
7. Expansão para Bluetooth, impressão térmica e integrações nativas.

---

<a id="recursos-alem-do-nfc-que-voce-pode-utilizar"></a>
# 🧰 Recursos Além do NFC que Você Pode Utilizar

Embora o foco principal deste guia seja NFC, o arquivo também pode servir como base para estudar e construir projetos com outros recursos de integração entre Flutter, hardware e sistema operacional.

<a id="bluetooth-ble"></a>
## 🔵 Bluetooth BLE

**Quando usar:**

- Comunicação com dispositivos próximos.
- Integração com sensores.
- Projetos de IoT.
- Conexão com ESP32.
- Leitura contínua de dados em tempo real.

**O que praticar:**

- Scan de dispositivos próximos.
- Conexão e desconexão.
- Descoberta de Services e Characteristics.
- Leitura e escrita de dados.
- Escuta de notificações via stream.
- Tratamento de perda de conexão.
- Reconexão automática.

**Projeto sugerido:**

Criar um app Flutter que se conecta a um ESP32 via BLE e exibe dados simulados de sensores, como temperatura, presença, umidade ou status de máquina.

---

<a id="esp32"></a>
## 🔌 ESP32

**Quando usar:**

- Criar seu próprio dispositivo físico de testes.
- Simular sensores BLE.
- Testar comunicação entre app e hardware.
- Criar protótipos de automação.

**O que praticar:**

- Configurar o ESP32 como periférico BLE.
- Criar Services e Characteristics customizadas.
- Enviar dados para o app Flutter.
- Receber comandos enviados pelo app.
- Simular dispositivos reais de IoT.

**Projeto sugerido:**

Criar um painel no Flutter para ligar/desligar um LED no ESP32 e receber dados periódicos de um sensor conectado ao dispositivo.

---

<a id="impressora-termica"></a>
## 🧾 Impressora Térmica

**Quando usar:**

- Impressão de cupons.
- Pedidos.
- Etiquetas.
- Comprovantes.
- Recibos operacionais.

**O que praticar:**

- Pareamento Bluetooth.
- Envio de comandos para impressão.
- Formatação de texto.
- Impressão de valores, datas e identificadores.
- Geração de comprovante após uma ação NFC ou BLE.

**Projeto sugerido:**

Criar um fluxo em que o app lê uma tag NFC, consulta uma informação local ou remota e imprime um comprovante em uma impressora térmica Bluetooth.

---

<a id="platform-channels"></a>
## 🔌 Platform Channels

**Quando usar:**

- Acessar APIs nativas do Android ou iOS.
- Integrar SDKs de fabricantes.
- Usar recursos não disponíveis diretamente em plugins Flutter.
- Criar funcionalidades específicas por sistema operacional.

**O que praticar:**

- Criar MethodChannel.
- Enviar parâmetros do Dart para o código nativo.
- Retornar dados do Android/iOS para o Flutter.
- Tratar erros nativos.
- Organizar contratos entre Flutter e código nativo.

**Projeto sugerido:**

Criar um recurso nativo simples, como consulta de bateria, versão do sistema ou status de algum sensor, e exibir o retorno dentro do app Flutter.

---

<a id="isolates"></a>
## 🧵 Isolates

**Quando usar:**

- Processamento pesado.
- Conversão de dados.
- Interpretação de payloads grandes.
- Streams contínuos.
- Evitar travamento da interface.

**O que praticar:**

- Executar funções em segundo plano.
- Processar listas grandes.
- Interpretar dados vindos de BLE ou NFC.
- Separar processamento de dados da camada visual.
- Manter a UI fluida durante operações pesadas.

**Projeto sugerido:**

Criar um app que recebe dados contínuos via BLE e processa esses dados em um isolate antes de atualizar a tela.

---

<a id="hive"></a>
## 💾 Hive

**Quando usar:**

- Armazenamento local.
- Cache de dados.
- Histórico de leituras NFC.
- Histórico de conexões BLE.
- Configurações offline.

**O que praticar:**

- Criar boxes.
- Salvar objetos locais.
- Consultar histórico.
- Atualizar registros.
- Sincronizar dados locais com backend posteriormente.

**Projeto sugerido:**

Criar um histórico local de todas as tags NFC lidas, incluindo data, hora, tipo de ação e resultado da execução.

---

<a id="firebase-ou-supabase"></a>
## ☁️ Firebase ou Supabase

**Quando usar:**

- Autenticação.
- Backend rápido para protótipos.
- Consulta de dados vinculados a IDs NFC.
- Registro de eventos.
- Histórico em nuvem.
- Permissões por usuário.

**O que praticar:**

- Login de usuário.
- Cadastro de equipamentos, cartões ou tags.
- Consulta por identificador.
- Registro de ações.
- Regras de acesso.
- Sincronização com dados locais.

**Projeto sugerido:**

Criar um sistema em que a tag NFC guarda apenas um identificador e o app consulta no backend os dados reais vinculados àquele ID.

---

<a id="estrategia-de-uso-dos-recursos-complementares"></a>
# 🧭 Estratégia de Uso dos Recursos Complementares

A evolução recomendada para aproveitar esses recursos é:

1. Começar com **NFC Playground** para entender leitura e escrita.
2. Evoluir para **NFC Actions** usando JSON estruturado.
3. Adicionar **Hive** para registrar histórico local.
4. Integrar **Firebase ou Supabase** para consultar dados reais.
5. Usar **ESP32 + Bluetooth BLE** para comunicação com hardware próprio.
6. Adicionar **impressora térmica** para gerar comprovantes físicos.
7. Usar **Platform Channels** quando plugins Flutter não forem suficientes.
8. Aplicar **Isolates** quando houver processamento pesado ou streams contínuos.

---

<a id="ideias-de-projetos-combinando-os-recursos"></a>
# 🧪 Ideias de Projetos Combinando os Recursos

<a id="projeto-1-leitor-nfc-com-historico-local"></a>
## 🟢 Projeto 1 — Leitor NFC com Histórico Local

**Recursos utilizados:**

- NFC.
- Hive.
- Clean Architecture.

**Funcionamento:**

O app lê uma tag NFC, interpreta o conteúdo e salva o evento em um histórico local com data, hora e tipo de ação.

---

<a id="projeto-2-controle-de-presenca-com-backend"></a>
## 🟡 Projeto 2 — Controle de Presença com Backend

**Recursos utilizados:**

- NFC.
- Firebase ou Supabase.
- Hive.

**Funcionamento:**

O app lê uma tag ou cartão de identificação, consulta o backend, registra presença e mantém cache local caso esteja sem internet.

---

<a id="projeto-3-app-flutter-esp32-via-ble"></a>
## 🟡 Projeto 3 — App Flutter + ESP32 via BLE

**Recursos utilizados:**

- Bluetooth BLE.
- ESP32.
- Streams.
- Isolates, se houver processamento contínuo.

**Funcionamento:**

O app se conecta ao ESP32, recebe dados de sensores e exibe as informações em tempo real.

---

<a id="projeto-4-nfc-impressora-termica"></a>
## 🔴 Projeto 4 — NFC + Impressora Térmica

**Recursos utilizados:**

- NFC.
- Impressora térmica Bluetooth.
- Hive.
- Backend opcional.

**Funcionamento:**

O app lê uma tag NFC, identifica uma operação, registra o evento e imprime um comprovante.

---

<a id="projeto-5-sistema-de-automacao-fisica"></a>
## 🔴 Projeto 5 — Sistema de Automação Física

**Recursos utilizados:**

- NFC.
- BLE.
- ESP32.
- Firebase ou Supabase.
- Platform Channels.
- Isolates.

**Funcionamento:**

O app permite criar automações acionadas por NFC, enviar comandos para dispositivos BLE, registrar histórico e consultar regras em backend.

---

<a id="arquitetura-sugerida-para-suportar-todos-os-recursos"></a>
# 🧱 Arquitetura Sugerida para Suportar Todos os Recursos

```text
lib/
├── core/
│   ├── errors/
│   ├── permissions/
│   ├── platform/
│   ├── storage/
│   └── utils/
├── features/
│   ├── nfc/
│   │   ├── data/
│   │   ├── domain/
│   │   └── presentation/
│   ├── bluetooth/
│   │   ├── data/
│   │   ├── domain/
│   │   └── presentation/
│   ├── printer/
│   │   ├── data/
│   │   ├── domain/
│   │   └── presentation/
│   ├── automation/
│   │   ├── data/
│   │   ├── domain/
│   │   └── presentation/
│   └── history/
│       ├── data/
│       ├── domain/
│       └── presentation/
└── main.dart
```

<a id="responsabilidade-por-modulo"></a>
## Responsabilidade por módulo

| Módulo       | Responsabilidade                                             |
| ------------ | ------------------------------------------------------------ |
| `nfc`        | Ler, escrever e interpretar tags NFC.                        |
| `bluetooth`  | Buscar, conectar e trocar dados com dispositivos BLE.        |
| `printer`    | Montar e enviar comandos para impressora térmica.            |
| `automation` | Orquestrar ações disparadas por NFC, BLE ou regras internas. |
| `history`    | Registrar eventos, leituras, execuções e falhas.             |
| `platform`   | Centralizar chamadas nativas via Platform Channels.          |
| `storage`    | Concentrar persistência local com Hive ou outro banco local. |

---

<a id="checklist-de-evolucao"></a>
# ✅ Checklist de Evolução

<a id="base-flutter"></a>
## Base Flutter

- [ ] Dominar Async/Await.
- [ ] Dominar Streams.
- [ ] Tratar permissões Android.
- [ ] Organizar projeto por features.
- [ ] Separar camadas de data, domain e presentation.

<a id="nfc"></a>
## NFC

- [ ] Ler tags NFC.
- [ ] Escrever texto.
- [ ] Escrever URL.
- [ ] Escrever JSON.
- [ ] Interpretar payload estruturado.
- [ ] Executar ações a partir da leitura.

<a id="bluetooth-ble-2"></a>
## Bluetooth BLE

- [ ] Fazer scan de dispositivos.
- [ ] Conectar ao dispositivo.
- [ ] Descobrir Services.
- [ ] Descobrir Characteristics.
- [ ] Ler dados.
- [ ] Escrever dados.
- [ ] Escutar notificações.
- [ ] Tratar desconexão.

<a id="impressora-termica-2"></a>
## Impressora Térmica

- [ ] Parear impressora.
- [ ] Enviar texto simples.
- [ ] Formatar comprovante.
- [ ] Imprimir data, valor e identificador.
- [ ] Imprimir após uma ação NFC ou BLE.

<a id="backend-e-persistencia"></a>
## Backend e Persistência

- [ ] Salvar histórico local.
- [ ] Consultar dados no backend.
- [ ] Sincronizar eventos.
- [ ] Trabalhar offline.
- [ ] Resolver conflito entre dados locais e remotos.

<a id="avancado"></a>
## Avançado

- [ ] Criar Platform Channel.
- [ ] Acessar recurso nativo.
- [ ] Criar isolate para processamento pesado.
- [ ] Criar plugin Flutter nativo.
- [ ] Integrar NFC, BLE, impressão e backend em um único produto.

---

<a id="cuidados-importantes-ao-usar-esses-recursos"></a>
# ⚠️ Cuidados Importantes ao Usar Esses Recursos

1. Não grave informações sensíveis em tags NFC.
2. Não dependa apenas da tag para validar identidade ou permissão.
3. Sempre trate falhas de leitura NFC.
4. Sempre trate perda de conexão BLE.
5. Teste com dispositivos físicos reais.
6. Valide compatibilidade da impressora antes de estruturar o projeto.
7. Separe regras de negócio da interface.
8. Centralize permissões e integrações nativas.
9. Use backend para dados críticos.
10. Use armazenamento local apenas como apoio, cache ou histórico.

<a id="conceitos-principais"></a>
# 🧠 Conceitos Principais

<a id="platform-channels-2"></a>
## 🔌 Platform Channels

**O que é:**
Ponte entre Flutter, usando Dart, e código nativo Android/iOS.

**Por que usar:**
Flutter não cobre tudo nativamente. Com Platform Channels, você acessa APIs específicas do sistema operacional ou SDKs de fabricantes.

**Exemplos reais:**

- Bateria.
- Sensores.
- SDKs de fabricantes.
- Recursos nativos do Android/iOS.

---

<a id="nfc-2"></a>
## 📲 NFC

**O que é:**
Comunicação por aproximação, geralmente em torno de poucos centímetros.

**Importante:**

- Seu celular pode funcionar como leitor NFC.
- Para estudar, você precisa apenas de tags ou cartões NFC.
- O NFC deve funcionar como identificador, gatilho ou comando.
- Não é recomendado armazenar dados críticos diretamente na tag.

**Usos comuns:**

- Controle de acesso.
- Check-in.
- Automação.
- Navegação contextual no app.
- Acionamento de fluxos.

---

<a id="bluetooth-ble-3"></a>
## 🔵 Bluetooth BLE

**O que é:**
Comunicação com dispositivos próximos usando baixo consumo de energia.

**Usos comuns:**

- IoT.
- Smartwatch.
- Sensores.
- Dispositivos externos.

**Conceitos importantes:**

- Device.
- Service.
- Characteristic.
- Stream de dados.

---

<a id="impressora-termica-3"></a>
## 🧾 Impressora Térmica

**O que é:**
Impressão sem tinta, baseada em calor.

**Meios de comunicação:**

- Bluetooth.
- USB.
- Wi-Fi.

**Usos comuns:**

- Cupons.
- Pedidos.
- Etiquetas.
- Comprovantes.

---

<a id="isolates-2"></a>
## 🧵 Isolates

**O que é:**
Forma de processamento paralelo no Flutter.

**Quando usar:**

- Processamento pesado.
- Streams contínuos.
- Evitar travamento da interface.
- Processamentos em segundo plano.

---

<a id="arquitetura-recomendada"></a>
# 🧱 Arquitetura Recomendada

<a id="clean-architecture"></a>
## Clean Architecture

Estrutura sugerida:

```text
lib/
├── core/
├── features/
│   ├── bluetooth/
│   ├── nfc/
│   ├── printer/
│   └── automation/
└── main.dart
```

<a id="separacao-de-responsabilidades"></a>
## Separação de responsabilidades

- `data` → acesso a APIs, BLE, NFC, banco local e integrações externas.
- `domain` → regras de negócio e casos de uso.
- `presentation` → telas, estados e interação do usuário.

Essa separação é importante porque, conforme os projetos crescerem, o app deixa de ser apenas um leitor NFC e pode virar uma plataforma de automação e integração.

---

<a id="codigo-base-simplificado"></a>
# 📡 Código Base Simplificado

<a id="bluetooth-scan"></a>
## Bluetooth Scan

```dart
FlutterBluePlus.startScan(timeout: Duration(seconds: 4));

FlutterBluePlus.scanResults.listen((results) {
  for (var r in results) {
    print('${r.device.name} - ${r.rssi}');
  }
});
```

<a id="nfc-3"></a>
## NFC

```dart
NfcManager.instance.startSession(
  onDiscovered: (tag) async {
    print(tag.data);
  },
);
```

<a id="platform-channel"></a>
## Platform Channel

```dart
static const platform = MethodChannel('com.example.native');

final result = await platform.invokeMethod('getBattery');
```

---

<a id="nivel-1-fundamentos"></a>
# 🟢 Nível 1 — Fundamentos

<a id="objetivo"></a>
## 🎯 Objetivo

Dominar a base necessária para trabalhar com hardware no Flutter.

<a id="estude-e-pratique"></a>
## Estude e pratique

- Async/Await.
- Streams.
- Permissões Android.
- Manipulação de estado.
- UI reativa.
- Estruturação por features.
- Primeiro teste de leitura NFC.
- Primeiro scan BLE.

<a id="resultado-esperado"></a>
## Resultado esperado

Ao final dessa fase, você deve conseguir:

- Ler eventos assíncronos.
- Escutar dados de hardware.
- Tratar permissões corretamente.
- Organizar o projeto para crescer sem bagunça.

---

<a id="nivel-2-nfc-playground"></a>
# 🟢 Nível 2 — NFC Playground

<a id="objetivo-2"></a>
## 🎯 Objetivo

Dominar leitura e escrita de tags NFC no padrão NDEF.

<a id="projeto"></a>
## 📦 Projeto

**NFC Playground**

<a id="funcionalidades"></a>
## ⚙️ Funcionalidades

- Ler tags NFC.
- Identificar o tipo de conteúdo.
- Escrever:
  - Texto.
  - URL.
  - JSON.
  - Wi-Fi.

<a id="uso-dos-5-cartoes-nfc-na-fase-inicial"></a>
## 🧩 Uso dos 5 cartões NFC na fase inicial

| Cartão | Uso sugerido           |
| ------ | ---------------------- |
| 1      | Texto simples          |
| 2      | URL                    |
| 3      | JSON básico            |
| 4      | Wi-Fi ou identificação |
| 5      | Testes livres          |

<a id="resultado-esperado-2"></a>
## Resultado esperado

Ao final dessa fase, você deve entender:

- Como iniciar uma sessão NFC.
- Como interpretar o conteúdo da tag.
- Como gravar dados corretamente.
- Diferença entre leitura simples e leitura estruturada.

---

<a id="nivel-3-tags-inteligentes-nfc-actions"></a>
# 🧠 Nível 3 — Tags Inteligentes: NFC Actions

<a id="objetivo-3"></a>
## 🎯 Objetivo

Transformar o NFC em um gatilho de comportamento dentro do app.

<a id="ideia-central"></a>
## 💡 Ideia central

O NFC deixa de ser apenas conteúdo e passa a ser um comando.

<a id="exemplo-de-payload"></a>
## Exemplo de payload

```json
{
  "action": "open_screen",
  "screen": "workout"
}
```

<a id="funcionalidades-2"></a>
## ⚙️ Funcionalidades

- Ler JSON.
- Interpretar ação.
- Executar comportamento no app.

<a id="casos-de-uso"></a>
## 📌 Casos de uso

- Navegação interna.
- Iniciar treino.
- Abrir checklist.
- Chamar API.
- Executar ação com validação.

<a id="resultado-esperado-3"></a>
## Resultado esperado

Você passa a enxergar o NFC como uma interface física para iniciar fluxos digitais.

---

<a id="nivel-4-automacao-nfc-flow-builder"></a>
# ⚙️ Nível 4 — Automação: NFC Flow Builder

<a id="objetivo-4"></a>
## 🎯 Objetivo

Criar um sistema configurável de automações baseado em leitura NFC.

<a id="projeto-2"></a>
## 📦 Projeto

**NFC Flow Builder**

<a id="estrutura"></a>
## 🏗️ Estrutura

- Evento: leitura NFC.
- Pipeline de ações:
  - Navegar.
  - Chamar API.
  - Salvar dados.
  - Mostrar feedback.
  - Atualizar estado.
  - Registrar histórico.

<a id="exemplo-de-fluxo"></a>
## 🔄 Exemplo de fluxo

Encostar NFC →

1. Registrar horário.
2. Enviar para backend.
3. Mostrar confirmação.

<a id="aprendizados"></a>
## 📚 Aprendizados

- Arquitetura escalável.
- Execução dinâmica.
- Persistência local.
- Orquestração de ações.

Essa fase já começa a aproximar o projeto de algo com cara de produto.

---

<a id="nivel-5-integracao-fisica-com-sistemas-reais"></a>
# 🚀 Nível 5 — Integração Física com Sistemas Reais

<a id="projeto-sugerido"></a>
## 📦 Projeto sugerido

**Smart Gym NFC**

<a id="funcionamento"></a>
## ⚙️ Funcionamento

Cada equipamento da academia possui uma tag NFC.

<a id="ao-escanear"></a>
## 📲 Ao escanear

O app pode:

- Mostrar o exercício.
- Exibir carga recomendada.
- Consultar histórico do usuário.
- Sugerir progressão.

<a id="evolucoes-possiveis"></a>
## 🔧 Evoluções possíveis

- Dashboard.
- Progressão automática.
- Recomendações inteligentes.
- Histórico por equipamento.
- Integração com backend.

Esse é um ótimo tipo de projeto porque junta:

- Hardware.
- Experiência do usuário.
- Dados.
- Contexto físico real.

---

<a id="nivel-6-identidade-digital-e-produto"></a>
# 🧬 Nível 6 — Identidade Digital e Produto

<a id="objetivo-5"></a>
## 🎯 Objetivo

Criar um sistema baseado em identidade via NFC.

<a id="exemplo-de-estrutura-da-tag"></a>
## Exemplo de estrutura da tag

```json
{
  "type": "user",
  "id": "abc123"
}
```

<a id="o-app-consulta-backend-e-retorna"></a>
## 📱 O app consulta backend e retorna

- Nome.
- Permissões.
- Histórico.
- Perfil.
- Status.

<a id="aplicacoes"></a>
## 📌 Aplicações

- Controle de acesso.
- Check-in de eventos.
- Login físico.
- Sistemas internos.
- Validação de presença.

---

<a id="principio-fundamental-do-nfc"></a>
# 🧠 Princípio Fundamental do NFC

<a id="regra-de-ouro"></a>
## ⚠️ Regra de ouro

**NFC não deve armazenar dados críticos.**

A tag deve conter apenas:

- Identificador.
- Tipo.
- Ação.
- Referência.

<a id="exemplo-ideal"></a>
## ✅ Exemplo ideal

```json
{
  "type": "gym_machine",
  "id": "leg_press_01"
}
```

O aplicativo resolve o restante consultando backend ou regras internas.

---

<a id="estrategia-com-5-cartoes-nfc"></a>
# 🧩 Estratégia com 5 Cartões NFC

<a id="agora-no-curto-prazo"></a>
## Agora, no curto prazo

| Cartão | Papel              |
| ------ | ------------------ |
| 1      | Testes básicos     |
| 2      | Ação simples       |
| 3      | JSON estruturado   |
| 4      | Identificação real |
| 5      | Experimentos       |

<a id="depois-para-escalar"></a>
## Depois, para escalar

Você pode:

- Comprar mais tags NFC.
- Usar adesivos NFC.
- Integrar cartões personalizados.
- Criar ambientes reais completos.

Exemplos:

- Academia.
- Casa inteligente.
- Eventos.
- Controle de acesso.
- Processos internos.

---

<a id="hardware-necessario"></a>
# 🔧 Hardware Necessário

<a id="nfc-4"></a>
## 📲 NFC

- **Você precisa:** tags NFC, cartão ou adesivo.
- **Por quê:** simular usuários, comandos e objetos físicos.
- **Custo estimado:** R$20–50.

<a id="bluetooth"></a>
## 🔵 Bluetooth

- **Você precisa:** ESP32.
- **Por quê:** criar seu próprio dispositivo BLE.
- **Custo estimado:** R$30–50.

<a id="impressora"></a>
## 🧾 Impressora

- **Você precisa:** impressora térmica Bluetooth 58mm.
- **Por quê:** imprimir dados reais.
- **Custo estimado:** R$80–150.

<a id="platform-channel-2"></a>
## 🔌 Platform Channel

- **Você precisa:** apenas celular Android para testes iniciais.

---

<a id="kit-completo"></a>
# 💰 Kit Completo

<a id="basico"></a>
## 🟢 Básico

**Itens:** NFC tags + ESP32 + impressora simples.
**Custo estimado:** R$150–250.

<a id="ideal"></a>
## 🔥 Ideal

**Itens:** NFC em cartão e adesivo + ESP32 com sensores + impressora melhor.
**Custo estimado:** R$300–500.

---

<a id="projetos-por-nivel"></a>
# 💡 Projetos por Nível

<a id="iniciante"></a>
## 🟢 Iniciante

- Scanner Bluetooth.
- Leitor NFC.
- Preview de impressão.
- NFC Playground.

<a id="intermediario"></a>
## 🟡 Intermediário

- Controle de presença NFC.
- App IoT com ESP32.
- Sistema de pedidos.
- NFC Actions.

<a id="avancado-2"></a>
## 🔴 Avançado

- Sistema PDV completo.
- Dashboard BLE.
- Controle de acesso com API.
- NFC Flow Builder.

<a id="profissional"></a>
## 🟣 Profissional

- Plugin Flutter nativo.
- Sistema híbrido com BLE + NFC.
- Processamento em background.
- NFC OS.

---

<a id="limitacoes-reais"></a>
# ⚠️ Limitações Reais

- iOS possui mais restrições para NFC do que Android.
- Nem todas as tags permitem regravação.
- Segurança com NFC não é trivial.
- UX precisa ser muito rápida e clara.
- Projetos físicos exigem testes reais frequentes.

---

<a id="erros-comuns"></a>
# ❌ Erros Comuns

- Usar apenas texto simples na tag.
- Não usar JSON estruturado.
- Colocar lógica demais dentro da tag.
- Ignorar arquitetura do app.
- Não versionar os dados.
- Acoplar interface, leitura e regra de negócio no mesmo lugar.
- Testar apenas em emulador.
- Ignorar permissões Android.
- Usar impressora incompatível.
- Trabalhar com BLE sem tratamento de erro.

---

<a id="stack-recomendada"></a>
# 🧠 Stack Recomendada

- Flutter.
- `nfc_manager` para leitura e escrita de NFC.
- `FlutterBluePlus` para Bluetooth BLE.
- Hive para armazenamento local, cache e histórico.
- Firebase ou Supabase para backend, autenticação e dados remotos.
- Pacote compatível com impressora térmica Bluetooth, conforme o modelo escolhido.
- Platform Channels para integrações nativas específicas.
- Isolates para processamento pesado ou fluxos contínuos.

---

<a id="expansao-avancada-com-flutter"></a>
# ⚙️ Expansão Avançada com Flutter

Depois de consolidar o NFC, você pode expandir seu conhecimento com:

<a id="bluetooth-ble-4"></a>
## Bluetooth BLE

- Scan.
- Conexão.
- Leitura e escrita.
- Streams de notificação.

<a id="impressora-termica-4"></a>
## Impressora térmica

- Geração de cupom.
- Formatação.
- Envio por Bluetooth.

<a id="platform-channels-3"></a>
## Platform Channels

- Integrações nativas.
- Acesso a SDKs externos.
- Recursos não expostos diretamente pelo Flutter.

<a id="isolates-3"></a>
## Isolates

- Processamento paralelo.
- Fluxos mais pesados.
- Evitar travamento da UI.

---

<a id="roadmap-pratico-de-30-dias"></a>
# 🧠 Roadmap Prático de 30 Dias

<a id="semana-1-base"></a>
## 🔰 Semana 1 — Base

- Async/Await.
- Streams.
- Permissões Android.
- Primeiro scan BLE.
- Estrutura de UI reativa.
- Primeiro teste de leitura NFC.

<a id="semana-2-bluetooth"></a>
## 📡 Semana 2 — Bluetooth

- Conectar dispositivo.
- Trabalhar com Services e Characteristics.
- Ler dados.
- Escrever dados.
- Notificações e streams.

<a id="semana-3-nfc-impressao"></a>
## 📲 Semana 3 — NFC + Impressão

- Leitura NFC.
- Escrita de texto, URL e JSON.
- Processamento de payload.
- Lógica de ações no app.
- Geração de cupom.
- Envio para impressora.

<a id="semana-4-avancado"></a>
## ⚙️ Semana 4 — Avançado

- Platform Channels.
- Plugin nativo.
- Isolates.
- Background processing.
- Projeto final integrando hardware + app.

---

<a id="projeto-avancado-recomendado"></a>
# 🚀 Projeto Avançado Recomendado

<a id="nfc-os-sistema-de-automacao-com-nfc"></a>
## 📦 NFC OS — Sistema de Automação com NFC

<a id="ideia"></a>
## 💡 Ideia

Um app onde o usuário cria automações acionadas por tags NFC.

<a id="funcionalidades-3"></a>
## ⚙️ Funcionalidades

- Criar ações personalizadas.
- Associar NFC a fluxos.
- Executar múltiplas etapas.
- Salvar histórico.
- Integrar com backend.
- Configurar regras por tipo de tag.

<a id="exemplo"></a>
## 🔄 Exemplo

Encostar NFC →

1. Abrir tela.
2. Enviar evento.
3. Atualizar estado.
4. Salvar histórico.

Esse projeto é excelente porque une:

- NFC.
- Arquitetura.
- Automação.
- Produto escalável.

---

<a id="proximos-passos"></a>
# 📌 Próximos Passos

1. Criar **NFC Playground**.
2. Evoluir para **NFC Actions**.
3. Criar **NFC Flow Builder**.
4. Escolher um **projeto real**.
5. Refinar **UX e arquitetura**.
6. Integrar com **BLE, impressão e recursos nativos**.

---

<a id="resultado-final"></a>
# 🎯 Resultado Final

Ao concluir esse caminho, você será capaz de construir:

- Sistemas físicos reais.
- Apps que interagem com hardware.
- Soluções nível empresa.
- Projetos diferenciados com potencial de produto.

---

<a id="conclusao"></a>
# 🧠 Conclusão

Você está em uma posição excelente para:

- Aprender integração entre hardware e software.
- Criar projetos diferenciados.
- Desenvolver algo com potencial real de produto.
- Ganhar experiência prática além do Flutter tradicional.

**NFC + Flutter ainda é pouco explorado. Isso pode gerar uma vantagem competitiva real.**

---

<a id="complemento-pratico-roadmap-com-implementacao-real"></a>
# 🛠️ Complemento Prático — Roadmap com Implementação Real

> Esta seção complementa o guia original com tarefas de desenvolvimento mais concretas, pensando em quem ainda está aprendendo Flutter, NFC, BLE, persistência local, backend, impressão térmica e integração nativa.

<a id="como-estudar-este-material"></a>
## Como estudar este material

A recomendação é não tentar implementar tudo ao mesmo tempo. Use a ordem abaixo:

1. Primeiro faça o app abrir e navegar entre telas.
2. Depois implemente a leitura NFC simples.
3. Em seguida transforme a tag NFC em JSON.
4. Depois salve histórico local.
5. Só então avance para BLE, backend, impressora e Platform Channels.

A ideia é que cada nível gere um pequeno projeto funcional.

---

<a id="roadmap-com-implementacao-real"></a>
# 🔧 Roadmap com Implementação Real

<a id="nivel-1-base-flutter-para-hardware"></a>
## 🟢 Nível 1 — Base Flutter para Hardware

<a id="objetivo-6"></a>
### Objetivo

Criar um app Flutter simples, organizado por features, já preparado para NFC, BLE e histórico local.

<a id="o-que-implementar"></a>
### O que implementar

Criar o projeto:

```bash
flutter create flutter_hardware_lab
```

Adicionar os pacotes iniciais:

```yaml
dependencies:
  flutter:
    sdk: flutter

  permission_handler: ^11.3.1
  hive: ^2.2.3
  hive_flutter: ^1.1.0
  go_router: ^14.2.0
```

Criar esta estrutura inicial:

```text
lib/
├── core/
│   ├── permissions/
│   │   └── permission_service.dart
│   ├── storage/
│   │   └── local_storage_service.dart
│   └── routes/
│       └── app_router.dart
├── features/
│   ├── home/
│   │   └── presentation/
│   │       └── home_page.dart
│   └── history/
│       ├── data/
│       ├── domain/
│       └── presentation/
└── main.dart
```

<a id="primeira-implementacao-obrigatoria"></a>
### Primeira implementação obrigatória

Criar um serviço centralizado de permissões:

```dart
import 'package:permission_handler/permission_handler.dart';

class PermissionService {
  Future<bool> requestBluetoothPermissions() async {
    final statuses = await [
      Permission.bluetoothScan,
      Permission.bluetoothConnect,
      Permission.location,
    ].request();

    return statuses.values.every((status) => status.isGranted);
  }

  Future<bool> requestStoragePermission() async {
    final status = await Permission.storage.request();
    return status.isGranted;
  }
}
```

<a id="resultado-esperado-4"></a>
### Resultado esperado

Ao final do nível 1, você deve ter:

- App criado.
- Estrutura por features.
- Serviço de permissões.
- Navegação básica.
- Tela Home com botões para futuros módulos:
  - NFC.
  - Bluetooth.
  - Histórico.
  - Impressora.
  - Platform Channel.

---

<a id="nivel-2-nfc-playground-2"></a>
## 🟢 Nível 2 — NFC Playground

<a id="objetivo-7"></a>
### Objetivo

Criar uma tela para ler e escrever tags NFC.

<a id="pacote"></a>
### Pacote

```yaml
dependencies:
  nfc_manager: ^3.5.0
```

<a id="estrutura-da-feature"></a>
### Estrutura da feature

```text
lib/features/nfc/
├── data/
│   └── nfc_service.dart
├── domain/
│   └── nfc_tag_model.dart
└── presentation/
    └── nfc_playground_page.dart
```

<a id="servico-nfc"></a>
### Serviço NFC

```dart
import 'package:nfc_manager/nfc_manager.dart';

class NfcService {
  Future<bool> isAvailable() async {
    return await NfcManager.instance.isAvailable();
  }

  Future<void> startReading({
    required Function(Map<String, dynamic> data) onTagRead,
    required Function(String error) onError,
  }) async {
    try {
      await NfcManager.instance.startSession(
        onDiscovered: (NfcTag tag) async {
          onTagRead(tag.data);
          await NfcManager.instance.stopSession();
        },
      );
    } catch (e) {
      onError(e.toString());
      await NfcManager.instance.stopSession(errorMessage: e.toString());
    }
  }

  Future<void> stopReading() async {
    await NfcManager.instance.stopSession();
  }
}
```

<a id="tela-inicial-nfc"></a>
### Tela inicial NFC

```dart
import 'package:flutter/material.dart';
import '../data/nfc_service.dart';

class NfcPlaygroundPage extends StatefulWidget {
  const NfcPlaygroundPage({super.key});

  @override
  State<NfcPlaygroundPage> createState() => _NfcPlaygroundPageState();
}

class _NfcPlaygroundPageState extends State<NfcPlaygroundPage> {
  final _nfcService = NfcService();

  String _status = 'Aguardando leitura NFC...';

  Future<void> _readTag() async {
    final available = await _nfcService.isAvailable();

    if (!available) {
      setState(() {
        _status = 'NFC não disponível neste dispositivo.';
      });
      return;
    }

    setState(() {
      _status = 'Aproxime uma tag NFC.';
    });

    await _nfcService.startReading(
      onTagRead: (data) {
        setState(() {
          _status = data.toString();
        });
      },
      onError: (error) {
        setState(() {
          _status = 'Erro: $error';
        });
      },
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('NFC Playground'),
      ),
      body: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          children: [
            Text(_status),
            const SizedBox(height: 24),
            ElevatedButton(
              onPressed: _readTag,
              child: const Text('Ler tag NFC'),
            ),
          ],
        ),
      ),
    );
  }
}
```

<a id="resultado-esperado-5"></a>
### Resultado esperado

Você deve conseguir:

- Abrir a tela NFC.
- Validar se o aparelho possui NFC.
- Aproximar uma tag.
- Ver o conteúdo bruto da tag na tela.

Esse nível ainda não precisa interpretar JSON. O foco é fazer funcionar fisicamente.

---

<a id="nivel-3-nfc-com-json-e-acoes"></a>
## 🟡 Nível 3 — NFC com JSON e Ações

<a id="objetivo-8"></a>
### Objetivo

Transformar uma tag NFC em um comando para o app.

<a id="exemplo-de-payload-na-tag"></a>
### Exemplo de payload na tag

```json
{
  "version": 1,
  "type": "action",
  "action": "open_screen",
  "screen": "history"
}
```

<a id="criar-modelo-de-acao"></a>
### Criar modelo de ação

```dart
class NfcAction {
  final int version;
  final String type;
  final String action;
  final String? screen;

  NfcAction({
    required this.version,
    required this.type,
    required this.action,
    this.screen,
  });

  factory NfcAction.fromJson(Map<String, dynamic> json) {
    return NfcAction(
      version: json['version'],
      type: json['type'],
      action: json['action'],
      screen: json['screen'],
    );
  }
}
```

<a id="criar-interpretador"></a>
### Criar interpretador

```dart
import 'dart:convert';

class NfcPayloadParser {
  NfcAction parse(String payload) {
    final json = jsonDecode(payload);
    return NfcAction.fromJson(json);
  }
}
```

<a id="criar-executor-de-acoes"></a>
### Criar executor de ações

```dart
class NfcActionExecutor {
  void execute(NfcAction action) {
    switch (action.action) {
      case 'open_screen':
        // Navegar para a tela indicada.
        break;

      case 'register_event':
        // Salvar evento no histórico.
        break;

      case 'call_api':
        // Chamar backend.
        break;

      default:
        throw Exception('Ação NFC não suportada: ${action.action}');
    }
  }
}
```

<a id="resultado-esperado-6"></a>
### Resultado esperado

Ao final do nível 3, você deve conseguir:

- Ler uma tag NFC.
- Extrair um JSON.
- Converter o JSON em objeto Dart.
- Identificar qual ação deve ser executada.
- Preparar o app para navegar, registrar histórico ou chamar APIs.

---

<a id="nivel-4-historico-local-com-hive"></a>
## 🟡 Nível 4 — Histórico Local com Hive

<a id="objetivo-9"></a>
### Objetivo

Salvar todas as leituras NFC localmente.

<a id="modelo-de-historico"></a>
### Modelo de histórico

```dart
class HistoryItem {
  final String id;
  final String source;
  final String action;
  final String rawPayload;
  final DateTime createdAt;
  final bool success;

  HistoryItem({
    required this.id,
    required this.source,
    required this.action,
    required this.rawPayload,
    required this.createdAt,
    required this.success,
  });
}
```

<a id="servico-de-historico"></a>
### Serviço de histórico

```dart
import 'package:hive/hive.dart';

class HistoryService {
  static const String boxName = 'history';

  Future<void> saveEvent(Map<String, dynamic> event) async {
    final box = await Hive.openBox(boxName);
    await box.add(event);
  }

  Future<List<Map>> getEvents() async {
    final box = await Hive.openBox(boxName);
    return box.values.cast<Map>().toList();
  }

  Future<void> clear() async {
    final box = await Hive.openBox(boxName);
    await box.clear();
  }
}
```

<a id="inicializar-hive-no-main-dart"></a>
### Inicializar Hive no `main.dart`

```dart
import 'package:flutter/material.dart';
import 'package:hive_flutter/hive_flutter.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await Hive.initFlutter();

  runApp(const MyApp());
}
```

<a id="resultado-esperado-7"></a>
### Resultado esperado

Você deve ter:

- Histórico local das tags lidas.
- Data e hora da leitura.
- Payload lido.
- Resultado da execução.
- Tela para listar os eventos.

---

<a id="nivel-5-bluetooth-ble-com-esp32"></a>
## 🟠 Nível 5 — Bluetooth BLE com ESP32

<a id="objetivo-10"></a>
### Objetivo

Criar comunicação entre Flutter e um dispositivo BLE.

<a id="pacote-2"></a>
### Pacote

```yaml
dependencies:
  flutter_blue_plus: ^1.32.12
```

<a id="estrutura-2"></a>
### Estrutura

```text
lib/features/bluetooth/
├── data/
│   └── ble_service.dart
├── domain/
│   └── ble_device_model.dart
└── presentation/
    └── ble_scan_page.dart
```

<a id="servico-ble-inicial"></a>
### Serviço BLE inicial

```dart
import 'package:flutter_blue_plus/flutter_blue_plus.dart';

class BleService {
  Stream<List<ScanResult>> get scanResults => FlutterBluePlus.scanResults;

  Future<void> startScan() async {
    await FlutterBluePlus.startScan(
      timeout: const Duration(seconds: 5),
    );
  }

  Future<void> stopScan() async {
    await FlutterBluePlus.stopScan();
  }

  Future<void> connect(BluetoothDevice device) async {
    await device.connect();
  }

  Future<void> disconnect(BluetoothDevice device) async {
    await device.disconnect();
  }
}
```

<a id="tela-de-scan"></a>
### Tela de scan

```dart
class BleScanPage extends StatefulWidget {
  const BleScanPage({super.key});

  @override
  State<BleScanPage> createState() => _BleScanPageState();
}

class _BleScanPageState extends State<BleScanPage> {
  final _bleService = BleService();

  @override
  void initState() {
    super.initState();
    _bleService.startScan();
  }

  @override
  void dispose() {
    _bleService.stopScan();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return StreamBuilder(
      stream: _bleService.scanResults,
      builder: (context, snapshot) {
        final results = snapshot.data ?? [];

        return Scaffold(
          appBar: AppBar(
            title: const Text('BLE Scanner'),
          ),
          body: ListView.builder(
            itemCount: results.length,
            itemBuilder: (context, index) {
              final result = results[index];

              return ListTile(
                title: Text(result.device.platformName.isEmpty
                    ? 'Dispositivo sem nome'
                    : result.device.platformName),
                subtitle: Text('RSSI: ${result.rssi}'),
                onTap: () {
                  _bleService.connect(result.device);
                },
              );
            },
          ),
        );
      },
    );
  }
}
```

<a id="resultado-esperado-8"></a>
### Resultado esperado

Você deve conseguir:

- Escanear dispositivos BLE próximos.
- Listar nome e sinal.
- Conectar em um dispositivo.
- Desconectar.
- Preparar o caminho para ler services e characteristics.

---

<a id="nivel-6-nfc-backend"></a>
## 🔴 Nível 6 — NFC + Backend

<a id="objetivo-11"></a>
### Objetivo

Parar de colocar dados importantes na tag NFC.

A tag deve guardar apenas algo assim:

```json
{
  "type": "equipment",
  "id": "leg_press_01"
}
```

O app lê o ID e consulta o backend.

<a id="fluxo-tecnico"></a>
### Fluxo técnico

```text
Tag NFC lida
↓
App extrai type e id
↓
App chama backend
↓
Backend retorna dados reais
↓
App exibe informação
↓
App registra histórico local
```

<a id="exemplo-de-repository"></a>
### Exemplo de repository

```dart
class EquipmentRepository {
  Future<Map<String, dynamic>> getEquipmentById(String id) async {
    // Aqui você pode usar Firebase, Supabase ou API REST.
    return {
      'id': id,
      'name': 'Leg Press',
      'description': 'Equipamento para treino de pernas',
    };
  }
}
```

<a id="resultado-esperado-9"></a>
### Resultado esperado

Você deve conseguir:

- Ler identificador via NFC.
- Buscar dados reais fora da tag.
- Exibir os dados no app.
- Salvar o evento no histórico.
- Tratar erro caso o backend não responda.

---

<a id="nivel-7-nfc-impressora-termica"></a>
## 🔴 Nível 7 — NFC + Impressora Térmica

<a id="objetivo-12"></a>
### Objetivo

Ler uma tag NFC, registrar uma operação e imprimir um comprovante.

<a id="fluxo"></a>
### Fluxo

```text
Ler NFC
↓
Interpretar ação
↓
Salvar histórico
↓
Montar comprovante
↓
Enviar para impressora Bluetooth
```

<a id="exemplo-de-comprovante"></a>
### Exemplo de comprovante

```text
COMPROVANTE DE LEITURA NFC

Data: 06/05/2026
Tipo: equipment
ID: leg_press_01
Resultado: Sucesso
```

<a id="servico-inicial-de-impressao"></a>
### Serviço inicial de impressão

```dart
class ReceiptBuilder {
  String buildNfcReceipt({
    required String type,
    required String id,
    required DateTime date,
    required bool success,
  }) {
    return '''
COMPROVANTE DE LEITURA NFC

Data: $date
Tipo: $type
ID: $id
Resultado: ${success ? 'Sucesso' : 'Falha'}
''';
  }
}
```

<a id="resultado-esperado-10"></a>
### Resultado esperado

Você deve conseguir:

- Gerar um texto de comprovante.
- Visualizar o comprovante na tela.
- Depois integrar com a impressora real.
- Separar a montagem do recibo da lógica de NFC.

---

<a id="nivel-8-platform-channel"></a>
## 🟣 Nível 8 — Platform Channel

<a id="objetivo-13"></a>
### Objetivo

Aprender a chamar código nativo Android pelo Flutter.

<a id="dart"></a>
### Dart

```dart
import 'package:flutter/services.dart';

class NativeDeviceService {
  static const _channel = MethodChannel('hardware_lab/device');

  Future<int> getBatteryLevel() async {
    final result = await _channel.invokeMethod<int>('getBatteryLevel');
    return result ?? 0;
  }
}
```

<a id="android-kotlin"></a>
### Android Kotlin

No arquivo `MainActivity.kt`:

```kotlin
package com.example.flutter_hardware_lab

import android.os.BatteryManager
import android.content.Context
import io.flutter.embedding.android.FlutterActivity
import io.flutter.embedding.engine.FlutterEngine
import io.flutter.plugin.common.MethodChannel

class MainActivity: FlutterActivity() {
    private val CHANNEL = "hardware_lab/device"

    override fun configureFlutterEngine(flutterEngine: FlutterEngine) {
        super.configureFlutterEngine(flutterEngine)

        MethodChannel(
            flutterEngine.dartExecutor.binaryMessenger,
            CHANNEL
        ).setMethodCallHandler { call, result ->
            if (call.method == "getBatteryLevel") {
                val batteryManager = getSystemService(Context.BATTERY_SERVICE) as BatteryManager
                val batteryLevel = batteryManager.getIntProperty(
                    BatteryManager.BATTERY_PROPERTY_CAPACITY
                )
                result.success(batteryLevel)
            } else {
                result.notImplemented()
            }
        }
    }
}
```

<a id="resultado-esperado-11"></a>
### Resultado esperado

Você deve conseguir:

- Criar um canal Flutter → Android.
- Chamar um método nativo.
- Receber resposta no Dart.
- Entender como integrar SDKs nativos no futuro.

---

<a id="evolucao-pratica-por-projeto"></a>
# 📌 Evolução Prática por Projeto

<a id="projeto-1-nfc-playground"></a>
## Projeto 1 — NFC Playground

Implementa:

- Tela de leitura NFC.
- Tela de escrita NFC.
- Exibição do payload bruto.
- Testes com 5 tags diferentes.

<a id="projeto-2-nfc-actions"></a>
## Projeto 2 — NFC Actions

Implementa:

- JSON na tag.
- Parser.
- Executor de ações.
- Navegação baseada no payload.
- Registro de histórico local.

<a id="projeto-3-controle-de-presenca-nfc"></a>
## Projeto 3 — Controle de Presença NFC

Implementa:

- Tag com ID.
- Consulta em backend.
- Registro de entrada.
- Histórico local.
- Modo offline simples.

<a id="projeto-4-app-ble-com-esp32"></a>
## Projeto 4 — App BLE com ESP32

Implementa:

- Scan BLE.
- Conexão.
- Leitura de dados.
- Escrita de comandos.
- Stream de notificações.

<a id="projeto-5-nfc-impressora"></a>
## Projeto 5 — NFC + Impressora

Implementa:

- Leitura NFC.
- Registro da operação.
- Geração de comprovante.
- Impressão via Bluetooth.

---

<a id="nova-definicao-dos-niveis"></a>
# ✅ Nova definição dos níveis

| Nível | Nome                  | Implementação real                            |
| ----- | --------------------- | --------------------------------------------- |
| 1     | Base Flutter Hardware | Projeto criado, permissões, rotas e estrutura |
| 2     | NFC Playground        | Leitura e escrita NFC                         |
| 3     | NFC Actions           | JSON, parser e executor de ações              |
| 4     | Histórico Local       | Hive salvando eventos                         |
| 5     | BLE Scanner           | Scan, conexão e leitura BLE                   |
| 6     | Backend               | Tag com ID e consulta externa                 |
| 7     | Impressão             | Comprovante gerado e enviado                  |
| 8     | Nativo                | Platform Channel Android                      |

---

<a id="ordem-recomendada-de-implementacao"></a>
# 🧭 Ordem Recomendada de Implementação

<a id="etapa-1-preparar-o-projeto"></a>
## Etapa 1 — Preparar o projeto

- Criar app Flutter.
- Configurar dependências.
- Criar estrutura por features.
- Criar tela Home.
- Criar rotas.

<a id="etapa-2-fazer-nfc-funcionar"></a>
## Etapa 2 — Fazer NFC funcionar

- Instalar `nfc_manager`.
- Criar `NfcService`.
- Validar disponibilidade de NFC.
- Ler uma tag física.
- Mostrar conteúdo bruto na tela.

<a id="etapa-3-estruturar-payload"></a>
## Etapa 3 — Estruturar payload

- Gravar JSON em uma tag.
- Ler JSON da tag.
- Converter JSON para objeto Dart.
- Validar campos obrigatórios.
- Tratar payload inválido.

<a id="etapa-4-criar-acoes"></a>
## Etapa 4 — Criar ações

- Criar `NfcAction`.
- Criar `NfcPayloadParser`.
- Criar `NfcActionExecutor`.
- Implementar ação `open_screen`.
- Implementar ação `register_event`.

<a id="etapa-5-salvar-historico"></a>
## Etapa 5 — Salvar histórico

- Inicializar Hive.
- Criar box de histórico.
- Salvar leitura NFC.
- Listar histórico em tela.
- Limpar histórico.

<a id="etapa-6-integrar-ble"></a>
## Etapa 6 — Integrar BLE

- Instalar `flutter_blue_plus`.
- Solicitar permissões.
- Fazer scan.
- Listar dispositivos.
- Conectar e desconectar.
- Evoluir para leitura de Services e Characteristics.

<a id="etapa-7-integrar-backend"></a>
## Etapa 7 — Integrar backend

- Criar repository.
- Consultar dados por ID da tag.
- Tratar erro de rede.
- Usar Hive como cache.
- Sincronizar quando voltar internet.

<a id="etapa-8-evoluir-para-produto"></a>
## Etapa 8 — Evoluir para produto

- Criar fluxo configurável.
- Criar automações.
- Registrar logs.
- Imprimir comprovantes.
- Criar integrações nativas quando necessário.

---

<a id="checklist-de-estudos-por-tecnologia"></a>
# 🧪 Checklist de Estudos por Tecnologia

<a id="flutter"></a>
## Flutter

- [ ] StatefulWidget e StatelessWidget.
- [ ] Navegação com rotas.
- [ ] Async/Await.
- [ ] Streams.
- [ ] Tratamento de erro.
- [ ] Organização por features.
- [ ] Separação entre data, domain e presentation.

<a id="nfc-5"></a>
## NFC

- [ ] Validar disponibilidade NFC.
- [ ] Iniciar sessão NFC.
- [ ] Ler tag.
- [ ] Escrever texto.
- [ ] Escrever URL.
- [ ] Escrever JSON.
- [ ] Interpretar payload.
- [ ] Executar ação a partir da tag.

<a id="hive-2"></a>
## Hive

- [ ] Inicializar Hive.
- [ ] Criar box.
- [ ] Salvar evento.
- [ ] Listar eventos.
- [ ] Atualizar evento.
- [ ] Limpar histórico.

<a id="ble"></a>
## BLE

- [ ] Solicitar permissões.
- [ ] Fazer scan.
- [ ] Listar dispositivos.
- [ ] Conectar.
- [ ] Descobrir services.
- [ ] Descobrir characteristics.
- [ ] Ler dados.
- [ ] Escrever comandos.
- [ ] Escutar notificações.
- [ ] Tratar desconexão.

<a id="backend"></a>
## Backend

- [ ] Criar endpoint ou coleção.
- [ ] Consultar por ID.
- [ ] Tratar erro.
- [ ] Trabalhar offline.
- [ ] Sincronizar histórico.

<a id="impressora-termica-5"></a>
## Impressora térmica

- [ ] Escolher modelo compatível.
- [ ] Parear via Bluetooth.
- [ ] Gerar texto de comprovante.
- [ ] Enviar impressão.
- [ ] Tratar falha de conexão.

<a id="platform-channel-3"></a>
## Platform Channel

- [ ] Criar MethodChannel no Dart.
- [ ] Criar handler no Android.
- [ ] Retornar valor nativo.
- [ ] Tratar erro nativo.
- [ ] Evoluir para integração com SDK externo.

---

<a id="como-transformar-este-guia-em-estudo-diario"></a>
# 📚 Como transformar este guia em estudo diário

<a id="dia-1"></a>
## Dia 1

- Criar projeto Flutter.
- Rodar no celular físico.
- Criar tela Home.

<a id="dia-2"></a>
## Dia 2

- Criar estrutura `core` e `features`.
- Adicionar `go_router`.
- Criar navegação entre Home e NFC.

<a id="dia-3"></a>
## Dia 3

- Instalar `nfc_manager`.
- Criar `NfcService`.
- Validar se NFC está disponível.

<a id="dia-4"></a>
## Dia 4

- Ler primeira tag NFC.
- Mostrar payload bruto.
- Testar com os 5 cartões.

<a id="dia-5"></a>
## Dia 5

- Criar payload JSON.
- Criar modelo `NfcAction`.
- Criar parser.

<a id="dia-6"></a>
## Dia 6

- Criar executor de ação.
- Implementar navegação baseada no JSON.

<a id="dia-7"></a>
## Dia 7

- Instalar Hive.
- Salvar histórico das leituras.
- Criar tela de histórico.

<a id="depois-da-primeira-semana"></a>
## Depois da primeira semana

Avance para BLE, backend, impressora e Platform Channels sem abandonar o projeto principal. A cada nova tecnologia, adicione uma feature isolada ao mesmo app.

---

<a id="observacao-importante"></a>
# 🧠 Observação importante

O melhor caminho é começar pequeno e funcional. Primeiro faça o **NFC Playground** funcionar em um celular físico. Depois evolua para JSON, histórico, backend, BLE e impressão. Assim você aprende cada tecnologia com resultado visível, sem se perder em arquitetura antes de ter algo funcionando.
