# Geração Sonora — App de Escola de Música (protótipo)

Protótipo clicável (HTML único, 17 telas) de um app mobile para alunos da escola de música Geração Sonora, em Brasília/DF: agenda de aulas, notificações, materiais didáticos (vídeos, partituras, guias) e perfil do aluno. Acompanha um conjunto de prompts para o Google Stitch que reproduzem o mesmo design system ("Sonora Aurora"). Estado: **protótipo visual com dados de exemplo**, sem back-end nem persistência.

## 1. Visão geral e objetivo

- **O que é**: um protótipo de interface (nada funcional além de navegação e interações locais) que apresenta o app do aluno. O rodapé do próprio HTML informa que foi "reconstruído a partir das telas originais do Figma (2018–2020)", com conteúdo de exemplo (lorem ipsum, imagens de banco) onde o dado real não estava disponível.
- **Público** (conforme o conteúdo das telas): alunos e famílias da escola, que têm aulas em unidades de Brasília.
- **Proposta de valor** (conforme a tela "Quem somos" e os guias): "Desenvolvemos pessoas através da música"; a jornada inclui o Tour Musical™, o Método Descoberta Musical™, o Gerson App™ (acompanhamento de evolução do aluno) e Recitais.
- **Dados da escola exibidos**: 4 unidades (Águas Claras, Sudoeste, Asa Sul, Asa Norte), 17 modalidades, atendimento Seg a sex 8h–21h e Sáb 8h–17h (unidade Águas Claras), central de ajuda (61) 99934-3704 e geracaosonora@gmail.com.

## 2. Conteúdo da pasta

| Arquivo | Tipo | Para que serve |
|---|---|---|
| `geracao-sonora-prototipo.html` (~890 KB, 1007 linhas) | Protótipo HTML/CSS/JS autocontido | App em moldura de celular 375x812 com 17 telas navegáveis. O tamanho vem de 20 imagens embutidas em base64 (`data:image`; logo, fotos, thumbnails); as linhas 464, 473 e 538 têm ~270 KB cada. |
| `geracao-sonora-stitch-prompts.md` (~18 KB, 238 linhas) | Prompts de design | Bloco "Design System" (Sonora Aurora) e 18 prompts em inglês, um por tela, para o Google Stitch. Os textos de UI dentro dos prompts já estão em português. |

## 3. Funcionalidades, telas e fluxos

### 3.1 Mapa de navegação

Navegação por função `go(nome)`, que alterna a classe `.active` entre os elementos `.screen`. A barra inferior flutuante tem 5 abas (Home, Agenda, Notificações, Material, Perfil); as telas filhas de Material (vídeos, partituras, apostilas e seus detalhes) mantêm a aba "Material" ativa.

```
Splash --toque--> Login --Entrar--> Home <--> Agenda | Notificações | Material | Perfil
Login --> Esqueci minha senha --> Verifique seu email --> Login
Login --> Criar conta --> Login
Material --> Vídeos --> Player
Material --> Partituras --> Visualizador de partitura
Material --> Guias e Conteúdos --> Detalhe do guia
Perfil --> Editar perfil --> Perfil
Agenda --dia--> bottom sheet de detalhe do dia
Notificações --item--> bottom sheet de detalhe
```

### 3.2 Telas (17 ids em `SCREEN_MAP`)

| Tela | Conteúdo e comportamento |
|---|---|
| Splash | Fundo escuro `#0E0C08` com brilho âmbar, logo, wordmark "GERAÇÃO / SONORA", equalizador animado de 5 barras e "toque para continuar". Clique leva ao login. |
| Login | E-mail e senha pré-preenchidos (campos estáticos, não editáveis), link "Esqueceu sua senha?", botão "Entrar" (vai direto para Home, sem validação), "Criar conta". |
| Esqueci minha senha | Ícone de chave, campo de e-mail editável (`contenteditable`), botão "Enviar link". |
| Verifique seu email | Confirmação "Enviamos um link de redefinição... expira em 30 minutos", "Voltar para o login", "Reenviar email" (volta à tela anterior). |
| Criar conta | Campos editáveis: nome completo, e-mail, telefone, instrumento de interesse, senha (estática); botão "Criar conta" volta ao login. |
| Home ("Quem somos") | Texto institucional, foto, três indicadores (4 unidades, 17 modalidades, Brasília/DF). |
| Agenda | Calendário mensal gerado por JS (cabeçalho "Junho 2020"); dias 12, 20 e 27 têm evento (ponto âmbar). Clique em qualquer dia abre bottom sheet com os eventos ou o estado vazio "Nada marcado". |
| Notificações | Cabeçalho âmbar com contador "(n) Notificações" e lixeira (limpar tudo). Cada item tem ícone, status (check teal ou x coral), título, data/hora e lixeira individual; clique abre sheet com detalhe e botão "Excluir notificação". Estado vazio "Nenhuma notificação por aqui". |
| Material (hub) | Saudação "Bom dia / Luis Araujo", avatar, banner "O que você quer aprender hoje?" e três cards: Vídeos (17 modalidades), Partituras (Repertório clássico), Apostilas (Guias e conteúdos). |
| Vídeos | Busca em tempo real e lista de 8 modalidades com thumbnail, descrição, duração, tags e selo de concluído. Qualquer card abre o mesmo player. |
| Player | Layout vertical "deitado": barra de progresso vertical (17:04 / 57:40, valores fixos), título rotacionado, controles centrais e ícones de ação. Apenas visual; não reproduz vídeo. |
| Partituras | Busca e lista de 6 peças com compositor. |
| Visualizador de partitura | Título, opus e compositor; quatro pautas "aleatórias" decorativas geradas por `randomStaff()` (cinco linhas, clave de sol e notas em alturas fixas pelo array `heights`). Não há partitura real. |
| Guias e Conteúdos (apostilas) | Busca e lista de 3 artigos. |
| Detalhe do guia | Tags de categoria e público, tempo de leitura e seções com subtítulo e parágrafo. |
| Perfil | Capa, avatar, nome e linhas: documento, telefone, instrumento, unidade (com endereço), pacote, aulas restantes, central de ajuda (`alert` com telefone/e-mail/horário) e "Sair da conta" (`alert` mock e volta ao login). |
| Editar perfil | Campos editáveis (nome, documento, telefone, instrumento), "Nova senha (opcional)", avatar com selo de câmera e botão "Salvar alterações" (volta ao Perfil sem salvar). |

### 3.3 Dados de exemplo embutidos no JavaScript

| Conjunto | Conteúdo |
|---|---|
| `videoData` (8) | Violão, Piano, Bateria, Canto, Guitarra, Violino, Cavaquinho, Teoria Musical; cada um com família (Cordas, Teclas e fole, Ritmo e percussão, Voz e formação), tagline, duração, tags (nível Iniciante/Intermediário/Avançado), flag `done` e imagem. Os títulos são renderizados como "Aulas de X". |
| `sheetData` (6) | Für Elise (Beethoven, WoO 59), Fantasia (Bach, BWV 906), Adieu (Schubert, D. 957), Sonata No. 56 (Cimarosa), Romance sem Palavras (Fauré, Op. 17), Bailado Infantil (Villa-Lobos). |
| `apostilaData` (3) | "Como escolher um instrumento musical para uma criança?" (Descoberta musical, Para famílias, 7 min), "É tarde para aprender música depois de adulto?" (Realização pessoal, Para adultos, 8 min), "Como escolher uma escola de música em Brasília?" (Guia local, Para alunos e famílias, 9 min), cada um com 5 ou 6 seções de texto. |
| `notifData` (6) | Três tipos duplicados: "Aniversáriante" (27/05, 15:40), "Seu plano vence daqui a 5 dias" (27/05, 12:30), "Aula de Guitarra" (20/05, 14:30). |
| `dayEvents` | Dia 12: Aula de Guitarra 14:30 (Prof. Vitor Azevedo); dia 20: Aula de Violão 10:00 (Prof. Daniel Barbosa); dia 27: vencimento do plano 12:30 e aniversário de aluno 15:40. |
| Aluno de exemplo | Luis Araujo, documento 147.910.293-80, Violão, unidade Águas Claras (Av. das Castanheiras, Qd. 101, Ed. Laguna Mall, Loja 06), pacote de 48 aulas, 35 restantes. |

A busca (`filterList`) faz filtro de substring sobre o JSON do item (sem acentuação normalizada) e exibe estado vazio se não houver resultado.

### 3.4 Interações implementadas

Navegação entre telas, bottom sheet (genérico, usado por agenda e notificações), busca nas três listas, exclusão individual e em massa de notificações (apenas em memória; reiniciam ao recarregar), campos `contenteditable` nos formulários de cadastro/edição, `alert` nativo para ajuda e logout.

## 4. Arquitetura e tecnologias

- **Stack do protótipo**: HTML, CSS e JavaScript vanilla em um único arquivo; sem frameworks, sem build, sem bibliotecas externas, sem chamadas de rede. Imagens em base64 embutidas; ícones como `<symbol>` SVG em um sprite inline (cerca de 40 ícones, `<use href="#i-...">`).
- **Estado**: variáveis globais em memória (`notifData`, `DATASETS` etc.). Não há `localStorage` nem back-end.
- **Renderização**: telas estáticas no HTML; listas e calendário gerados por template literals; barra inferior montada por `buildNav()` a partir do array `TABS` e do mapa `NAV_HOSTS`.
- **Moldura**: `.phone` 375x812 com notch simulado e barra de status fixa ("09:30"). O corpo da página tem fundo escuro com gradientes e a legenda "Geração Sonora · Protótipo interativo".
- **Back-end, API, autenticação, modelo de dados reais**: não existem nesta pasta. Os prompts de Stitch citam apenas a aparência; nenhuma decisão de stack para o app real é documentada.

## 5. Design / identidade visual — "Sonora Aurora"

Declarado como "token system" em `:root` do HTML e como "Design System" nos prompts. Estilo: suave, elegante, inspirado em música; cantos generosos, elementos de vidro flutuantes, gradientes sutis; evita neon/ciberpunk e preto/branco puros.

### 5.1 Paleta (tokens de `:root`)

| Token | Valor | Uso |
|---|---|---|
| `--ink` | `#171410` | Texto principal |
| `--ink-600` | `#5B5548` | Texto secundário |
| `--ink-300` | `#B9B2A2` | Bordas, placeholders |
| `--paper` | `#FBF8F2` | Fundo das telas |
| `--surface` / `--surface-tint` | `#FFFFFF` / `#F2ECDD` | Cards / inputs e chips |
| `--amber-100/400/500/600/700` | `#FBE8C3`, `#EFB13C`, `#E7A73C`, `#C9862A`, `#9C6A1F` | Marca, botões, destaques |
| `--teal-100/500/600` | `#D3F1EA`, `#1FAFA0`, `#178C80` | Sucesso, acento secundário |
| `--coral-100/500` | `#FBDCD5`, `#E15A46` | Alertas, exclusão |

O HTML ainda define "aliases legados" (`--yellow`, `--gray-900` etc.) para regras antigas. Há cores fora dos tokens: rosa `#C56AA0` e roxo `#7C6FCF` (acentos dos cards Partituras e Apostilas) e azul `#3049C4` no botão "Salvar" do Editar perfil.

### 5.2 Tipografia, formas e componentes

- Fonte sans do sistema (`-apple-system`, `Segoe UI`, Roboto etc.), títulos em peso 800 com leve espaçamento negativo; dados numéricos (horas, durações, datas, contadores) em fonte monoespaçada (`--font-mono`).
- Raios `--r-sm` 14, `--r-md` 20, `--r-lg` 28 px e `--r-full` (pílula); sombras `--shadow-soft` e `--shadow-elev`.
- Componentes: barra inferior em "cápsula de vidro" (blur, 5 abas, aba ativa com círculo âmbar), botão pílula com gradiente âmbar (`.btn-enter`), cards com sombra suave, topbar com botões circulares fantasma (voltar/favoritar), campos de formulário em `--surface-tint`, bottom sheet com alça, estado vazio padronizado, equalizador de 5 barras como assinatura musical.

### 5.3 Prompts do Stitch (`geracao-sonora-stitch-prompts.md`)

O arquivo orienta colar o bloco de Design System no início e depois um prompt por tela, repetindo paleta e tipografia. Os 18 prompts geram:

| Nº | Tela | O que o prompt descreve |
|---|---|---|
| 1 | Splash | Fundo escuro, brilho âmbar, logo (quatro figuras âmbar orbitando uma nota), equalizador âmbar-teal. |
| 2 | Login | Logo, campos Email/Password, "Esqueceu sua senha?", botão "Entrar". |
| 3 | Home ("Quem somos") | Foto de estúdio, dois parágrafos, três chips de estatística. |
| 4 | Agenda | "Junho 2026", grade mensal, três dias com ponto âmbar. |
| 5 | Agenda, detalhe do dia | Bottom sheet com "20 de junho", horário e aula. |
| 6 | Notificações | Cabeçalho âmbar "(3) Notificações" e lista com ícones e status. |
| 7 | Material Hub | Saudação, banner e três cards (Vídeos teal, Partituras rosa, Apostilas roxo). |
| 8 | Lista de vídeos | Busca em pílula, cards com thumbnails por família de instrumento. |
| 9 | Video Player | Player escuro com barra vertical, título rotacionado, controles centrais. |
| 10 | Lista de partituras | Busca e cards com ilustração de partitura. |
| 11 | Visualizador de partitura | Cartão com pautas, clave e notas. |
| 12 | Guias e Conteúdos | Busca e cards com ícone de lâmpada. |
| 13 | Detalhe do guia | Tags, tempo de leitura e seções. |
| 14 | Perfil | Capa, avatar sobreposto, lista de dados e "Sair da conta". |
| 15 | Esqueci minha senha | Ícone de chave, e-mail e "Enviar link". |
| 16 | Verifique seu email | Ícone de envelope com check teal, "Voltar para o login", "Reenviar email". |
| 17 | Criar conta | Formulário de 5 campos. |
| 18 | Editar perfil | Avatar com selo de câmera, campos, "Salvar alterações". |

Os 18 prompts cobrem as mesmas telas do protótipo (o protótipo tem 17 ids de navegação mais o bottom sheet, que o prompt 5 representa).

## 6. Como visualizar ou executar

1. Abrir `geracao-sonora-prototipo.html` em um navegador moderno (duplo clique; não precisa de servidor nem de internet).
2. Clicar na splash para entrar; "Entrar" no login leva à Home sem validar credenciais.
3. Para gerar as telas no Google Stitch, colar o bloco "Design System" e depois cada prompt do arquivo `.md`.

Nenhum comando de build, instalação ou teste existe nesta pasta.

## 7. Roadmap, pendências e próximos passos

Nenhum roadmap, backlog ou plano de implementação é descrito nos arquivos. Pendências implícitas no próprio protótipo (inferido do que é mock):

- (inferido) Player de vídeo, leitura de partituras e envio de e-mail de redefinição são apenas visuais.
- (inferido) Notificações, agenda, perfil e saldo de aulas dependem de dados reais ainda não definidos.
- O rodapé admite que há "lorem ipsum" e imagens de banco no lugar de dados reais.

## 8. Lacunas e inconsistências encontradas

1. **Ano da agenda**: o protótipo mostra "Junho 2020" (e o dia 1 de junho de 2020 cai numa segunda-feira, coerente com o calendário gerado: 31 de maio como domingo), enquanto o prompt do Stitch pede "Junho 2026". As datas das notificações (27/05, 20/05) não informam ano.
2. **Telefone do aluno**: "(61) 98352-7325" no Perfil, "(94) 8352-7325" nos campos de Criar conta e Editar perfil do HTML e "(61) 8352-7325" nos prompts de Criar conta e Editar perfil.
3. **Contagem de notificações**: o HTML começa com 6 itens (três tipos repetidos duas vezes); o prompt mostra "(3) Notificações"; o `<div>` inicial do HTML contém o texto "(1) Notificações", sobrescrito por JS ao carregar.
4. **Vídeo "concluído"**: a lista de vídeos usa selo de check, mas o player mostra sempre 17:04/57:40, independente do vídeo clicado; os ícones de controle do player usam `caret-down` como botão principal (apesar de o prompt pedir um triângulo de play) e `caret-up`/`chevrons-down` como pular.
5. **Rótulo da aba "home"**: o array `TABS` define o rótulo "home" em minúsculas, enquanto os demais (Agenda, Notificações, Material, Perfil) usam inicial maiúscula (o prompt pede "Home").
6. **Cores fora do sistema**: `#3049C4` no "Salvar" do Editar perfil, rosa e roxo nos cards de Material, contrariando a paleta de tokens (o prompt 7 cita rosa/magenta e roxo).
7. **E-mail fixo**: o login, "Esqueci minha senha" e "Verifique seu email" usam `borges.davi.cezar@gmail.com` (aparentemente e-mail pessoal do autor, (inferido)), distinto do aluno "Luis Araujo".
8. **Dados pessoais de exemplo**: o documento CPF-like "147.910.293-80" aparece no Perfil e no Editar perfil; não está indicado se é fictício.
9. **Campos de senha**: são visuais; o ícone de olho não alterna a visibilidade; o campo de e-mail do login não é editável (os outros formulários são).
10. **Funcionalidades não representadas**: favoritar (ícone de bookmark sem ação), lista de modalidades "17" (apenas 8 vídeos), progresso de vídeos, renovação de plano, seleção de unidade, saldo de aulas dinâmico, reagendamento.
11. **Falta de definição de produto**: não há requisitos, regras de negócio, integrações (por exemplo, o "Gerson App™" é citado no texto institucional sem relação explícita com este app), plataforma-alvo (o prompt diz "iOS-style mobile app"), nem decisão sobre stack real.
12. **Origem das telas**: a nota de rodapé cita telas do Figma de 2018–2020; o arquivo do Figma não está na pasta.
13. **Avisos**: o texto institucional e os guias fazem afirmações de marketing (por exemplo, marcas "Tour Musical™", "Método Descoberta Musical™") que não foram verificadas.

## 9. Fontes

- `C:\Projetos\mine\guides\projects\fila\geracaosonora\geracao-sonora-prototipo.html` (CSS, marcação, scripts e dados lidos integralmente; as imagens base64 foram ignoradas)
- `C:\Projetos\mine\guides\projects\fila\geracaosonora\geracao-sonora-stitch-prompts.md` (lido integralmente)
