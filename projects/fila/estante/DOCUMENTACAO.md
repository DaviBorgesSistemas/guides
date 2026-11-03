# Estante — Rastreador de leitura com comunidade

> App (Flutter, com versão web) que une o que cada referência faz melhor: a **comunidade e a estante completa do Skoob** com a **interface limpa e o foco em progresso do Oku**. Estado: **ideia + protótipo visual** (`prototipo-estante.html`) e prompt do Stitch (`STITCH-PROMPT.md`). Sem código real ainda.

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
| 1 | Estante com 4 estados | Lendo, Quero ler, Lido, Abandonado |
| 2 | Busca de livros | Open Library + Google Books, cache local, leitura de código de barras (ISBN) |
| 3 | Progresso | Página atual ou %, histórico de sessões, botão rápido "+ páginas" |
| 4 | Nota e resenha | Estrelas (meia estrela), resenha, trechos/anotações com página |
| 5 | Metas | Meta anual de livros, páginas por mês, sequência de dias |
| 6 | Conta e sync | Login, sincronização entre app e web, exportar/importar CSV (import do Skoob/Goodreads) |
| 7 | Offline-first | Banco local, fila de sincronização |

### 3.2 Pós-MVP

- Seguir pessoas, feed de atividade, curtir/comentar resenhas
- Listas públicas e compartilháveis (link + imagem para stories)
- Clubes de leitura / desafios em grupo
- Recomendações, resumo do ano ("Retrospectiva")
- Troca/empréstimo de livros físicos
- Widget de tela inicial e notificações de lembrete de leitura

### 3.3 Fora de escopo

- Venda de livros, leitor de e-book embutido, DRM.

## 4. Telas e fluxos

| Tela | Conteúdo | Observações |
|---|---|---|
| Início | Saudação, "Lendo agora" com progresso e "+ páginas", anel da meta anual, fila "Quero ler", atividade de amigos | Prioriza ação rápida |
| Estante | Abas por estado, grade de capas com barra de progresso, ordenar/filtrar | Visualização grade/lista |
| Buscar | Campo de busca, atalho ISBN, resultados com botão "Adicionar" que escolhe o estado | Resultado vem do cache, depois da API |
| Detalhe do livro | Capa, sinopse, estado, slider de progresso, nota, resenha, anotações | Bottom sheet no app |
| Metas | Anel da meta, barras por mês, sequência, páginas lidas | Define meta no primeiro uso |
| Perfil | Estatísticas, listas, seguidores (pós-MVP), configurações | Perfil público opcional |
| Onboarding | Escolher meta anual, importar estante (CSV), permissões | 3 passos |

**Fluxo principal:** Buscar → Adicionar em "Quero ler" → Iniciar leitura (vai para "Lendo") → Atualizar progresso → Concluir (pede nota/resenha) → Atualiza meta.

## 5. Regras de negócio

- Um livro tem **um único estado** por usuário. Mudar de "Lendo" para "Lido" define a data de término e progresso = 100 %.
- Primeira atualização de progresso em "Quero ler" move o livro para "Lendo" e define a data de início.
- **Meta anual** conta apenas livros "Lido" com data de término no ano.
- **Sequência (streak)**: dias consecutivos com pelo menos uma sessão de leitura registrada.
- Nota de 0,5 a 5,0 em passos de 0,5. Resenha pode ser privada (padrão) ou pública.
- Relê: o mesmo livro pode ter mais de uma leitura (tabela `reads`), a estante mostra a mais recente.
- Importação não duplica livros: casa por ISBN, depois por título + autor.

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
    social/    # (pós-MVP) seguir, feed, listas
```

## 7. Modelo de dados

| Tabela | Campos principais |
|---|---|
| `users` | id, nome, handle, avatar_url, perfil_publico, criado_em |
| `books` | id, isbn13, titulo, autores, capa_url, paginas, sinopse, fonte, fonte_id |
| `shelf_entries` | id, user_id, book_id, estado, nota, privada, atualizado_em |
| `reads` | id, entry_id, inicio, fim, pagina_atual, percentual |
| `reading_sessions` | id, read_id, data, paginas_lidas, minutos |
| `reviews` | id, entry_id, texto, publica, criado_em |
| `notes` | id, entry_id, pagina, trecho, comentario |
| `goals` | id, user_id, ano, meta_livros, meta_paginas |
| `lists` / `list_items` | id, user_id, titulo, publica / list_id, book_id, posicao |
| `follows` (pós-MVP) | seguidor_id, seguido_id |

Todas as tabelas do usuário têm `atualizado_em` e `excluido_em` (soft delete) para o sync.

## 8. Segurança e privacidade

- RLS no Supabase: cada usuário só lê/escreve as próprias linhas; resenhas/listas públicas têm política de leitura separada.
- Estante privada por padrão; perfil público é opt-in.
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

## 11. Conteúdo da pasta

| Arquivo | Para que serve |
|---|---|
| `DOCUMENTACAO.md` | Este documento |
| `STITCH-PROMPT.md` | Prompts em inglês para o Google Stitch (projeto inteiro + telas individuais) |
| `prototipo-estante.html` | Protótipo HTML de arquivo único, interativo (estante, busca, progresso, metas); dados em `localStorage` |

## 12. Pontos em aberto

- Nome definitivo do app ("Estante" é provisório).
- Web é espelho completo ou só leitura/estatísticas?
- Catálogo: Open Library tem boa cobertura de ISBN brasileiro? Testar com 30 livros reais antes de fechar.
- Importação do Skoob: não há API oficial; depende de exportação do usuário ou de colar a lista.
