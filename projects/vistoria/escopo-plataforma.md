# Escopo da Plataforma — Patologia das Construções

30/10/2026

Plataforma única para a operação de uma consultoria de patologia das construções: app de campo com modo offline, painel administrativo, portal do cliente e landing page, entregue em três fases a partir de um MVP centrado na vistoria e no laudo.

## Contexto e objetivos

A cliente é engenheira civil especializada em patologia das construções (vistorias, laudos, perícias) e abre a empresa com uma sócia engenheira civil e uma arquiteta. Ainda não há processo, planilha ou modelo de laudo: o sistema nasce junto com o negócio.

- **Reduzir o tempo entre a vistoria e o laudo:** o que é anotado em campo vira, quase automaticamente, o laudo técnico.
- **Centralizar a operação:** clientes, propostas, contratos, agenda, vistorias, laudos e financeiro em um só lugar.
- **Profissionalizar o relacionamento:** landing page para captar contatos e portal para o cliente acompanhar e receber documentos.
- **Crescer sem retrabalho:** suportar equipe (sócias e funcionários) e contratos de pessoas desde o desenho inicial.

Uso interno do negócio. Revenda para outros engenheiros não faz parte do escopo atual (ver perguntas em aberto).

## Perfis de acesso

Cada pessoa entra com login próprio e vê só o que cabe ao seu perfil. As permissões são aplicadas no banco (regras por perfil), não apenas na tela.

| Perfil | Quem | Acesso principal |
| --- | --- | --- |
| Sócia / admin | Sócias | Tudo: financeiro, contratos, equipe, configurações |
| Engenheira | Engenheira civil | Vistorias, laudos, agenda, clientes atribuídos |
| Arquiteta | Arquiteta | Vistorias, laudos e projetos em que atua |
| Comercial | Futuro funcionário | Clientes, propostas, contratos de serviço |
| Marketing | Futuro funcionário | Landing page, conteúdo, formulários de contato |
| Cliente | Contratante externo | Portal: seus laudos, propostas, contratos e pagamentos |

## Módulos por parte do sistema

### App de campo (Flutter)

- Lista de vistorias do dia e dados do imóvel e do cliente
- Apontamentos: patologia, local no imóvel, severidade, observações
- Fotos com anotação (setas, texto), medições e localização por GPS
- Checklists configuráveis por tipo de vistoria
- Modo offline: tudo é salvo no aparelho e sincroniza quando a internet volta

### Painel admin (React)

- Clientes e imóveis, propostas e orçamentos, agenda
- Vistorias: revisão dos apontamentos, edição e geração do laudo em PDF
- Modelos de laudo e de contrato editáveis
- Equipe: cadastro, tipo de vínculo (CLT, PJ, estágio), contrato anexado, vigência e alerta de vencimento
- Financeiro: cobranças, recebimentos e despesas por projeto

### Portal do cliente (React)

- Acompanhamento do andamento da vistoria
- Aprovação de proposta e assinatura de contrato de prestação de serviço
- Download de laudos e documentos, histórico e pagamentos

### Landing page (React com Next.js)

- Apresentação dos serviços e da equipe
- Formulário de contato e pedido de orçamento, ligado ao cadastro de clientes
- SEO para aparecer em buscas por vistoria, laudo e perícia

## Fluxo da vistoria ao laudo

Este é o coração do sistema e a primeira coisa a ser construída: o que é anotado em campo alimenta o laudo sem redigitação.

1. **Contato e proposta:** o pedido chega pela landing page ou é cadastrado no admin; a proposta é enviada e aprovada pelo cliente no portal.
2. **Contrato:** gerado a partir de um modelo com os dados da proposta aprovada e enviado para assinatura digital.
3. **Agendamento:** a vistoria entra na agenda e aparece no app da engenheira ou da arquiteta responsável.
4. **Vistoria em campo:** apontamentos, fotos e medições são registrados no app, mesmo sem internet.
5. **Sincronização:** ao voltar a conexão, os dados sobem para o servidor automaticamente.
6. **Revisão e laudo:** no admin, a profissional revisa os apontamentos e gera o laudo em PDF a partir do modelo escolhido.
7. **Entrega e cobrança:** o laudo é liberado no portal do cliente e a cobrança é registrada no financeiro.

## Fases e entregas

A ordem segue a dependência: o portal e a landing page só ganham valor quando já existem dados e processo rodando. Prazos dependem do tamanho da equipe de desenvolvimento e ainda não foram definidos.

| Fase | Entregas | Resultado esperado |
| --- | --- | --- |
| 1. Base (MVP) | Login e perfis, clientes e imóveis, vistorias, app de campo offline, modelos de laudo, laudo em PDF | As sócias já fazem vistorias e emitem laudos pelo sistema |
| 2. Operação | Propostas, contratos de serviço com assinatura digital, agenda, financeiro, portal do cliente | O ciclo completo, do orçamento ao pagamento, roda no sistema |
| 3. Crescimento | Landing page com captação, módulo de equipe e contratos de pessoas, relatórios gerenciais | A empresa contrata e capta clientes sem mudar de ferramenta |

A arquitetura já nasce preparada para equipe e perfis de acesso (fase 3), mesmo que as telas só cheguem depois, para evitar retrabalho no banco de dados.

## Stack técnica

Começar com Supabase para entregar o MVP rápido e plugar serviços em Go ou Node só onde fizer sentido. Como o Supabase é Postgres puro, migrar para um backend próprio no futuro é tranquilo.

| Parte | Tecnologia | Motivo |
| --- | --- | --- |
| App de campo | Flutter com SQLite (Drift) | Câmera, GPS e banco local para o modo offline |
| Admin e portal do cliente | React | Painéis com tabelas e formulários |
| Landing page | React com Next.js | SEO, que o Flutter Web não atende bem |
| Backend | Supabase (login, permissões, arquivos, API) | Entrega rápida, regras de acesso por perfil |
| Serviços específicos | Go ou Node | Geração de laudo em PDF, assinatura digital, cobrança |
| Banco de dados | Postgres com JSONB | Dados relacionais, com flexibilidade para modelos de laudo e checklists |

**Por que não Mongo como banco principal:** os dados são muito relacionais (cliente, contrato, vistoria, patologias, laudo, pagamento). Postgres garante integridade e consultas entre tabelas, e o JSONB cobre as partes que mudam de formato.

**Assinatura digital:** integrar um serviço pronto (Autentique, ClickSign ou D4Sign) em vez de construir. O modelo do contrato deve ser revisado por um advogado.

## Fora do escopo, riscos e perguntas em aberto

**Fora do escopo (por enquanto):**

- Folha de pagamento e obrigações trabalhistas, que ficam com o sistema da contabilidade
- Emissão de nota fiscal, a ser avaliada com a contabilidade (integração possível depois)
- App nativo separado para o cliente: o portal web atende

**Riscos:**

- **Modelo de laudo ainda não existe:** por isso os modelos são configuráveis, para ajustar conforme o uso real
- **Sincronização offline:** conflitos de edição entre aparelhos exigem regras claras e testes em campo
- **Validade jurídica:** laudos e contratos devem ser revisados por advogado e pelas normas do CREA/CAU
- **LGPD:** fotos de imóveis e dados de clientes exigem política de privacidade e controle de acesso

**Perguntas em aberto:**

- [ ] Qual o prazo e o orçamento disponíveis para o desenvolvimento?
- [ ] Quem desenvolve: equipe própria, freelancers ou uma software house?
- [ ] A plataforma será só interna ou pode ser revendida a outros engenheiros no futuro?
- [ ] Existe uma norma ou padrão de laudo (ABNT, IBAPE) que o modelo deve seguir?
- [ ] A cobrança será por boleto, Pix ou cartão, e com qual provedor?
- [ ] Quantos laudos e vistorias por mês se espera nos primeiros 12 meses?
