# Tagfit — Arquitetura

> Atualizado em 2026-12-07. Base: **proposta, ainda sem código.** Vem do conceito original (antigo `gymtag.md`) e do protótipo; os services de NFC, BLE e impressora virão do NFC Lab (`C:/Projetos/mine/DeviceHub`). Visão de produto na [DOCUMENTACAO.md](DOCUMENTACAO.md).

## 1. Visão em camadas

Flutter, Hive e `go_router`, por feature. O domínio (séries, recorde, volume, sugestão de carga) fica em Dart puro e vem do núcleo do Evolift **(proposta)**.

```mermaid
flowchart LR
    T["🏷️ Tag NFC<br/>{type, id}"] --> N["NfcService"]
    N --> E["Equipment<br/>(catálogo)"]
    E --> W["Registro de séries<br/>(domínio, Dart puro)"]
    W --> H[("Hive<br/>no aparelho")]
    B["💓 BLE<br/>monitor cardíaco"] --> W
    W --> P["🧾 Impressora BT 58 mm"]
    E -. consulta .-> S["Backend<br/>(a decidir)"]
```

A tag **não guarda dados da máquina**, só um identificador. Com o `id` o app busca nome, músculo, última carga e recorde; assim qualquer informação muda sem regravar tag física.

```json
{ "type": "equipment", "id": "leg_press_01" }
```

## 2. Decisões

| Tema | Escolha | Descartado | Por quê |
|---|---|---|---|
| Identificação | Tag com só o `id` | Dados completos na tag | Atualizar sem regravar tags |
| Persistência | Hive, offline | Só backend | Academia tem sinal ruim |
| Domínio | Dart puro, herdado do Evolift | Reescrever as regras | Uma regra de recorde e de sugestão para os dois apps |
| Backend | `supabase_flutter` ou Firebase **(em aberto)** | | Só o catálogo de máquinas e as fichas precisam dele |
| Navegação | `go_router` | `Navigator` manual | Mesmo padrão do Evolift |
| Hardware | Celular Android físico | Emulador | O emulador não tem NFC nem BLE |

## 3. Estrutura de pastas

```
lib/
├── core/
│   ├── permissions/      ← Bluetooth, localização, armazenamento
│   ├── routes/           ← go_router
│   └── storage/          ← inicialização do Hive
└── features/
    ├── nfc/              ← NfcService, NfcPayload, tela de scan
    ├── equipment/        ← Equipment, repositório, cartão da máquina
    ├── workout/          ← Set, Exercise, Session, regra de recorde, registro
    ├── history/          ← HistoryService (Hive), filtros
    ├── bluetooth/        ← BleService, HeartRateDevice, gráfico de BPM
    └── printer/          ← PrinterService, ReceiptBuilder, pré-visualização
```

Cada feature segue `data` (NFC, BLE, backend, Hive), `domain` (modelos e regras) e `presentation` (telas e estado).

## 4. Modelo de dados

| Entidade | Campos principais | Relações |
|---|---|---|
| Equipment | `id`, `name`, `muscle`, `category`, `lastWeight`, `personalRecord`, `totalSessions` | Vem do backend; a tag aponta para ela |
| WorkoutSet | `weight`, `reps`, `isPersonalRecord`, `createdAt` | Pertence a uma Session |
| Session | `id`, `equipmentId`, `equipmentName`, `sets`, `heartRateBpm`, `totalVolume`, `date` | Salva no Hive |

O protótipo vai além: tem **fichas** (Treino A/B/C em rotação), **esforço percebido** por exercício e **anotação** por máquina. Esses campos entram no modelo se a triagem da [DOCUMENTACAO.md](DOCUMENTACAO.md) os mantiver **(a decidir)**.

## 5. Fluxos de ponta a ponta

```mermaid
flowchart TD
    A["Aproxima o celular da máquina"] --> B["Lê a tag → {type, id}"]
    B --> C["Busca Equipment pelo id"]
    C --> D["Mostra nome, última carga, recorde, sugestão"]
    D --> E["Registra séries (peso × reps)"]
    E --> F["Salva no Hive"]
    F --> G{"Imprimir?"}
    G -- sim --> H["Comprovante na impressora BT"]
```

**Quando falha:** tag ilegível ou com `type` desconhecido mostra erro e permite escolher a máquina na lista; sem rede, usa o último catálogo guardado; sem impressora pareada, o comprovante fica só na tela **(proposta)**.

## 6. Integrações externas

| Serviço | Para quê | Configuração necessária |
|---|---|---|
| Tags NFC NTAG215 | Uma por máquina | Gravar o payload JSON acima |
| Monitor cardíaco BLE (Polar H10 ou similar) | BPM em tempo real e FC na sessão | Permissões de Bluetooth e localização |
| Impressora térmica BT 58 mm | Comprovante do treino | SDK do fabricante (ESC/POS) |
| Backend (Supabase ou Firebase) | Catálogo de máquinas e fichas | A decidir |

Pacotes **(do conceito original, versões não conferidas)**: `nfc_manager ^3.5.0`, `flutter_blue_plus ^1.32.12`, `hive ^2.2.3` + `hive_flutter ^1.1.0`, `go_router ^14.2.0`, `permission_handler ^11.3.1`.

## 7. Segurança

Tag só guarda um identificador, sem dado pessoal. Falta decidir quem pode gravar tags e se o `id` precisa de assinatura para impedir tag falsa **(em aberto)**. Dados de treino ficam no aparelho.

## 8. Testes e entrega

NFC, BLE e impressora só se testam em aparelho Android físico. O domínio (recorde, volume, sugestão de carga) é Dart puro e leva testes unitários. Ainda não há código nem pipeline.
