# Utilitários — o que foi feito e ideias futuras

Duas partes: o que já foi feito a partir desta lista (a **Versão 2 do AutoFin**, abaixo) e as ideias que continuam para o futuro. **As ideias da tabela não estão implementadas nem planejadas para agora**; é só um lugar para guardar as referências e a análise de viabilidade. O que existe hoje está na [DOCUMENTACAO.md](DOCUMENTACAO.md).

**Critério de viabilidade:** a ferramenta cabe no projeto se roda 100% no navegador, sem cadastro e sem servidor (os princípios da seção 1 da DOCUMENTACAO), e se a matemática pode ficar em `calc.js` com teste em `calc.test.js`.

> **Nota:** a análise abaixo vem do nome de cada página e do que o projeto já tem. As páginas de referência não foram abertas; ao implementar, vale ver o que cada uma mostra para decidir o que copiar e o que simplificar.

| Ideia | Referência | Viabilidade | Observação |
|---|---|---|---|
| Contador de dias (dias entre datas) | [contador-de-dias](https://www.invertexto.com/contador-de-dias) | Alta, esforço pequeno | Conta de datas pura. Cuidado com fuso e horário de verão: calcular em UTC, só com a data. Já está na lista de ideias da DOCUMENTACAO |
| Timer Pomodoro | [pomodoro-timer](https://www.invertexto.com/pomodoro-timer) | Alta, esforço pequeno | Não usa cálculo, é um relógio. Medir o tempo pela hora de término e não por contagem de `setInterval`, porque aba em segundo plano atrasa o intervalo. Aviso sonoro é simples; notificação do sistema pede permissão do navegador, então fica opcional |
| Sorteio | [sorteio](https://www.invertexto.com/sorteio) | Alta, esforço pequeno | Sortear números ou nomes sem repetição. Usar `crypto.getRandomValues` (não `Math.random`) e evitar viés de módulo. Já está na lista de ideias da DOCUMENTACAO (sorteador e amigo secreto) |
| Dado online | [dado-online](https://www.invertexto.com/dado-online) | Alta, esforço pequeno | O mesmo sorteio, com faces e quantidade de dados. Dá para juntar com o Sorteio numa página só ("Sorteios e dados") |
| Conversor de medidas | [conversor-de-medidas](https://www.invertexto.com/conversor-de-medidas) | Alta, esforço pequeno a médio | Tabela de fatores por categoria (comprimento, massa, volume, área, velocidade…) testada em `calc.test.js`. Temperatura é a exceção, porque não é só multiplicar. Já está na lista de ideias da DOCUMENTACAO |
| Cálculo de IMC | [calcular-imc](https://www.invertexto.com/calcular-imc) | Alta, esforço pequeno | Fórmula simples e faixas da OMS. Por ser saúde, mostrar um aviso de que o IMC é só uma triagem e não diagnóstico, e tratar bem crianças e idosos (as faixas de adulto não valem para eles) |
| Cálculo gasolina ou etanol | [calculo-gasolina-etanol](https://www.invertexto.com/calculo-gasolina-etanol) | **Já existe** | É o "Álcool ou gasolina" (`combustivel/`). Só comparar a página de referência com a nossa para ver se falta algo |
| Cálculo de combustível | [calculo-combustivel](https://www.invertexto.com/calculo-combustivel) | Alta, esforço pequeno | Provável custo de uma viagem: distância, consumo e preço do litro dão litros e gasto. Casa com a ideia "custo de viagem" da DOCUMENTACAO e pode virar uma aba do "Álcool ou gasolina" |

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

## O que sobra de duplicado

Três das ideias já tinham entrada na lista da DOCUMENTACAO (dias entre datas, sorteador, conversor de unidades) e uma se sobrepõe ao que existe (gasolina ou etanol). O simulador de financiamento já foi absorvido pelo AutoFin. Ao implementar, tirar da lista da DOCUMENTACAO o que passar a existir, para as duas listas não divergirem.

Mais referências serão acrescentadas aqui.
