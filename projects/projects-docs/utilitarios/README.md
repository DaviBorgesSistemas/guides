# Utilitários — o que foi feito e ideias futuras

Três partes: as **sete ferramentas** que saíram da lista de ideias (dez/2026), a **Versão 2 do AutoFin** e as ideias que continuam para o futuro. O que existe hoje está na [DOCUMENTACAO.md](DOCUMENTACAO.md).

**Critério de viabilidade:** a ferramenta cabe no projeto se roda 100% no navegador, sem cadastro e sem servidor (os princípios da seção 1 da DOCUMENTACAO), e se a matemática pode ficar num arquivo sem DOM, com teste em Node.

## Feito: sete ferramentas da lista de ideias

**Estado: feito (dez/2026).** A análise de viabilidade que estava aqui virou as decisões abaixo. Cada ferramenta tem `index.html`, um `.js` com as regras (sem DOM) e um `.test.js`; as páginas de referência do Invertexto foram só inspiração pelo nome, não foram copiadas.

| Ferramenta | Referência | Decisão tomada |
|---|---|---|
| [Contador de dias](contador-de-dias/) | [contador-de-dias](https://www.invertexto.com/contador-de-dias) | Conta em UTC, só com a data (cada data vira um inteiro de dias), então fuso e horário de verão não interferem. Dias úteis são segunda a sexta; **feriados não são descontados** e a página avisa. Também soma e subtrai dias de uma data |
| [Pomodoro](pomodoro/) | [pomodoro-timer](https://www.invertexto.com/pomodoro-timer) | O tempo vem da **hora de término**, não de contar `setInterval` (aba em segundo plano atrasa o intervalo). Aviso sonoro e notificação do navegador são opcionais; a notificação só pede permissão se o usuário ligar. Pular um foco não conta como ciclo |
| [Sorteio](sorteio/) | [sorteio](https://www.invertexto.com/sorteio) | `crypto.getRandomValues` com rejeição da faixa final (sem viés de módulo), em `shared/aleatorio.js`. Números (com ou sem repetição), nomes e **amigo secreto** sem ninguém tirar a si mesmo; copiar todos os pares fica desligado por padrão |
| [Dado online](dado/) | [dado-online](https://www.invertexto.com/dado-online) | **Página separada** do Sorteio, mas com o mesmo `shared/aleatorio.js` (em vez de juntar as duas): 1 a 6 dados de d4 a d100, modificador e histórico |
| [Conversor de medidas](conversor/) | [conversor-de-medidas](https://www.invertexto.com/conversor-de-medidas) | Tabela de fatores por categoria (dez categorias), testada. Temperatura tem fórmula própria (via kelvin); fatores legais são exatos; em Dados o usuário escolhe base 1024 ou 1000 |
| [Cálculo de IMC](imc/) | [calcular-imc](https://www.invertexto.com/calcular-imc) | Faixas da OMS para adultos, com **aviso de que é triagem, não diagnóstico**. A idade é opcional e, quando informada, a página avisa que as faixas de adulto não valem para crianças e idosos (não calcula faixa para eles) |
| [Custo da viagem](viagem/) | [calculo-combustivel](https://www.invertexto.com/calculo-combustivel) | Virou **página própria**, e não aba do "Álcool ou gasolina": distância, consumo e preço dão litros e custo; soma pedágios, divide por pessoa e compara gasolina e etanol. Casa com a ideia "custo de viagem" que estava na DOCUMENTACAO |
| Cálculo gasolina ou etanol | [calculo-gasolina-etanol](https://www.invertexto.com/calculo-gasolina-etanol) | **Já existia:** é o "Álcool ou gasolina" (`combustivel/`). Falta só comparar a página de referência com a nossa |

## Feito: Versão 2 do AutoFin (genérico e de imóvel)

**Estado: feito (dez/2026).** Em vez de criar um segundo simulador, o AutoFin ganhou um seletor **"O que você vai financiar"**: **Carro** (o que já existia, sem mudança de comportamento), **Imóvel** e **Outro bem** (genérico). Os três usam o mesmo motor de Price e SAC, agora em `calc.js` com testes; mudam os campos, os encargos e os alertas. Os três mostram a **tabela de amortização completa**, que se copia em CSV. A documentação da implementação está em [autofin/carro_financiamento-DOCUMENTACAO.md](autofin/carro_financiamento-DOCUMENTACAO.md). A pesquisa que guiou a implementação segue abaixo, com as fontes.

### O que a referência faz

O [simulador do Invertexto](https://www.invertexto.com/simulador-de-financiamento) é **genérico e básico**: pede valor, entrada, número de prestações e taxa ao mês, e deixa escolher Price ou SAC (diz que Price é mais usado em automóvel e SAC em imóvel). Mostra prestação, total de juros, total devido e a tabela de amortização (nº, prestação, juros, amortização, saldo devedor). A página não cita seguro, tarifa, IOF, CET nem TR, e não separa carro de imóvel. *Só li o HTML estático; o cálculo roda em JavaScript, então não vi a tela funcionando.* Nosso AutoFin já fazia mais (IOF, CET, comparação, conferir o vendedor); da referência foi levada a **tabela de amortização completa** (nº, prestação, juros, amortização, saldo devedor), agora nos três tipos.

### O que muda em cada tipo (implementado)

| | Carro (hoje) | Imóvel (novo) | Outro bem (novo) |
|---|---|---|---|
| Campos | preço, entrada, prazo (12 a 72x), taxa ao mês | valor do imóvel, entrada, prazo em anos (até 35), taxa **ao ano**, idade, renda | valor, entrada, prazo, taxa ao mês |
| Entrada mínima | livre | 20% (cota de financiamento de 80%) | livre |
| Sistema | Price (padrão) ou SAC | SAC (padrão) ou Price | Price (padrão) ou SAC |
| Correção | não tem | **TR** somada aos juros (valor configurável, pode ser 0) | não tem |
| Encargos | IOF, tarifas, seguro prestamista | seguro **MIP** (morte e invalidez, varia com a idade), seguro **DFI** (danos ao imóvel), taxa de administração mensal; sem IOF | tarifas opcionais |
| Alerta | parcela contra a renda | primeira parcela contra a renda: **limite de 30%** | nenhum |
| Resultado | parcela, total, CET, veredito | primeira e última parcela (SAC), total, CET, **renda mínima necessária** (parcela ÷ 0,30) | parcela, total, juros |

### O que a pesquisa trouxe

Fontes são sobretudo blogs e simuladores, e **os números divergem**. Por isso o v2 deixa **taxas, seguros e limites como campos editáveis, com valores de referência, e nunca como regra fixa**, e diz na tela que a simulação oficial do banco é a que vale.

- **Cota de financiamento:** a Caixa financia até 80% do imóvel no SAC e até 70% na Price, no SFH, com teto de imóvel de R$ 2,25 milhões. A entrada mínima, portanto, é 20% no SAC e 30% na Price.
- **Prazo máximo:** 420 meses (35 anos).
- **Taxa de juros:** varia de cerca de 10% a 12% ao ano mais TR, conforme a linha (SFH, SFI, pró-cotista) e o relacionamento com o banco; as fontes divergem em quase todos os números.
- **TR** soma-se aos juros e eleva o valor pago ao longo do tempo.
- **Seguros:** MIP varia muito com a idade (um exemplo citado: cerca de R$ 65 por mês aos 30 anos e R$ 190 aos 60, para R$ 360 mil financiados). DFI varia com o valor do imóvel. Taxa de administração: cerca de R$ 25 por mês.
- **Regra dos 30%:** a primeira parcela não deve passar de 30% da renda bruta comprovada (alguns bancos aceitam até 35%).
- **Conversão de taxa:** taxa mensal = (1 + taxa anual)^(1/12) − 1. O SAC amortiza valor financiado ÷ prazo por mês; a Price usa a parcela fixa PMT = PV × i(1+i)^n ÷ ((1+i)^n − 1).
- **Comparar pelo CET**, não pela taxa nominal: uma taxa menor pode ter CET maior por causa dos seguros.

Fontes: [10 regras para financiar um imóvel pela Caixa em 2026 (CNN Brasil)](https://www.cnnbrasil.com.br/branded-content/economia/negocios/10-regras-essenciais-para-financiar-um-imovel-novo-pela-caixa-em-2026/) · [taxas de juros da Caixa (Bora Investir, B3)](https://borainvestir.b3.com.br/noticias/do-minha-casa-minha-vida-ao-alto-padrao-veja-as-taxas-de-juros-para-financiar-imovel-pela-caixa/) · [simulador SAC e Price (Calculadora Brasil)](https://calculadorabrasil.com.br/?p=1365) · [simulador da Serasa](https://www.serasa.com.br/calculadoras/simulador-financiamento-imobiliario/) · [guia do financiamento imobiliário (Valor Final)](https://valorfinal.com.br/guia/financiamento-imobiliario-do-zero).

### Decisões tomadas e pendências

- **Data de conferência:** os valores de referência aparecem na tela com a data (`REF.data`, "dez/2026"), e a data é fixa no código: atualizar quando reconferir.
- **FGTS e linhas subsidiadas (Minha Casa, Minha Vida):** ficaram **de fora**, porque têm regras próprias.
- **Escopo:** em vez de começar só pela tabela de amortização, entraram juntos a tabela (nos três tipos), o imóvel e o outro bem.
- **Pendência:** só o MIP (dois exemplos) e a taxa de administração têm número nas fontes. O DFI de referência (0,007% ao mês do valor do imóvel) é uma estimativa nossa; conferir com uma fonte oficial.

## Ideias para depois

**Nada aqui está implementado nem planejado para agora**; é um lugar para guardar o que ainda poderia entrar.

| Ideia | Viabilidade | Observação |
|---|---|---|
| Juros compostos | Alta, esforço pequeno | Matemática pura em arquivo sem DOM, com teste |
| Material de obra | Média | Depende de tabelas de rendimento (tinta, piso, tijolo) que precisam de fonte confiável |
| Feriados nacionais no Contador de dias | Média | Feriados móveis (Páscoa, Carnaval) exigem cálculo próprio, e os estaduais e municipais não cabem; decidir se vale |
| Salário, férias e rescisão | Baixa | Exigem atualizar tabelas todo ano; cortado do MVP |

Ao implementar uma ideia, passe-a para a seção "Feito" e tire-a daqui e da lista da DOCUMENTACAO, para as duas não divergirem.
