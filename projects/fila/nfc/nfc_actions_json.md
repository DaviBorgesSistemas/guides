# JSON das actions NFC

Fonte: protótipo [nfc-lab.html](prototypes/todos/nfc-lab.html) (`tagMocks` e `buildDetailHTML`).
O protótipo guarda cada mock como `{action, type, detailKey, detailVal}`. Os JSONs abaixo são o payload montado a partir disso.

> Só o `open_screen` aparece completo no protótipo. Nos outros quatro, o `action` e o campo extra vêm do mock, mas a posição do `action` dentro do JSON é dedução. Confirmar antes de fixar o contrato do parser.

## Padrão

Toda action simples segue o mesmo envelope:

```json
{ "version": int, "type": "action", "action": string, "<campo extra>": string }
```

- `type` é o formato do payload: `"action"` (action simples) ou `"automation"` (várias actions, ver abaixo). Não é o domínio da action.
- Cada `action` exige um campo extra, sempre `String`:

| action | campo extra |
|---|---|
| `open_screen` | `screen` |
| `register_event` | `event` |
| `ble_command` | `command` |
| `api_call` | `id` |
| `print_receipt` | `id` |

- Se `type` não for `"action"`, o `action` for desconhecido ou faltar o campo extra, a tag não é tratada como action.

## Payload gravado na tag (NDEF)

### open_screen

```json
{ "version": 1, "type": "action", "action": "open_screen", "screen": "history" }
```

### register_event

```json
{ "version": 1, "type": "action", "action": "register_event", "event": "checkin" }
```

### api_call

```json
{ "version": 1, "type": "action", "action": "api_call", "id": "leg_press_01" }
```

### ble_command

```json
{ "version": 1, "type": "action", "action": "ble_command", "command": "LED_ON" }
```

### print_receipt

```json
{ "version": 1, "type": "action", "action": "print_receipt", "id": "bench_press_02" }
```

### automation (fluxo completo: BLE → API → impressão)

O protótipo descreve esse fluxo ("tag com automação multi-etapa", `grand_full`), mas não define o JSON. O formato abaixo é **proposta**, não vem do protótipo.

```json
{
  "version": 1,
  "type": "automation",
  "id": "leg_press_01",
  "actions": [
    { "action": "ble_command", "command": "LED_ON" },
    { "action": "api_call" },
    { "action": "print_receipt" }
  ]
}
```

- A ordem do array `actions` é a ordem de execução.
- As ações seguintes reaproveitam o `id` da tag.
- O `print_receipt` usa os dados devolvidos pelo `api_call`.

## Modelo no app

[nfc_action.dart](../lib/feature/nfc/domain/nfc_action.dart): `NfcAction` tem 4 atributos, `version`, `type`, `action` e `param`. O `param` guarda o valor do campo extra da tabela acima (`screen`, `event`, `command` ou `id`).

`NfcAction.tryParse(String? raw)` devolve `null` quando o texto não é uma action válida. O `automation` ainda não é lido por ele.

## Fluxos do protótipo e payload de cada um

| Fluxo | Payload |
|---|---|
| NFC → BLE → ESP32 | `ble_command` |
| NFC → Backend (Supabase) | `api_call` |
| NFC → Backend (offline / cache) | o mesmo `api_call`; o fallback para o Hive é do app, não muda a tag |
| NFC → Impressora térmica | `print_receipt` |
| NFC → BLE → API → Impressão | `automation` (proposta acima) |

## O que cada ação faz

Só o `api_call` chama a API. Os outros rodam no app.

| Ação | Onde roda | Efeito |
|---|---|---|
| `open_screen` | app | navega para a tela `screen` |
| `register_event` | app | grava o `event` no histórico local (sqflite), com timestamp |
| `api_call` | **API** | consulta o equipamento pelo `id` |
| `ble_command` | app → ESP32 | envia o `command` por BLE (exige ESP32 conectado) |
| `print_receipt` | app → impressora | imprime o comprovante do `id` |

## Contrato da API (`api_call`)

Requisição:

```
GET /equipment/{id}
```

Resposta de exemplo do protótipo:

```json
{
  "status": 200,
  "id": "leg_press_01",
  "available": true
}
```

O protótipo também tem o fluxo "NFC → Backend (Supabase)", que consulta o equipamento e guarda em cache no Hive. O `GET /equipment/{id}` acima é uma simplificação. O mock `equipment` do protótipo tem ainda o campo `"label": "Leg Press"`, que pode entrar na resposta.
