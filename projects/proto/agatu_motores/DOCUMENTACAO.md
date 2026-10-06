# agatu_motores — Documentação do protótipo (Ãgatu Motores do Brasil e Kunumi)

Protótipo de dois sites institucionais de um universo industrial **fictício**: a montadora/grupo **Ãgatu Motores do Brasil** e a empresa de games e telefonia **Kunumi**, fundada pelos filhos dos sócios da Ãgatu. Cada site tem um dossiê de conteúdo em Markdown (briefing, fonte da narrativa) e uma página HTML única, autocontida, que o materializa. Público: quem for desenvolver ou refinar os sites (inferido, pelo caráter de briefing dos .md). Estado: protótipos visuais estáticos, completos em suas seções principais, sem back-end nem build.

---

## 1. Visão geral e objetivo

- **Ãgatu Motores do Brasil**: dossiê histórico/empresarial (fundação em 1984, patentes de dez marcas extintas, linha de veículos, divisões, Ãgatu OS, finanças, imprensa) e um site que apresenta origem, fundadores, linha 2026 com ficha por modelo, vitrine Jaguareté/Tupã, grupo em eixos e rodapé institucional.
- **Kunumi**: documento derivado do dossiê da Ãgatu, que narra a segunda linhagem de inovação do universo (crianças, console Ita, celular Yandê, divisões Mirim/Taba/Apara) e um site com origem, sete fundadores, gerações de produtos com ficha, franquias de jogos, subdivisões e números.

Os `.md` declaram explicitamente um "Projeto do Site Oficial" (estrutura de páginas, tecnologias, estilo visual); os `.html` implementam uma versão **reduzida** desse projeto em página única.

## 2. Conteúdo da pasta

| Arquivo | Tipo | Para que serve |
|---|---|---|
| `agatu-motores-do-brasil.md` | Markdown (~1.464 linhas) | Dossiê completo da Ãgatu: história, dossiê empresarial, Parte III (grupo hoje), logos, apêndices, fichas técnicas, notas de imprensa, entrevista, mercados, cores, segurança, depoimentos. Inclui o briefing do site. |
| `agatu-motores-do-brasil.html` | HTML único (~855 linhas) | Site da Ãgatu com CSS e JS embutidos. |
| `kunumi.md` | Markdown (~289 linhas) | Dossiê derivado sobre a Kunumi, com briefing do site e descrição de logos. |
| `kunumi.html` | HTML único (~614 linhas) | Site da Kunumi com CSS e JS embutidos. |
| `DOCUMENTACAO.md` | Documentação | Este arquivo. |

Não há imagens, CSS ou JS externos; todo o visual é gerado por CSS e SVG inline.

## 3. Conteúdo dos briefings (.md)

### 3.1 agatu-motores-do-brasil.md

Estrutura em partes (títulos `#`), resumida:

| Parte | Conteúdo |
|---|---|
| I — História | Quatro amigos de infância do bairro Maracanã (Anápolis, GO); reencontro em 1983 em Brasília (acampamento de igreja); carreiras públicas (ANAC, ANP); achado em leilão da Receita Federal de uma caixa com patentes e esquemas de **dez marcas** extintas (FNM 1942, Vemag 1945, Willys Overland do Brasil 1952, Engesa 1958, Simca do Brasil 1958, Agrale 1962, Puma/Lumimari 1963, Gurgel 1969, Miura 1976, Chamonix 1981 ou 1985/1987); decisão de fundar uma montadora; nome tupi-guarani "Ãgatu" (espírito forte, vigor). |
| II — Dossiê empresarial | Fundação formal em 14/03/1984 (S.A. fechada, sede em Brasília, SIA); sociedade 25% cada; due diligence das patentes (1984-86); escolha de Gurgel e Miura como bases; fábrica em Anápolis (1987); linha do tempo 1983-2026; motores 1.0, 1.4, 2.0, 3.0 seis cilindros e diesel 12.5L; primeira linha de sete veículos (1989-91); consolidação (200 mil veículos/ano); Expansão Tecnológica (2000); Divisão de Ônibus (2002); Expansão Internacional (2010, 500 mil/ano); Itapé (metrô e trilhos, desde 2010); Revolução Energética (2015, híbridos a etanol); Centro Global de Pesquisa (2018); supercarro Jaguareté do Cerrado (2020); linha de bicicletas Guyra; "outras frentes" (Peabiru, Sahy, Ybyrá, Guyra, Oka, Amaná, Ybaka, Tupã, Uirá, Tatá, Marangatu); linha de produção 2026 com 10 modelos e especificações. |
| III — Grupo hoje (2025-2026) | Complexo industrial, quatro eixos corporativos, indicadores 2025 (500 mil+ automóveis, 45 mil+ funcionários, 11 divisões), tecnologias estratégicas, missão/visão/valores, **Ãgatu OS** (3 camadas, OTA, Nuvem, IA, segurança), Centro de Design, novos centros (Software Hub SP, Baterias Manaus, Biocombustíveis Ribeirão Preto), Uirá, hipercarro Ãgatu Tupã, expansão global CKD/SKD, linha de luxo Imperador, identidade visual, finanças (IPO em estudo, receita por região, valor estimado de US$ 18 a 25 bilhões), concorrência, **Projeto do Site Oficial** (seção 3.3). |
| Identidade visual — Logos | Descrição textual do logotipo de cada divisão e produto (17 itens). |
| IV — Apêndices | Glossário tupi-guarani, perfil das dez marcas, plano de relançamento, organograma, panorama financeiro, cultura, programas sociais, prêmios, parcerias acadêmicas, FAQ. |
| V — Fichas técnicas 2026 | Versões Base/Plus/Premium por modelo, com dimensões. |
| VI — Notas de imprensa | Seis comunicados (1984, 1987, 1991, 2015, 2020, 2025). |
| VII — Entrevista | Trechos de entrevistas com os quatro fundadores. |
| VIII — Mercados | Argentina, Colômbia, Angola, Moçambique, Emirados Árabes Unidos. |
| IX — Cores | Catálogo de cores por linha. |
| Considerações finais; X — Segurança/fornecedores; XI — Anexo | Homologação na Peabiru, certificações, fornecedores, sustentabilidade; depoimentos ilustrativos e cronologia de recordes. |

**Fundadores:** Rafael Cortez Marinho (Eng. da Computação, MIT; origem do Ãgatu OS), Eduardo Almeida Guimarães (Eng. Mecânica, ITA), Heitor Almeida Guimarães (Eng. Elétrica, TU Munich; irmão de Eduardo), Otávio Ribeiro Castanheira (Eng. Mecânica e de Materiais, Cambridge).

**Linha 2026 (Parte II):** Anu (microcarro elétrico), Saíra (hatch popular), Jandaia (hatch moderno), Suaçu (sedan médio), Jaguatirica (SUV compacto, desde 2013), Capivara (SUV médio, desde 2017), Tamanduá (pickup), Trilha (van), Boitatá (caminhão B100), Jaguareté do Cerrado (supercarro, 1.140 hp), além de Imperador (luxo) e Ãgatu Tupã (hipercarro, acima de 1.500 hp, 30 unidades).

### 3.2 kunumi.md

| Parte | Conteúdo |
|---|---|
| I | Gêmeos Gabriel e Beatriz Cortez Marinho (10 anos em 1998); subsolo com dois exemplares de cada videogame; o avô (Dynavision, CCE, Nintendo, Sony, Nokia); grupo de estudo com mais cinco filhos dos outros fundadores; fundação da Kunumi em 2000 (aporte da Ãgatu; "Kunumi" = menino/criança em tupi) com o primeiro videogame de CD e o primeiro celular totalmente brasileiros; tabela de formação dos sete fundadores (Stanford, Harvard Business School, Caltech, DigiPen, Georgia Tech, London Business School, LSE); subdivisões Mirim e Taba (2005) e Apara (2010). |
| II — Lançamento de 2000 | Console **Ita** (RISC 64-bit 250 MHz, 40 MB RAM, CD-ROM, 480p, modem 56k) e celular **Yandê** (tela monocromática, 5 dias de standby, GSM, rádio FM, capas intercambiáveis); reação da imprensa; período 2001-2010 (Yandê Touch em 2008). |
| III — Kunumi em 2025 | Complexo industrial descentralizado (SP, Anápolis, Paraguai e Argentina); cinco divisões (Hardware, Studios, Mirim, Taba, Apara); 12 mil+ funcionários; Kunumi OS; linha de consoles (Ita 2000, Ita X 2006, Ita Nova 2013, Ita Prime 2020, Ita Prime II 2025); franquias (Boitatá: Lenda do Cerrado, Jaguareté Racing, Peabiru: Trilhas, Taba Digital); linha de celulares (Yandê, Touch, Prime, Prime 15); participação minoritária da Ãgatu; "Nota de ajuste de cenário (2025)" sobre produção em Paraguai/Argentina. |
| IV — Projeto do site | Estrutura (Home, Consoles, Celulares, Jogos, Mirim, Taba, Apara, Empresa, Imprensa, Contato) e estilo lúdico, cores vibrantes, tipografia arredondada, cor por subdivisão. |
| Identidade visual | Logos de Kunumi, Ita, Yandê, Mirim, Taba, Apara. |

### 3.3 Briefing de site (resumo dos dois .md)

| Aspecto | Ãgatu | Kunumi |
|---|---|---|
| Páginas planejadas | Home, Veículos, Tecnologia, Sustentabilidade, Motorsport, Grupo Ãgatu, Nossa História (linha do tempo interativa), Investidores, Imprensa, Contato | Home, Consoles, Celulares, Jogos, Mirim, Taba, Apara, Empresa, Imprensa, Contato |
| Stack sugerida | Simples (HTML/CSS/JS), Moderna (React, Next.js, Tailwind), Profissional (APIs, banco, CMS) | não especificada |
| Funcionalidades avançadas | Configurador, Comparador de modelos, Simulador de financiamento (Amaná), Mapa de concessionárias (Oka) | loja integrada e pré-venda (Mirim/Taba) |
| Estilo | Minimalista; verde-cerrado, dourado metálico, preto fosco; tipografia geométrica sem serifa | Lúdico; cores vibrantes; tipografia arredondada; cor de destaque por divisão |

## 4. Funcionalidades e seções dos sites (HTML)

### 4.1 agatu-motores-do-brasil.html

Página única com cabeçalho fixo (logo SVG de pena em dourado) e links de âncora: Origem, Linha de veículos, Jaguareté & Tupã, O Grupo, Contato (a navegação some abaixo de 800 px, sem menu alternativo).

| Seção | Conteúdo e comportamento |
|---|---|
| Hero | Título "O espírito forte da engenharia brasileira.", pena animada ao fundo (`drift`), dois botões e quatro números: 1984, 11 divisões, 45 mil+ funcionários, "4 continentes". |
| Origem (`#origem`) | Três parágrafos (bairro Maracanã, leilão de 1983, decisão) e linha do tempo de 8 marcos (1983 a 2020-25). |
| Fundadores | Quatro cartões (formação, instituição, papel). |
| Linha 2026 (`#linha`) | Abas de filtro (Todos, Popular, Média/SUV, Comercial, Luxo, Performance) sobre grade de 12 cartões gerados por JS; cada cartão tem silhueta SVG. Ao clicar abre uma **tela de detalhe** em overlay (nome, significado do nome tupi, descrição, badges, ficha técnica, diferenciais), com alternância de vista Exterior / Frente / Interior. Fecha pelo botão "Voltar" ou pela tecla Esc. |
| Performance (`#performance`) | Bloco duplo Jaguareté do Cerrado (1.140 hp, 2,4 s, 360 km/h, 1.420 kg) e Ãgatu Tupã (1.500+ hp, abaixo de 2,0 s, 30 unidades). |
| O Grupo (`#grupo`) | Quatro eixos (Mobilidade, Defesa e Aeroespacial, Energia e Tecnologia, Institucional e Financeiro) com as unidades; faixa de estatísticas (500 mil+, 30 mil+, 55%/45%, 4 continentes). |
| Missão | Texto da missão e a frase "Nascemos de uma caixa esquecida em um depósito. Hoje, movemos um país." |
| Rodapé (`#contato`) | Quatro colunas institucionais e linha de copyright. Não há formulário nem dados de contato reais. |

### 4.2 kunumi.html

| Seção | Conteúdo e comportamento |
|---|---|
| Cabeçalho | Logo com selo "K" e links: O Subsolo, Ita & Yandê, Jogos, Mirim/Taba/Apara (oculto abaixo de 820 px). |
| Hero | "A empresa de tecnologia que começou no subsolo de uma casa." com pílulas (fundada em 2000, por sete crianças, tupi "menino, criança") e botões. |
| Origem (`#origem`) | Texto sobre os gêmeos, o subsolo e o avô; cartão "A carreira do avô". |
| Sete fundadores | Oito cartões (sete pessoas, com área e instituição, mais um cartão sobre estágios). |
| Ita & Yandê (`#produtos`) | Duas faixas com especificações-resumo e listas de gerações geradas por JS (`buildGenList`); cada geração abre uma ficha em overlay com alternância Frente/Verso (SVG de console ou celular). |
| Jogos (`#studios`) | Quatro franquias. |
| Subdivisões (`#divisoes`) | Mirim, Taba e Apara com significado do nome e ano. |
| Números 2025 | 12 mil+ funcionários, 5 divisões, 2000, 25 anos. |
| Rodapé | Quatro colunas. |

## 5. Arquitetura e tecnologias

- **Stack:** HTML5 + CSS3 + JavaScript puro (sem frameworks, sem build, sem dependências locais). Cada `.html` contém `<style>` e `<script>` embutidos.
- **Fontes externas:** Google Fonts por `<link>` (requer internet): Ãgatu usa Space Grotesk e Source Serif 4; Kunumi usa Baloo 2 e Nunito.
- **Dados:** vetor JS (`CARS` na Ãgatu com 12 itens; `PRODUCTS` na Kunumi com 9 itens: 5 consoles e 4 celulares) com campos id, nome, categoria, cor, significado, descrição, badges, specs (pares rótulo/valor) e highlights.
- **Gráficos:** sem imagens raster. Veículos, consoles e celulares são desenhados por funções que retornam strings SVG.
- **Funções principais (Ãgatu):** `wheelsAt`, `featherBadge`, `svgWrap`, `exteriorSVG(car)` (um `switch` por `template`: micro, hatch, sedan, suv, pickup, van, truck, supercar), `frontSVG`, `interiorSVG`, `openCar(id)`, `closeCar()`, `setView(v)`; renderização do catálogo e filtro por categoria via `data-cat`/`data-f`.
- **Funções principais (Kunumi):** `consoleFrontSVG`, `consoleBackSVG`, `phoneFrontSVG`, `phoneBackSVG`, `viewFor`, `buildGenList(containerId, kind)`, `openProduct(id)`, `closeProduct()`.
- **Responsividade:** media queries em 640/800/820/900 px; grades colapsam para 1-2 colunas.
- **Registros de `PRODUCTS` (Kunumi):** consoles Ita, Ita X, Ita Nova, Ita Prime, Ita Prime II; celulares Yandê, Yandê Touch, Yandê Prime, Yandê Prime 15. Só o Ita (2000) e o Yandê (2000) têm ficha técnica detalhada; as demais gerações têm 2 a 3 linhas de especificação.

## 6. Design e identidade visual

| Item | Ãgatu | Kunumi |
|---|---|---|
| Tom | Sóbrio, institucional, escuro | Lúdico, claro, bordas pretas grossas e cantos arredondados |
| Paleta principal | `--verde-fundo #132420`, `--verde-painel #1B322C`, `--verde-linha #2A473F`, `--dourado #C9A227`, `--dourado-claro #E1C15C`, `--terra #A85C34`, `--texto #EDE7D6`, `--texto-suave #AEBEB4`, `--preto #0B0F0D` | `--bg #FBF6EC`, `--ink #241C3D`, `--kunumi #6C4EE3`, `--kunumi-2 #FF5D8F`; por divisão: Ita (#2B2B2E/#C7C9CC), Yandê (#2E6FF2/#EAF1FF), Mirim (#FF6F59/#FFC94A/#3AC7A0), Taba (#8A5A3B/#EDE0C8), Apara (#F2762E/#54595F) |
| Tipografia | Títulos Space Grotesk (600), corpo Source Serif 4, 17 px | Títulos Baloo 2 (700-800), corpo Nunito, 17 px |
| Componentes | Cabeçalho fixo translúcido com blur, botões retangulares (2 px), grades com linhas de 1 px, cartões de veículo, tabela de ficha, badges em pílula, linha do tempo vertical | Pílulas, `.kicker`, cartões de fundador com ponto colorido, faixas de produto, cartões de subdivisão, overlay de detalhe |

A identidade corresponde ao que os `.md` descrevem: Ãgatu em verde-cerrado, dourado metálico e preto fosco com pena estilizada; Kunumi com cor de destaque por subdivisão. Os logos descritos nos `.md` (por exemplo, hexágono do Ita, balão de fala do Yandê) não existem como arquivos; o HTML usa apenas marcas simplificadas em SVG/CSS.

## 7. Como visualizar

Basta abrir `agatu-motores-do-brasil.html` ou `kunumi.html` no navegador (duplo clique). Não há servidor, instalação ou build. Sem internet, as páginas funcionam com fontes substitutas (as famílias do Google Fonts não carregam).

## 8. Roadmap, pendências e próximos passos

Registrados nos arquivos:

- O dossiê da Ãgatu cita uma "seção em aberto": nomes comerciais definitivos de cada modelo e versão, tabela de preços por mercado e catálogo de cores por linha, "a ser preenchido conforme a história avança" (Parte V). Nas considerações finais, também ficam em aberto o plano de relançamento marca a marca e o organograma abaixo da vice-presidência.
- Plano contínuo de relançamento das submarcas históricas; FNM e Puma em estudo/avaliação; estudos de IPO da Amaná (2026); estudos de viabilidade do semi-bala Belém-Brasília (2026).
- Briefing do site prevê páginas não implementadas: Veículos (separada), Tecnologia, Sustentabilidade, Motorsport, Grupo, Nossa História, Investidores, Imprensa, Contato (Ãgatu); Consoles, Celulares, Jogos, Mirim, Taba, Apara, Empresa, Imprensa, Contato (Kunumi); também configurador, comparador, simulador de financiamento e mapa de concessionárias.

Sugestões (inferido): separar dados em JSON, migrar para as stacks "Moderna" ou "Profissional" do briefing, adicionar imagens reais e fechar a navegação mobile.

## 9. Lacunas e inconsistências

**Entre .md e .html / entre os dois .md:**

1. **Continentes:** o HTML da Ãgatu exibe "4 continentes"; o dossiê fala em "três continentes" (América Latina, África, Oriente Médio) e afirma que a empresa não opera em América do Norte, Europa e Ásia.
2. **Imperador:** o HTML diz "Blindagem: opcional"; o dossiê (Parte V) lista versões Executiva e Blindada (nível III-A) e a Parte III fala em "opção de blindagem de fábrica". O HTML omite a divisão em versões.
3. **Versões Base/Plus/Premium:** a Parte V do dossiê as detalha, mas o HTML não as usa. Há divergências internas no dossiê: Hatch Popular é CVT na Parte II, mas "Manual 5 marchas" na versão Base da Parte V; Pickup 245 cv "4x4 opcional" na Parte II e 4x2/4x4 selecionável na Parte V; Microcarro 220 km na Parte II e 180 km na versão Base.
4. **Seção "em aberto" contraditória:** a Parte V afirma que os nomes comerciais definitivos estão em aberto, mas a Parte II já os define (Anu, Saíra, etc.).
5. **Funcionários:** o dossiê diz 45 mil+ (40 mil no Brasil) e "mais de 30 mil" em Anápolis; o HTML replica os dois. Não há contradição direta, mas o rótulo "55% / 45% receita Brasil / exportação" é uma soma inferida das regiões (20+15+10).
6. **Cronologia:** na linha do tempo do dossiê, 2018 aparece antes de 2017 em duas linhas; o Ãgatu Jaguatirica (2013) e o Ãgatu Suaçu (3ª geração, 2023) são citados no HTML da Kunumi como "sedan com o primeiro Ãgatu OS embarcado" em 2013 (conflito: Suaçu 3ª geração é de 2023; o dossiê não data o primeiro Ãgatu OS embarcado).
7. **Número da edição Yandê Prime:** o `kunumi.html` descreve o Prime 15 como "décima quinta edição" da linha Prime iniciada em 2013, o que daria 13 edições até 2025 (inferido). Os "marcos do ano" divergem: o `.md` diz "Ita Prime em sua segunda geração" e a tabela lista Ita Prime II.
8. **Datas de fundação inconsistentes:** Chamonix tem fundação incerta (1981, 1985/1987), reconhecida no próprio dossiê; o dossiê indica que os fundadores "mantiveram cargos públicos" na fase pré-operacional, mas também fala deles como "ex-servidores" ao descrever o mercado de frotas públicas.
9. **Produção fora do Brasil:** discurso de identidade nacional convive com produção no Paraguai e na Argentina; o dossiê trata isso como contradição administrada, não como erro.
10. **Navegação:** em ambos os HTMLs a navegação por âncoras some em telas estreitas sem menu alternativo; rodapés listam itens (Imprensa, Relatório de sustentabilidade, etc.) que não são links nem páginas.
11. **Encoding:** o caractere "Ã" aparece em nomes e arquivos; os nomes de arquivo usam "agatu" sem til.
12. O briefing é ficção ("Universo industrial fictício" é declarado explicitamente no dossiê da Aurora, projeto irmão); nos arquivos da Ãgatu/Kunumi, empresas reais (Caloi, Monark, Colli Bike, Nokia, Sony, Nintendo, Apple, etc.) são citadas como parte da narrativa. Convém revisar uso de marcas reais antes de publicar (inferido).
13. Os "diferenciais" de cada veículo no JS contêm afirmações (por exemplo, "uma das picapes mais vendidas no interior de Goiás") que reformulam o dossiê; não foi verificada a correspondência literal de cada uma.

## 10. Fontes

- `C:\Projetos\mine\guides\projects\proto\agatu_motores\agatu-motores-do-brasil.md` (lido integralmente)
- `C:\Projetos\mine\guides\projects\proto\agatu_motores\kunumi.md` (lido integralmente)
- `C:\Projetos\mine\guides\projects\proto\agatu_motores\agatu-motores-do-brasil.html` (CSS, marcação, dados e funções lidos; trechos de desenho SVG inspecionados por amostragem)
- `C:\Projetos\mine\guides\projects\proto\agatu_motores\kunumi.html` (marcação, CSS e dados lidos; funções SVG inspecionadas por estrutura)
