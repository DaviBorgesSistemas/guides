# Tagfit — treino de academia por toque na máquina

![Tagfit: aproxime, treine, evolua](assets/banner.svg)

| Ficha | |
|---|---|
| Estado | prototipo |
| Atualizado em | 2026-12-10 |
| Plataforma | Android (planejado), só pt-BR |
| Stack | Flutter, Hive e `go_router` (planejado); o protótipo é HTML |
| Código | ainda não há (só o [protótipo HTML](prototipo/tagfit.html)) |

> **Fonte:** o protótipo, o conceito original (antigo `gymtag.md`, hoje em [ARQUITETURA.md](ARQUITETURA.md)) e [ORDEM-PROJETOS.md](../../ORDEM-PROJETOS.md). O app se chamava **GymTag** até 2026-12-07. A triagem da seção 2 é **proposta**, ainda não revisada. O visual do protótipo foi refeito e conferido no Chrome em 2026-12-10 (telas principais, sem erros de console).

## 1. Visão

**Em uma frase:** aproximar o celular da tag NFC colada na máquina e registrar a série na hora, já vendo a carga da última vez e a sugestão de hoje.

**Nome:** Tagfit (tag NFC + treino), antes GymTag. Falta conferir se está livre nas lojas, em domínios e no INPI **(não verificado)**.

**Problema e público:** o aluno de uma academia que tem (ou vai ter) tags NFC nas máquinas. Hoje ele anota no papel, decora a carga ou abre um app que não sabe em qual máquina ele está.

**Princípios**

1. **O toque é a entrada.** Nada de procurar exercício em lista quando a máquina já se identifica.
2. **Mostrar antes de perguntar.** Última carga, recorde e sugestão aparecem sem o aluno pedir.
3. **Funciona sem sinal.** O registro fica no aparelho.
4. **Usável no meio do treino.** Uma mão, alvos grandes, números legíveis.

### Relação com o Evolift

| | [Evolift](../evolift/DOCUMENTACAO.md) | Tagfit |
|---|---|---|
| Público | Qualquer pessoa que treina | Alunos de uma academia com tags NFC |
| Identificar o exercício | Escolhe na lista | Aproxima o celular da máquina |
| Hardware | Nenhum | NFC, monitor cardíaco BLE, impressora |
| Visual | "Brasa" (laranja) | Índigo → ciano |

O Tagfit herda o núcleo do Evolift: registro de séries, recorde, sugestão de carga, histórico e evolução. O Evolift deve ser feito primeiro.

## 2. Escopo

Triagem **proposta**, a revisar antes de implementar. O protótipo junta muita coisa; o MVP precisa provar o toque na máquina.

| Funcionalidade | Triagem | Observação |
|---|---|---|
| Leitura da tag NFC e identificação da máquina | essencial | A razão de existir do app |
| Registro de séries (peso × reps) com volume | essencial | Núcleo herdado do Evolift |
| Última carga, recorde e sugestão de carga | essencial | O que o aluno vê ao encostar |
| Esforço percebido (Fácil, Moderado, Difícil, Falhei) | essencial | É o que regula a sugestão |
| Ficha da academia (Treino A, B, C) e série prevista | essencial | Responde "o que falta hoje" |
| Histórico e Evolução por máquina | essencial | Fecha o ciclo |
| Resumo do treino | essencial | |
| Anotação por máquina (ex.: "banco no furo 3") | depois | Útil, mas não prova o conceito |
| Divisões próprias (A, AB, ABC, ABCD) e vínculo exercício ↔ máquina | depois | Exige editor; começar só com a ficha da academia |
| Monitor cardíaco BLE (BPM, zonas) | depois | Hardware extra; vem após o NFC funcionar |
| Comprovante na impressora térmica | depois | Diferencial físico, mas depende do SDK da impressora |
| Calculadoras de saúde (FitCalc) | depois | Útil, mas independente do toque; podem virar um app à parte |
| Composição corporal na Evolução | depois | Depende das calculadoras |
| Login e conta | cortar | Sem backend de contas no MVP **(a confirmar)** |
| Modo admin para gravar tags | depois | Hoje as tags seriam gravadas à parte |

**MVP:** encostar o celular na máquina, ver a carga anterior, o recorde e a sugestão, registrar as séries com o esforço e ver o histórico, tudo offline. **Pronto quando** uma tag gravada, lida num Android físico, abrir a máquina certa e a série registrada aparecer no histórico depois de fechar o app.

## 3. Telas e fluxos

Barra inferior: **Início · Treinos · NFC · Evolução · Perfil** (NFC é o botão central, em destaque).

| Tela | O que se faz nela |
|---|---|
| Splash e login | Logo e "Aproxime. Treine. Evolua."; entrar (no protótipo é simulado) |
| Início | Treino em andamento, progresso (2/5), BPM, exercícios de hoje, atalho de scan |
| Treinos | Fichas da academia e divisões próprias |
| Detalhe e edição do treino | Ver exercícios, editar séries, vincular a máquina |
| NFC | Ler a tag, ver a máquina, registrar séries, esforço e anotação |
| Resumo | Volume, séries, duração, kcal e comparação com o treino anterior |
| Comprovante | Pré-visualizar e imprimir o comprovante |
| Evolução | Volume, frequência, carga por máquina, composição corporal, histórico |
| Perfil | Dados do aluno, incremento de carga, metas |
| Calculadoras | Avaliação física, FC e zonas, gasto e consumo calórico, pace, conversor |
| Dispositivos | Parear monitor cardíaco BLE |

**Fluxo principal**

```mermaid
flowchart LR
    A["📱 Início"] --> B["🏷️ Encosta na máquina"]
    B --> C["📊 Última carga e sugestão"]
    C --> D["✅ Registra a série"]
    D --> D
    D --> E["😤 Esforço"]
    E --> F["🏁 Resumo"]
    F --> G["🧾 Comprovante"]
```

## 4. Regras de negócio

1. **Recorde:** maior carga já registrada na máquina, contando as séries da sessão em curso.
2. **Sugestão de carga** (código do protótipo): parte da maior carga da última vez e soma `incremento × passos`, com `incremento` configurável (1, 2,5 ou 5 kg; padrão 2,5).

| Esforço da última vez | Bateu as reps | Não bateu |
|---|---|---|
| Fácil | +2 passos | +1 passo |
| Moderado | +1 passo | mantém |
| Difícil | mantém | mantém |
| Falhei | −1 passo | −1 passo |

3. **Primeira vez na máquina:** usa a carga prevista na ficha.
4. **Rotação:** a ficha seguinte à do último treino (A → B → C → A).
5. **Gasto calórico:** musculação com MET 5 e o peso do aluno, mostrado no resumo e no comprovante.
6. **Comprovante:** data, horário, FC, séries, volume e o ID da tag.
7. **Tag:** carrega só `{ "type": "equipment", "id": "..." }`; o resto vem do catálogo ([ARQUITETURA.md](ARQUITETURA.md)).

## 5. Dados e arquitetura

Sessões, séries e histórico ficam no Hive, no aparelho. O catálogo de máquinas e as fichas vêm de um backend ainda não escolhido. Entidades e camadas em [ARQUITETURA.md](ARQUITETURA.md).

## 6. Identidade visual

**Estilo:** claro e refinado, sobre papel cru. Cartões com fio de 1px e sombras em camadas, raios de 14–18px, controles ativos em tinta escura e números em mono. O degradê índigo → ciano fica para o que é "sinal": o botão NFC, o cartão do treino e o anel de leitura. O destaque é o **volt**, para o dia de hoje, selos e o botão sobre o degradê. O movimento é suave (transição de tela com direção, entrada em cascata, contadores, gráficos que crescem, indicador deslizante na barra inferior, sheets com mola) e se desliga com `prefers-reduced-motion`; em telas largas (≥980px) um painel da marca com atalhos fica ao lado do celular. O "T" é a inicial de tag, com a barra superior de um halter e dois arcos de sinal NFC ao lado do cabo.

| Papel | Cor |
|---|---|
| Fundo da página / telas | `#E6E4DB` / `#F6F4EE` |
| Cartão | `#FFFFFF` |
| Tinta (controle ativo) / fio dos cartões | `#151B30` / `#E3E0D4` |
| Acento principal | `#4559E8` |
| Acento secundário | `#2BB3E0` |
| Degradê | `#4559E8` → `#3A8EE6` → `#2BB3E0` |
| Volt (destaque) | `#D6FF3A` |
| Texto / apoio | `#151B30` / `#6F7590` |
| Sucesso / alerta / perigo | `#1FB57A` / `#F29A2E` / `#E5487D` |

**Fontes:** Space Grotesk; DM Mono para IDs de tag, números das estatísticas e o comprovante.

**Logo:** [ícone](assets/logo.svg) e [banner](assets/banner.svg).

## 7. Como rodar ou visualizar

Abra [prototipo/tagfit.html](prototipo/tagfit.html) no navegador. É um arquivo só; o NFC, o BLE e a impressora são simulados.

## 8. Roteiro

| Etapa | Entrega | Pronto quando |
|---|---|---|
| 0 | Revisar esta triagem e escolher o backend | Seção 9 sem itens de produto em aberto |
| 1 | Núcleo do Evolift em Dart puro | Registro, recorde e sugestão com testes |
| 2 | Telas no Stitch ([STITCH-PROMPTS.md](STITCH-PROMPTS.md)) | As telas do MVP geradas |
| 3 | Leitura NFC e catálogo local, portando o service do NFC Lab | Tag lida num Android físico abre a máquina |
| 4 | Registro, histórico e Evolução | Série salva sobrevive ao fechar o app |
| 5 | BLE e comprovante | BPM na sessão e recibo impresso |

## 9. Pontos em aberto

- [ ] Revisar a triagem da seção 2 (divisões próprias, anotação e calculadoras ficam para depois?).
- [ ] Escolher o backend do catálogo: Supabase ou Firebase.
- [ ] Quem grava as tags, e como evitar uma tag falsa?
- [ ] As calculadoras viram um app à parte?
- [ ] Conferir disponibilidade do nome Tagfit.
- [ ] Conferir as versões dos pacotes listados em [ARQUITETURA.md](ARQUITETURA.md).

## 10. Arquivos e fontes

| Arquivo | Conteúdo |
|---|---|
| [ARQUITETURA.md](ARQUITETURA.md) | Camadas, decisões, dados, fluxos e hardware |
| [STITCH-PROMPTS.md](STITCH-PROMPTS.md) | Design system e 13 prompts de tela |
| [FITCALC-FORMULAS.md](FITCALC-FORMULAS.md) | Fórmulas, faixas e validações das calculadoras do FitCalc original |
| [prototipo/tagfit.html](prototipo/tagfit.html) | Protótipo navegável |
| [assets/](assets/) | Logo e banner |
| [design/design-system.html](design/design-system.html) e [design/storybook.html](design/storybook.html) | Design system (cores, fontes, formas) e catálogo de componentes, gerados de [design/design.json](design/design.json) com `node scripts/gtw proto projeto <pasta>` |
