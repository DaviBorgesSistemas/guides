# Geração Sonora — app do aluno da escola de música

![Geração Sonora: app da escola de música](assets/banner.svg)

| Ficha | |
|---|---|
| Estado | prototipo |
| Atualizado em | 2026-12-10 |
| Plataforma | Mobile (o prompt do Stitch diz "iOS-style"; plataforma real não decidida) |
| Stack | Protótipo em HTML, CSS e JavaScript puros, arquivo único. Stack do app real não decidida |
| Código | ainda não há (só o protótipo e os prompts de design) |

> **Fonte:** o protótipo antigo feito à mão (17 telas, removido; segue no histórico do git) e o [STITCH-PROMPTS.md](STITCH-PROMPTS.md). O rodapé do HTML diz que foi "reconstruído a partir das telas originais do Figma (2018–2020)", com lorem ipsum e imagens de banco onde faltava dado real; o arquivo do Figma não está na pasta. A **escola Geração Sonora é a cliente**: o nome, o logotipo e o texto institucional são dela. A triagem da seção 2 é **proposta**.

## 1. Visão

**Em uma frase:** o aluno vê a agenda de aulas, as notificações, os materiais didáticos (vídeos, partituras, guias) e o próprio perfil, no celular.

**Problema e público:** alunos e famílias de uma escola de música em Brasília/DF, com 4 unidades (Águas Claras, Sudoeste, Asa Sul, Asa Norte), 17 modalidades, atendimento de seg a sex 8h–21h e sáb 8h–17h (Águas Claras) e central de ajuda no (61) 99934-3704. A escola se apresenta como "Desenvolvemos pessoas através da música", com Tour Musical™, Método Descoberta Musical™, Gerson App™ e Recitais (afirmações da escola, **não verificadas**).

**Princípios** (do design "Sonora Aurora")

1. **Suave e musical.** Cantos generosos, vidro flutuante, gradientes sutis; sem neon e sem preto ou branco puros.
2. **Âmbar é a marca.** Teal para sucesso, coral para alerta e exclusão.
3. **Estados vazios cuidados.** Toda lista tem a sua mensagem ("Nada marcado", "Nenhuma notificação por aqui").

## 2. Escopo

Triagem **proposta**: o material não traz requisitos nem backlog.

| Funcionalidade | Triagem | Observação |
|---|---|---|
| Login, criar conta e redefinir senha | essencial | No protótipo, só visual |
| Agenda mensal com detalhe do dia | essencial | Eventos de exemplo (dias 12, 20 e 27) |
| Notificações com detalhe e exclusão | essencial | Aula, vencimento do plano, aniversário |
| Perfil, edição do perfil e saldo de aulas | essencial | 48 aulas no pacote, 35 restantes (exemplo) |
| Materiais: vídeos, partituras e guias | depois | Hoje só visual: o player não reproduz e a partitura é decorativa |
| Reagendamento, renovação de plano e troca de unidade | depois | Não representados |
| Favoritar e progresso de vídeos | depois | O ícone existe, sem ação |
| Acompanhamento de evolução (Gerson App™) | depois | Citado no texto institucional, sem relação clara com este app |

**MVP:** login, agenda, notificações e perfil com dados reais da escola. **Pronto quando** o aluno entra com a própria conta e vê suas aulas e seu saldo.

## 3. Telas e fluxos

17 ids de navegação (`SCREEN_MAP`), em moldura de celular 375×812. A barra inferior tem 5 abas: Home, Agenda, Notificações, Material e Perfil.

| Tela | O que se faz nela |
|---|---|
| Splash | Ver a marca, o equalizador animado e tocar para continuar |
| Login | E-mail e senha (estáticos), "Esqueceu sua senha?", "Entrar" (sem validação) e "Criar conta" |
| Esqueci minha senha e Verifique seu email | Informar o e-mail, enviar o link (expira em 30 minutos) e reenviar |
| Criar conta | Nome, e-mail, telefone, instrumento de interesse e senha |
| Home ("Quem somos") | Ler o texto institucional e os três indicadores (4 unidades, 17 modalidades, Brasília/DF) |
| Agenda | Calendário de Junho de 2020; tocar num dia abre o detalhe ou "Nada marcado" |
| Notificações | Ver o contador, abrir o detalhe e excluir uma ou todas |
| Material | Hub com Vídeos (17 modalidades), Partituras e Apostilas |
| Vídeos e Player | Buscar entre 8 modalidades e abrir o player (visual, 17:04 / 57:40 fixos) |
| Partituras e Visualizador | Buscar entre 6 peças e ver pautas decorativas |
| Guias e Detalhe do guia | Buscar entre 3 artigos e ler as seções |
| Perfil e Editar perfil | Ver documento, telefone, instrumento, unidade, pacote e aulas restantes; ajuda; sair; editar (sem salvar) |

**Fluxo principal**

```mermaid
flowchart LR
    A["Splash"] --> B["Login"] --> C["Home"]
    C --> D["Agenda"]
    C --> E["Notificações"]
    C --> F["Material: vídeos, partituras, guias"]
    C --> G["Perfil"]
```

Interações reais: navegação por `go(nome)`, bottom sheet (agenda e notificações), busca nas três listas (substring sem normalizar acentos), exclusão de notificações em memória e campos `contenteditable`. Ajuda e "Sair" usam `alert`.

## 4. Regras de negócio

O protótipo não define regras. O que aparece nos dados de exemplo e vale confirmar com a escola:

1. O aluno tem um pacote de aulas e um saldo (48 e 35 no exemplo).
2. O plano vence numa data, e a notificação avisa 5 dias antes (inferido do exemplo).
3. A redefinição de senha envia um link que expira em 30 minutos.
4. Cada aluno pertence a uma unidade.

## 5. Dados e arquitetura

Tudo em memória, sem `localStorage` nem back-end: `videoData` (8), `sheetData` (6), `apostilaData` (3), `notifData` (6, três tipos duplicados) e `dayEvents`. Aluno de exemplo: Luis Araujo, violão, unidade Águas Claras, 35 aulas restantes. As telas estáticas ficam no HTML; listas e calendário saem de template literals; a barra inferior é montada por `buildNav()`. Ícones em sprite SVG inline. As 20 imagens embutidas em base64 explicam os ~890 KB do arquivo.

Back-end, API, autenticação e modelo de dados reais não existem. A [ORDEM-PROJETOS.md](../../ORDEM-PROJETOS.md) (item 10) discute unir este app ao [music-school-admin](../music-school-admin/): decidir se o app do aluno é o PWA do painel ou um app Flutter consumindo a API NestJS.

## 6. Identidade visual

**Estilo "Sonora Aurora":** claro e quente, âmbar como marca, inspirado em música. O protótipo ganhou acabamento (cartões com fio de 1px e sombras em camadas, raios moderados `--r-md` 16 px e `--r-lg` 22 px, rótulos pequenos em caixa-alta), animações (troca de tela com direção, entrada em cascata, calendário, sheet com mola e scrim com blur, `prefers-reduced-motion`) e, em telas largas, painel lateral da marca com atalhos para as telas; abaixo de 600 px ocupa a tela toda.

![O ícone do app Geração Sonora](assets/logo.svg)

**Marca da escola:** o logotipo oficial é dela e está em PNG: [logo-completo.png](assets/logo-completo.png) (símbolo e nome), [logo-simbolo.png](assets/logo-simbolo.png) (quatro figuras em volta de uma nota musical, com ondas de som) e [logo-nome.png](assets/logo-nome.png) ("GERAÇÃO" em âmbar, "SONORA" em cinza, fonte de estilo retrô).

**Ícone do app (proposta):** [logo.svg](assets/logo.svg) em SVG, com as quatro figuras do símbolo oficial em âmbar em volta de uma nota, sobre o fundo escuro da splash (`#0E0C08`) e um equalizador teal e âmbar embaixo. É uma releitura simplificada, não substitui o logotipo da escola; falta a aprovação dela. Também há [mark.svg](assets/mark.svg) (só o símbolo) e [banner.svg](assets/banner.svg).

| Token | Valor | Uso |
|---|---|---|
| `--ink` / `--ink-600` / `--ink-300` | `#171410` / `#5B5548` / `#B9B2A2` | Texto principal, secundário, bordas |
| `--paper` | `#FBF8F2` | Fundo das telas |
| `--surface` / `--surface-tint` | `#FFFFFF` / `#F2ECDD` | Cards / inputs e chips |
| `--amber-100/400/500/600/700` | `#FBE8C3`, `#EFB13C`, `#E7A73C`, `#C9862A`, `#9C6A1F` | Marca, botões, destaques |
| `--teal-100/500/600` | `#D3F1EA`, `#1FAFA0`, `#178C80` | Sucesso, acento secundário |
| `--coral-100/500` | `#FBDCD5`, `#E15A46` | Alertas, exclusão |

Fora dos tokens: rosa `#C56AA0` e roxo `#7C6FCF` (cards Partituras e Apostilas) e azul `#3049C4` (botão "Salvar" do Editar perfil).

- **Tipografia:** fonte sans do sistema, títulos em peso 800; horas, durações e datas em fonte monoespaçada.
- **Formas:** raios de 14, 20 e 28 px e pílula; sombras `--shadow-soft` e `--shadow-elev`.
- **Componentes:** barra inferior em cápsula de vidro com aba ativa em círculo âmbar, botão pílula com gradiente âmbar, bottom sheet com alça e equalizador de 5 barras como assinatura musical.

O [STITCH-PROMPTS.md](STITCH-PROMPTS.md) traz o bloco de Design System e 18 prompts em inglês, um por tela, com os textos de UI em português.

## 7. Como rodar ou visualizar

Abrir [prototipo/index.html](prototipo/index.html) no navegador (sem servidor; as fontes vêm da internet). Ele monta as telas exportadas do Stitch (`referencia/stitch/`) com moldura de celular; a splash avança sozinha e "Entrar" leva à Home. Regerar: `node scripts/prototipo/stitch-proto.mjs <pasta>/referencia/stitch <pasta>/prototipo/fluxo.json <pasta>/prototipo`. Para o Stitch, colar o bloco "Design System" e depois cada prompt.

## 8. Roteiro

Sem roteiro no material. Proposta mínima:

| Etapa | Entrega | Pronto quando |
|---|---|---|
| 1. Escopo | Decidir o escopo e se o app é PWA ou Flutter | Decisão escrita em `ARQUITETURA.md` |
| 2. Dados reais | Login, agenda, notificações e perfil conectados | Aluno vê as próprias aulas |
| 3. Materiais | Player, partituras e guias reais | Conteúdo carregado de verdade |

## 9. Pontos em aberto

- [ ] Revisar a triagem da seção 2 com a escola.
- [ ] Aprovar o ícone proposto, ou usar o logotipo oficial.
- [ ] **Ano da agenda:** o protótipo mostra "Junho 2020" e o prompt pede "Junho 2026".
- [ ] **Telefone do aluno inconsistente:** `(61) 98352-7325` no Perfil, `(94) 8352-7325` nos formulários do HTML e `(61) 8352-7325` nos prompts.
- [ ] **Contagem de notificações:** o HTML começa com 6 itens, o prompt mostra 3 e o `<div>` inicial diz 1 (sobrescrito pelo JS).
- [ ] **Player:** mostra sempre 17:04 / 57:40, e usa `caret-down` como botão principal em vez de play.
- [ ] Rótulo da aba `home` em minúsculas, e cores fora dos tokens (seção 6).
- [ ] **Dados pessoais no protótipo:** o e-mail de login é um endereço pessoal do autor e o documento `147.910.293-80` não está marcado como fictício; trocar por dados de exemplo antes de compartilhar.
- [ ] Campos de senha sem alternar visibilidade; e-mail do login não editável.
- [ ] A lista de vídeos mostra 8 modalidades, mas o hub diz 17.
- [ ] Plataforma-alvo, stack e integração com o Gerson App™.
- [ ] Os logotipos PNG pesam 200 a 450 KB cada; otimizar antes de usar em app.

## 10. Arquivos e fontes

| Arquivo | Conteúdo |
|---|---|
| [prototipo/index.html](prototipo/index.html) | Protótipo navegável com 18 telas do Stitch (moldura de celular), fluxo em `prototipo/fluxo.json` |
| [STITCH-PROMPTS.md](STITCH-PROMPTS.md) | Design System "Sonora Aurora" e 18 prompts, um por tela |
| [assets/](assets/) | Logotipos oficiais da escola (PNG) e ícone, símbolo e banner em SVG |
| [design/design-system.html](design/design-system.html) e [design/storybook.html](design/storybook.html) | Design system (cores, fontes, formas) e catálogo de componentes, gerados de [design/design.json](design/design.json) com `node scripts/gtw proto projeto <pasta>` |
