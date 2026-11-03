# Estante — Rastreador de leitura com comunidade

> App (Flutter, com versão web) que une o que cada referência faz melhor: a **comunidade e a estante completa do Skoob** com a **interface limpa e o foco em progresso do Oku**. Estado: **ideia + protótipo visual completo (mobile e web)** (`prototipo-estante.html`) e prompt do Stitch (`STITCH-PROMPT.md`). Sem código real ainda.

Origem da ideia: backlog da [trilha Flutter](../../ideias/01-estudo/trilha-flutter.md) e [sistemas-para-recriar.md](../../ideias/04-versoes/sistemas-para-recriar.md).

---

## 1. Visão e diferencial

| | Skoob | Oku | **Estante (proposta)** |
|---|---|---|---|
| Ponto forte | Comunidade grande, resenhas, grupos, troca de livros | Interface limpa, rápido, progresso | Os dois: registro rápido + social leve |
| Ponto fraco | Interface datada, lento, muito ruído | Pouco social | Começar sem comunidade (resolvido com perfil público e listas compartilháveis) |
| Idioma/catálogo | PT-BR forte | Global | PT-BR primeiro, catálogo via APIs abertas |

**Diferencial em uma frase:** registrar uma leitura em 2 toques e ter uma estante bonita que dá vontade de compartilhar.

**Princípios**

1. **Registro rápido**: atualizar o progresso não pode levar mais de 2 toques (botão "+ páginas" direto na home).
2. **Offline-first**: tudo funciona sem internet; sincroniza depois.
3. **Social opcional**: o app é útil sozinho; seguir/feed/listas são camadas por cima.
4. **Sem ruído**: sem anúncios, sem gamificação agressiva.

## 2. Público e personas

- **Leitor casual**: quer só saber o que está lendo e o que quer ler.
- **Leitor de meta**: acompanha livros por ano/mês, sequência de dias e páginas.
- **Leitor social**: resenha, segue amigos, monta listas ("melhores de 2026").

## 3. Escopo

### 3.1 MVP (v1)

| # | Funcionalidade | Detalhe |
|---|---|---|
| 1 | Estante com 5 estados | Lendo, Relendo, Quero ler, Lido, Abandonado |
| 2 | Busca de livros | Open Library + Google Books, cache local, leitura de código de barras (ISBN). No protótipo: busca por título, autor ou ISBN (sem diferenciar acentos), filtro por gênero e scanner por câmera (`BarcodeDetector`, EAN-13) com digitação manual de ISBN como alternativa |
| 3 | Progresso | Página atual ou %, histórico de sessões, cronômetro de leitura, botão rápido "+ páginas" |
| 4 | Nota e resenha | Estrelas (meia estrela), resenha, trechos/anotações com página |
| 5 | Metas | Meta anual de livros, páginas por mês, sequência de dias |
| 6 | Conta e sync | Login, sincronização entre app e web, exportar/importar CSV (import do Skoob/Goodreads) |
| 7 | Offline-first | Banco local, fila de sincronização |

### 3.2 Camada social (inspirada no Skoob), já no protótipo

| Funcionalidade | Detalhe no protótipo |
|---|---|
| Feed de atividade | Posts de quem o usuário segue (terminou, começou, avaliou, abandonou) e curtir; deixar de seguir esconde os posts |
| Pessoas | Seguir/Seguindo, livros em comum; o contador "seguindo" do perfil acompanha |
| Grupos / clubes | Lista ("Meus clubes" e "Descobrir"), entrar/sair, detalhe com leitura do mês, cronograma e discussão com publicação de mensagens |
| **Criar clube do livro** | Formulário com ícone, nome, descrição, livro do mês, início/término e visibilidade (público ou só por convite). O administrador troca o livro do mês, convida amigos que segue (ou copia o link) e pode excluir o clube. O cronograma divide as páginas do livro pelas semanas do período |
| Desafios | Participar; progresso calculado a partir da estante (clássicos BR, ficção científica, mil páginas, leitor curioso) |
| Página do livro | Sinopse, nota média da comunidade, quantos estão lendo/leram/querem, resenhas da comunidade com curtir; abre também para livros fora da estante |
| Prateleiras personalizadas | Tags Favoritos, Tenho, Troco, Emprestado (filtro na estante) |
| Anotações e trechos | Trecho ou comentário com página, por livro |
| Estante | Ordenação (título, autor, nota) e visualização em grade ou lista |
| Metas | Gêneros lidos e desafios ativos |
| **Relendo** | Quinto estado: reinicia o progresso em 0, mantém a leitura anterior contada e acumula "lido N vezes" |
| **Cronômetro de leitura** | Barra fixa no topo com o tempo correndo; ao parar, registra minutos e páginas da sessão; histórico por livro; alimenta "min por dia" e as horas das estatísticas |
| **Empréstimos com prazo** | "Emprestei a" ou "Peguei emprestado de", com data de devolução; aviso na Início quando faltam 3 dias ou menos, ou está atrasado |
| **Privacidade em três níveis** | Público, Seguidores ou Privado, por livro e como padrão dos novos; o perfil só entra no ranking Geral se for público |
| **Exportar dados** | Perfil > Seus dados: CSV da estante e JSON completo |
| **Ranking de leitura** | Aba Social > Ranking: por livros, páginas ou sequência; período ano/mês; escopo amigos/geral; pódio, sua posição e quanto falta para ultrapassar o próximo |
| **Estatísticas do ano** | Aba Metas > Estatísticas do ano: livros, páginas, horas estimadas, média/mês, melhor mês, nota média, gênero e autor favoritos, maior/menor livro, páginas por mês, distribuição de notas, melhores do ano, posição no ranking |
| **Fila TBR** | "Quero ler" vira fila priorizada: ordem manual (subir/descer/topo), tempo estimado, "Começar a ler", sorteio do próximo livro, compartilhar fila; aparece também na Início e no Perfil |

No protótipo os dados sociais são fictícios e fixos; estante, seguir, curtidas, grupos e desafios ficam salvos no `localStorage`.

### 3.3 Pós-MVP

- Comentários nos posts e nas resenhas, mensagens diretas
- Listas públicas e compartilháveis (link + imagem para stories)
- Clubes de leitura com cronograma e votação do livro do mês
- Recomendações, resumo do ano ("Retrospectiva")
- Troca/empréstimo com solicitação entre usuários (hoje só marcação nas prateleiras)
- Widget de tela inicial e notificações de lembrete de leitura

### 3.4 Fora de escopo

- Venda de livros, leitor de e-book embutido, DRM.

## 4. Telas e fluxos

| Tela | Conteúdo | Observações |
|---|---|---|
| Social | Abas Feed, Ranking, Grupos, Desafios e Pessoas; detalhe do grupo em sheet/modal | Camada social opcional |
| Início | Saudação, "Lendo agora" com progresso e "+ páginas", anel da meta anual, posição no ranking de amigos, fila TBR, atividade de amigos | Prioriza ação rápida |
| Estante | Abas por estado, grade de capas com barra de progresso, ordenar/filtrar; a aba "Quero ler" mostra a fila TBR | Visualização grade/lista |
| Buscar | Campo de busca com modos Tudo/Título/Autor/ISBN, botão Escanear (câmera), resultados com botão "Adicionar" que escolhe o estado | Resultado vem do cache, depois da API |
| Detalhe do livro | Capa, nota da comunidade, sinopse, estado, progresso, nota, resenha, prateleiras, anotações, resenhas da comunidade | Bottom sheet no app; modal central na web |
| Metas | Anel da meta, barras por mês, sequência, páginas lidas, gêneros lidos, desafios ativos; aba Estatísticas do ano | Define meta no primeiro uso |
| Perfil | Estatísticas, listas, fila TBR, privacidade, exportação de dados, aparência | Perfil público opcional |
| Onboarding | Escolher meta anual, importar estante (CSV), permissões | 3 passos |

**Fluxo principal:** Buscar → Adicionar em "Quero ler" → Iniciar leitura (vai para "Lendo") → Atualizar progresso → Concluir (pede nota/resenha) → Atualiza meta.

## 5. Regras de negócio

- Um livro tem **um único estado** por usuário. Mudar de "Lendo" para "Lido" define a data de término e progresso = 100 %.
- Primeira atualização de progresso em "Quero ler" move o livro para "Lendo" e define a data de início.
- **Meta anual** conta apenas livros "Lido" com data de término no ano.
- **Sequência (streak)**: dias consecutivos com pelo menos uma sessão de leitura registrada.
- Nota de 0,5 a 5,0 em passos de 0,5. Resenha pode ser privada (padrão) ou pública.
- Relê: o mesmo livro pode ter mais de uma leitura (tabela `reads`). O estado "Relendo" zera o progresso, mas a leitura anterior continua contando como livro lido e suas páginas continuam no total; ao concluir de novo, "vezes lido" sobe e as páginas somam outra vez. Releitura não conta como livro novo na meta nem no ranking de livros.
- Importação não duplica livros: casa por ISBN, depois por título + autor.

### 5.1 Ranking, estatísticas e TBR

- **Clubes**: quem cria vira administrador e entra automaticamente. Nome com no mínimo 3 letras; término depois do início. Cronograma = páginas do livro ÷ semanas do período (máximo 26), arredondado para cima; a semana atual fica destacada. Só o administrador troca o livro, convida e exclui; excluir apaga também as mensagens. Clube privado só aparece para membros e convidados.
- **Ranking**: ordena por livros concluídos, páginas ou sequência. Período *Ano* soma o ano corrente; *Mês* soma o mês corrente. Escopo *Amigos* = quem o usuário segue + ele mesmo; *Geral* = todos os perfis públicos. Empate: o usuário aparece à frente. Só entra no ranking quem tem perfil público ou segue/é seguido (privacidade: quem mantém a estante privada não aparece no Geral).
- **Páginas por mês**: cada atualização de progresso grava a diferença de páginas em `reading_sessions`; o gráfico mensal e o ranking de páginas somam essas sessões (diminuir a página subtrai, sem passar de zero no mês).
- **Horas de leitura**: soma dos minutos medidos nas sessões mais uma estimativa de 1,9 min por página para as páginas lidas fora de sessão. "Min por dia" = minutos medidos ÷ dias com sessão.
- **Sessão (cronômetro)**: só um cronômetro por vez; sobrevive a recarregar a página. Ao parar, mínimo de 1 minuto; as páginas informadas atualizam o progresso e podem concluir o livro. Descartar não grava nada.
- **Empréstimo**: exige nome (pessoa ou biblioteca) e devolução hoje ou no futuro. "Emprestei a" marca a prateleira "Emprestado"; marcar como devolvido remove o empréstimo e a marca. Aviso na Início com 3 dias ou menos; atrasado fica em vermelho.
- **Visibilidade**: cada livro tem a sua (herda o padrão do usuário ao ser adicionado) e vale para nota e resenha. Perfil "Seguidores" ou "Privado" some do ranking Geral e vê o aviso com o atalho "Tornar público"; no ranking de Amigos o usuário sempre aparece.
- **TBR**: a fila é a lista de livros em "Quero ler" com ordem manual (`tbr_position` em `shelf_entries`). Livro novo entra no fim; ao começar a ler sai da fila e as posições se reajustam. O tempo estimado usa um ritmo padrão de 30 págs/dia (depois, a média real do usuário). O sorteio escolhe um livro aleatório da fila e permite começar ou mover para o topo.

## 6. Arquitetura proposta

| Camada | Escolha | Motivo |
|---|---|---|
| App | Flutter (Dart), mobile + web | Mesmo código, encaixa na trilha de estudo |
| Estado | Riverpod | Testável, bom com streams do banco local |
| Banco local | Drift (SQLite) | Offline-first com queries tipadas |
| Backend | Supabase (Postgres + Auth + Storage + RLS) | Modelo relacional serve ao social; menos código de servidor |
| Catálogo | Open Library (principal), Google Books (complemento) | Gratuitas; cache evita limite de cota |
| Scanner | `mobile_scanner` (ISBN) | Código de barras |
| Sync | Fila de mutações local + `updated_at` por linha (last-write-wins) | Simples e suficiente para dados de uma pessoa |

```
App Flutter ──► Repositório ──► Drift (SQLite)  ◄── fonte da verdade da UI
                    │
                    ├── Sync (fila de mutações) ──► Supabase (Postgres/Auth/RLS)
                    └── CatalogService ──► Open Library / Google Books (+ cache)
```

Estrutura de pastas sugerida (por feature):

```
lib/
  core/        # tema, rotas, db, sync, erros
  features/
    library/   # estante, estados
    search/    # busca, ISBN, catálogo
    reading/   # progresso, sessões
    review/    # nota, resenha, anotações
    goals/     # metas, streak
    profile/   # perfil, import/export
    social/    # seguir, feed, grupos, desafios
```

## 7. Modelo de dados

| Tabela | Campos principais |
|---|---|
| `users` | id, nome, handle, avatar_url, perfil_publico, criado_em |
| `books` | id, isbn13, titulo, autores, capa_url, paginas, sinopse, fonte, fonte_id |
| `shelf_entries` | id, user_id, book_id, estado, nota, visibilidade (publico, seguidores, privado), tbr_position, atualizado_em |
| `reads` | id, entry_id, inicio, fim, pagina_atual, percentual |
| `reading_sessions` | id, read_id, data, paginas_lidas, minutos |
| `reviews` | id, entry_id, texto, publica, criado_em |
| `notes` | id, entry_id, pagina, trecho, comentario |
| `loans` | id, entry_id, direcao (emprestei, peguei), pessoa, devolver_ate, devolvido_em |
| `shelf_tags` | entry_id, tag (favoritos, tenho, troco, emprestado) |
| `groups` / `group_members` / `group_posts` | id, owner_id, nome, emoji, descricao, book_id, inicio, fim, visibilidade / group_id, user_id, papel (admin, membro), status (convidado, ativo) / id, group_id, user_id, texto, criado_em |
| `challenges` / `challenge_members` | id, nome, regra, meta / challenge_id, user_id |
| `ranking_snapshots` (opcional) | user_id, periodo (ano/mês), livros, paginas, sequencia, calculado_em — materializa o ranking para não recalcular a cada abertura |
| `activity` / `likes` | id, user_id, tipo, book_id, texto / user_id, alvo_tipo, alvo_id |
| `goals` | id, user_id, ano, meta_livros, meta_paginas |
| `lists` / `list_items` | id, user_id, titulo, publica / list_id, book_id, posicao |
| `follows` | seguidor_id, seguido_id |

Todas as tabelas do usuário têm `atualizado_em` e `excluido_em` (soft delete) para o sync.

## 8. Segurança e privacidade

- RLS no Supabase: cada usuário só lê/escreve as próprias linhas; resenhas/listas públicas têm política de leitura separada.
- Estante privada por padrão; perfil público é opt-in. Três níveis (público, seguidores, privado) por livro e como padrão; o ranking Geral só inclui perfis públicos.
- Exportação completa dos dados (CSV/JSON) e exclusão de conta (LGPD).

## 9. Roteiro sugerido

| Sprint | Entrega |
|---|---|
| 0 | Projeto Flutter, tema (tokens de cor/tipografia), rotas, Drift |
| 1 | Busca (Open Library) + cache + adicionar à estante |
| 2 | Estante com 4 estados + detalhe do livro |
| 3 | Progresso, sessões e "+ páginas" |
| 4 | Nota, resenha, anotações |
| 5 | Metas, streak e telas de estatística |
| 6 | Auth + sync com Supabase |
| 7 | Importar/exportar CSV, scanner ISBN |
| 8 | Polimento, acessibilidade, build web e distribuição |
| 9+ | Social (seguir, feed, listas públicas) |

## 10. Identidade visual

Baseada nas referências em `.claude/estilo-referencia/`: fundo off-white quente, cartões brancos arredondados com sombra suave, **verde-floresta** como cor de ação, âmbar para estrelas, tipografia sem serifa arredondada e títulos de livro em serifa para dar clima de leitura. Paleta usada no protótipo:

| Token | Valor | Uso |
|---|---|---|
| `--bg` | `#F4F1EA` | Fundo |
| `--card` | `#FFFFFF` | Cartões |
| `--primary` | `#2F5D46` | Ação, progresso, aba ativa |
| `--primary-soft` | `#E3EDE6` | Fundos de destaque |
| `--accent` | `#D98E3F` | Estrelas, sequência |
| `--text` / `--muted` | `#1F2A24` / `#6B766F` | Texto |

### 10.1 Tema claro e escuro

O protótipo tem três opções: **Claro**, **Escuro** e **Automático** (segue o sistema, que é o padrão). O botão ☀️/🌙 fica na Início (celular) e na barra lateral (web); a escolha completa fica em Perfil > Aparência e é guardada no `localStorage`. Todas as cores vêm de variáveis CSS; o tema escuro usa o mesmo verde mais claro como ação, com texto escuro sobre ele:

| Token | Claro | Escuro |
|---|---|---|
| `--bg` | `#F4F1EA` | `#121714` |
| `--card` | `#FFFFFF` | `#1C2420` |
| `--primary` / `--on-primary` | `#2F5D46` / `#FFFFFF` | `#6DBA93` / `#0E1A13` |
| `--primary-soft` | `#E3EDE6` | `#2A4436` |
| `--accent` | `#D98E3F` | `#E5A55A` |
| `--text` / `--muted` | `#1F2A24` / `#6B766F` | `#E8EEEA` / `#98A59D` |
| `--line` | `#E8E3D8` | `#2B3630` |

## 11. Conteúdo da pasta

| Arquivo | Para que serve |
|---|---|
| `DOCUMENTACAO.md` | Este documento |
| `PESQUISA-MERCADO.md` | Comparativo com Skoob, Goodreads, StoryGraph, Hardcover, Literal, Oku, Fable, Bookly, Bookmory: funcionalidades, lacunas do Estante e roadmap sugerido |
| `STITCH-PROMPT.md` | Prompts em inglês para o Google Stitch (projeto inteiro + telas individuais) |
| `prototipo-estante.html` | Protótipo HTML de arquivo único, interativo e responsivo (celular até 599px, tablet de 600 a 899px com barra inferior centralizada, web a partir de 900px com barra lateral; testado em 320, 360, 700, 1000 e 1280px): estante, busca, progresso, metas e camada social; dados em `localStorage` |

## 12. Pontos em aberto

- As lacunas de prioridade 1 da [pesquisa de mercado](PESQUISA-MERCADO.md) (privacidade em três níveis, Relendo, cronômetro, exportação e empréstimo com prazo) já estão no protótipo. Falta decidir as de prioridade 2: buddy read nos clubes, várias metas por período e importação real de CSV.
- Importar de CSV, ainda só simulado no protótipo, e a privacidade "Seguidores" precisam de aprovação de seguidores quando houver backend.

- Nome definitivo do app ("Estante" é provisório).
- Web é espelho completo ou só leitura/estatísticas? (o protótipo assume espelho completo)
- Catálogo: Open Library tem boa cobertura de ISBN brasileiro? Testar com 30 livros reais antes de fechar.
- Importação do Skoob: não há API oficial; depende de exportação do usuário ou de colar a lista.
