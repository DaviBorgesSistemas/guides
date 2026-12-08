# Pesquisa de mercado — apps e sites de leitura social

> Data: 03/11/2026. Objetivo: comparar o que o mercado oferece para tirar lacunas e decisões do Estante. Relatório derivado de buscas na web; **não testei os apps na prática**.

## 1. Método e limites

- 10 buscas na web (Skoob, Goodreads, StoryGraph, Oku, Hardcover, Literal, Fable, Bookly, Bookmory, alternativas brasileiras), cruzando páginas oficiais (App Store, blogs e FAQ dos próprios apps) com reportagens e comparativos.
- Muitos comparativos são **escritos pelos próprios concorrentes** (Literal, Hardcover) ou por blogs de baixa autoridade. Marquei isso na coluna de confiança.
- A busca não achou nada confiável sobre **Libib**, **Fable** (funções) e **Leio.it/Livraria**, então eles ficam de fora das matrizes.
- Preços, planos pagos e mudanças recentes não foram confirmados em nenhuma fonte; confirme nos sites oficiais antes de decidir.
- Legenda: ✅ confirmado em fonte · ⚠️ só em fonte fraca ou do próprio concorrente · ❔ não encontrado nas buscas.

## 2. Panorama dos concorrentes

| App | Posicionamento | Destaques encontrados | Limites encontrados | Confiança |
|---|---|---|---|---|
| **Skoob** (Brasil) | Rede social de leitores, referência nacional (mais de 10 milhões de usuários segundo a App Store; comprada pela Americanas S.A. em 2021) | Estante (lido, lendo, quero ler, relendo, abandonado), metas e desafios, ranking entre amigos, seguir pessoas, grupos, recados, **troca de livros pelo "Plus" por créditos** | Informações de preço do Plus, ranking e funcionamento atual não encontradas; interface datada é opinião comum, não confirmada nas buscas | ✅ App Store, Tecnoblog, Wikipédia |
| **Goodreads** | Maior rede de leitores do mundo | Prateleiras, Desafio de Leitura anual, grupos muito ativos, sincronização com Kindle (estado de leitura e metas), compra na Amazon a partir de "Quero ler" (março de 2026) | Recomendações "amplamente consideradas ruins" (opinião de fonte fraca); detalhes do "Year in Books" não confirmados | ✅ blog oficial (2016–2018), ⚠️ notas de versão de agregador |
| **The StoryGraph** | Dados e descoberta | Busca por **humor (mood) e ritmo (pace)**, **avisos de conteúdo**, estatísticas gratuitas e filtros extras no Plus, **buddy reads** com sugestão por aprendizado de máquina, desafios pessoais e coletivos | Parte das funções é paga (Plus); varia por região e versão | ✅ App Store |
| **Hardcover** | Alternativa social moderna ao Goodreads | **Listas com privacidade** (Público, Seguidores, Privado), **várias metas por período**, importa CSV do Goodreads/StoryGraph, **API GraphQL pública**, estatísticas com gráficos | Sincronização com Kindle/Kobo só no roadmap; sincronização manual hoje | ✅ FAQ e App Store do app |
| **Literal** | Independente, sem anúncios, com clubes | Apps nativos, importador do Goodreads, **clubes do livro de verdade**, **exportar CSV a qualquer momento**, funciona na web | Comparativos são do próprio site | ⚠️ fonte própria |
| **Oku** | Estante social leve e rápida | Coleções personalizadas, seguir amigos, PWA, importar do Goodreads | Metas e estatísticas são **premium**; sem sessões de leitura com métricas precisas (resenha de terceiros) | ⚠️ Product Hunt e blog de baixa autoridade |
| **Fable** | Clubes de leitura | Clubes com anfitriões famosos | Plataforma fechada, **sem exportação**, clubes de celebridades atrás de paywall, camada social "ofusca" o registro; teria sido comprada pela Everand/Scribd em 2025 | ⚠️ comparativos de concorrentes |
| **Bookly** | Hábito e sessões | **Sessões e relatórios**, lembretes, escaneia ISBN, widgets e live activities no iOS | Só mobile, experiência solitária (sem comunidade) | ✅ App Store, ⚠️ resenhas |
| **Bookmory** | Registro com cronômetro | **Cronômetro de leitura** (tempo e páginas), metas diárias e anuais, escaneia código de barras (lento segundo uma resenha), **controle de empréstimos de biblioteca** | Pedidos de widgets e melhor busca nas avaliações | ✅ App Store |
| **Cabeceira, Estante Virtual** | Brasil | Cabeceira separa quero ler, lidos, parei de ler e lendo; Estante Virtual é **marketplace de usados**, não rastreador | Fontes de 2020 a 2022 | ⚠️ matérias antigas |

## 3. Matriz de funcionalidades

Só marquei o que as fontes afirmam. Célula vazia (–) significa que a fonte não menciona, não que o app não tenha.

| Função | Skoob | Goodreads | StoryGraph | Hardcover | Literal | Oku | Bookly | Bookmory | **Estante (protótipo)** |
|---|---|---|---|---|---|---|---|---|---|
| Estados de leitura | ✅ 5 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ 5 |
| Relendo como estado | ✅ | – | – | – | – | – | – | – | ✅ |
| Meta anual | ✅ | ✅ | ✅ | ✅ várias | – | ✅ premium | – | ✅ | ✅ |
| Desafios temáticos | ✅ | ✅ | ✅ | – | – | – | – | – | ✅ |
| Ranking entre amigos | ✅ | – | – | – | – | – | – | – | ✅ |
| Feed e seguir pessoas | ✅ | ✅ | – | ✅ | – | ✅ | – | – | ✅ |
| Grupos / clubes | ✅ | ✅ | – | – | ✅ | – | – | – | ✅ + criar clube |
| Trocas de livros | ✅ Plus (créditos) | – | – | – | – | – | – | – | tag "Troco" |
| Mood e ritmo | – | – | ✅ | – | – | – | – | – | ❌ |
| Avisos de conteúdo | – | – | ✅ | – | – | – | – | – | ❌ |
| Buddy read | – | – | ✅ | – | – | – | – | – | ❌ |
| Privacidade por lista | – | – | – | ✅ 3 níveis | – | – | – | – | ✅ 3 níveis (por livro e padrão) |
| Cronômetro de sessão | – | – | – | – | – | – | ✅ | ✅ | ✅ |
| Empréstimos com devolução | – | – | – | – | – | – | – | ✅ | ✅ com prazo e aviso |
| Escanear código de barras | – | – | – | – | – | – | ✅ | ✅ | ✅ |
| Importar do Goodreads | – | – | – | ✅ | ✅ | ✅ | – | – | só simulado |
| Exportar dados | – | – | – | – | ✅ CSV | – | – | – | ✅ CSV e JSON |
| Sincronizar com Kindle/Kobo | – | ✅ Kindle | – | roadmap | – | – | – | – | ❌ |
| Widgets | – | – | – | – | – | – | ✅ | ❔ | ❌ |
| API pública | – | – | – | ✅ | – | – | – | – | ❌ |
| Fila TBR priorizada com sorteio | – | – | – | – | – | – | – | – | ✅ |
| Tema escuro e claro | – | – | – | – | – | – | – | – | ✅ (não pesquisei os concorrentes) |
| Estatísticas anuais | – | ✅ | ✅ | ✅ | – | ✅ premium | ✅ | ✅ | ✅ |

## 4. O que o Estante já tem de bom e onde fica atrás

**Já cobre o que o Skoob oferece** (estante, metas, desafios, ranking entre amigos, grupos, feed) e acrescenta clube com cronograma semanal, fila TBR com sorteio, anotações e prateleiras personalizadas.

**Atualização (03/11/2026):** as lacunas 1 a 5 abaixo já foram implementadas no protótipo (privacidade em três níveis, cronômetro de sessão, exportação CSV/JSON, empréstimo com prazo e estado "Relendo"). As demais continuam em aberto.

**Lacunas mais relevantes, por evidência de mercado:**

1. **Privacidade por lista (Público, Seguidores, Privado)**: Hardcover faz; para uma rede social é requisito de confiança (a estante privada por padrão já está na documentação).
2. **Cronômetro de sessão**: Bookly e Bookmory; hoje o Estante estima horas com 1,9 min por página, o que é fraco.
3. **Exportar dados**: Literal usa isso como argumento contra plataformas fechadas (Fable); também atende à LGPD já prevista.
4. **Empréstimos com prazo de devolução**: Bookmory; no Estante a tag "Emprestado" não guarda para quem emprestou nem a data.
5. **Estado "relendo"**: o Skoob tem; o modelo de dados já prevê várias leituras (`reads`), falta a tela.
6. **Descoberta por humor e ritmo, avisos de conteúdo**: StoryGraph; exige dados colaborativos, então só faz sentido depois de haver comunidade.
7. **Buddy read dentro dos clubes**: StoryGraph; combina com o cronograma que o clube já tem.
8. **Várias metas por período**: Hardcover; hoje só há uma meta anual de livros.
9. **Trocas entre usuários**: diferencial do Skoob no Brasil, mas envolve logística, créditos e risco; deixar para depois.
10. **Integração com Kindle/Kobo e API pública**: nem o Hardcover entregou ainda; baixa prioridade.

## 5. Recomendação de roadmap

| Prioridade | Itens | Por quê |
|---|---|---|
| **P1 — feito no protótipo (03/11/2026)** | Privacidade em três níveis; estado "Relendo"; cronômetro de sessão (substitui a estimativa de horas); exportar CSV/JSON; empréstimo com nome e data de devolução | Cada um é feito por concorrentes, é pequeno de implementar e reforça confiança e precisão das estatísticas |
| **P2 — diferencial social** | Buddy read nos clubes (progresso lado a lado); várias metas (livros, páginas, minutos) por período; importação real de CSV do Skoob e do Goodreads | Usa o que já existe (clubes, ranking, metas) e resolve a entrada de usuários vindos de outros apps |
| **P3 — depois de ter comunidade** | Humor, ritmo e avisos de conteúdo colaborativos; recomendações; trocas; widgets | Dependem de volume de dados ou de logística |
| **Evitar agora** | Marketplace, integrações com Kindle/Kobo, API pública | Custo alto e nem os concorrentes consolidaram |

## 6. Posicionamento sugerido

- **PT-BR primeiro**, com a comunidade que o Skoob tem, sem a interface datada e sem anúncios (a independência e a exportação de dados são argumentos usados por Literal e Hardcover contra Goodreads e Fable).
- **Registro em dois toques** (botão "+ páginas" na Início) e **fila TBR com sorteio**: não encontrei nenhum dos concorrentes pesquisados com a fila priorizada e o sorteio.
- **Clube com cronograma semanal automático**: Literal e Fable têm clubes, mas as fontes não mencionam cronograma gerado a partir do prazo.

## 7. Fontes

- Skoob: [Tecnoblog — Como usar o Skoob](https://tecnoblog.net/499637/como-usar-o-skoob-rede-social-para-leitores/) · [App Store — Skoob](https://apps.apple.com/BR/app/id904670263) · [Wikipédia — Skoob](https://en.wikipedia.org/wiki/Skoob) · [Mercado & Consumo — compra pela Americanas](https://mercadoeconsumo.com.br/15/09/2021/destaque-do-dia/americanas-s-a-adquire-a-skoob-maior-plataforma-digital-literaria-do-pais/)
- Brasil: [Tecnoblog — 5 apps de livros](https://tecnoblog.net/guias/5-aplicativos-de-livros-para-descobrir-e-organizar-leituras/) · [Canaltech — apps para clube do livro](https://canaltech.com.br/apps/organizacao-de-leituras-6-apps-para-gerenciar-um-clube-do-livro/)
- Goodreads: [Blog — Want to Read](https://www.goodreads.com/blog/show/1232-goodreads-hack-the-power-of-the-want-to-read-shelf) · [Notas de versão (agregador)](https://releasebot.io/updates/goodreads)
- StoryGraph: [App Store](https://apps.apple.com/us/app/-/id1570489264)
- Hardcover: [Goodreads vs. Hardcover](https://hardcover.app/blog/goodreads-vs-hardcover) · [FAQ](https://static.hardcover.app/pages/faq) · [App Store](https://apps.apple.com/jp/app/hardcover-app/id1663379893)
- Literal: [Guia de apps](https://literal.club/best-book-tracking-apps) · [Literal vs. Fable](https://literal.club/vs/fable)
- Oku: [Product Hunt](https://www.producthunt.com/products/oku)
- Bookmory: [App Store](https://apps.apple.com/us/app/id1515533482)
- Comparativos: [Book Riot — apps para trocar o Goodreads](https://bookriot.com/new-reading-tracker-apps-to-try) · [Unstar — ranking 2026](https://unstar.app/blog/goodreads-storygraph-fable-hardcover-bookly-reading-tracker-apps-ranked-2026) (do fabricante de um app concorrente)
