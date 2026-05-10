# GymTag

Aplicativo de academia onde cada máquina tem uma tag NFC colada nela. O usuário aproxima o celular, o app identifica o equipamento, carrega o histórico e permite registrar a série na hora — sem digitar nada, sem procurar nada.

---

## Conceito central

A tag NFC **não armazena dados da máquina**. Ela carrega apenas um identificador:

```json
{ "type": "equipment", "id": "leg_press_01" }
```

Com esse ID o app consulta o backend e carrega nome, grupo muscular, última carga, PR e sugestão de progressão. Isso significa que qualquer informação pode ser atualizada sem regravar nenhuma tag física.

---

## Telas

| Tela | Função |
|------|--------|
| Home | Resumo do treino em andamento, BPM atual, botão de scan rápido |
| Scan / Máquina | Leitura NFC, dados do equipamento, registro de séries |
| Histórico | Sessões anteriores filtradas por grupo muscular |
| Dispositivos | Conexão BLE com monitor cardíaco e outros sensores |

---

## Fluxo principal

```
Usuário aproxima o celular da máquina
↓
App lê tag NFC → extrai { type, id }
↓
Consulta backend com o id
↓
Exibe: nome · músculo · última carga · PR · sugestão +2.5kg
↓
Usuário registra séries (peso × reps)
↓
App salva localmente com Hive
↓
Opcional: gera comprovante e envia para impressora BT
```

---

## Funcionalidades

### NFC — Identificação da máquina
- Lê tag NDEF ao aproximar o celular
- Extrai `type` e `id` do payload JSON
- Consulta backend com o ID recebido
- Exibe dados reais da máquina

### Registro de séries
- Adiciona séries com peso e repetições
- Calcula volume total automaticamente
- Compara com a sessão anterior
- Marca PR automaticamente se bater recorde

### Histórico offline
- Persiste com Hive — funciona sem internet
- Filtra por grupo muscular e data
- Exibe badge de PR nas séries recordes

### Monitor cardíaco — BLE
- Conecta com Polar H10 ou similar via BLE
- BPM em tempo real na status bar e no home
- Gráfico de histórico de frequência cardíaca
- FC registrada junto com cada sessão

### Comprovante — Impressora térmica
- Gerado ao finalizar o exercício ou treino completo
- Contém: data, horário, FC, todas as séries, volume e ID da tag
- Enviado via Bluetooth para impressora 58mm

---

## Arquitetura

```
lib/
├── core/
│   ├── permissions/      ← bluetooth, localização, armazenamento
│   ├── routes/           ← go_router
│   └── storage/          ← inicialização do Hive
│
└── features/
    ├── nfc/
    │   ├── data/          ← NfcService, leitura de tag
    │   ├── domain/        ← NfcPayload model, parser
    │   └── presentation/  ← tela de scan
    │
    ├── equipment/
    │   ├── data/          ← EquipmentRepository, chamada ao backend
    │   ├── domain/        ← Equipment model
    │   └── presentation/  ← card da máquina, sugestão de carga
    │
    ├── workout/
    │   ├── data/          ← WorkoutRepository
    │   ├── domain/        ← Set, Exercise, Session models, lógica de PR
    │   └── presentation/  ← registro de séries
    │
    ├── history/
    │   ├── data/          ← HistoryService (Hive)
    │   ├── domain/        ← HistoryItem model
    │   └── presentation/  ← tela de histórico com filtros
    │
    ├── bluetooth/
    │   ├── data/          ← BleService, scan, conexão
    │   ├── domain/        ← HeartRateDevice model
    │   └── presentation/  ← tela de dispositivos, gráfico de BPM
    │
    └── printer/
        ├── data/          ← PrinterService, envio BT
        ├── domain/        ← ReceiptBuilder
        └── presentation/  ← pré-visualização do comprovante
```

### Separação de responsabilidades

| Camada | Responsabilidade |
|--------|-----------------|
| `data` | Acesso a NFC, BLE, backend, banco local |
| `domain` | Models, regras de negócio, cálculo de PR e volume |
| `presentation` | Telas, estados, interação com o usuário |

---

## Stack

| Tecnologia | Pacote |
|------------|--------|
| NFC | `nfc_manager: ^3.5.0` |
| Bluetooth BLE | `flutter_blue_plus: ^1.32.12` |
| Armazenamento local | `hive: ^2.2.3` + `hive_flutter: ^1.1.0` |
| Backend | `supabase_flutter` ou Firebase |
| Navegação | `go_router: ^14.2.0` |
| Permissões | `permission_handler: ^11.3.1` |
| Impressora | SDK do fabricante da impressora 58mm |

---

## Hardware necessário

| Item | Uso |
|------|-----|
| Tags NFC NTAG215 | Uma por máquina da academia |
| Celular Android físico | Emulador não suporta NFC nem BLE |
| Polar H10 ou similar | Monitor cardíaco BLE |
| Impressora térmica BT 58mm | Comprovante de treino |

---

## Modelo de dados

### Tag NFC (gravada na máquina)
```json
{
  "type": "equipment",
  "id": "leg_press_01"
}
```

### Equipment (retorno do backend)
```dart
class Equipment {
  final String id;
  final String name;
  final String muscle;
  final String category;
  final double lastWeight;
  final double personalRecord;
  final int totalSessions;
}
```

### WorkoutSet
```dart
class WorkoutSet {
  final double weight;
  final int reps;
  final bool isPersonalRecord;
  final DateTime createdAt;
}
```

### Session (salvo no Hive)
```dart
class Session {
  final String id;
  final String equipmentId;
  final String equipmentName;
  final List<WorkoutSet> sets;
  final int heartRateBpm;
  final double totalVolume;
  final DateTime date;
}
```

---

## Expansões futuras

- **Modo admin:** cadastra máquinas e grava tags pelo próprio app
- **Plano de treino:** ao escanear a máquina o app já sabe qual série está prevista para o dia
- **Progressão inteligente:** sugere carga com base no histórico e no nível de fadiga estimado pela FC
- **Ranking:** compara volume semanal entre alunos da academia
- **Dashboard web:** personal trainer acompanha alunos em tempo real
- **Isolates:** processa histórico pesado em background sem travar a UI
