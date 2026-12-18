# Progride — desafios de treino em casa

![Progride: desafios de treino em casa](assets/banner.svg)

| Ficha | |
|---|---|
| Estado | pausado |
| Atualizado em | 2026-12-18 |
| Plataforma | Web: um protótipo em moldura de celular e um site responsivo |
| Stack | HTML, CSS e JavaScript puros, arquivo único cada, dados em `localStorage` (`progride.v1`) |
| Código | em `prototipo/` ([prototipo/index.html](prototipo/index.html) e [prototipo/site.html](prototipo/site.html)); sem repositório próprio |

> **Fonte:** os dois arquivos HTML. Em 2026-12-18 o fluxo novo (teste, orientações, treino, histórico, configurações, tema escuro, reinício, exportar CSV) foi percorrido em Chromium sem erros de console; **continua sem teste num celular real**. A revisão de 2026-12-18 usou como referência de fluxo as telas de um app de treino de terceiros (só estrutura, com textos próprios; sem copiar arte nem marca). O projeto está pausado: "talvez um dia". Se voltar, avaliar se vira uma evolução do [Evolift](../../projects-docs/evolift/DOCUMENTACAO.md). A triagem da seção 2 é **proposta**.

## 1. Visão

**Em uma frase:** escolher um desafio (100 flexões, 50 barras, 300 agachamentos, 300 abdominais, correr 40 minutos ou alongar), fazer o teste inicial e seguir um plano progressivo de séries, com cronômetro de descanso e acompanhamento do progresso.

**Problema e público:** quem quer treinar em casa, sem academia nem equipamento (exceto a barra fixa), e precisa de um plano pronto que cresça aos poucos até a meta. As próprias páginas avisam que "os planos são uma referência geral e não substituem orientação profissional".

**Princípios**

1. **Começa pelo seu nível:** o plano nasce de um teste de máximo (ou do tempo que você corre hoje), não de um número fixo.
2. **Três treinos por semana**, com a carga subindo um pouco a cada dia.
3. **Sem conta e sem servidor:** tudo fica no navegador.
4. **Treinar é a tela principal:** o cronômetro guia série a série, com descanso e aviso sonoro.

## 2. Escopo

Triagem **proposta**, a partir do que o protótipo já faz.

| Funcionalidade | Triagem | Observação |
|---|---|---|
| 4 programas de repetições (flexões, barras, agachamentos, abdominais) com plano de 6 semanas | essencial | Feito no protótipo |
| Corrida (8 semanas, alternando correr e andar) e alongamento (4 semanas, 3 rotinas) | essencial | Feito no protótipo |
| Sessão guiada com cronômetro, descanso e bipe | essencial | Feito no protótipo |
| Progresso, sequência de dias e estatísticas | essencial | Feito no protótipo |
| Dicas por programa (técnica, versões mais fáceis, erros comuns) | depois | Feito no protótipo |
| Lembrete de treino (dias e horário, aviso no Início) | depois | Feito no protótipo; notificação no aparelho não existe |
| Antes de começar (4 orientações após o teste) e Reiniciar programa | essencial | Feito no protótipo |
| Configurações: tema claro/escuro/automático, lembretes, exportar CSV e backup, apagar dados, FAQ e privacidade | depois | Feito no protótipo |
| Estatísticas com tempo total, séries de cada treino e exportar CSV | essencial | Feito no protótipo |
| Exercícios extras (tríceps no banco, elevação de pernas, paralelas, afundos, burpees, prancha, pular corda) e treinos de circuito | depois | Não existe |
| Login e Premium | depois | Fora do escopo: o projeto é sem conta |
| Saúde (peso, altura, Health Connect) e calorias | depois | Não existe; calorias ficam de fora até haver peso e altura |
| Conta e sincronização entre aparelhos | depois | Não existe |
| Aplicativo instalável (PWA ou nativo) | depois | O protótipo é só página web |

**MVP:** o que o protótipo já entrega. **Pronto quando** os dois arquivos forem testados num celular real e a decisão entre Progride e "evolução do Evolift" for tomada.

## 3. Telas e fluxos

Oito telas no `index.html` (`s-home`, `s-progs`, `s-prog`, `s-sess`, `s-stats`, `s-tips`, `s-conf`, `s-prep`), com navegação inferior de quatro abas e o botão Treinar; Configurações abre pela engrenagem do Início.

| Tela | O que se faz nela |
|---|---|
| Início | Ver a sequência de dias, a sugestão do próximo treino e os programas em andamento |
| Desafios | Listar os 6 programas, com filtro, e abrir um |
| Programa | Ler a descrição, fazer o teste de máximo (ou escolher o nível de corrida), iniciar e ver o plano por semana e dia; mostra as séries do próximo treino (`8 · 9 · 7 · 8 · 10+`) e o botão Reiniciar programa |
| Antes de começar | Aparece depois de gerar o plano: descansar 1 ou 2 dias, treinar em dias alternados, respeitar o descanso, fazer o máximo na última série; também abre pelo programa |
| Treinar (sessão) | Seguir série a série com cronômetro, descanso (60 ou 90 s), pausa, pular e bipe; ao fim, registrar |
| Progresso | Ver tempo total, repetições e treinos, o andamento de cada plano e o histórico (séries, tempo e total), com exportar CSV |
| Configurações | Tema, lembretes, exportar histórico (CSV) ou backup (JSON), apagar dados, perguntas frequentes, privacidade e termos |
| Dicas | Ler técnica, versão mais fácil, respiração e erros comuns de cada programa |

O `site.html` é a versão em página larga do mesmo app: menu com hambúrguer, rotas por `#hash` (incluindo `#/config` e `#/antes/<desafio>`) e as mesmas funções de plano e sessão.

**Fluxo principal**

```mermaid
flowchart LR
    A["Escolher o desafio"] --> B["Teste de máximo ou nível de corrida"] --> C["Plano de 3 treinos por semana"] --> D["Sessão guiada com cronômetro"] --> E["Registro, sequência e progresso"]
    E --> C
    B -.-> P["Antes de começar"] -.-> C
    C -.-> R["Reiniciar programa"] -.-> B
```

## 4. Regras de negócio

Extraídas do código (`repPlan`, `runPlan`, `flexPlan`, `level`, `streak`).

1. **Programas de repetições** (flexões, barras, agachamentos, abdominais): 6 semanas × 3 dias. Cada dia tem 5 séries. Com `M` o máximo do teste, a base do dia é `M × (0,45 + n × 0,04)`, onde `n` é o número do treino (0 a 17), e as séries são `b`, `b × 1,15`, `b × 0,9`, `b` e `b × 1,25`, arredondadas (mínimo 1).
2. **Descanso:** 60 s entre séries, 90 s no terceiro treino da semana.
3. **Metas:** 100 flexões, 50 barras, 300 agachamentos e 300 abdominais.
4. **Nível** pela razão máximo ÷ meta: abaixo de 10% Iniciante, até 25% Intermediário, até 50% Avançado, depois Elite.
5. **Corrida:** 8 semanas, cada uma com `[min correndo, min andando, repetições]` (de 1′/2′ × 10 até 18′/2′ × 2); a última semana corre 30, 35 e 40 minutos sem parar. Cada treino tem 5 min de aquecimento e 5 de desaquecimento. O nível inicial escolhido (menos de 1 min, 1 a 5, 5 a 15, mais de 15) define a semana de partida.
6. **Alongamento:** 4 semanas × 3 rotinas (Despertar, Pós-treino e Antes de dormir); cada posição dura `20 + 5 × semana` segundos e as unilaterais são repetidas dos dois lados.
7. **Progresso** de repetições = melhor teste ÷ meta; nos demais, treinos feitos ÷ treinos do ciclo.
8. **Sequência** conta dias seguidos com treino; se hoje ainda não treinou, a contagem parte de ontem.
9. **Persistência:** tudo em `localStorage` na chave `progride.v1` (`p` por programa, `log` de treinos e `cfg` com os ajustes).
10. **Reiniciar programa:** volta à primeira semana (`on` falso, `done` e `start` zerados) e exige refazer o teste ou o nível; `tests` e `log` são mantidos, então as estatísticas não se perdem. Pede confirmação.
11. **Histórico:** cada treino guarda `sets` (séries feitas, só nos de repetições) e `sec` (segundos, do início ao fim da sessão). O tempo total soma `sec`; treinos antigos, sem `sec`, contam zero.
12. **Lembrete:** com o lembrete ligado e hoje entre os dias marcados (padrão seg, qua e sex, 18:00), o Início mostra um aviso até haver um treino no dia. É só um aviso na página.
13. **Tema:** `auto` segue `prefers-color-scheme`; `light` e `dark` forçam. A escolha fica em `cfg.theme`.

## 5. Dados e arquitetura

Sem backend. Um objeto `PR` descreve os 6 programas (id, nome, tipo `reps`, `run` ou `flex`, meta, unidade e cor, descrição, teste e dica de técnica), mais as tabelas `RUN`, `FLEX` e `TIPS`. Funções puras montam o plano (`plan`) e uma máquina de sessão cuida do cronômetro, do descanso e do bipe. O bloco "v2" (configurações, tema, lembrete, CSV, diálogo de confirmação, orientações) é o mesmo texto nos dois HTML. Ícones em SVG de traço desenhados no próprio código. As duas páginas repetem o mesmo código, o que é uma duplicação a resolver se o projeto voltar.

## 6. Identidade visual

**Estilo:** roxo e magenta em degradê sobre fundo lilás claro, cartões brancos arredondados, Poppins no texto e DM Mono nos números. As duas páginas ganharam cartões com fio de 1px e sombras em camadas, rótulos em caixa-alta e animações (troca de tela com direção, entrada em cascata, contadores, barras que crescem, anel do timer, revelação ao rolar no site, `prefers-reduced-motion`); o protótipo mobile tem, em telas largas, painel lateral da marca com atalhos.

![O logo do Progride](assets/logo.svg)

**Logo (proposta):** três degraus crescentes com uma seta subindo, em branco sobre o degradê roxo-magenta do app. Os degraus são o plano que cresce semana a semana; a seta, a meta. Arquivos: [logo.svg](assets/logo.svg), [mark.svg](assets/mark.svg) e [banner.svg](assets/banner.svg).

| Papel | Valor |
|---|---|
| Destaque | `#6c3ce0` e `#c13cb4`; degradê `#6c3ce0`, `#9a3ccc`, `#c13cb4` |
| Fundo / cartão | `#ece8f6` / `#ffffff` (superfícies `#f7f5fc` e `#f2eefb`) |
| Texto / apagado | `#1b1530` / `#8e89a3` |
| Escuro: fundo / cartão | `#120e1f` / `#231c3d` (superfícies `#1a1530` e `#2b2349`) |
| Escuro: texto / apagado | `#f3effc` / `#a29cbb` |
| Estados | `#e5487d` (rosa), `#f29a2e` (âmbar), `#1fb57a` (verde), `#3d7bf2` (azul) |
| Tipografia | Poppins (400 a 700) e DM Mono |

**Tema claro e escuro:** o seletor em Configurações (automático, claro, escuro) troca as variáveis de fundo, cartão e texto via `html[data-theme=dark]`; no escuro, o tom claro de cada exercício vira a própria cor a 20% de opacidade. Os tokens escuros estão em [design/design.json](design/design.json).

**Tema por exercício:** ao abrir um desafio ou treinar, o app e o site trocam a cor de destaque (botões, degradê, anel, brilho de fundo) pela do exercício; nas demais telas volta o roxo. No código, `THEMES` e `theme()` (nos dois HTML) trocam as variáveis `--acc`, `--acc2`, `--grad`, `--tint`, `--accrgb` e `--acc2rgb`.

| Exercício | Cor | Destaque e degradê |
|---|---|---|
| Flexões | Roxo (padrão) | `#6c3ce0` → `#c13cb4` |
| Barras | Azul | `#2f6bf0` → `#27b3e6` |
| Agachamentos | Âmbar | `#e0771a` → `#f2b02e` |
| Abdominais | Rosa-coral | `#e5487d` → `#f2765e` |
| Corrida | Verde | `#139a68` → `#2fc9a0` |
| Alongamento | Magenta | `#a63cc1` → `#e0589e` |

## 7. Como rodar ou visualizar

Abrir [prototipo/index.html](prototipo/index.html) (protótipo em moldura de celular 375×812) ou [prototipo/site.html](prototipo/site.html) (versão responsiva) no navegador. As fontes vêm do Google Fonts; sem internet, usa as do sistema.

## 8. Roteiro

O projeto está pausado, sem roteiro. Para retomar:

| Etapa | Entrega | Pronto quando |
|---|---|---|
| 1. Decidir | Progride próprio ou evolução do Evolift | Decisão registrada |
| 2. Testar | Os dois arquivos num celular real | Lista de falhas |
| 3. Unificar | Um só código para app e site | Sem duplicação |

## 9. Pontos em aberto

- [ ] Decidir entre manter o Progride e fundi-lo ao Evolift.
- [ ] Testar no celular real; o fluxo novo só foi percorrido em Chromium no computador.
- [ ] Decidir se vale ter notificação de lembrete (exige app instalado ou PWA) e os exercícios extras da referência.
- [ ] Unificar `index.html` e `site.html`, que repetem o mesmo código.
- [ ] Os planos de treino não foram validados por um profissional (o aviso nas páginas diz que são referência geral); decidir se revisa.
- [ ] Aprovar o logo proposto.
- [ ] Nome e disponibilidade da marca **(não verificado)**.

## 10. Arquivos e fontes

| Arquivo | Conteúdo |
|---|---|
| [prototipo/index.html](prototipo/index.html) | Protótipo em moldura de celular, 8 telas |
| [prototipo/site.html](prototipo/site.html) | Versão em site responsivo, mesmo motor |
| [STITCH-PROMPTS.md](STITCH-PROMPTS.md) | Design system e 11 prompts de tela para o Google Stitch |
| [assets/](assets/) | Logo, símbolo e banner |
| [design/design-system.html](design/design-system.html) e [design/storybook.html](design/storybook.html) | Design system (cores, fontes, formas) e catálogo de componentes, gerados de [design/design.json](design/design.json) com `node scripts/gtw proto projeto <pasta>` |
