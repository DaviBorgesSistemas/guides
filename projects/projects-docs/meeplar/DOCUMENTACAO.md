# Meeplar — placar para jogos de tabuleiro

![Meeplar: placar para jogos de tabuleiro](assets/banner.svg)

| Ficha | |
|---|---|
| Estado | especificado |
| Atualizado em | 2026-12-10 |
| Plataforma | Android e iOS (Flutter), só pt-BR |
| Stack | Flutter, Hive, Riverpod e `go_router`, sem backend |
| Código | ainda não há app Flutter; há o protótipo HTML [prototipo/meeplar.html](prototipo/meeplar.html) |

> **Fonte:** a [ARQUITETURA.md](ARQUITETURA.md) e o [STITCH-PROMPTS.md](STITCH-PROMPTS.md). O app se chamava **Contador de Jogos** (codinome de design "Tabletop Chronical") até 2026-12-07. O protótipo HTML que a arquitetura cita (`proto/contador-jogos.html`) **não está neste repositório**, e o `STITCH.md` que ela cita também não; a triagem da seção 2 é **proposta**.

## 1. Visão

**Em uma frase:** escolher o jogo, somar os pontos por categoria com toques de +/- e ver o ranking e o histórico, no celular e sem internet.

**Nome:** Meeplar, de *meeple* (a peça de madeira em forma de pessoa, símbolo dos jogos de tabuleiro modernos) + *placar*. Falta conferir se está livre nas lojas, em domínios e no INPI **(não verificado)**.

**Problema e público:** em jogos de tabuleiro complexos (Puerto Rico, Terraforming Mars) a pontuação se divide em muitas categorias, e somar no papel é lento e dá erro. O público é quem joga board games, em grupo ou sozinho.

**Princípios**

1. **Uso rápido.** Abrir, escolher o jogo e pontuar em poucos toques, com alvos de 48 px.
2. **100% local.** Sem conta, sem back-end; o histórico fica no aparelho.
3. **Cada jogo tem a sua cara.** A cor e o layout mudam conforme o jogo escolhido, e o app inteiro se parece com a mesa daquele jogo.
4. **Uma família só.** Tipografia, raios e controles são os mesmos em todos os temas.

## 2. Escopo

Triagem **proposta**, a revisar antes de implementar.

| Funcionalidade | Triagem | Observação |
|---|---|---|
| Catálogo de 7 jogos com categorias de pontuação | essencial | Puerto Rico, Viticulture, Terraforming Mars, Maracaibo, Munchkin, Carcassonne, Nucleum |
| Partida em grupo: jogadores, placar com +/- por categoria, ranking | essencial | Núcleo do app |
| Tema por jogo (cor, textura e layout próprios) | essencial | É a identidade do produto (seção 6) |
| Histórico das últimas 50 partidas | essencial | |
| Modo solo ("Minha pontuação") e resultado | essencial | Mesmo motor com um jogador |
| Munchkin: trilha de nível de 1 a 10 | essencial | Regra especial do jogo |
| Jogos customizados (nome, ícone, cor, categorias ou trilha) | depois | Boa evolução, mas o catálogo já cobre o uso inicial |
| Impressão do placar em impressora térmica 58 mm, com salvar como texto | depois | Opcional; nunca bloqueia salvar |
| Sincronização entre celulares da mesma mesa (P2P) | depois | Maior risco técnico; o celular único é o padrão |
| Playlist de áudio ambiente por jogo | depois | Existe só nos prompts do Stitch, sem especificação técnica |
| Gerenciamento de jogadores salvos e estatísticas de vitórias | depois | Existe só nos prompts, sem modelo de dados |
| Compartilhar resultado e salvar em PDF | depois | Sem especificação técnica |

**MVP:** escolher um dos 7 jogos, pontuar em grupo ou sozinho com o tema do jogo, ver o ranking e guardar a partida no histórico, tudo offline. **Pronto quando** uma partida completa sobrevive a fechar e reabrir o app, e cada um dos 7 jogos abre com o seu tema.

## 3. Telas e fluxos

| Tela | O que se faz nela |
|---|---|
| Seleção de jogo | Alternar Grupo/Solo, escolher o jogo, ver "Meus jogos", abrir o histórico |
| Configuração da partida | Número de jogadores, nomes, iniciar |
| Placar (um layout por jogo) | Tocar em `-` e `+` por categoria, ver o total e o ranking ao vivo |
| Trilha de nível (Munchkin) | Subir e descer o nível de 1 a 10 |
| Classificação final | Ranking com o 1º lugar em dourado, salvar no histórico |
| Minha pontuação (solo) e resultado | Pontuar sozinho e ver a nota final e o detalhe por categoria |
| Histórico | Partidas anteriores com o pódio e "Top Winners" |
| Jogo customizado e modal de categoria | Criar o próprio jogo *(depois)* |
| Código de sala e entrar em partida | Sincronizar celulares *(depois)* |
| Recibo e playlist | Imprimir e ambientar *(depois)* |

As telas de cada jogo e os modais estão em [STITCH-PROMPTS.md](STITCH-PROMPTS.md), seções 1 a 19.

**Fluxo principal**

```mermaid
flowchart LR
    A["🎲 Escolher o jogo"] --> B["👥 Jogadores"]
    B --> C["➕ Pontuar<br/>(tema do jogo)"]
    C --> D["🏆 Ranking"]
    D --> E["💾 Salvar no histórico"]
```

## 4. Regras de negócio

1. Jogadores dentro do mínimo e do máximo do jogo; nome vazio vira "Jogador N", com até 20 caracteres.
2. O total é a soma das categorias, recalculada a cada toque; o ranking é decrescente pelo total.
3. Munchkin não usa categorias: o nível vai de 1 a 10, e o nível 10 é a vitória.
4. O histórico guarda no máximo 50 partidas; ao passar disso, sai a mais antiga.
5. Cada jogador recebe uma de 6 cores pessoais, em ciclo.
6. Excluir um jogo customizado não apaga o histórico, que guarda uma cópia do nome e do tema.
7. Sair antes de finalizar pede confirmação; a partida atual se perde.
8. Com sincronização, o host é a fonte da verdade e só ele grava o histórico.

Regras completas e modelo de dados em [ARQUITETURA.md](ARQUITETURA.md).

## 5. Dados e arquitetura

Tudo local no Hive: a partida ativa, o histórico e os jogos customizados. O catálogo de jogos é estático no código (`GameDefinition`, com `themeKey`). Camadas por feature (`data`, `domain`, `presentation`) e estado em Riverpod. Detalhes, decisões, sincronização e impressão em [ARQUITETURA.md](ARQUITETURA.md).

## 6. Identidade visual

O app tem **um tema base** e **sete temas de jogo**. O tema base vale na seleção de jogo, no histórico e nos ajustes. Ao abrir uma partida, o `themeKey` do jogo troca a paleta, a textura e o layout do placar, até a partida acabar.

![O logo do Meeplar nas cores de cada jogo](assets/temas.svg)

**Logo:** um meeple (a peça de madeira) dourado sobre madeira escura, com uma contagem de cinco riscos (quatro traços e a diagonal) vazada no corpo. O meeple lembra o nome e os jogos de tabuleiro; os riscos lembram o placar. Arquivos: [logo.svg](assets/logo.svg) (ícone do app), [mark.svg](assets/mark.svg) (só o símbolo) e [banner.svg](assets/banner.svg). O mesmo desenho troca só as duas cores em cada tema, como na imagem acima.

**Tema base**

| Papel | Cor |
|---|---|
| Fundo (pergaminho) | `#F2E8CC` |
| Superfície (kraft) | `#EDE4D0` |
| Madeira (bordas, cabeçalho, ícone) | `#3D2410` |
| Dourado (acento, ícone do app) | `#C8A040` |
| Dourado legível sobre pergaminho | `#785A00` |
| Texto | `#1E1B19` |

**Temas de jogo**

| Jogo | Identidade | Destaque | Acabamento | Layout do placar |
|---|---|---|---|---|
| Puerto Rico | Azul colonial e latão | `#0A2540` | `#B8860B` | Livro-razão do porto |
| Viticulture | Adega toscana | `#6B1029` | `#C9A13B` | Rótulo de vinho |
| Terraforming Mars | Ferrugem e teal | `#C1440E` | `#1F7A6C` | HUD de controle de missão |
| Maracaibo | Teal caribenho | `#0F8B8D` | `#E0B354` | Mapa de viagem |
| Munchkin | Masmorra neon | `#9B1FB0` | `#2B2B2B` | Ficha de personagem |
| Carcassonne | Floresta medieval | `#37552C` | `#B5533C` | Mapa de ladrilhos |
| Nucleum | Reator industrial | `#232323` | `#39FF88` (só brilho) | Painel do reator |

Os sete destaques ficam em regiões diferentes da roda de cores, para que dois jogos vizinhos na lista nunca se confundam.

**O que muda e o que nunca muda**

| Muda por jogo | Fica igual em todos |
|---|---|
| Fundo, cabeçalho, acento, números do placar, botão primário, textura, layout do placar, cor do meeple e do ícone | Cinzel nos números e títulos, Inter nos textos, raios (4 px nos botões, 8 px nos cards), alvos de 48 px, espaçamentos, a barra de navegação (Jogadores, Pontos, Placar) e a posição dos botões `-` e `+` |

**Decisão desta revisão:** a ARQUITETURA.md e os prompts tinham duas paletas diferentes para o tema base (`#FFF8F5`, `#251001` e `#785A00` contra `#F2E8CC`, `#3D2410` e `#C8A040`). Vale a dos prompts, que é a do ícone e a das telas já pensadas; o `#785A00` ficou só como cor de texto dourado. A ARQUITETURA.md ainda cita a paleta antiga e deve ser atualizada quando o tema for implementado.

**Tipografia:** Cinzel (títulos, placares e números, sempre em caixa alta nos títulos) e Inter (texto e rótulos). Sombras quentes cor de madeira e grão de papel a 3% de opacidade.

## 7. Como rodar ou visualizar

Abra [prototipo/meeplar.html](prototipo/meeplar.html) no navegador (arquivo único, sem build, dados fictícios e tudo simulado, sem rede; estado em `localStorage` na chave `meeplar.v1`, compatível com o estado `v:1` anterior). Cobre todas as telas do Stitch (pasta `prototipo/telas_app`):

- **Núcleo:** Grupo e Solo, configuração, placar dos 7 jogos com o tema de cada um, trilha de nível do Munchkin, ranking ao vivo, classificação final, resultado solo e histórico, com as confirmações de encerrar, finalizar e salvar, zerar placar, sair da partida e limpar histórico.
- **Jogos customizados:** "Criar jogo" no catálogo (nome, ícone, cor, jogadores, categorias com seção ou trilha de nível); aparece em "Meus jogos", é pontuado como os demais e pode ser excluído (o histórico antigo continua legível).
- **Jogadores salvos:** tela "Jogadores" (busca, novo, editar cor e nome, remover) e atalhos na configuração da partida (jogador salvo e "Novo jogador").
- **Sala P2P simulada:** "Entrar em sala" (buscando e erro; o código que funciona é `7K2P`), "Compartilhar sala" na configuração (jogadores entram sozinhos) e o aviso de conexão perdida pelo ícone de sinal da partida.
- **Recibo 58 mm:** pelo ícone de impressora da classificação final e pelo detalhe do histórico; pareia impressora, imprime ou salva como texto, com a falha de impressão (a PocketThermal-M2 falha na primeira tentativa).
- **Playlist ambiente:** ícone de música na partida, por jogo (tocar ao iniciar, importar faixa simulada, volume) e mini player no placar.
- **Temas e marca:** galeria dos 8 temas, ícone do app (tamanhos e por jogo), wordmark e prancha visual.

Atalhos por hash (painel lateral em telas largas): `#games`, `#history`, `#setup/<jogo>`, `#match/<jogo>`, `#final/<jogo>`, `#result/<jogo>`, `#custom` (e `#custom/level`), `#match/custom` e `#match/custom-level` (cria um jogo de exemplo), `#join` (`#join/searching`, `#join/error`), `#share[/<jogo>]`, `#print`, `#playlist/<jogo>` (`/demo` já com faixas), `#players` (`#players/empty`), `#themes` (`#themes/icon`, `#themes/board`) e `#sheet/<nome>` com `end-match`, `finish-match`, `leave-match`, `reset-match`, `reset-scores`, `connection-lost`, `room`, `clear-history`, `clear-all-history`, `delete-custom`, `add-category`, `add-player`, `edit-player`, `quick-add`, `print-failed`, `thermal`, `pair-printer` e `import-audio`. Os atalhos de partida sobrescrevem a partida em andamento e `#match/custom` grava um jogo de exemplo em "Meus jogos".

Para explorar o design no Google Stitch, cole o prompt mestre do [STITCH-PROMPTS.md](STITCH-PROMPTS.md) e depois um prompt por tela; a seção 0.6 gera a galeria dos temas. A ARQUITETURA.md cita um projeto antigo no Stitch com cerca de 19 telas, como base de continuação **(não verificado)**.

## 8. Roteiro

Sete sprints de 7 dias (0 a 6), só front-end. O resumo está abaixo; o detalhe, na [ARQUITETURA.md](ARQUITETURA.md).

| Etapa | Entrega | Pronto quando |
|---|---|---|
| Sprint 0 | Projeto Flutter, lints, Hive, Riverpod, go_router, tema base e CI | O app navega entre telas vazias com o tema |
| Sprint 1 | Catálogo dos 7 jogos, seleção, configuração e os temas por jogo | Escolher o jogo e ver o placar vazio com o tema certo |
| Sprint 2 | Partida no Hive, placar, ranking e modo solo | Partida completa sobrevive a fechar e reabrir |
| Sprint 3 | Munchkin, jogos customizados e histórico | Os 7 jogos e o histórico funcionam |
| Sprint 4 | Sincronização P2P | Dois aparelhos completam uma partida |
| Sprint 5 | Impressão térmica | Imprime em 58 mm ou salva como texto |
| Sprint 6 | Testes de ponta a ponta, acessibilidade, ícone, splash e builds | Release instalável sem falhas nos fluxos principais |

## 9. Pontos em aberto

- [ ] Revisar a triagem da seção 2 (jogos customizados, P2P e impressão ficam fora do MVP?).
- [ ] Conferir a disponibilidade do nome Meeplar e definir o bundle id.
- [ ] Atualizar a paleta da ARQUITETURA.md (seção 6).
- [ ] Especificar a playlist de áudio ambiente e o gerenciamento de jogadores, que só existem nos prompts, ou cortar.
- [ ] Decidir o idioma dos prompts: eles estão em inglês, mas o app é pt-BR.
- [ ] Reconciliar a contagem de jogos do protótipo (a arquitetura fala em 8 e lista 7).
- [ ] Definir o schema do box `jogos_customizados` (sem `@HiveType`) e os typeIds, que são ilustrativos.
- [ ] Definir como o código de sala de 4 caracteres vira o anúncio do `nearby_connections`.
- [ ] Decidir se as preferências vão em `shared_preferences` ou num box do Hive.
- [ ] Versão mínima de Android e iOS e política de privacidade.

## 10. Arquivos e fontes

| Arquivo | Conteúdo |
|---|---|
| [ARQUITETURA.md](ARQUITETURA.md) | Decisões de stack, estrutura de pastas, dados, regras, sincronização, impressão, boas práticas, sprints e um prompt único do Stitch |
| [STITCH-PROMPTS.md](STITCH-PROMPTS.md) | Prompt mestre, ícone, galeria de temas e um prompt por tela, com a identidade de cada jogo |
| [assets/](assets/) | Logo, símbolo, banner e o logo nas cores de cada jogo |
| [design/design-system.html](design/design-system.html) e [design/storybook.html](design/storybook.html) | Design system (cores, fontes, formas) e catálogo de componentes, gerados de [design/design.json](design/design.json) com `node scripts/gtw proto projeto <pasta>` |
