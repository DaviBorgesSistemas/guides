# GymTag — Documentação

GymTag é um aplicativo de academia (Flutter, conforme o plano) em que cada máquina recebe uma tag NFC; o aluno aproxima o celular, o app identifica o equipamento, mostra histórico e sugestão de carga e registra a série na hora. Público: alunos de academia (e, em expansões futuras, personal trainers/administradores). Estado: **ideia documentada + protótipo visual em HTML** (`gymtag.html`, dados simulados); não há código Flutter na pasta.

## 1. Visão geral e objetivo

- **Problema** (inferido a partir da proposta): registrar treino exige digitar/procurar exercício e lembrar cargas anteriores. O `gymtag.md` descreve a proposta como "sem digitar nada, sem procurar nada".
- **Conceito central**: a tag NFC **não armazena dados da máquina**, apenas um identificador (`{ "type": "equipment", "id": "leg_press_01" }`). Com o ID o app consulta o backend e obtém nome, grupo muscular, última carga, PR (recorde pessoal) e sugestão de progressão. Assim, qualquer informação muda sem regravar tags físicas.
- **Proposta de valor**: identificação instantânea da máquina, histórico e progressão no ponto de uso, funcionamento offline do histórico, integração com monitor cardíaco BLE e comprovante impresso em impressora térmica.

## 2. Conteúdo da pasta

| Arquivo | Tipo | Para que serve |
|---|---|---|
| `gymtag.md` | Documento de conceito/arquitetura | Descreve conceito, telas, fluxo, funcionalidades, arquitetura Flutter, stack, hardware, modelo de dados e expansões futuras |
| `gymtag.html` | Protótipo HTML/CSS/JS (arquivo único, ~68 KB) | Mockup interativo de um celular 375x812 com as 5 telas; dados e leitura NFC/BLE simulados |
| `STITCH-PROMPTS.md` | Prompt para Google Stitch | Proposta 1: layout alternativo claro/clean (5 telas) |
| `STITCH-PROMPTS-V2-FIEL.md` | Prompt para Google Stitch | Versão fiel ao protótipo `gymtag.html` (dark, cyan, Barlow Condensed + Space Mono) |

## 3. Funcionalidades, telas e fluxos

### 3.1 Fluxo principal (de `gymtag.md`)

```
Usuário aproxima o celular da máquina
-> App lê tag NFC e extrai { type, id }
-> Consulta o backend com o id
-> Exibe: nome, músculo, última carga, PR, sugestão +2.5kg
-> Usuário registra séries (peso x reps)
-> App salva localmente com Hive
-> Opcional: gera comprovante e envia para impressora BT
```

### 3.2 Funcionalidades planejadas

- **NFC**: leitura de tag NDEF, extração de `type` e `id` do JSON, consulta ao backend, exibição dos dados reais.
- **Registro de séries**: peso e repetições, volume total calculado automaticamente, comparação com sessão anterior, marcação automática de PR.
- **Histórico offline**: persistência em Hive (funciona sem internet), filtro por grupo muscular e data, badge de PR.
- **Monitor cardíaco BLE**: Polar H10 ou similar, BPM em tempo real na status bar e home, gráfico de histórico, FC salva com cada sessão.
- **Comprovante térmico**: gerado ao finalizar exercício ou treino completo; contém data, horário, FC, séries, volume e ID da tag; envio via Bluetooth para impressora 58 mm.

### 3.3 Telas (o que o protótipo `gymtag.html` realmente faz)

Navegação por barra inferior com 4 abas (Home, NFC, Histórico, BLE); o Comprovante é aberto a partir da tela de Scan. Status bar simulada com relógio real e BPM.

| Tela | Comportamento no protótipo |
|---|---|
| Home | Saudação ("Bom treino, Rafael"), cartão "Treino de hoje" (Seg - Peito + Tríceps, badge EM ANDAMENTO) com 4 métricas (exercícios, séries, volume, tempo; o tempo é um contador desde o carregamento da página), pílula do dispositivo BLE com BPM, botão "Escanear Máquina" e lista dos exercícios do dia (clicar abre a máquina correspondente na tela de scan) |
| Scan / Máquina | Zona de scan; ao tocar, estado "LENDO" por 2,2 s e então carrega a próxima máquina de uma lista fixa de 6 (rotativa). Mostra cartão da máquina (última carga, recorde, sessões, "+2.5kg sugerido"), séries editáveis (peso x reps, checkbox de concluída), "+ Adicionar série" (copia a última), "Finalizar Exercício" (exige ao menos uma série concluída; soma ao dia e atualiza métricas da Home) e botão de impressora (abre o Comprovante) |
| Histórico | Sessões agrupadas por data (Hoje, Sexta 09 mai, Quarta 07 mai), filtros Todos/Peito/Costas/Pernas/Ombro/Braços, chips "peso x reps" com troféu nas séries PR; clicar mostra toast |
| Dispositivos (BLE) | Widget de FC (BPM simulado, variação a cada 1,2 s, gráfico das últimas 20 leituras, legenda de zonas Z1-Z5: 50-60%, 60-70%, 70-80%, 80-90%, >90%) e lista de 4 dispositivos fictícios com RSSI e barras de sinal; tocar conecta/desconecta (apenas um monitor cardíaco conectado por vez) |
| Comprovante | Recibo estilo papel térmico (DATA, HORA, FC, nome/músculo, séries, VOLUME TOTAL, RECORDE, "TREINO REGISTRADO", tag); botões Imprimir e Salvar PDF apenas exibem toast |

Importante: no protótipo, scan NFC, BLE, impressão e PDF são **simulações**; nada é persistido (sem Hive/backend), e a marcação automática de PR e a comparação com a sessão anterior descritas no `gymtag.md` não estão implementadas no HTML (o PR é um valor fixo por máquina).

## 4. Arquitetura e tecnologias (plano em `gymtag.md`)

### 4.1 Stack

| Tecnologia | Pacote |
|---|---|
| NFC | `nfc_manager: ^3.5.0` |
| Bluetooth BLE | `flutter_blue_plus: ^1.32.12` |
| Armazenamento local | `hive: ^2.2.3` + `hive_flutter: ^1.1.0` |
| Backend | `supabase_flutter` ou Firebase (não decidido) |
| Navegação | `go_router: ^14.2.0` |
| Permissões | `permission_handler: ^11.3.1` |
| Impressora | SDK do fabricante da impressora 58 mm |

### 4.2 Estrutura de pastas e camadas

Organização por feature em `lib/`: `core/` (permissions, routes, storage) e `features/` com `nfc`, `equipment`, `workout`, `history`, `bluetooth`, `printer`, cada uma dividida em `data`, `domain` e `presentation`.

| Camada | Responsabilidade |
|---|---|
| `data` | Acesso a NFC, BLE, backend, banco local |
| `domain` | Models, regras de negócio, cálculo de PR e volume |
| `presentation` | Telas, estados, interação |

### 4.3 Modelo de dados (Dart)

- **Tag NFC**: `{ type, id }`.
- **Equipment** (retorno do backend): `id, name, muscle, category, lastWeight, personalRecord, totalSessions`.
- **WorkoutSet**: `weight, reps, isPersonalRecord, createdAt`.
- **Session** (salva no Hive): `id, equipmentId, equipmentName, sets, heartRateBpm, totalVolume, date`.

### 4.4 Hardware necessário

| Item | Uso |
|---|---|
| Tags NFC NTAG215 | Uma por máquina |
| Celular Android físico | Emulador não suporta NFC nem BLE |
| Polar H10 ou similar | Monitor cardíaco BLE |
| Impressora térmica BT 58 mm | Comprovante |

## 5. Design / identidade visual

Há duas direções de estilo nos arquivos.

**Protótipo atual (`gymtag.html`) e V2 fiel**: tema escuro "console de engenharia".

| Token | Valor |
|---|---|
| Fundo app / tela / cartão / cartão aninhado | `#07080d` / `#0e1018` / `#141720` / `#1a1f2e` |
| Borda | `#1e2230` (1px) |
| Texto / texto atenuado | `#e2e4ed` / `#525870` |
| Ciano (acento primário) | `#00e5c8` |
| Violeta | `#7b5cf0` |
| Azul (Bluetooth) | `#3b82f6` |
| Âmbar (PR/alerta) | `#f59e0b` |
| Vermelho (FC) | `#ef4444` |
| Verde (conectado/sucesso) | `#22c55e` |

- Tipografia: **Barlow Condensed** (400/600/700/800; títulos, rótulos, botões, maiúsculas) e **Space Mono** (400/700; todos os números, IDs e anotações técnicas). Fontes carregadas do Google Fonts.
- Convenções: rótulos de seção com prefixo `//` (como comentário de código), badges com borda e fundo tintado, botão primário ciano com texto escuro, toast flutuante, brilho radial sutil no fundo, raios 14-16 px (cartões) e 8-11 px (chips/botões), recibo creme `#f5f0e8` com borda serrilhada.

**Proposta 1 (`STITCH-PROMPTS.md`)**: alternativa clara/clean, fundos `#FFFFFF`/`#F7F8FA`, cartões com raio 18-24 px, tipografia sans geométrica (Inter/Poppins/SF Pro), um acento vibrante a escolher (lime, coral ou violeta elétrico), alvos de toque grandes (uso com mãos suadas, uma mão), recibo em monoespaçada como única exceção.

## 6. Prompts do Stitch (resumo)

| Prompt | O que gera |
|---|---|
| `STITCH-PROMPTS.md` - Proposta 1 | 5 telas (Home, Scan/Máquina, Histórico, Dispositivos, Comprovante) em estilo claro, energético, estilo "Whoop/Strava", com barra inferior de 4 abas e recibo térmico como exceção visual. Foi gerado pela skill `/gerar-prompt-stitch` com imagens em `.claude/estilo-referencia/` só como referência de estilo |
| `STITCH-PROMPTS-V2-FIEL.md` | As mesmas 5 telas reproduzindo com alta fidelidade o protótipo dark/cyan: cores, fontes, convenção `//`, status bar com BPM, toast, widgets de FC com legenda Z1-Z5, lista BLE com barras de sinal e recibo creme; renderizadas como mockups estilo iPhone. Pensado para exportar assets, iterar variações ou alimentar um design system |

## 7. Como visualizar ou executar

- **Protótipo**: abrir `gymtag.html` diretamente no navegador (sem build; requer internet apenas para as fontes do Google Fonts). A UI é um "celular" 375x812 centralizado; `body` tem `overflow: hidden`.
- **App Flutter**: não há projeto, `pubspec.yaml` ou comandos na pasta. O `gymtag.md` indica que o teste real exige celular Android físico (NFC/BLE).
- **Stitch**: copiar o bloco de código do prompt desejado para o Google Stitch.

## 8. Roadmap e expansões futuras (de `gymtag.md`)

- Modo admin: cadastrar máquinas e gravar tags pelo app.
- Plano de treino: ao escanear, o app sabe a série prevista do dia.
- Progressão inteligente: sugestão de carga por histórico e fadiga estimada pela FC.
- Ranking de volume semanal entre alunos.
- Dashboard web para personal trainer acompanhar alunos em tempo real.
- Isolates para processar histórico pesado em background.

## 9. Lacunas e inconsistências

- Backend indefinido ("`supabase_flutter` ou Firebase"); sem esquema de banco, endpoints, autenticação ou contas de usuário. Não se explica de onde vem a "última carga/PR" por usuário nem como se cadastra o equipamento no backend.
- Segurança da tag: a tag carrega só o ID, mas não se discute gravação protegida (NTAG215 pode ser regravada) ou falsificação de tags.
- Sincronização offline: o histórico é salvo no Hive, mas não há descrição de sincronização com o backend nem de resolução de conflitos.
- Regras de PR e de sugestão (+2.5 kg): no `.md` aparece "sugestão +2.5kg" como exemplo; a regra de cálculo não é especificada. No protótipo é um valor fixo somado à última carga.
- O protótipo diverge do plano: sem persistência, sem comparação com sessão anterior, PR fixo por máquina, FC simulada e não gravada na sessão, dispositivos BLE fictícios; o formato de tag do protótipo (`NFC:EQ:001`) difere do JSON `{type,id}` do `.md`.
- Comprovante: "Salvar PDF" aparece no protótipo e nos prompts, mas não está nas funcionalidades do `gymtag.md`; o badge "N7" (modelo da impressora) não é explicado.
- `STITCH-PROMPTS.md` cita "4 screens" no texto inicial, mas descreve 5 telas.
- Nome/escopo da impressora: "SDK do fabricante" sem definir modelo.
- Zonas de FC dependem de FC máxima do usuário, que não é definida em lugar algum.

## 10. Fontes

- `projects/gymtag/gymtag.md`
- `projects/gymtag/gymtag.html` (lido o cabeçalho/variáveis CSS, todo o HTML do corpo e todo o JavaScript; o CSS intermediário foi inspecionado apenas por busca de tokens)
- `projects/gymtag/STITCH-PROMPTS.md`
- `projects/gymtag/STITCH-PROMPTS-V2-FIEL.md`
