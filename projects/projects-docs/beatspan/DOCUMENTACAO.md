# Beatspan — jogo de cartas de música com QR code

![Beatspan: escaneie a carta, ouça e posicione na linha do tempo](assets/banner.svg)

| Ficha | |
|---|---|
| Estado | pausado |
| Atualizado em | 2026-12-07 |
| Plataforma | Android (`br.com.dcbsys.beatspan`, versão `1.0.0+1`), só pt-BR |
| Stack | Flutter (Dart `^3.9.2`), Firebase (Firestore, Hosting, Crashlytics, Analytics), Spotify, iTunes Search |
| Código | [github.com/DaviBorgesSistemas/Beatspan](https://github.com/DaviBorgesSistemas/Beatspan) (público, ver [R-01](DEBITOS-E-RISCOS.md)); cópia local em `C:\Projetos\mine\Beatspan` |

> **Fonte:** o código no commit `a7ea1ed` (84 commits), lido em 2026-12-07. O que é dedução está marcado como **(inferido)** e o que depende de console externo, como **(não verificado)**.

> ⚠️ **Antes de qualquer coisa:** há credenciais versionadas no repositório público. Ver [R-01](DEBITOS-E-RISCOS.md).

## 1. Visão

**Em uma frase:** escanear o QR de uma carta física e ouvir a música, para o grupo adivinhar o ano e posicionar a carta na linha do tempo.

```mermaid
flowchart LR
    A["🃏 Pegar uma carta"] --> B["📱 Escanear o QR"]
    B --> C["🎵 Ouvir a música"]
    C --> D["🤔 Chutar o ano"]
    D --> E["📍 Colocar na linha do tempo"]
    E --> F["🔄 Virar e conferir"]
    F --> A
```

**Público:** grupos jogando em volta de uma mesa, no estilo Hitster. O catálogo atual é de **música gospel brasileira** (409 cartas, `0001` a `0409`).

**Princípios**

1. **O jogo é físico.** Rodadas, pontuação e linha do tempo são feitas pelos jogadores com as cartas; o app só escaneia e toca. Sem multiplayer.
2. **Funciona com ou sem Spotify Premium.** Premium toca a faixa completa; Free toca uma prévia de 30 s.
3. **Nada é coletado sem consentimento.**

## 2. Escopo

| Funcionalidade | Situação | Observação |
|---|---|---|
| Escanear carta e tocar a faixa | Entregue | Premium: faixa completa; Free: prévia |
| Escolha de plano e consentimento do Spotify | Entregue | |
| Privacidade (LGPD) com Analytics opt-in | Entregue | Revogável em Configurações |
| "Vire o telefone" (sensor ou contagem) | Entregue com defeito | [R-15, R-16](DEBITOS-E-RISCOS.md) |
| Regras e FAQ | Entregue com conteúdo do Hitster | [R-08](DEBITOS-E-RISCOS.md) |
| Formulário de contato | Provavelmente não envia | [R-03, R-17](DEBITOS-E-RISCOS.md) |
| Impressão do baralho (Prensa) | Entregue | [PIPELINE-CARTAS.md](PIPELINE-CARTAS.md) |
| Packs, modos de jogo, modo digital, multiplayer | Depois | Proposta no [ROADMAP.md](ROADMAP.md) |
| Pontuação no app | Fora | Contraria o princípio 1 |
| iOS e outros idiomas | Fora | |

## 3. Telas e fluxos

| Tela (rota) | O que se faz nela |
|---|---|
| Splash (`/splash`) | Animação de 3,7 s e decisão da próxima tela |
| Privacidade (`/privacy-consent`) | Aceitar Política e Termos; ligar ou não o Analytics (desligado por padrão) |
| Primeira vez (`/first`) | Ler as regras e escolher Premium ou Free |
| Conectar Spotify (`/change-spotify`) | Virar Premium ou trocar de conta |
| Continuar no Free (`/connect-spotify-free`) | Confirmar o plano Free |
| Home (`/home`) | "JOGAR AGORA", configurações |
| Permissão de câmera | Conceder a câmera, se ainda não houver |
| Jogo (`/game`) | Escanear o QR |
| Vire o telefone | Virar o aparelho para baixo ou esperar a contagem |
| Player | Premium: sem dados da faixa; prévia: capa, título e artista ([R-18](DEBITOS-E-RISCOS.md)) |
| Erro | Título e mensagem conforme a falha |
| Configurações (`/settings`) | Modo de jogo, "Vire o telefone", conta Spotify, regras, FAQ, privacidade |
| Regras (`/rules`), FAQ (`/faq`), Contato (`/contact`) | Consultar e enviar mensagem (contato só por links dentro do FAQ) |
| Sem internet | Aviso ao tocar em "JOGAR AGORA" sem conexão |

**Fluxo principal**

```mermaid
flowchart TD
    S(["Splash"]) --> Q{"Primeiro acesso?"}
    Q -- sim --> P["Privacidade"] --> F["Primeira vez"] --> PL{"Plano"}
    PL -- Premium --> CS["Conectar Spotify"] --> H
    PL -- Free --> CF["Continuar no Free"] --> H
    Q -- não --> H["Home"]
    H --> CFG["Configurações"]
    H -- Jogar agora --> CAM["Permissão de câmera, se faltar"] --> J["Escanear"]
    J --> V{"Vire o telefone ligado?"}
    V -- sim --> VT["Virar ou contar"] --> PLAY
    V -- não --> PLAY["Player"]
    J -- falha --> ERR["Erro"]
    PLAY -- próxima carta --> J
```

**Quem lê o QR sem o app** cai na landing page (Firebase Hosting).

## 4. Regras de negócio

1. **QR válido:** `http`/`https`, host `beatspangame.com`, `beatspan.web.app` ou `beatspan.firebaseapp.com`, e último trecho do caminho com 1 a 100 letras ou números. Links do Spotify são recusados.
2. **O número da carta é a posição da faixa na playlist** do Spotify. Depois de imprimir, não reordene nem remova faixas; só acrescente no fim ([detalhes](PIPELINE-CARTAS.md#1-a-invariante-que-tudo-sustenta)).
3. **Fonte do áudio:** plano Free ou modo "Pré-escuta" tocam a prévia; só Premium no modo "Faixas completas" toca a faixa inteira. Free nunca toca a faixa completa.
4. **Prévia:** primeiro a do Spotify; sem ela, a do iTunes, buscada por nome e artista.
5. **Premium sem autorização:** o app tenta tocar a prévia.
6. **Spotify só após consentimento** do usuário.
7. **Analytics só liga com os dois aceites** (privacidade e analytics). Crashlytics não coleta em debug.
8. **O ano da música existe só na carta impressa**, não no Firestore.
9. **"Vire o telefone"** libera o player quando o aparelho é virado para baixo (acelerômetro `z` abaixo de `-8,5`, com apoio do sensor de proximidade) ou quando a contagem termina.

## 5. Dados e arquitetura

O app consulta `musicas/{codigo}` no Firestore, que devolve o `spotify_id` e o `spotify_uri`; as preferências (plano, modo, consentimentos) ficam no aparelho. Detalhes em [ARQUITETURA.md](ARQUITETURA.md).

## 6. Identidade visual

Tema escuro fixo, de "festa à noite", com gradiente de marca violeta → rosa → laranja. Fonte da verdade: `lib/presentation/resource/color_manager.dart`. Fonte tipográfica: Montserrat.

**Marca:** um "B" com uma cruz vazada (o catálogo é gospel) e barras de equalizador (música), com a assinatura "MUSIC. FAITH. CONNECT.". Ícone em [assets/icon.png](assets/icon.png); arquivo de design em `assets/Beatspan.fig` no repositório (não inspecionado).

| Token | Hex | Uso |
|---|---|---|
| `backgroundColor` | `#08050D` | fundo de todas as telas |
| `cardBackground` | `#110B1A` | cartões |
| `gradientPurple` → `gradientPink` | `#6C2BFF` → `#FF469E` | botões primários e gradiente de marca |
| `accentPink` | `#FF1B8D` | destaque |
| `textLight` / `textMuted` | `#F8F7FC` / `#A9A2B5` | texto |
| `primary` | `#2CCBF5` | ciano |
| `spotifyGreen` | `#1DB954` | elementos do Spotify |
| `errorOrange` | `#FF5A1B` | erros |

A landing page usa a mesma base. As cores das cartas estão em [PIPELINE-CARTAS.md](PIPELINE-CARTAS.md#4-prensa-beatspan-prensa-beatspanhtml). Prompts de tela em [STITCH-PROMPTS.md](STITCH-PROMPTS.md).

## 7. Como rodar ou visualizar

Precisa de Flutter, do app do Spotify no aparelho, de um app no Spotify Dashboard (Client ID e Redirect URI) e de um projeto Firebase com Firestore.

```bash
cp env.json.example env.json      # preencher SPOTIFY_CLIENT_ID e SPOTIFY_REDIRECT_URL
flutter pub get
flutter run --dart-define-from-file=env.json
```

- Sem as duas variáveis, o app lança um erro descritivo ao iniciar.
- O manifest registra o retorno `spotify-sdk://auth`; o Redirect URI precisa ser compatível **(não verificado)**.
- Para registrar o app no Firebase ou no Spotify: [GERAR-SHA1.md](GERAR-SHA1.md).
- Atalhos em `rps.yaml`: `run`, `build:apk`, `build:appbundle`, `test`, `analyze`, `spotify:sync`, entre outros.

Conferido em 2026-12-07 com Flutter `3.35.7`: 225 testes aprovados e `flutter analyze` limpo. Build de APK e execução em aparelho **não** foram conferidos.

## 8. Roteiro

Retomada, na ordem sugerida pelos débitos. As versões de produto estão no [ROADMAP.md](ROADMAP.md).

| Etapa | Entrega | Pronto quando |
|---|---|---|
| 1. Segurança | R-01 | Chaves revogadas e arquivos fora do git |
| 2. Publicável | R-02, R-03 | APK assinado com a chave própria e contato chegando no Firestore |
| 3. Proteger as cartas | R-05, R-04 | Código → faixa versionado e taxa de prévia conhecida |
| 4. Produto | R-08, R-15, R-17, R-18 | Sem conteúdo do Hitster e telas corrigidas |

## 9. Pontos em aberto

- [ ] **A v1 foi lançada?** `ORDEM-PROJETOS.md` diz que sim; README, landing e `CHANGELOG.md` indicam pré-lançamento (R-12).
- [ ] `beatspangame.com` está conectado ao Hosting? **(não verificado)** Decidir o domínio antes de imprimir mais cartas.
- [ ] As regras publicadas no Firestore são iguais às versionadas? **(não verificado)**
- [ ] O QR branco sobre fundo escuro é lido em aparelhos reais? **(não testado)**
- [ ] Pontuação no app (v1.2 em diante) reverte o princípio 1: aceitar ou não?

## 10. Arquivos e fontes

| Arquivo | Conteúdo |
|---|---|
| [ARQUITETURA.md](ARQUITETURA.md) | Camadas, decisões, dados, fluxos, integrações, testes e entrega |
| [ROADMAP.md](ROADMAP.md) | Proposta de versões v1.1 a v1.6 |
| [DEBITOS-E-RISCOS.md](DEBITOS-E-RISCOS.md) | Achados no código, com severidade e correção |
| [PIPELINE-CARTAS.md](PIPELINE-CARTAS.md) | Como uma música vira carta impressa |
| [STITCH-PROMPTS.md](STITCH-PROMPTS.md) | Design system e prompts de tela |
| [GERAR-SHA1.md](GERAR-SHA1.md) | Impressão digital do keystore de debug |
| [ferramentas/prensa-beatspan.html](ferramentas/prensa-beatspan.html) | Monta e imprime o baralho |
| [ferramentas/gerador-qr-teste.html](ferramentas/gerador-qr-teste.html) | Mostra o QR de uma carta na tela, para testar sem imprimir |
| [prototipo/index.html](prototipo/index.html) | Protótipo navegável com as telas do Stitch: celular + painel lateral no padrão do Folio (atalhos e todos os estados); `index.html#<tela>` abre uma tela direto; precisa de internet para o Tailwind |
| [prototipo/fluxo.json](prototipo/fluxo.json) | Ligação entre as telas, usada para regenerar o protótipo |
| [assets/icon.png](assets/icon.png) | Ícone do app |
| [design/design-system.html](design/design-system.html) e [design/storybook.html](design/storybook.html) | Design system (cores, fontes, formas) e catálogo de componentes, gerados de [design/design.json](design/design.json) com `node scripts/gtw proto projeto <pasta>` |

No repositório do app: `README.md`, `README.en.md`, `CHANGELOG.md` e `scripts/spotify_playlist_sync_README.md`.
