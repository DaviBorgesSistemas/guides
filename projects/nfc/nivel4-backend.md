# Nível 4 — Backend (NFC + API)

## O que o guia e o protótipo definem

Fonte: `prototype/ESP32_Flutter_NFC_Guia_Completo.md` (seção 25) + `prototype/nfc-lab-blue.html` (tela `#s-backend`).

**Conceito:** a tag NFC guarda só um ID leve (`{ type, id }`). O app lê a tag, usa o ID para
consultar um backend (Supabase) e busca os dados reais do "equipamento". Se a consulta falhar
(sem internet, etc.), cai para um cache local (Hive) salvo da última consulta bem-sucedida.

```
Tag NFC lida → App extrai { type, id }
    ↓
Repository.getById(type, id)
    ├── Tenta fetch no Supabase → salva no cache Hive
    └── Falha → carrega do cache Hive
    ↓
App exibe dados reais
    ↓
HistoryService.saveEvent(success/failure)
```

## Peças que o guia propõe

1. **`Equipment`** — modelo do dado retornado (`id`, `name`, `type`, `description`, `videoUrl`, `muscleGroups`).
2. **`EquipmentRepository`** — busca no Supabase (`supabase.from('equipments').select().eq('id', id).single()`),
   grava resultado no Hive (`equipment_cache` box), e em caso de erro faz fallback pro cache.
3. **Tela (`BackendPage`)** — reproduz o fluxo visual em 5 passos:
   1. Tag NFC lida (mock/real)
   2. Extrair ID
   3. Consultar API
   4. Exibir dados
   5. Salvar histórico
   Mais um card com "status da conexão" (latência) e outro com o JSON de resposta.

## O que já existe no projeto (`c:\Projetos\mine\DeviceHub`)

- `hive` + `hive_flutter` **já estão no `pubspec.yaml`** → cache local pronto para usar.
- **`supabase_flutter` NÃO está no `pubspec.yaml`** → precisa ser adicionado, e é preciso um
  projeto Supabase real (URL + anon key) para funcionar de verdade.
- `BackendPage` atual (`lib/features/backend/backend_page.dart`) está vazia (só um `Scaffold` com `Container()`).
- Padrão de arquitetura usado nos outros níveis (NFC, BLE): `Controller` com `ValueNotifier<Estado>`
  + `Page` (StatefulWidget) que escuta via `ValueListenableBuilder`, com widgets de estado no
  design system (`device_hub_ble_states.dart`, `device_hub_nfc_states.dart`).

## Duas formas de implementar, e o que muda

| | Simulação (mock) | Supabase real |
|---|---|---|
| Dependência nova | Nenhuma | `supabase_flutter` no pubspec |
| Credenciais externas | Não precisa | Precisa criar projeto Supabase + tabela `equipments` + URL/anon key |
| Fluxo visual (5 passos, JSON, latência) | Idêntico — dados mockados em memória, como no protótipo HTML (`simApi()`) | Idêntico — só que os dados vêm de verdade |
| Cache Hive | Opcional (não essencial se já é mock) | Faz sentido de verdade — fallback real para quando a API cair |
| Esforço | Baixo — só UI + Controller | Médio/alto — precisa configurar conta Supabase, tabela, políticas RLS, seed de dados |

## Sugestão

Dá pra fazer **em duas etapas**, reaproveitando 100% do trabalho:

1. **Agora:** implementar o fluxo completo (`BackendController` + `BackendPage`) com dados
   mockados (iguais aos 3 exemplos do protótipo: `leg_press_01`, `bench_press_02`, `pull_down_03`),
   já estruturado atrás de um `EquipmentRepository` com uma interface abstrata.
2. **Depois:** quando tiver o projeto Supabase criado, trocar só a implementação do
   `EquipmentRepository` (de mock para `supabase_flutter` real) e ligar o cache Hive como fallback
   — sem tocar na `BackendPage` nem no `Controller`.

Isso segue o mesmo padrão dos outros níveis do guia (repository abstraído da UI) e evita bloquear
a implementação da tela por causa de uma conta Supabase que ainda não existe.

---

## Fluxo entre telas — Nível 2 (NFC) → Nível 4 (Backend)

### Estado atual do código

Hoje o `NfcController` (`lib/features/nfc/presentation/nfc_controller.dart`) e a `NfcPage`
são **isolados**: ao ler uma tag, o resultado (`currentRecords`) fica só na memória do
controller daquela tela. Não existe persistência nem navegação automática para outra tela
depois da leitura. A `BackendPage` também não lê nada do Nível 2 hoje — está vazia.

Ou seja: **a integração que você está descrevendo (ler no N2 → salvar → visualizar no N4)
ainda não existe** — é isso que falta desenhar/implementar.

### Como o guia resolve isso (seção 19 — Fluxo de dados NFC completo)

```
Tag aproximada
    ↓
NfcService.startSession()
    ↓
NfcPayloadParser.parse(rawBytes)
    ↓
NfcAction.fromJson(payload)
    ↓
NfcActionExecutor.execute(action)
    ├── navigate    → go_router.push(screen)
    ├── api_call    → Repository.getById(id)   ← é isto que liga N2 ao N4
    ├── ble_command → BleService.write(command) → ESP32
    ├── print       → PrinterService.print(receipt)
    └── register    → HistoryService.save(event)
```

A tag NFC carrega um payload tipado (JSON leve, ex: `{ "type": "equipment", "id": "leg_press_01" }`).
Depois de ler, um **executor de ação** decide o que fazer com esse payload — no seu caso,
a ação é `api_call`, que aciona o `EquipmentRepository.getById(id)`.

### Fluxo de telas proposto

```
┌─────────────────────┐
│   Nível 2 — NFC      │
│   (NfcPage)          │
│                       │
│  1. Usuário aproxima  │
│     a tag             │
│  2. NfcController lê  │
│     o payload NDEF    │
│     { type, id }      │
└──────────┬───────────┘
           │ ao detectar payload do tipo "equipment"
           │ (ex: botão "Consultar Backend" ou navegação automática)
           ▼
┌─────────────────────┐
│  EquipmentRepository  │
│  .getById(id)         │
│                       │
│  ├─ tenta Supabase    │──► salva resultado no Hive (equipment_cache)
│  └─ falha → Hive      │
└──────────┬───────────┘
           │ resultado (Equipment) + registro de evento
           ▼
┌─────────────────────┐      ┌──────────────────────┐
│  HistoryService       │      │  Nível 4 — Backend    │
│  .saveEvent(...)      │      │  (BackendPage)         │
│  (Hive: box history)  │      │                        │
└───────────────────────┘      │  Exibe o fluxo técnico │
                                │  (5 passos) + JSON do  │
                                │  Equipment retornado    │
                                └───────────────────────┘
```

### Opção A em detalhe — navegação condicional

Sim, é isso: o app **não redireciona sempre**. Só tags com o payload no formato esperado
disparam a navegação para o Nível 4. Qualquer outra tag (texto livre, URL, Wi-Fi, JSON sem
esse formato) continua só sendo exibida na própria tela do Nível 2, como já funciona hoje.

#### 1. Qual o "padrão correto" que identifica uma tag de equipamento

Hoje o `decodeNdefRecord` (`nfc_payload_parser.dart`) já devolve o payload decodificado como
`String?` — inclusive quando é um JSON (`Text Record` cujo texto começa com `{`, ou `MIME
Record application/json`). Falta uma camada que:

1. Tente `jsonDecode` nesse `String?`.
2. Valide um "envelope" mínimo — o mesmo formato que o guia usa nos exemplos (seção 18 e 27):

```json
{ "version": 1, "type": "equipment", "id": "leg_press_01" }
```

O **padrão de detecção** seria: `Map<String, dynamic>` válido, contendo as chaves
`"type": "equipment"` e `"id"` (String não vazia). Esse é o contrato mínimo — dá pra estender
depois com mais `type`s (ex.: `"action"`, do Nível 6) sem quebrar nada, porque cada `type`
decide para onde o app navega:

| `type` no JSON da tag | Reconhecido hoje? | Ação |
|---|---|---|
| `"equipment"` | Novo — a implementar | Navega para `BackendPage` com o `id` |
| ausente / JSON inválido / texto puro / URL | Já tratado (fica na própria tela) | Só exibe o payload decodificado no Nível 2, sem navegar |

Isso equivale a um recorte pequeno do `NfcAction`/`NfcActionExecutor` que o guia descreve
completo só no Nível 6 — aqui adianta-se apenas o caso `type: "equipment"`, sem montar o
executor genérico de ações ainda.

#### 2. O redirecionamento

No `NfcController.startScanning()` (`nfc_controller.dart:113-126`), dentro do callback
`onTagRead`, depois de `currentRecords = records; _setState(NfcState.scanned)`, entra uma
checagem extra:

```
onTagRead: (records) {
  ...
  _setState(NfcState.scanned);

  final equipmentId = tryExtractEquipmentId(records); // novo helper
  if (equipmentId != null) {
    // navega para o Nível 4 passando o id (ex: context.push('/backend?id=$equipmentId'))
  }
}
```

Como o `NfcController` não tem `BuildContext`, a navegação em si dispara a partir da
`NfcPage` (que tem acesso ao `context` do `go_router`) — por exemplo expondo um
`ValueNotifier<String?> equipmentIdToOpen` no controller, que a `NfcPage` escuta e usa pra
navegar assim que muda.

#### 3. O que grava no Hive — e quando

**Toda tag lida deveria ser gravada?** Sim, faz sentido gravar **todo evento de leitura**
(sucesso ou erro) no histórico — é exatamente o propósito do Nível 7 (`HistoryService` /
box `history`), e assim o Histórico (Nível 7, quando implementado) mostra tudo que passou
pelo NFC, não só as tags de equipamento.

| O que grava | Quando | Box Hive | Campos |
|---|---|---|---|
| Todo evento de leitura NFC | Sempre que uma tag é lida (com ou sem match de `equipment`) | `history` | `source: 'nfc'`, `action` (ex.: `'tag_read'`), `rawPayload` (string decodificada), `createdAt`, `success`, `errorMessage?` — schema já definido no guia, seção 28 |
| Resposta do backend para um `id` de equipamento | Toda vez que `EquipmentRepository.getById(id)` responde com sucesso | `equipment_cache` | `id` → `Equipment` (json), é um **cache por id** (sobrescreve a última versão conhecida), não uma lista de eventos |
| Evento de consulta ao backend (sucesso/falha da API) | Depois de tentar consultar Supabase, dentro do fluxo dos 5 passos do Nível 4 | `history` | `source: 'api'`, `action: 'equipment_query'`, `rawPayload` (o `id` ou o JSON retornado), `success` |

Ou seja, são **dois boxes com propósitos diferentes**:
- `history` → log de tudo que aconteceu (append-only, para a tela de Histórico).
- `equipment_cache` → estado atual por `id` (upsert, só para fallback offline do Backend).

A tag lida no Nível 2 sempre gera **uma entrada em `history`**; só quando o `type` é
`"equipment"` é que, além disso, dispara a navegação e (depois da consulta) mais uma
entrada em `history` para o resultado da API, e um upsert em `equipment_cache`.

---

## Padrão do conteúdo da tag NFC — Nível 3 (BLE) vs Nível 4 (Backend)

### Nível 3 — comando BLE para o ESP32

Formato completo `NfcAction` (seção 27 do guia), com `type: "action"` e `action: "ble_command"`:

```json
{
  "version": 1,
  "type": "action",
  "action": "ble_command",
  "params": {
    "deviceId": "ESP32-NFC-Lab",
    "command": "LED_ON"
  }
}
```

- `deviceId` precisa bater com o nome anunciado no firmware (`BLEDevice::init("ESP32-NFC-Lab")`, seção 15).
- `command` é a string que cai direto no `onWrite()` do ESP32 (ex.: `"LED_ON"` / `"LED_OFF"`).
- O `NfcActionExecutor.execute` (seção 27) casa `action == 'ble_command'` e chama
  `bleService.writeCommand(deviceId, command)`.

### Nível 4 — consulta ao backend

Aqui o guia descreve **dois formatos diferentes em seções diferentes**, e eles não batem:

**Seções 18 e 25 (+ este documento)** usam um envelope leve, sem o wrapper `action`:

```json
{ "version": 1, "type": "equipment", "id": "leg_press_01" }
```

**Seção 27** (formato `NfcAction` genérico, o mesmo usado no Nível 3) usaria `action: "api_call"`:

```json
{
  "version": 1,
  "type": "action",
  "action": "api_call",
  "params": {
    "endpoint": "equipments",
    "id": "leg_press_01"
  }
}
```

### ⚠️ Inconsistência a resolver

O Nível 4 foi especificado de duas formas no guia: a seção 18/25 antecipa um formato
simplificado só para equipamento (`type: "equipment"`), enquanto a seção 27 generaliza tudo
sob o envelope `NfcAction`/`action: "api_call"`. A seção "Opção A" deste documento já reconhece
isso ao chamar `type: "equipment"` de "um recorte pequeno do `NfcAction` que o guia descreve
completo só no Nível 6".

**Ainda não decidido:** qual dos dois formatos vira o padrão real da tag no projeto — manter o
envelope leve (`type: "equipment"`, mais simples de detectar no Nível 2 sem montar o executor
genérico) ou já adotar o `NfcAction` completo (`type: "action"`, `action: "api_call"`, mais
consistente com o Nível 3 e o Nível 6, mas exige o executor de ações pronto mais cedo).
