# 15 Ideias de Micro-SaaS — Desenvolvidas

> Visão consolidada e ranking de todas as ideias: [catalogo.md](catalogo.md). Neste arquivo ficam os detalhes de cada ideia (IDs **B1–B15**, a numeração abaixo).
>
> Os preços são **estimativas para testar**, não dados de mercado. Os concorrentes citados são os que eu conheço; vale confirmar o que existe hoje antes de decidir.

## Visão geral

| # | Ideia | Dificuldade técnica | Risco regulatório | Facilidade de vender |
|---|-------|--------------------|-------------------|----------------------|
| 1 | Agendamento + cobrança por WhatsApp | Média | Baixo (atenção às regras da API do WhatsApp) | Alta |
| 2 | Gestão de condomínio pequeno | Média | Médio | Média |
| 3 | NFS-e simplificada para MEI | Alta | Alto | Média |
| 4 | Controle de estoque | Baixa | Baixo | Média |
| 5 | Respostas a avaliações do Google | Baixa | Baixo | Alta |
| 6 | Prontuário e agenda (nutri/psicólogo) | Média | Alto (LGPD, sigilo, conselhos) | Média |
| 7 | Gestão de aluguel por temporada | Média | Baixo | Alta |
| 8 | Cobrança e conciliação para escolas pequenas | Média | Médio (pagamentos) | Média |
| 9 | Orçamentos e propostas | Baixa | Baixo | Alta |
| 10 | Painel de métricas para infoprodutores | Média | Baixo | Alta |
| 11 | Gestão de frota | Média/Alta | Baixo | Média |
| 12 | Catálogo digital com pedidos | Baixa/Média | Baixo | Média (mercado saturado) |
| 13 | Controle de ponto e escala | Média | Alto (legislação trabalhista) | Média |
| 14 | Resumo automático de reuniões | Média | Médio (privacidade/LGPD) | Média (mercado saturado) |
| 15 | Contratos e vencimentos para contabilidades | Baixa | Baixo | Alta |

---

## 1. Agendamento + cobrança por WhatsApp

- **Problema:** profissionais autônomos perdem clientes por falta de lembrete e perdem dinheiro com faltas sem aviso. Hoje agendam e cobram no caderno e no WhatsApp pessoal.
- **Cliente:** salões, barbearias, clínicas pequenas, personal trainers, esteticistas.
- **MVP:**
  - Agenda online com link público para o cliente marcar.
  - Lembrete automático por WhatsApp (24h e 2h antes).
  - Cobrança de sinal por Pix para confirmar o horário.
  - Lista de espera quando alguém cancela.
- **Receita:** assinatura mensal por profissional (ex.: R$ 39–89), com plano por número de agendas.
- **Concorrentes:** Trinks, Avec e vários outros. Mercado disputado.
- **Risco:** a API oficial do WhatsApp tem regras e custo por conversa. Soluções não oficiais podem derrubar o número do cliente.
- **Validar em 1 semana:** conversar com 10 profissionais de um mesmo nicho (ex.: só barbearias) e perguntar quantas faltas têm por semana e quanto isso custa.
- **Diferencial possível:** escolher **um** nicho e fazer o fluxo perfeito para ele, em vez de competir como agenda genérica.

## 2. Gestão de condomínio pequeno

- **Problema:** prédios pequenos e sem administradora usam planilha e grupo de WhatsApp para boletos, reservas do salão e avisos. Síndicos voluntários se perdem na inadimplência.
- **Cliente:** síndicos de condomínios de até ~50 unidades.
- **MVP:**
  - Cadastro de unidades e moradores.
  - Emissão de boletos ou Pix recorrente da taxa de condomínio.
  - Reserva de áreas comuns.
  - Mural de avisos com envio por WhatsApp/e-mail.
  - Prestação de contas simples para assembleia.
- **Receita:** por unidade (ex.: R$ 3–6/unidade/mês) ou plano fixo por condomínio.
- **Concorrentes:** Superlógica, Condomínio21 e outros, mais voltados a administradoras.
- **Risco:** lidar com dinheiro de terceiros exige parceria com banco/gateway. Venda é lenta, pois a decisão passa por assembleia.
- **Validar:** entrevistar 5 síndicos e perguntar qual tarefa mais os incomoda. Pode ser a cobrança, e não o sistema todo.

## 3. Emissão de NFS-e simplificada para MEI

- **Problema:** cada prefeitura tem seu sistema e suas regras. O MEI que presta serviço sofre para emitir nota.
- **Cliente:** MEIs e autônomos que precisam emitir nota de serviço.
- **MVP:**
  - Cadastro do prestador e do tomador.
  - Emissão de NFS-e em poucos cliques para um conjunto limitado de cidades.
  - Envio da nota por e-mail/WhatsApp.
- **Receita:** assinatura baixa (ex.: R$ 19–39/mês) ou por nota emitida.
- **Concorrentes:** APIs fiscais (Focus NFe, eNotas, Nuvem Fiscal e semelhantes) e ERPs como Bling e Conta Azul. O padrão nacional de NFS-e também está mudando o cenário.
- **Risco:** é o mais pesado do grupo. Depende de integração com prefeituras ou de uma API fiscal terceirizada, e erro em nota gera problema real ao cliente.
- **Validar:** descobrir se o padrão nacional já cobre as cidades do seu público. Se cobrir, a dor pode ter diminuído.
- **Recomendação:** use uma API fiscal pronta em vez de integrar com prefeituras por conta própria.

## 4. Controle de estoque para lojas pequenas

- **Problema:** lojistas controlam estoque em planilha e vendem produto que acabou, ou compram em excesso.
- **Cliente:** lojas de bairro, e-commerce pequeno, lojas de roupas e acessórios.
- **MVP:**
  - Cadastro de produtos com variações (tamanho/cor).
  - Entrada e saída de estoque, com leitura de código de barras pela câmera do celular.
  - Alerta de estoque mínimo.
  - Relatório de giro e sugestão de reposição.
- **Receita:** assinatura por número de produtos (ex.: R$ 29–79).
- **Concorrentes:** Bling, Tiny, Conta Azul e muitos outros. Mercado grande e maduro.
- **Risco:** estoque isolado perde para quem já faz estoque + venda + nota. Só vale com foco em um nicho (ex.: brechós, lojas de suplementos, papelarias).
- **Validar:** achar um nicho onde as ferramentas atuais não resolvem (variações, lotes, validade) e testar ali.

## 5. Respostas automáticas de avaliações do Google

- **Problema:** negócios locais recebem avaliações e não respondem, o que prejudica o ranking e a imagem. Responder dá trabalho repetitivo.
- **Cliente:** restaurantes, clínicas, academias, oficinas, hotéis pequenos. Também agências que gerenciam vários perfis.
- **MVP:**
  - Conectar o perfil do Google Meu Negócio.
  - IA sugere resposta no tom da marca, com aprovação em um clique.
  - Alerta de avaliações negativas.
  - Resumo mensal de avaliações.
- **Receita:** assinatura por local (ex.: R$ 49–99), com plano para agências por quantidade de perfis.
- **Concorrentes:** plataformas internacionais de reputação online e alguns players nacionais. O preço delas costuma ser alto para negócio pequeno.
- **Risco:** depende da API do Google e das regras dela. Resposta totalmente automática pode ser arriscada, então comece com aprovação humana.
- **Validar:** oferecer o serviço manualmente (você responde com ajuda da IA) para 5 negócios por uma semana e ver se pagariam.
- **Bônus:** é uma das ideias mais fáceis de construir e de explicar em uma frase.

## 6. Prontuário e agenda para nutricionistas e psicólogos

- **Problema:** profissionais de saúde autônomos precisam de prontuário, agenda e cobrança, e o sigilo é obrigatório.
- **Cliente:** nutricionistas e psicólogos em consultório próprio ou online.
- **MVP:**
  - Agenda com link de agendamento.
  - Prontuário com campos e modelos por especialidade.
  - Cobrança recorrente de consultas.
  - Anexos e histórico do paciente.
- **Receita:** assinatura por profissional (ex.: R$ 49–129).
- **Concorrentes:** existem soluções consolidadas para nutricionistas (como Dietbox e Nutrium) e para psicólogos. Mercado com bons produtos.
- **Risco:** é o de maior responsabilidade. Dados de saúde são sensíveis pela LGPD, exigem criptografia, controle de acesso, backup e política de privacidade séria. Cada conselho profissional tem normas para prontuário e para atendimento online.
- **Validar:** só se você tiver acesso a profissionais da área. Pergunte o que os incomoda nas ferramentas atuais.

## 7. Gestão de aluguel por temporada (Airbnb)

- **Problema:** anfitriões com 2 a 10 imóveis gerenciam limpeza, check-in, reservas de várias plataformas e financeiro no WhatsApp e na planilha.
- **Cliente:** anfitriões multi-imóvel e pequenas administradoras de temporada.
- **MVP:**
  - Calendário unificado (importando os calendários das plataformas por iCal).
  - Escala de limpeza com aviso à diarista pelo WhatsApp.
  - Mensagens automáticas de check-in e instruções.
  - Controle de receitas, despesas e repasse ao proprietário.
- **Receita:** assinatura por imóvel (ex.: R$ 15–30/imóvel/mês) ou percentual sobre reservas.
- **Concorrentes:** plataformas internacionais (Guesty, Hostaway) e nacionais. As internacionais costumam ser caras para quem tem poucos imóveis.
- **Risco:** integração oficial com Airbnb é restrita. Comece só com iCal, que é limitado mas funciona.
- **Validar:** entrar em grupos de anfitriões e perguntar qual tarefa mais consome tempo. Costuma ser limpeza e comunicação.

## 8. Cobrança e conciliação para escolas pequenas e professores particulares

- **Problema:** quem dá aula particular ou tem escolinha (idiomas, música, reforço, esportes) cobra mensalidade manualmente e persegue inadimplentes.
- **Cliente:** escolas de idiomas e de música, reforço escolar, escolinhas esportivas, professores autônomos.
- **MVP:**
  - Cadastro de alunos/responsáveis e planos.
  - Cobrança recorrente por Pix/boleto/cartão via gateway.
  - Conciliação automática de pagamentos.
  - Lembrete e régua de cobrança por WhatsApp.
  - Controle de frequência e reposição de aula.
- **Receita:** assinatura fixa mais, opcionalmente, pequena taxa por cobrança.
- **Concorrentes:** sistemas de gestão escolar e cobrança recorrente genéricos. O espaço para pequenos é menos servido.
- **Risco:** envolve dinheiro. Use gateway de pagamento já regulado, sem segurar fundos de terceiros.
- **Validar:** perguntar a 10 donos de escolinha quanto tempo gastam por mês cobrando e quanto perdem em inadimplência.

## 9. Orçamentos e propostas para prestadores de serviço

- **Problema:** eletricistas, pintores e reformistas mandam orçamento em mensagem de texto ou PDF improvisado, parecem pouco profissionais e esquecem de fazer follow-up.
- **Cliente:** prestadores autônomos e microempresas de serviços.
- **MVP:**
  - Modelos de orçamento com catálogo de serviços e materiais.
  - Geração de PDF e link de proposta com aceite online.
  - Lembrete automático para o cliente que não respondeu.
  - Histórico e status (enviado, aceito, perdido).
- **Receita:** assinatura baixa (ex.: R$ 29–59) ou plano gratuito limitado com upgrade.
- **Concorrentes:** vários apps de orçamento e ERPs simples. Muitos são genéricos demais ou pouco usáveis no celular.
- **Risco:** baixo. O desafio é distribuição, porque esse público não busca software e sim indicação e redes sociais.
- **Validar:** fazer o modelo de orçamento manualmente para 5 prestadores e ver se usam e voltam a pedir.
- **Dica:** uma versão focada no celular e no WhatsApp tende a funcionar melhor que um painel web.

## 10. Painel de métricas para infoprodutores

- **Problema:** quem vende cursos e mentorias usa Hotmart, Kiwify e outras plataformas, mais anúncios, e não consegue ver lucro real, reembolso, CAC e retorno em um só lugar.
- **Cliente:** infoprodutores, lançadores e agências de tráfego que atendem esse público.
- **MVP:**
  - Importar vendas via webhook/API das plataformas de venda.
  - Importar gasto de anúncios (Meta/Google).
  - Painel com faturamento, reembolso, lucro e ROAS por produto e campanha.
  - Relatório semanal por e-mail ou WhatsApp.
- **Receita:** assinatura (ex.: R$ 49–199) conforme faturamento ou número de produtos.
- **Concorrentes:** ferramentas de rastreamento e de dashboard específicas para esse mercado. Existem, então o diferencial precisa estar claro.
- **Risco:** depende das APIs de terceiros, que mudam. O mercado de infoprodutos também oscila bastante.
- **Validar:** pedir acesso (somente leitura) a 3 infoprodutores, montar o painel à mão em planilha e ver se eles pagariam para automatizar.

## 11. Gestão de frota para pequenas transportadoras

- **Problema:** transportadoras com 5 a 30 veículos controlam manutenção, documentos, multas e custo por km em planilha.
- **Cliente:** pequenas transportadoras, empresas com frota de entrega, locadoras pequenas.
- **MVP:**
  - Cadastro de veículos e motoristas.
  - Alertas de vencimento (licenciamento, seguro, CNH, revisão).
  - Registro de abastecimento e manutenção.
  - Custo por veículo e por km.
- **Receita:** por veículo (ex.: R$ 10–25/veículo/mês).
- **Concorrentes:** empresas de rastreamento e telemetria (como Cobli e outras), geralmente com hardware e contrato mais caro.
- **Risco:** a versão sem rastreamento (só controle administrativo) é simples, mas fácil de copiar. Rastreamento exige hardware e fica bem mais complexo.
- **Validar:** entrevistar donos de transportadoras pequenas e descobrir qual evento mais os custa (multa, parada por falta de manutenção, documento vencido).

## 12. Catálogo digital com pedidos para restaurantes e confeitarias

- **Problema:** pequenos food businesses vendem pelo WhatsApp e perdem pedidos no meio da conversa, sem organização nem cardápio atualizado.
- **Cliente:** confeitarias, marmitarias, lanchonetes, doceiras.
- **MVP:**
  - Cardápio online com link próprio.
  - Carrinho que gera o pedido formatado para o WhatsApp.
  - Painel de pedidos com status.
  - Pix na hora do pedido.
  - Para confeitarias: pedidos por encomenda com data e sinal.
- **Receita:** assinatura fixa, sem comissão por pedido como diferencial (ex.: R$ 29–69).
- **Concorrentes:** é um mercado saturado (Goomer, Anota AI, Cardápio Web e vários outros).
- **Risco:** é difícil se destacar como cardápio genérico. O espaço está no nicho, como encomenda de bolos e doces, que tem lógica própria.
- **Validar:** só vale se você achar um nicho com dor específica que os concorrentes não resolvem.

## 13. Controle de ponto e escala para pequenos comércios

- **Problema:** lojas e restaurantes com poucos funcionários fazem escala no papel e controlam ponto de forma frágil, o que gera passivo trabalhista.
- **Cliente:** pequenos comércios, restaurantes, clínicas com 3–30 funcionários.
- **MVP:**
  - Registro de ponto pelo celular ou tablet na loja.
  - Escala semanal com troca de turnos.
  - Banco de horas e espelho de ponto.
  - Exportação para a contabilidade.
- **Receita:** por funcionário (ex.: R$ 5–12/funcionário/mês).
- **Concorrentes:** Pontotel, Tangerino, Ahgora e outros consolidados.
- **Risco:** é o mais delicado juridicamente. Ponto eletrônico tem regras específicas (portarias do Ministério do Trabalho). Um sistema fora da regra não tem validade e pode prejudicar o cliente.
- **Validar:** antes de qualquer código, consultar um contador ou advogado trabalhista sobre o que o sistema precisa cumprir.
- **Alternativa:** focar só em **escala e troca de turnos**, que é menos regulado, e deixar o ponto para depois.

## 14. Resumo automático de reuniões e atas para equipes de vendas

- **Problema:** vendedores fazem muitas reuniões e ligações e não registram direito o que o cliente falou, e o CRM fica desatualizado.
- **Cliente:** times comerciais pequenos e médios, consultorias, agências.
- **MVP:**
  - Transcrição de reuniões (Meet/Zoom) ou de áudio enviado.
  - Resumo com próximos passos, objeções e prazos.
  - Envio automático do resumo para o CRM ou por e-mail.
- **Receita:** assinatura por usuário (ex.: R$ 40–120).
- **Concorrentes:** Fireflies, Otter, tl;dv e outros. É um mercado grande e global.
- **Risco:** competir de frente com produtos globais é difícil. O espaço está em português do Brasil bem feito, integração com CRMs usados aqui e foco em vendas. Também exige cuidado com consentimento de gravação e LGPD.
- **Validar:** testar a qualidade da transcrição com sotaques e jargões do setor escolhido.

## 15. Gestão de contratos e vencimentos para escritórios de contabilidade

- **Problema:** contabilidades controlam prazos de obrigações, certidões e contratos de dezenas de clientes em planilha, e perder prazo gera multa.
- **Cliente:** escritórios de contabilidade pequenos e médios.
- **MVP:**
  - Cadastro de clientes e de obrigações recorrentes.
  - Alertas de vencimento (certidões, certificado digital, contratos).
  - Painel de pendências por cliente e por responsável.
  - Envio de lembrete ao cliente pedindo documentos.
- **Receita:** assinatura por escritório, com faixas por número de clientes (ex.: R$ 99–399).
- **Concorrentes:** existem sistemas contábeis completos, mas costumam ser pesados. Um sistema leve, só para prazos e comunicação, pode ter espaço.
- **Risco:** baixo tecnicamente. O desafio é a venda, que passa por relacionamento e indicação.
- **Validar:** conversar com 5 contadores e perguntar como controlam prazos hoje e qual foi a última multa por atraso.
- **Bônus:** o cliente tem ticket mais alto e entende bem a dor.

---

## Minha leitura inicial: por onde eu começaria

Combinando **facilidade de construir**, **facilidade de vender** e **risco baixo**:

1. **#5 Respostas a avaliações do Google** — simples, fácil de explicar e de testar manualmente antes de programar.
2. **#9 Orçamentos e propostas** — baixo risco, dá para começar enxuto.
3. **#15 Contratos e vencimentos para contabilidades** — ticket maior e dor clara.
4. **#1 Agendamento + WhatsApp**, se escolher **um nicho** específico.
5. **#7 Aluguel por temporada** — público ativo e disposto a pagar.

**Evitaria no começo:** #3 (fiscal), #6 (dados de saúde) e #13 (legislação de ponto), por responsabilidade e custo de errar.

## Próximos passos

- [ ] Escolher 2–3 ideias para aprofundar
- [ ] Para cada uma, conversar com 5–10 pessoas do público antes de programar
- [ ] Testar o serviço de forma manual por uma semana
- [ ] Só então construir o MVP

## Minha ideia (a detalhar em outro chat)

- **Problema:**
- **Para quem:**
- **Como valido:**
- **Primeiro protótipo:**
