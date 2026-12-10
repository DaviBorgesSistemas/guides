# FitCalc - Documentação do protótipo `fit_calculator` (hoje dentro do Tagfit)

FitCalc é um protótipo estático (HTML, CSS e JavaScript puros, sem build) de um conjunto de calculadoras de saúde e fitness: avaliação física, avaliação geral, gasto calórico, consumo calórico, conversor de unidades, gravidez, idade com frequência cardíaca e velocidade/pace.
O rodapé de todas as páginas o descreve como "Protótipo de redesign". Este documento descreve cada calculadora (entradas, fórmulas, saídas e validações), a arquitetura, o design e as inconsistências encontradas.

> **Arquivos removidos:** os HTMLs, o CSS e o JS do FitCalc foram apagados; esta pasta guarda só a documentação das fórmulas. Referências abaixo a `index.html`, `js/` e similares descrevem o protótipo original.
>
> **Integrado ao Tagfit (nov/2026):** as calculadoras viraram o menu "Calculadoras" do [protótipo](prototipo/tagfit.html) (Perfil › Calculadoras), com os dados do aluno já preenchidos. Ficaram de fora a calculadora de gravidez (sem relação com academia) e a duplicação entre Avaliação Física e Avaliação Geral, que lá viraram uma tela só. Esta pasta permanece como referência das fórmulas originais.

> Convenção: afirmações sem marca vêm diretamente dos arquivos. Deduções do autor desta documentação estão marcadas com "(inferido)".

---

## 1. Visão geral e objetivo

- Reunir em uma interface única e responsiva calculadoras comuns de saúde, treino e nutrição, cada uma em uma página própria, com menu lateral compartilhado.
- O rodapé de cada página e da barra lateral diz "Protótipo de redesign"; o arquivo `exercises_ideias.md` lista 8 URLs de `saudeemmovimento.com.br` com sufixo `_i.htm`, uma por calculadora (inferido: são as páginas originais que estão sendo redesenhadas).
- Todo o cálculo ocorre no navegador, sem servidor, sem armazenamento e sem dependências externas.

Observação sobre o escopo: o pedido original menciona "9 calculadoras", mas existem **8** (avaliacao-fisica, avaliacao, consumo-calorico, conversor, gasto-calorico, gravidez, idade, velocidade). Com `index.html` há 9 arquivos `.html`, e `index.html` não é uma calculadora.

---

## 2. Conteúdo da pasta

Raiz: `projects/projects-docs/tagfit/fit_calculator/`

| Arquivo | Tipo | Para que serve |
|---|---|---|
| `index.html` | HTML | Página de entrada. Apenas redireciona (meta refresh, 0 s) para `velocidade.html`, com link de fallback. |
| `style.css` | CSS | Folha de estilo única e compartilhada por todas as páginas (reset, tokens, sidebar, cards, formulários, resultados, tabelas, componentes específicos, responsividade). |
| `exercises_ideias.md` | Markdown | Não contém ideias de exercícios: é uma lista de 8 URLs de referência (ver seção 6). |
| `js/app.js` | JS | Comportamento compartilhado: sidebar, abas, botões de rádio e funções utilitárias globais. |
| `avaliacao-fisica.html` / `js/avaliacao-fisica.js` | HTML / JS | IMC, % gordura (Deurenberg), VO2 máx estimado, risco pela cintura. |
| `avaliacao.html` / `js/avaliacao.js` | HTML / JS | "Avaliação Geral": IMC, peso ideal (Brocca), faixa saudável, RCQ, RCA. |
| `consumo-calorico.html` / `js/consumo-calorico.js` | HTML / JS | TMB (Mifflin-St Jeor), TDEE, meta calórica e macros. |
| `conversor.html` / `js/conversor.js` | HTML / JS | Conversão em tempo real de peso, distância, velocidade e temperatura. |
| `gasto-calorico.html` / `js/gasto-calorico.js` | HTML / JS | Gasto calórico por atividade via MET. |
| `gravidez.html` / `js/gravidez.js` | HTML / JS | DPP, idade gestacional, trimestre, progresso. |
| `idade.html` / `js/idade.js` | HTML / JS | Idade exata, FC máxima (Tanaka), zonas de treino (Karvonen ou % FCmáx). |
| `velocidade.html` / `js/velocidade.js` | HTML / JS | Quatro abas: velocidade, pace, tempo, distância. |

---

## 3. Calculadoras

### 3.0 Padrões comuns

- Cada página tem: hero colorido (título e descrição), um card com formulário, botão "Calcular", um contêiner `<div id="r-..." hidden>` para o resultado e um `ref-card` com referência (tabela ou fórmula).
- O botão chama a função global por `onclick`; as páginas com cálculo por botão também reagem à tecla Enter (ver 3.x). Exceção: `gasto-calorico` e `conversor` não têm handler de Enter.
- Erros de validação usam `showErro()` (caixa vermelha); resultados usam `showResultado()`.
- Os atributos `min`/`max` dos inputs HTML não são verificados pelo JavaScript: só aparecem as validações descritas em cada seção (inferido: `min`/`max` apenas orientam o navegador/spinner).
- Números são formatados por `fmt()` em `pt-BR`.

### 3.1 Avaliação Física (`avaliacao-fisica.html` + `js/avaliacao-fisica.js`)

Hero azul. Função: `calcAvaliacaoFisica()`.

**Entradas**

| Campo | id | Observação |
|---|---|---|
| Sexo biológico | `sexo-m` / `sexo-f` | Rádio, padrão Masculino |
| Idade (anos) | `af-idade` | HTML: 10 a 100 |
| Peso (kg) | `af-peso` | HTML: 20 a 300, passo 0,1 |
| Altura (cm) | `af-altura` | HTML: 100 a 250 |
| Circunferência abdominal (cm) | `af-cintura` | Opcional no JS |
| FC Repouso (bpm) | `af-fc-rep` | Opcional; HTML: 30 a 120 |

**Fórmulas**

```
IMC       = peso / (altura_m)^2                     altura_m = altura_cm / 100
% Gordura = 1,2 * IMC + 0,23 * idade - 10,8 * S - 5,4   (S = 1 homem, 0 mulher)   [Deurenberg]
FCmax     = round(208 - 0,7 * idade)
VO2 max   = 15 * (FCmax / FCrep)                    [Uth-Sorensen, só com FC repouso > 0]
```

O comentário do código nomeia "Deurenberg" e "Uth-Sørensen"; não há citação bibliográfica completa.

**Classificações (no código)**

- IMC: `< 18,5` Abaixo do peso; `< 25` Peso normal; `< 30` Sobrepeso; `< 35` Obesidade Grau I; `< 40` Obesidade Grau II; `>= 40` Obesidade Grau III. A tabela da página repete essas faixas.
- % Gordura (limites superiores exclusivos):

| Faixa | Homens | Mulheres |
|---|---|---|
| Essencial / Atleta | `< 6` | `< 14` |
| Atleta / Forma | `< 14` | `< 21` |
| Boa forma | `< 18` | `< 25` |
| Aceitável | `< 25` | `< 32` |
| Acima do ideal | `>= 25` | `>= 32` |

- Cintura: homens `< 94` risco baixo, `< 102` moderado, senão elevado; mulheres `< 80`, `< 88`, senão elevado. A página não exibe tabela de cintura nem de gordura.

**Saídas**: IMC (kg/m²), % gordura, VO2 máx est. (ml/kg/min, ou o texto "Informe FC repouso"), e faixas coloridas de classificação de IMC, gordura e (se informada) cintura.

**Validações**: obrigatório idade, peso e altura (`"Informe idade, peso e altura."`). FC repouso só é usada se numérica e `> 0`. Cintura só se numérica (um valor 0 seria classificado como risco baixo; inferido).

**Exemplo (calculado a partir das fórmulas)**: homem, 30 anos, 70 kg, 170 cm, FC repouso 65, cintura 80.
IMC = 70 / 2,89 = 24,22 (Peso normal); % gordura = 1,2*24,22 + 6,9 - 10,8 - 5,4 = 19,77 (Aceitável); FCmax = 187; VO2 = 15 * 187 / 65 = 43,15; cintura 80 = risco baixo.

### 3.2 Avaliação Geral (`avaliacao.html` + `js/avaliacao.js`)

Hero roxo. Função: `calcAvaliacaoGeral()`. Título da página: "Avaliação Geral de Saúde"; no menu: "Avaliação Geral".

**Entradas**: sexo (`ag-sexo-m`/`ag-sexo-f`), idade (`ag-idade`, HTML 10 a 120), peso (`ag-peso`), altura (`ag-altura`), cintura (`ag-cintura`), quadril (`ag-quadril`). Cintura e quadril são opcionais.

**Fórmulas**

```
IMC          = peso / (altura_m)^2
Peso ideal (Brocca modificado):
  homem      = (altura_cm - 100) - ((altura_cm - 150) / 4)
  mulher     = (altura_cm - 100) - ((altura_cm - 150) / 2)
Faixa saudável = [18,5 * altura_m^2 ; 24,9 * altura_m^2]
RCQ          = cintura / quadril          (se ambos > 0)
RCA          = cintura / altura_cm        (se cintura > 0)
```

**Classificações**

- IMC: mesma função e faixas de 3.1.
- RCQ: homens `< 0,90` baixo, `< 0,95` moderado, senão alto; mulheres `< 0,80`, `< 0,85`, senão alto.
- RCA (comentário no código: "RCA < 0.5 = saudável para adultos"): `< 0,5` adequado; `< 0,6` elevado (0,50 a 0,59); `>= 0,6` muito elevado.

**Saídas**: IMC, peso ideal (kg, Brocca), faixa saudável (kg), RCQ e RCA quando calculáveis, mais faixas coloridas de IMC, RCQ e RCA.

**Validações**: obrigatório apenas peso e altura (`"Informe peso e altura."`). Idade é lida, mas não validada nem usada de fato (`classRCA(rca, idade)` ignora o parâmetro).

**Exemplo**: homem, 170 cm, 70 kg, cintura 80, quadril 100: Brocca = 70 - 5 = 65 kg; faixa = 53,5 a 72,0 kg; RCQ = 0,80 (risco baixo); RCA = 0,47 (adequado); IMC 24,22.

### 3.3 Gasto Calórico por Atividade (`gasto-calorico.html` + `js/gasto-calorico.js`)

Hero laranja. Função: `calcGasto()`.

**Entradas**: atividade (grade de 12 botões com MET embutido em `data-met`), peso (`gc-peso`, HTML 20 a 300) e duração em minutos (`gc-duracao`, HTML 1 a 600). Atividade padrão: Corrida (10 km/h), MET 9,8.

| Atividade | MET |
|---|---|
| Corrida 10 km/h | 9,8 |
| Corrida 8 km/h | 6,0 |
| Corrida 14 km/h | 14,0 |
| Caminhada 5 km/h | 3,5 |
| Ciclismo (moderado) | 8,0 |
| Natação | 7,0 |
| Musculação | 5,0 |
| Futebol | 7,5 |
| Yoga / Alongamento | 4,0 |
| Pular corda | 8,0 |
| Dança | 6,0 |
| Pilates | 3,0 |

**Fórmulas**

```
kcal            = MET * peso_kg * (duracao_min / 60)
kJ              = kcal * 4,184
min de caminhada = kcal / (3,5 * peso / 60)      (equivalente em caminhada leve, MET 3,5)
fatias de pão    = kcal / 265                    (comentário do código: ~265 kcal por fatia)
```

A página explica: "kcal = MET x peso (kg) x tempo (h). MET 1.0 = energia em repouso." Os valores de MET não têm fonte citada no código.

**Saídas**: kcal gastas, energia em kJ, MET utilizado com o nome da atividade e uma frase de equivalência (minutos de caminhada e fatias de pão de forma).

**Validações**: peso e duração obrigatórios e `> 0`, com mensagens separadas.

**Exemplo**: 70 kg, 30 min, MET 9,8: 9,8 * 70 * 0,5 = 343 kcal; 1.435 kJ; ~84 min de caminhada; ~1,3 fatias.

### 3.4 Consumo Calórico Diário (`consumo-calorico.html` + `js/consumo-calorico.js`)

Hero verde-azulado. Função: `calcConsumo()`.

**Entradas**: sexo (`cc-sexo-m`/`cc-sexo-f`), idade, peso, altura, nível de atividade (select `cc-atividade`) e objetivo (select `cc-objetivo`).

| Nível de atividade | Fator |
|---|---|
| Sedentário | 1,2 |
| Levemente ativo (1 a 3 dias/sem) | 1,375 |
| Moderadamente ativo (3 a 5 dias/sem) - padrão | 1,55 |
| Muito ativo (6 a 7 dias/sem) | 1,725 |
| Extremamente ativo | 1,9 |

| Objetivo | Ajuste (kcal) |
|---|---|
| Perder peso | -500 |
| Perder peso lentamente | -250 |
| Manter peso (padrão) | 0 |
| Ganhar massa | +250 |
| Ganhar massa | +500 |

**Fórmulas** (Mifflin-St Jeor, citada na página como "considerada a mais precisa para a maioria das pessoas")

```
TMB homem  = 10*P + 6,25*A - 5*I + 5
TMB mulher = 10*P + 6,25*A - 5*I - 161      P = kg, A = cm, I = anos
TDEE       = TMB * fator_atividade
Meta       = TDEE + ajuste
Proteína   = Meta * 0,30 / 4   (g)
Carboidrato= Meta * 0,45 / 4   (g)
Gordura    = Meta * 0,25 / 9   (g)
```

**Saídas**: TMB, TDEE, meta (com rótulo "Perda de peso", "Ganho de massa" ou "Manutenção") e três cartões de macros (gramas, kcal e percentual).

**Validações**: `peso`, `altura` e `idade` obrigatórios (`"Preencha todos os campos."`).

**Exemplo**: homem, 30 anos, 70 kg, 170 cm, fator 1,55, manutenção: TMB = 1.617,5; TDEE = 2.507; macros: ~282 g carboidrato, ~188 g proteína, ~70 g gordura.

### 3.5 Conversor de Unidades (`conversor.html` + `js/conversor.js`)

Hero índigo. Função: `conv(origem, valor)`, chamada em `oninput` de cada campo (conversão em tempo real, sem botão).

**Grupos e unidades** (cada campo converte para todos os outros do mesmo grupo)

| Grupo | Unidades (ids) | Base |
|---|---|---|
| Peso | kg, lbs, g, oz | kg |
| Distância | km, mi, m, ft | km |
| Velocidade | kmh, mph, ms2 (m/s), kn (nós) | km/h |
| Temperatura | c, f, k | Celsius |

**Fatores**

```
lbs: kg * 2,20462        g: kg * 1000          oz: kg * 35,274
mi : km / 1,60934        m: km * 1000          ft: km * 3280,84
mph: km/h / 1,60934      m/s: km/h / 3,6       kn: km/h / 1,852
F  = C * 9/5 + 32        K = C + 273,15        C = (F - 32) * 5/9
```

Implementação: tabela `rules` com funções `to` (para a base) e `from` (da base). O valor digitado é convertido à base e depois para cada outro campo do grupo.

**Saídas**: os demais campos do grupo são preenchidos, arredondados a 6 casas (`+converted.toFixed(6)`). Campo vazio ou inválido limpa os demais; resultado não finito vira vazio. Há um segundo campo desabilitado ao lado de Kelvin, apenas para alinhamento do grid.

**Validações**: não há mensagens de erro. A flag `converting` impede reentrância (inferido: é redundante, pois atribuir `.value` por script não dispara `oninput`).

**Exemplo**: 100 em Celsius resulta em 212 °F e 373,15 K; 1 kg resulta em 2,20462 lbs.

### 3.6 Calculadora de Gravidez (`gravidez.html` + `js/gravidez.js`)

Hero rosa. Função: `calcGravidez()`.

**Entradas**: DUM (`g-dum`, tipo date) e duração do ciclo (`g-ciclo`, padrão 28, HTML 21 a 45; no JS, `|| 28` se vazio).

**Fórmulas** (o resultado rotula como "Regra de Naegele (ciclo N dias)")

```
ajuste      = ciclo - 28
DPP         = DUM + 280 dias + ajuste
dias_gest   = floor((hoje - DUM) / 86400000)
semanas     = floor(dias_gest / 7);   dias = dias_gest % 7
trimestre   = 1 se semanas < 14; 2 se < 28; senão 3
progresso   = min(semanas / 40 * 100, 100) %
dias p/ parto = ceil((DPP - hoje) / 86400000)
concepção   = DUM + 14 + ajuste
```

**Saídas**: idade gestacional (semanas + dias), trimestre, dias para o parto (ou "DPP (passou há)" se negativo), DPP e concepção estimada em formato longo pt-BR, barra de progresso 0 a 40 semanas e badges de trimestre (1º: 0 a 13 sem; 2º: 14 a 27; 3º: 28 a 40) com o atual destacado. A página também traz uma tabela estática "Marcos da gestação" (4 a 5 sem até 37 a 42 sem).

**Validações**: DUM obrigatória; DUM não pode ser futura (`"A DUM deve ser anterior ou igual a hoje."`). Não há limite superior de semanas (gestação além de 40 semanas só trava a barra em 100%).

**Exemplo**: DUM = 2026-01-01, ciclo 28: DPP = 2026-10-08; concepção estimada = 2026-01-15 (ver a ressalva de fuso em 9.3).

### 3.7 Idade e Frequência Cardíaca (`idade.html` + `js/idade.js`)

Hero vermelho. Função: `calcIdade()`.

**Entradas**: data de nascimento (`i-nasc`) e FC em repouso opcional (`i-fc`, HTML 30 a 120).

**Fórmulas**

```
Idade: anos/meses/dias por diferença de calendário; se dias < 0, empresta os dias do mês anterior;
       se meses < 0, subtrai 1 ano e soma 12 meses.
FCmax   = round(208 - 0,7 * anos)                       [Tanaka, nomeado na interface]
FC reserva = FCmax - round(FCrep)
Zona com FC repouso (Karvonen): FC = FCrep + p * (FCmax - FCrep)
Zona sem FC repouso:            FC = p * FCmax
```

FC de repouso só é considerada se numérica e entre 30 e 120.

| Zona | p min | p max | Objetivo (tabela da página) |
|---|---|---|---|
| Z1 Recuperação | 0,50 | 0,60 | Recuperação ativa, aquecimento leve |
| Z2 Base Aeróbica | 0,60 | 0,70 | Resistência de base, queima de gordura |
| Z3 Aeróbico | 0,70 | 0,80 | Melhora do condicionamento cardiovascular |
| Z4 Limiar | 0,80 | 0,90 | Velocidade, aumento do limiar anaeróbico |
| Z5 Máximo | 0,90 | 1,00 | Potência máxima, VO2 máx |

**Saídas**: idade (anos, meses e dias correntes), FC máxima, e se houver FC de repouso: FC repouso e FC reserva. Em um segundo contêiner (`r-zonas`), cinco linhas de zona com barra e faixa em bpm, indicando o método ("Karvonen (FC Reserva)" ou "% FC Máxima").

**Validações**: data obrigatória e deve ser anterior a hoje (`nasc >= hoje` gera erro).

**Exemplo**: nascimento 1990-05-15, hoje 2026-10-06: 36 anos, 4 meses, 21 dias; FCmax = 183. Com FC repouso 60: Z2 = 134 a 146 bpm.

### 3.8 Velocidade e Pace (`velocidade.html` + `js/velocidade.js`)

Hero verde. Quatro abas (`.tabs` / `.panel`), alternadas pelo handler genérico do `app.js`. É também o destino do redirecionamento de `index.html`.

| Aba | Função | Entradas | Fórmulas | Saídas |
|---|---|---|---|---|
| Velocidade | `calcVelocidade()` | distância + unidade (km, m, mi) e tempo h/min/seg | `km/h = km / horas`; `m/s = km/h / 3,6`; `pace = 60 / km/h` | km/h, m/s, pace min/km, classificação |
| Pace | `calcPace()` | velocidade km/h | `pace_km = 60 / v`; `pace_mi = pace_km * 1,60934` | pace por km e por milha, m/s, classificação |
| Tempo | `calcTempo()` | distância + unidade, velocidade km/h | `horas = km / v` | tempo hh:mm:ss, minutos, segundos |
| Distância | `calcDistancia()` | velocidade km/h, tempo h/min/seg | `km = v * horas` | km, m, milhas |

Conversão de distância (`toKm` em `app.js`): km = valor; m / 1000; mi * 1,60934.

**Classificação por velocidade** (`classVel`): `< 6` Caminhada; `< 9` Corrida Leve - Iniciante; `< 11` Corrida Moderada - Intermediário; `< 14` Corrida Intensa - Avançado; `>= 14` Corrida de Elite.

**Referência de paces** (tabela estática na página)

| Nível | km/h | Pace | 5 km | 10 km | 21 km | 42 km |
|---|---|---|---|---|---|---|
| Caminhada | 5 | 12'00" | 1h 00min | 2h 00min | 4h 12min | 8h 24min |
| Iniciante | 8 | 7'30" | 37min | 1h 15min | 2h 37min | 5h 15min |
| Intermediário | 10 | 6'00" | 30min | 1h 00min | 2h 06min | 4h 12min |
| Avançado | 12 | 5'00" | 25min | 50min | 1h 45min | 3h 30min |
| Elite | 16 | 3'45" | 18min | 37min | 1h 18min | 2h 37min |

**Validações**: distância e velocidade `> 0`; tempo total (`h + min/60 + seg/3600`) `> 0`. Campos de tempo vazios valem 0. Os máximos de 59 para min/seg são só do HTML.

**Exemplo**: 10 km em 50 min: 12 km/h, 3,33 m/s, pace 5'00", classificado como "Corrida Intensa - Avançado".

---

## 4. Navegação (index) e arquitetura

### 4.1 Navegação

- `index.html` não tem conteúdo: `<meta http-equiv="refresh" content="0;url=velocidade.html">` e um link manual "clique aqui".
- Cada página replica o mesmo bloco de sidebar, com três seções: **Avaliação** (Avaliação Física, Avaliação Geral), **Calorias** (Gasto Calórico, Consumo Calórico) e **Calculadoras** (Conversor de Unidades, Calculadora de Gravidez, Idade e Freq. Cardíaca, Velocidade e Pace). O logo "FitCalc" aponta para `velocidade.html`.
- Item ativo: `app.js` lê o nome do arquivo atual (`location.pathname`, sem `.html`; se vazio, `velocidade`) e adiciona `.active` ao `.nav-item[data-page=...]` correspondente.
- Mobile: o botão hambúrguer (`#hamburger`) abre/fecha a sidebar e o overlay; clicar no overlay ou pressionar Esc fecha.

### 4.2 `js/app.js` (carregado antes do script de cada página)

| Bloco | Função |
|---|---|
| Sidebar | Marca item ativo; hambúrguer, overlay e tecla Esc. |
| Abas | Para cada `.tabs`, alterna `.tab.active` e mostra o `.panel` com id `tab-<data-tab>`. |
| Rádios | Para cada `.radio-group`, mantém um `.radio-btn.active`. |
| `fmt(n, dec=2)` | Arredonda e formata em pt-BR; devolve "-" (travessão) para NaN/infinito. |
| `fmtSeg(seg)` | Segundos para `hh:mm:ss`. |
| `paceStr(min)` | Pace decimal para `m'ss"`. |
| `toKm(v, unidade)` | km, m ou mi para km. |
| `showErro(id, msg)` | Mostra o contêiner com classe `erro-box`. |
| `showResultado(id, html)` | Mostra o contêiner com classe `resultado`. |

### 4.3 Arquitetura e tecnologias

- Site multipágina estático; uma página HTML por calculadora e um `.js` por página, mais `style.css` e `app.js` comuns.
- JavaScript puro (ES6+: `const`, template literals, `?.`), sem frameworks, bibliotecas, bundler ou gerenciador de pacotes. Nenhuma requisição de rede nem fontes externas.
- Convenções: ids prefixados por calculadora (`af-`, `ag-`, `cc-`, `gc-`, `g-`, `i-`, `v-`/`p-`/`t-`/`d-`, `c-`); contêineres de resultado `r-<nome>`; funções globais `calc<Nome>()` ligadas por `onclick` inline; `showErro`/`showResultado` para saída; HTML do resultado montado por template string e injetado via `innerHTML`.
- Estado e persistência: nenhum armazenamento (sem localStorage, cookies ou backend). O estado fica no DOM e em variáveis de módulo (`metAtivo`/`nomeAtivo` em gasto-calorico; `converting` em conversor). Recarregar a página zera tudo.

---

## 5. Design

**Paleta** (variáveis CSS em `:root`)

| Token | Valor | Uso |
|---|---|---|
| `--primary` / `--primary-dark` / `--primary-light` | `#00b86e` / `#009959` / `#e6f9f1` | Cor de marca, botões, foco, resultados |
| `--bg` / `--surface` / `--surface-2` | `#f4f6f8` / `#ffffff` / `#f0f4f2` | Fundo, cards, caixas de fórmula |
| `--text` / `--text-muted` / `--border` | `#1a2230` / `#6b7a8d` / `#dde3ea` | Texto e bordas |
| `--sb-bg` / `--sb-text` / `--sb-active` | `#0f172a` / `#cbd5e1` / `rgba(0,184,110,.15)` | Sidebar escura |

Heróis em gradiente 135 graus por página: verde (velocidade), vermelho (idade), azul (avaliação física), roxo (avaliação geral), laranja (gasto), verde-azulado (consumo), índigo (conversor), rosa (gravidez). Classificações usam pares fundo/texto fixos (azul, verde, amarelo, laranja, vermelho).

**Tipografia**: pilha de sistema `'Segoe UI', system-ui, -apple-system, sans-serif`; fórmulas em `'Courier New', monospace`. Rótulos de campo em caixa alta pequena (0,78 rem); valores de resultado 1,75 rem (`.big` 2,25 rem).

**Componentes**: sidebar fixa (248 px) com seções e ícones SVG inline; topbar sticky (56 px); hero; card/panel (raio 12 px); abas; grade de formulário 2 colunas; inputs/selects com foco verde; grupo de rádio; botão `.btn-calcular` (largura total); `.resultado` com grade `r-grid` de 2, 3 ou 4 colunas; `.classificacao`; `.erro-box`; `.ref-card` com `.ref-table` e `.badge`; `.formula-box`; zonas de FC com barras; barra de progresso e badges de trimestre; grade de atividades; cartões de macros; linhas do conversor; scrollbar fina. Ícones de atividade e títulos do conversor usam emojis.

**Responsividade**: conteúdo centrado com largura máxima de 840 px. Em até 768 px a sidebar vira gaveta (`translateX(-100%)`) com hambúrguer e a grade de atividades passa a 2 colunas. Em até 520 px: formulários em 1 coluna, resultados em 2 colunas (macros e `r-grid-2` em 1), barra das zonas oculta, setas do conversor ocultas, paddings reduzidos. Tabelas rolam horizontalmente (`.ref-table-wrap`).

---

## 6. Ideias de exercícios

O arquivo `exercises_ideias.md` (8 linhas) **não contém ideias de exercícios**. Ele guarda apenas uma lista de URLs do site `saudeemmovimento.com.br`, na ordem:

1. `.../saude/avaliation_fisica_i.htm`
2. `.../saude/avaliation_i.htm`
3. `.../saude/calorias/gasto_kcal_i.htm`
4. `.../saude/calorias/consumo_kcal_i.htm`
5. `.../saude/calculadoras/conversor_i.htm`
6. `.../saude/calculadoras/gravidez_i.htm`
7. `.../saude/calculadoras/idade_i.htm`
8. `.../saude/calculadoras/velocidade_i.htm`

A ordem e os nomes correspondem 1 a 1 às 8 calculadoras (inferido: referências das páginas originais usadas como base do redesign). O nome do arquivo sugere conteúdo diferente do que ele tem (ver seção 9).

---

## 7. Como executar

Não há build nem instalação. Opções:

1. Abrir `projects/projects-docs/tagfit/fit_calculator/index.html` diretamente no navegador (`file://`); o redirecionamento leva a `velocidade.html`. Os caminhos são relativos (`style.css`, `js/*.js`), então funciona sem servidor.
2. Ou servir a pasta com qualquer servidor estático (o repositório não define nenhum; exemplo, inferido: `python -m http.server` dentro da pasta) e acessar `http://localhost:8000/`.

Não há testes automatizados nem scripts de projeto na pasta.

---

## 8. Pendências e próximos passos

Os arquivos não contêm TODO/FIXME nem lista de pendências. O que segue é inferido a partir das lacunas da seção 9:

- Decidir o destino de `exercises_ideias.md` (renomear, ou realmente listar ideias de exercícios).
- Resolver a sobreposição entre Avaliação Física e Avaliação Geral (unificar, ou diferenciar nomes e conteúdo).
- Extrair a sidebar repetida em 8 páginas e as funções duplicadas (`classIMC`, handler de sexo) para um módulo compartilhado.
- Aplicar no JS as validações de faixa (min/max) hoje só presentes no HTML.
- Corrigir os pontos de fuso horário, arredondamento de pace e zonas obsoletas (9.3).
- Documentar/citar fontes científicas (MET, limiares de cintura, RCA, Brocca, Deurenberg, Uth-Sørensen).
- Adicionar aviso de que os resultados são estimativas e não substituem orientação profissional (inferido: não há tal aviso nas páginas).

---

## 9. Lacunas e inconsistências

### 9.1 Duplicações e sobreposições

| Item | Observação |
|---|---|
| `avaliacao` vs `avaliacao-fisica` | Ambas calculam IMC com `classIMC` idêntica e copiada em dois arquivos. A "Física" acrescenta % gordura (Deurenberg), VO2 máx e risco por cintura (94/102 cm e 80/88 cm); a "Geral" acrescenta peso ideal (Brocca), faixa saudável, RCQ e RCA. Os nomes e a descrição ("Avaliação Física" vs "Avaliação Geral de Saúde") não deixam claro o que as distingue. A idade, campo da Geral, é ignorada; a Física exige idade. Faixas de idade do HTML divergem (máx. 100 vs 120). |
| `gasto-calorico` vs `consumo-calorico` | Não são o mesmo cálculo, mas os nomes são quase sinônimos. Gasto = energia de uma atividade (MET x peso x tempo, sem sexo/idade/altura). Consumo = necessidade diária (TMB Mifflin-St Jeor x fator de atividade + objetivo, com macros). A URL de origem de "consumo" é `consumo_kcal_i.htm`, mas a página calcula necessidade/meta calórica, não consumo ingerido (inferido do conteúdo). Os dois usam fatores de atividade independentes (MET vs fator 1,2 a 1,9). |
| Seletor de sexo | Cada JS de calculadora registra seu próprio handler de clique para os botões de sexo, ao mesmo tempo em que `app.js` já tem um handler genérico para `.radio-group` (redundante). |
| Sidebar | Bloco idêntico copiado em todas as páginas HTML (também nos ícones SVG). |
| FCmax | Calculada com a mesma fórmula (208 - 0,7 x idade) em `idade.js` (rotulada "Tanaka") e `avaliacao-fisica.js` (sem rótulo). |

### 9.2 Inconsistências de conteúdo

- `exercises_ideias.md`: nome sugere ideias de exercícios, conteúdo é lista de URLs.
- Pedido citava 9 calculadoras; há 8.
- Classificação de velocidade (`classVel`): `>= 14` km/h é "Corrida de Elite", mas a tabela de referência define Elite como 16 km/h e Avançado 12 km/h; nenhum nível da tabela corresponde exatamente aos limites do código (6, 9, 11, 14).
- RCQ: a tabela da página diz "0,90 a 0,95" moderado e "> 0,95" alto; o código usa `< 0,95` para moderado, então exatamente 0,95 (homens) ou 0,85 (mulheres) já é "alto".
- Avaliação Física: a classificação de % gordura e a de cintura existem apenas no código; a página só mostra a tabela de IMC.
- Tabela de zonas de FC mostra "% FC Máx"; com FC de repouso o cálculo é Karvonen (percentual da reserva), e a própria página explica os dois métodos.
- Gasto calórico: "fatias de pão = kcal / 265" usa 265 kcal por fatia, valor questionável (inferido: uma fatia de pão de forma costuma ter bem menos), sem fonte; o rótulo diz "pão de forma". Duas atividades usam o mesmo emoji (Pular corda e Pilates).
- Fórmula de Naegele no código é "280 dias + ajuste de ciclo"; a regra de Naegele clássica não é descrita no código (apenas rotulada). Os marcos da gestação e valores de MET não têm fonte citada.

### 9.3 Possíveis erros de lógica (inferidos da leitura do código)

- `paceStr`: se a parte fracionária arredonda para 60 s (ex.: pace 5,9999), o resultado pode ser `5'60"` em vez de `6'00"`.
- `gravidez.js` e `idade.js`: `new Date('AAAA-MM-DD')` é interpretado como UTC enquanto `hoje` é local; em fusos negativos (ex.: Brasil) as datas exibidas (DPP, concepção) podem aparecer um dia antes e a comparação "data futura" pode divergir em um dia.
- `idade.js`: em erro de validação, `#r-zonas` não é escondido, então zonas de um cálculo anterior permanecem visíveis. A barra de cada zona usa largura calculada por `(pMax - pMin)/0.5`, que dá 20% para todas, ou seja, não codifica informação.
- Validações HTML (`min`/`max`) não são aplicadas pelo JS: valores como idade 0 em campos com `!idade` falham, mas valores negativos, minutos acima de 59 ou ciclo fora de 21 a 45 passam.
- `avaliacao-fisica.js`: com FC repouso maior que FCmax o VO2 e as zonas ficam sem sentido (nenhum aviso). A fórmula Uth-Sørensen usa FCmax medida; aqui entra a estimada por 208 - 0,7 x idade (inferido: aproximação do autor).
- `showErro` injeta a mensagem por `innerHTML`; hoje só recebe strings fixas.
- Estilos não usados por nenhuma página lida: `.imc-gauge*`, `.imc-seg*`, `.form-grid-3`, `.r-grid-4` (inferido: sobras de versões anteriores).
- Enter: `gasto-calorico` e `conversor` não têm atalho; nas demais, o listener global de Enter dispara o cálculo em qualquer foco.
- Nenhum aviso de uso clínico nas páginas de saúde (avaliação, gravidez).

---

## 10. Fontes

Fontes explícitas nos arquivos:

- `exercises_ideias.md`: URLs `http://www.saudeemmovimento.com.br/saude/...` (8 páginas, listadas na seção 6).
- Nomes de métodos citados nas páginas ou no código: Mifflin-St Jeor (`consumo-calorico.html`), Tanaka (`idade.html`/`idade.js`), Karvonen (`idade.html`/`idade.js`), Deurenberg, Uth-Sørensen, Brocca modificado, Regra de Naegele, conceito de MET (`gasto-calorico.html`), faixas de IMC (tabela da página). Nenhuma referência bibliográfica completa (autor, ano, periódico) é fornecida nos arquivos.
- Os fatores de conversão (1,60934; 2,20462; 35,274; 3280,84; 1,852; 4,184) estão apenas como constantes no código.

Arquivos lidos: todos os de `projects/projects-docs/tagfit/fit_calculator/` (`index.html`, `style.css`, `exercises_ideias.md`, 8 HTML de calculadoras, 9 arquivos JS).
