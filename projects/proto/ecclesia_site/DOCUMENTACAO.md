# Ecclesia Popularis Redemptoris - site satírico (ecclesia_site)

Site estático de uma página (HTML, CSS e JavaScript puros) que implementa o "site oficial" de uma religião fictícia e satírica, a Ecclesia Popularis Redemptoris (Igreja Popular da Redenção), descrita em um documento-bíblia em Markdown. Destina-se a quem desenvolve o universo ficcional (livro, wiki, RPG) ou quer um protótipo de humor político; está funcional, com interações simuladas apenas no cliente.

## 1. Visão geral e objetivo

O `ecclesia_popularis.md` define o universo: uma "religião satírica fictícia surgida no Brasil entre a classe operária, estruturada como instituição teológica baseada na reinterpretação de ideologias políticas como doutrina espiritual". O site (`index.html`, `style.css`, `script.js`) materializa a seção "XI. Site Oficial" desse documento em uma página navegável, com seções de conteúdo e brincadeiras interativas (confissão, denúncia, medidor de salvação, loja, área restrita).

O rodapé traz o aviso: obra de ficção satírica, em que qualquer semelhança com doutrinas, instituições ou figuras reais é "intencionalmente irônica" e constitui "crítica política e humor protegidos". O conteúdo menciona figuras políticas reais por nomes latinizados ou caricaturados (por exemplo "Donwald Trumpe", "Jair", "Alexander Moraeus" e "Sanctus Ludovicus Ignatius de Silva"); isso é conteúdo do próprio material, e a identificação com pessoas reais é dedução do leitor (inferido).

## 2. Conteúdo

| Arquivo | Tipo | Para que serve |
|---|---|---|
| `ecclesia_popularis.md` | Documento (Markdown, ~924 linhas) | Bíblia do universo: fundação, estrutura, doutrina, textos, figuras, ritos, divisões, cosmologia, glossário, notas de desenvolvimento e estrutura do site |
| `index.html` | HTML (~920 linhas) | Página única com navbar, hero, 14 seções, área restrita, rodapé |
| `style.css` | CSS (~640+ linhas) | Identidade visual, layout, componentes e animações |
| `script.js` | JavaScript (184 linhas) | Citação rotativa, scroll spy, animações de entrada, abas, acordeão e interações simuladas |

### 2.1 Estrutura do `ecclesia_popularis.md`
Dez partes numeradas (I a X) e a parte XI (site):
- I. Fundação (nomes possíveis, origem mitológica, fundação no Brasil)
- II. Estrutura institucional (hierarquia, ordens internas, Tribunal da Inquisição, economia)
- III. Doutrina (4 dogmas, 10 mandamentos, heresias, hermenêutica da suspeita)
- IV. Textos sagrados
- V. Figuras (santos e mártires, figuras do mal)
- VI. Práticas, ritos e símbolos (rituais, calendário, símbolos e relíquias, milagres, arquitetura)
- VII. Divisões (Grande Cisma, guerras santas, humor e sátira)
- VIII. Cosmologia (escatologia, profecias)
- IX. Glossário
- X. Desenvolvimento (personagens, 4 arcos narrativos, formatos de expansão); o próprio texto avisa que são notas de planejamento, fora do cânone
- XI. Site oficial (mapa de 15 páginas/seções com seus conteúdos e a interação prevista)

### 2.2 Estrutura do `index.html`
Navbar fixa com logo SVG "E.P.R." e links; seções com id: `inicio` (hero), `sobre`, `doutrina`, `textos`, `hierarquia`, `santos`, `rituais`, `simbolos`, `divisoes`, `cosmologia`, `glossario`, `imprensa`, `interacao`, `contato`, `restrita`; rodapé com links e disclaimer; `script.js` carregado ao final.

## 3. Funcionalidades e seções

| Seção | Conteúdo e comportamento |
|---|---|
| Início | Brasão SVG, título, lema ("O pão nosso de cada dia nos dai através do Estado."), botões, citação rotativa e quatro cards de destaque |
| Sobre | Linha do tempo (séc. XIX Europa, XX Mundo, XXI Brasil), citação, três cards de missão e uma nota (90% dos fiéis nunca leram os textos) |
| Doutrina | Quatro abas: Dogmas (I a IV), Mandamentos (lista de 10), Heresias (crenças condenadas e textos proibidos), Hermenêutica (decreto) |
| Textos | Cânon oficial, complementares e proibidos, em cards de livros |
| Hierarquia | Tabela de cargos (Pontifex Maximus Populi, Magnus Inquisitor, Cardeais, Bispos, Sacerdotes, Fiéis) e três ordens (Proletariado Puro, Justiça Social, Narrativa com subordens Ordo Media/Academia/Cultura/Risus) |
| Santos | Grupos: Fundadores, Revolucionários, Imperiais Modernos, Latino-Americanos, Mártires; e bloco "Figuras do Mal" |
| Rituais | Acordeão: Oração Principal, Confissão, Baptismus Ideologicus (3 passos), Calendário Litúrgico (Advento Vermelho, Grande Sábado em 1º de maio, Quaresma da Austeridade) |
| Símbolos | Símbolos oficiais, relíquias, Catedral (Redoma da Transparência) e Via do Proletário (10 estações) |
| Divisões | Grande Cisma (Institucionalistas vs. Mobilizacionistas), Guerras Santas (Bellum Ideologicum), caixa de humor (Blasfêmia da Autoconsciência) |
| Cosmologia | Painéis Dies Redistributionis, Paraíso (Regnum Aequalitatis), Inferno (Mercatus Liberum) e Profecias |
| Glossário | Campo de busca e 9 verbetes |
| Imprensa | Três notícias datadas em calendário revolucionário ("15 Brumário, Anno 2026 d.R."), lista de encíclicas e placeholder de galeria |
| Interação | Confissão Online, Denuncie um Herege, Medidor de Salvação, Loja Oficial |
| Contato | Formulário com checkbox obrigatório, informações da Catedral (Brasília) |
| Área Restrita | Terminal "Intranet Sancta" com login que sempre nega o acesso |

## 4. Arquitetura e tecnologias

- **Stack**: HTML5 semântico, CSS3 com variáveis, JavaScript vanilla (sem frameworks ou build). Dependência externa única: Google Fonts (Archivo Black, Inter 400-800, JetBrains Mono) via `<link>` com preconnect.
- **Navegação**: âncoras com `scroll-behavior: smooth`.
- Não há backend: nenhum formulário envia dados; tudo é resposta simulada no navegador.

### 4.1 Lógica do `script.js`

| Bloco | Funcionamento |
|---|---|
| Citação rotativa | Array `citacoes` (6 frases); `rodarCitacao()` reduz a opacidade a 0, troca o texto após 400 ms e restaura; `setInterval` a cada 5000 ms |
| Scroll spy | `IntersectionObserver` (threshold 0,3) sobre `section[id]` marca `.ativo` no link correspondente de `.nav-links` |
| Animações de entrada | `IntersectionObserver` (threshold 0,1) adiciona `.visivel` aos elementos `.animavel` (fade e deslocamento) |
| Abas da Doutrina | Clique em `.tab-btn` esconde todos os `.tab-painel` (atributo `hidden`), mostra o painel de `data-tab` e marca o botão ativo |
| Acordeão de Rituais | Clique em `.accordion-cabecalho` fecha todos e abre apenas o item clicado (alterna se já aberto), via classe `.aberto` |
| Confissão Online | Objeto `respostasPorPecado` com 7 categorias (empreender, empresa, questionou, propriedade, eficiencia, livro, outro), 2 respostas cada; sorteia uma resposta e acrescenta bônus conforme o arrependimento (>= 8: reduz penitência em 10%; <= 3: pecado adicional) |
| Denúncia | Exibe mensagem fixa de denúncia registrada (15% de "indulgência extra") |
| Medidor de Salvação | `pct = min(95, floor(valor / 1000 * 100))`; faltante = `max(0, 1000 - valor)`; atualiza largura e texto da barra; 0% e 95% têm mensagens próprias (100% reservado ao "Pontifex" e aos "Cardeais") |
| Loja | `alertaLoja(btn)` mostra `alert` com o nome do produto como "indulgência" |
| Área restrita | Submissão do login sempre exibe "ACESSO NEGADO" (código HERESIA-401), aplica `.glitch` por 1200 ms e rola até a mensagem; `solicitarPurificacao()` mostra `alert` |

O formulário de Contato usa `onclick` inline para exibir a mensagem de envio.

### 4.2 Itens de produto da loja
Carteira de Trabalho Abençoada (R$ 29,90), O Capital - Ed. de Bolso Sagrada (R$ 19,90), Estrela Vermelha com Auréola (pin) (R$ 49,90), Curso: Hermenêutica da Suspeita (R$ 299,90).

## 5. Design e identidade visual

Segundo o cabeçalho do `style.css` ("E.P.R. - RELAYOUT"), a direção funde Material Design (elevação, movimento, superfícies arredondadas) com Neobrutalism (contornos grossos, sombras duras, cor crua), com a ideia do Estado/Igreja como burocracia oficial, com carimbos, selos e formulários.

- **Paleta (variáveis `:root`)**: `--sangue #C20000`, `--carmim #E10600`, `--escarlate #FF2B2B`, `--ouro #FFC700`, `--ouro-escuro #E0A800`, `--creme #FFF8EC` (fundo), `--pergaminho #FCEFD4`, `--sepia #2B2B2B`, `--tinta #141414`, `--tinta-suave #3A3A3A`, `--verde #1F7A3D`.
- **Tipografia**: títulos em Archivo Black (caixa alta), corpo em Inter, terminal em JetBrains Mono; blockquotes em Georgia em parte.
- **Forma**: contornos de 3px e 2px, raios 18px e 10px, sombras duras deslocadas (6px e 9px); títulos `h2` em selo dourado levemente rotacionado.
- **Componentes**: navbar vermelha, cards, botões com sombra, tabela "sagrada", linha do tempo, abas, acordeão, cards de livros/santos/relíquias, caixas de decreto e humor, medidor em barra, terminal escuro com borda escarlate e animação `glitch`.
- **Responsividade**: breakpoints em 800, 700, 600, 500 e 400px reduzem as grades.

## 6. Como visualizar ou executar

Abrir `projects/proto/ecclesia_site/index.html` em um navegador (mantendo `style.css` e `script.js` na mesma pasta). Não requer servidor nem build. As fontes dependem de internet, com fallback do sistema.

## 7. Pendências e próximos passos visíveis

- A seção X do `.md` lista arcos narrativos e formatos de expansão (livro satírico, wiki, série, documentos internos, RPG com mecânicas Fé vs. Dúvida, Influência Social, Controle Narrativo e Reputação Ideológica), declarados como notas de planejamento fora do cânone.
- Galeria da Imprensa: placeholder "[ GALERIA DE PROCISSÕES E RITUAIS ] Imagens indisponíveis".
- O endereço no `.md` é "[Cidade, Brasil]"; no HTML está preenchido como "Brasília - Brasil".

## 8. Lacunas e inconsistências

- O campo `#busca-glossario` existe no HTML, mas o `script.js` não possui código de filtro: a busca não funciona (inferido da ausência de handler).
- A navbar não inclui "Contato", embora exista a seção `contato`; o scroll spy só destaca links existentes.
- O glossário do HTML tem 9 verbetes (inclui Paradoxum Potestatis e Dies Redistributionis); o do `.md` lista 7.
- Seções do `.md` sem equivalente dedicado no HTML: Nomes Possíveis, Tribunal da Inquisição (crimes e punições), Economia da Igreja e Milagres da Igreja (o 70%/30% aparece apenas no glossário e nos textos de interação).
- A grafia "Institutionalistas" (com "tion") aparece no HTML e no `.md` (provável grafia a revisar, inferido).
- Os campos de nome do formulário de Confissão e os campos da Denúncia e do Contato não são lidos pelo script.
- O mapa do `.md` (Navegação) lista 15 páginas; a navbar do HTML mostra 13 links mais "Área Restrita" (Contato fica de fora).
- Datas do calendário ("Brumário", "Floreal", "Germinal", "d.R.") são fictícias; "Anno 2026 d.R." coincide com 2026.
- Respostas do script usam `innerHTML` com texto fixo (sem entrada do usuário), portanto sem risco de injeção no estado atual.

## 9. Fontes

- `projects/proto/ecclesia_site/index.html` (leitura integral)
- `projects/proto/ecclesia_site/script.js` (leitura integral)
- `projects/proto/ecclesia_site/style.css` (cabeçalho, variáveis e busca por seletores e breakpoints; não lido integralmente)
- `projects/proto/ecclesia_site/ecclesia_popularis.md` (leitura parcial: índice, estrutura, partes I-III, VI, VII-X, XI)
