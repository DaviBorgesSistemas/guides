# Vistoria — Referências para a parte web

> Análise das referências enviadas em 12/10/2026 (16 sites, em duas levas). Lista ainda aberta.
> Complementa a [PESQUISA.md](PESQUISA.md) (concorrentes do app) e alimentou o site do [protótipo](prototipo/index.html).
>
> **Atualização de 30/10/2026:** o projeto deixou de ser um produto à venda e virou o sistema interno da Fidelix & Cavalcante ([escopo-plataforma.md](escopo-plataforma.md)). O site do protótipo é, portanto, **institucional (tipo A)**, e não uma landing de produto (tipo B). A decisão de 12/10 abaixo está superada; as análises dos sites continuam valendo como referência de linguagem e estrutura.

## As referências são de três tipos

| Tipo | Sites | Para quem fala | Objetivo da página |
|---|---|---|---|
| **A. Empresa de vistoria/perícia** (site institucional) | [Charles Guedes Perícias](https://www.charlesguedespericias.com.br/), [Framar Patrimonial](https://framarpatrimonial.com.br/), [Bloco Perícia](https://www.blocopericia.com.br/), [Brasília Vistorias](https://brasiliavistorias.com.br/), [Naro Engenharia](https://naroengenharia.com.br/), [Constechne](https://constechne.com.br/engenharia/procedimentos/vistoria), [Tec. Laudos](https://www.teclaudos.eng.br/laudo-vistoria-tecnica-predial), [Kayo Martins](https://kayomartinsengenharia.com/), [Sikker](https://sikker.eng.br/), [Engenharia Diagnóstica](https://engenhariadiagnostica.com.br/site/) | Proprietário, inquilino, síndico, imobiliária, advogado | Gerar pedido de orçamento |
| **B. Produto/operação de vistoria** (landing B2B) | [Hauseful](https://vistoria.hauseful.com/imobiliarias/), [Pleno Vistorias](https://www.sistemaspleno.com/vistorias), [Devolus](https://www.aplicativodevistoria.com.br/) | Imobiliária, vistoriador, empresa de vistoria | Gerar conta de teste ou conversa comercial |
| **C. Conteúdo educativo** (blog/guia) | [QuintoAndar](https://www.quintoandar.com.br/guias/como-comprar/vistoria-de-imovel/), [Group Software](https://www.groupsoftware.com.br/blog/vistoria-de-imoveis/), [BB Seguros](https://www.bbseguros.com.br/seguros/blog/casa/vistoria-de-imoveis) | Quem pesquisa "vistoria de imóvel" no Google | Atrair visita e levar ao produto |

O site do projeto era do tipo B (landing de produto) e passou a ser do tipo **A** (institucional) em 30/10/2026. Ver [Decisão](#decisão-12102026).

---

## A. Sites de empresas de vistoria e perícia

### Padrões que se repetem

**Estrutura** (quase sempre nesta ordem):
1. Hero com promessa curta ("Diagnosticando e preservando seu imóvel", "Engenharia diagnóstica: segurança e valorização para o seu imóvel") e botão de contato
2. Pergunta sobre o problema do visitante ("Seu imóvel tem algum destes problemas?")
3. Lista de serviços em cards (6 a 9 serviços)
4. "O que você ganha" (benefícios)
5. "Por que escolher a [empresa]" (diferenciais + números)
6. Prova social: depoimentos, logos de imobiliárias/clientes, tribunais onde atuou
7. Quem somos: responsável técnico com nome e registro profissional (CREA, IBAPE)
8. Chamada final + rodapé com endereço, CNPJ, telefones

**Chamada para ação: WhatsApp em tudo.** Bloco, Naro, Brasília Vistorias, Charles Guedes, Kayo Martins e Sikker levam praticamente todos os botões para o WhatsApp com mensagem pronta ("Falar com Engenheiro", "Solicite um orçamento"). Formulário aparece em poucos sites, como alternativa. A exceção é o Engenharia Diagnóstica, que só tem e-mail.

**Nenhum mostra preço.** Tudo é "orçamento".

**Confiança vem de:**
- Registro profissional do responsável (CREA, IBAPE, perito judicial)
- Normas citadas (ABNT/NBR, IBAPE)
- Números ("+70 laudos", "6 anos", "20 anos de experiência"). Em vários sites os contadores aparecem zerados sem JavaScript.
- Logos de parceiros: Brasília Vistorias mostra ~35 imobiliárias parceiras
- Depoimentos com nome e bairro (Naro)
- "Todo serviço inclui laudo assinado por engenheiro civil" (Naro)
- Credenciamento como perito por tribunal: TJDFT, TJGO, TJMG, TJRJ, TJSP (Kayo Martins, Charles Guedes, Sikker)
- Clientes citados pelo nome: Rede D'Or, Park Shopping, Ministério da Ciência e Tecnologia (Sikker)
- Galeria de equipamentos: drone com câmera térmica, scanner 3D, sensores (Kayo Martins, Bloco)
- Prazo de entrega declarado: "até 12 dias úteis" (Kayo Martins). É o único que promete prazo.

**Páginas por público:** Bloco tem entradas "Sou Síndico" e "Imóvel Novo" no menu. Naro separa por tipo de imóvel (apartamento, terreno, sala comercial).

**SEO por serviço e região:** a Tec. Laudos tem uma página para cada serviço ("laudo de vistoria técnica predial", "preço", "empresa de... em SP") e lista bairros e cidades atendidos por zona. É a estratégia para aparecer no Google em buscas locais.

**Serviço de entrada barato:** a Sikker oferece "visita técnica orientativa" (parecer verbal na visita), antes do laudo completo.

**Serviços que aparecem** (catálogo do setor):

| Serviço | Bloco | Naro | Brasília V. | Charles G. | Tec. Laudos | Kayo M. | Sikker |
|---|---|---|---|---|---|---|---|
| Vistoria locativa (entrada/saída) | ✅ | ✅ | ✅ | | | | |
| Vistoria de imóvel novo (recebimento) | ✅ | ✅ | | | ✅ | ✅ | |
| Vistoria cautelar de vizinhança | ✅ | ✅ | | | ✅ | ✅ | |
| Vistoria de compra e venda | | | ✅ | | | | |
| Laudo de inspeção predial | ✅ | ✅ | | ✅ | ✅ | ✅ | |
| Laudo técnico / estrutural / fachada | ✅ | ✅ | | | ✅ | ✅ | ✅ |
| Perícia judicial / assistência técnica | | | | ✅ | ✅ | ✅ | |
| Avaliação de imóveis | | | | ✅ | ✅ | | |
| Assessoria condominial / plano de manutenção | ✅ | ✅ | | | ✅ | | |
| Projeto de reforço / recuperação estrutural | | | | | | ✅ | ✅ |

**Leitura:** só 3 dos 10 sites oferecem vistoria locativa. A maioria é **engenharia diagnóstica**: inspeção predial, imóvel novo, cautelar de vizinhança, laudos técnicos e perícia. É um mercado diferente do que o app atende hoje (ver [Impacto no produto](#impacto-no-produto)).

**O que nenhum tem:**
- ❌ Área do cliente (acompanhar a vistoria, baixar laudo, assinar)
- ❌ Agendamento online com data e hora
- ❌ Preço ou faixa de preço
- ❌ Status do pedido depois do contato

Tudo depois do primeiro clique acontece no WhatsApp, fora do site. A segunda leva de referências confirma: nenhum dos 10 tem área do cliente ou agendamento.

## B. Landings de produto/operação

### Hauseful (a mais completa)

Terceiriza a operação de campo (vistorias, visitas, constatações, notificações) para imobiliárias. Estrutura em 15 seções, boa referência de narrativa B2B:

1. Hero: "Vistorias e visitas com padrão, previsibilidade e zero desvio de função" + selos Padrão, Evidência, Agenda
2. **O problema:** 6 cards (corretor indo a campo, atraso, laudo sem padrão, risco de contestação, falta de visibilidade, custo invisível)
3. A solução: 6 serviços
4. **Antes × depois:** "modelo improvisado" vs. "modelo com Hauseful"
5. Para quem é: 3 perfis de imobiliária
6. Autoridade: benefícios + foto real de vistoriador com o app
7. **Números:** +450 mil serviços, +200 cidades, +1.000 clientes, 25 estados
8. Logos: QuintoAndar, Creditas, Porto Seguro...
9. Time
10. Processo em 4 etapas
11. **FAQ:** 8 perguntas (validade da vistoria digital, redução de conflitos, custos)
12. Chamada final

Todas as chamadas vão para o WhatsApp ("Falar com especialista", "Quero avaliar minha operação"). Sem preço.

### Pleno e Devolus

Já analisados na [PESQUISA.md](PESQUISA.md). Diferem da Hauseful por mostrarem plano grátis e preço (Devolus) e terem chamada para criar conta, não para conversar.

## C. Conteúdo educativo

Os três artigos respondem as mesmas dúvidas, nessa ordem:

1. O que é vistoria de imóvel e o que é o laudo
2. Quando fazer (entrada, saída, periódica, compra)
3. O que é verificado: hidráulica, elétrica, acabamento, portas e janelas, infiltração e mofo
4. Como é feita (identificação → descrição → fotos → anomalias → assinaturas)
5. O que diz a Lei do Inquilinato (Lei 8.245/1991)
6. Quem pode fazer: corretor com CNAI, engenheiro/arquiteto com CREA (BB Seguros)
7. Quanto custa: **R$ 80 a R$ 200** para vistoria simples, até R$ 2.000 para avaliação técnica detalhada (QuintoAndar)

Nenhum responde bem **quem paga** e **qual o prazo para contestar**. São as dúvidas que geram reclamação no Reclame Aqui (ver PESQUISA.md).

Como levam ao produto: banner no meio do texto (Group Check), formulário que pergunta o porte do leitor (Group), oferta de seguro no final (BB).

---

## O que levar para o nosso web

Independente da resposta abaixo:

- **WhatsApp como canal principal.** É o padrão do setor; formulário é secundário.
- **Seção "o problema"** antes dos recursos (Hauseful, Bloco, Naro).
- **Comparação antes × depois** (Hauseful).
- **Números e logos** de clientes. Até ter clientes reais, usar números do produto (tempo médio do laudo, fotos por vistoria).
- **FAQ** com as dúvidas que os artigos não respondem: validade jurídica da vistoria digital, quem paga, prazo para contestar.
- **Blog/guia** sobre vistoria (tipo C) para atrair busca orgânica, com chamada para o produto no meio.

## Impacto no produto

Se o público incluir empresas de engenharia diagnóstica (e não só vistoria de locação), o app e o laudo precisam suportar mais tipos de vistoria:

| Tipo | O que muda em relação à locação |
|---|---|
| Recebimento de imóvel novo | Checklist de vícios construtivos; laudo vai para a construtora com prazo de garantia |
| Cautelar de vizinhança | Feita antes de uma obra vizinha; registra fissuras existentes com medidas; vários imóveis por obra |
| Inspeção predial | Áreas comuns do condomínio; classificação de risco (crítico/regular/mínimo) e plano de manutenção |
| Laudo técnico / perícia | Texto técnico longo, normas citadas, ART do engenheiro, responsável técnico no laudo |

Na [ARQUITETURA.md](ARQUITETURA.md), `inspections.kind` hoje só tem `move_in`, `move_out` e `periodic`. A Flash Vistoria (PESQUISA.md) já oferece 5 tipos, incluindo obra.

## Decisão (12/10/2026) — superada em 30/10/2026

Registro histórico:

- ~~**Site web = landing de venda do produto.**~~ Agora é o site **institucional da empresa**, com formulário de pedido de orçamento ligado ao cadastro de clientes.
- ~~**Público = vistoria locativa + engenharia diagnóstica.**~~ Agora é só **engenharia diagnóstica** (patologia das construções), uso interno. Os tipos de vistoria locativa saíram da [ARQUITETURA.md](ARQUITETURA.md).

**Aplicado no protótipo atual** ([index.html](prototipo/index.html)): hero com a promessa do laudo, quem atendemos, escritório, serviços (vistoria e diagnóstico, laudo técnico, perícia, acompanhamento do reparo), patologias com **medidor de fissura**, método em 4 etapas, amostra do laudo, equipe, chamada para contato e formulário. Responde às lacunas apontadas na seção A: ligou-se à **área do cliente** (portal) e ao **status do pedido depois do contato**, que nenhum dos 10 sites tinha. O agendamento online ainda não existe: a equipe marca a data e ela aparece no portal.
