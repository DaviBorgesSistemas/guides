# Vistoria — plataforma de engenharia diagnóstica

![Vistoria: da vistoria em campo ao laudo, sem retrabalho](assets/banner.svg)

| Ficha | |
|---|---|
| Estado | prototipo |
| Atualizado em | 2026-12-10 |
| Plataforma | App de campo Android e iOS; site, portal e painel na web |
| Stack | Flutter (campo) e Next.js (web), Supabase/Postgres, serviço Node/TypeScript para PDF (planejado); o protótipo é HTML, CSS e JS puros |
| Código | ainda não há (só o [protótipo](prototipo/index.html)) |

> **Fonte:** o escopo de 2026-10-30 (que estava em `escopo-plataforma.md` e foi absorvido por este arquivo), a [ARQUITETURA.md](ARQUITETURA.md), a [PESQUISA.md](PESQUISA.md) e o protótipo. Em 2026-12-07 foram conferidos no navegador o site e a tela de entrada; o portal e o painel logados **não foram reabertos (não verificado)**.

## 1. Visão

**Em uma frase:** a engenheira anota a vistoria em campo, mesmo sem internet, e isso vira o laudo técnico quase sem redigitação; a empresa e o cliente acompanham tudo numa plataforma só.

**Problema e público:** a Fidelix & Cavalcante, Engenharia Diagnóstica, é uma consultoria de patologia das construções (vistorias, laudos, perícias) aberta por uma engenheira civil, uma sócia engenheira civil e uma arquiteta. Ainda não há processo, planilha nem modelo de laudo; o sistema nasce junto com o negócio. Uso **interno** da empresa. Revenda a outros engenheiros não faz parte do escopo.

**Princípios**

1. **O campo manda.** O que é anotado na vistoria alimenta o laudo; nada se digita duas vezes.
2. **Funciona sem internet.** Tudo é salvo no aparelho e sincroniza depois.
3. **Cada pessoa vê só o que é dela.** As permissões valem no banco, não só na tela.
4. **Crescer sem retrabalho.** O banco já nasce preparado para equipe e perfis, mesmo que as telas cheguem depois.

## 2. Escopo

Quatro frentes, entregues em três fases. A recomendação é fazer **só a Fase 1** primeiro, mesmo que o protótipo já simule as outras.

| Funcionalidade | Triagem | Observação |
|---|---|---|
| Login e perfis (sócia, engenheira, arquiteta, comercial, marketing, cliente) | essencial | Regras no banco |
| Clientes e imóveis | essencial | |
| Vistorias e agenda | essencial | |
| App de campo offline (apontamentos, fotos com anotação, medições, GPS, checklists) | essencial | O maior risco: o protótipo não o cobre |
| Modelos de laudo e laudo em PDF | essencial | O modelo de laudo ainda não existe |
| Propostas, contratos com assinatura digital, financeiro (Pix) | depois | Fase 2 |
| Portal do cliente | depois | Fase 2; o protótipo já o simula |
| Site institucional com captação | depois | Fase 3; o protótipo já o simula |
| Equipe e contratos de pessoas, relatórios gerenciais | depois | Fase 3 |
| Folha de pagamento e obrigações trabalhistas | cortar | Fica com a contabilidade |
| Emissão de nota fiscal | cortar | Avaliar com a contabilidade, integração depois |
| App nativo separado para o cliente | cortar | O portal web atende |

**MVP (Fase 1):** login e perfis, clientes e imóveis, vistorias, app de campo offline, modelos de laudo e laudo em PDF. **Pronto quando** as sócias fazem vistorias e emitem laudos pelo sistema, e uma vistoria feita em modo avião sobe sem perda ao reconectar.

## 3. Telas e fluxos

| Parte | Quem usa | O que se faz |
|---|---|---|
| App de campo (Flutter) | Engenheiras e arquiteta | Lista das vistorias do dia, apontamentos (patologia, local, severidade, observações), fotos com anotação, medições, GPS, checklists, tudo offline |
| Painel da equipe (Next.js, `/painel`) | Sócias, engenheira, arquiteta, comercial | Pedidos do site, clientes, propostas e contratos, agenda, revisão e emissão do laudo, equipe, financeiro |
| Portal do cliente (Next.js, `/portal`) | Contratante externo | Acompanhar as etapas, aprovar proposta, assinar contrato, baixar laudos, pagar por Pix |
| Site institucional (Next.js, área pública) | Visitante | Serviços, método, equipe, medidor de fissura, pedido de orçamento |

**Fluxo principal: da vistoria ao laudo**

```mermaid
flowchart LR
    A["📨 Pedido<br/>e proposta"] --> B["✍️ Contrato"]
    B --> C["📅 Agenda"]
    C --> D["📱 Vistoria em campo<br/>(offline)"]
    D --> E["🔄 Sincroniza"]
    E --> F["📝 Revisão e laudo PDF"]
    F --> G["📬 Entrega no portal<br/>e cobrança"]
```

## 4. Regras de negócio

As regras completas, validadas no protótipo, estão em [ARQUITETURA.md](ARQUITETURA.md#24-regras-de-negócio-validadas-no-protótipo). As principais:

1. Proposta aprovada gera a cobrança de **entrada (50%)**, vencendo em 7 dias.
2. Contrato assinado gera a vistoria "A agendar" (modelo `cautelar` se o serviço contiver "cautelar", senão `patologia`).
3. Laudo entregue gera a cobrança do **saldo (50%)**, vencendo em 10 dias.
4. Contrato só pode ser enviado com a proposta aprovada.
5. Classificação por abertura, no medidor do site (faixas ilustrativas, a validar com a engenheira): até 0,5 mm fissura; até 1,5 mm trinca; até 5 mm rachadura; acima disso fenda ou brecha.
6. Prazos prometidos (a confirmar): resposta ao pedido em 2 dias úteis, vistoria em 10 dias úteis após a assinatura, laudo em 7 dias úteis após a vistoria.

## 5. Dados e arquitetura

Supabase (Postgres com JSONB, login, permissões e arquivos), com um serviço Node/TypeScript só onde o Supabase não resolve (PDF, assinatura, cobrança). Duas linguagens: Dart no campo e TypeScript no resto. O banco é relacional demais para Mongo; o JSONB cobre os modelos de laudo e os checklists, que mudam de formato. Assinatura digital por serviço pronto (Autentique, ClickSign ou D4Sign), com o contrato revisado por advogado. Detalhes, modelagem e sincronização offline em [ARQUITETURA.md](ARQUITETURA.md).

## 6. Identidade visual

A identidade é a **da cliente**, Fidelix & Cavalcante: azul-marinho e dourado da logo original. A logo é o arquivo da empresa e **não deve ser redesenhada**; as imagens da empresa ficam em [assets/](assets/), com fundo transparente: [logo completa](assets/logo-completa.png), [símbolo](assets/simbolo.png) e [nome](assets/nome.png), mais a [horizontal](assets/logo-horizontal.png), montada com o símbolo e o nome. O protótipo usa cópias reduzidas em [shared/img](prototipo/shared/img/), sem retoque.

| Papel | Cor | Conferência |
|---|---|---|
| Azul-marinho (fundo da logo) | `#0C2543` | Igual ao fundo da logo original |
| Dourado | `#E3B714` | Próximo ao dourado da logo (tons entre `#DCB826` e `#F5C711`) |
| Dourado legível sobre branco | `#8A6A00` | Contraste para texto |
| Fundo / superfície / texto | `#F5F6F8` / `#FFFFFF` / `#0C2543` | |
| Gravidade leve / moderada / grave | `#1F8A55` / `#B26B00` / `#C2382B` | Semânticas, fora da marca |

**Forma e movimento:** cartões de 16px com fio de 1px e sombras em camadas, controles de 10px, botão primário dourado em degradê, rótulos pequenos em caixa-alta e números tabulares. Animações de entrada em cascata, revelação ao rolar, contadores nos indicadores, modais com mola e scrim com blur; tudo desligado com `prefers-reduced-motion` (ver [motion.js](prototipo/shared/motion.js)).

**Ícone do app de campo:** [icon.svg](assets/icon.svg), o símbolo do losango dourado da logo da empresa, sobre o azul-marinho. O banner usa a logo completa.

**Fontes:** Montserrat nos rótulos, Inter no corpo e Source Serif 4 nos títulos grandes, que ecoam o "Engenharia Diagnóstica" da logo. Os tokens ficam em [tokens.css](prototipo/shared/tokens.css) e devem alimentar também o tema do app Flutter.

**Revisão de 2026-12-07:** as cores do protótipo estão coerentes com a logo. As poucas cores soltas no CSS (texto claro sobre azul, contorno dourado, silhuetas) viraram tokens. **Revisão de 2026-12-09:** as logos passaram a vir de imagens em alta resolução com fundo transparente (símbolo de 1024 × 1024). Pedir à empresa o arquivo vetorial (SVG ou PDF) continua valendo para uso grande ou impressão.

## 7. Como rodar ou visualizar

Abra [prototipo/index.html](prototipo/index.html) no navegador (HTML, CSS e JS puros; dados no `localStorage`). A barra "Ver como", no rodapé, troca entre site, portal do cliente e painel da equipe sem login, e "Reiniciar dados" volta ao estado inicial. As regras estão em `prototipo/dados.js`.

O protótipo já valida do passo 1 ao 7 do fluxo, exceto o campo. **Não cobre:** app de campo, PDF real, assinatura digital real, Pix real, login real, modelos de laudo e contrato editáveis e agenda em calendário. Os dados são fictícios ("Nome da sócia", CNPJ zerado, fotos de banco de imagens).

## 8. Roteiro

| Fase | Entregas | Resultado esperado |
|---|---|---|
| 1. Base (MVP) | Login e perfis, clientes e imóveis, vistorias, app de campo offline, modelos de laudo, laudo em PDF | As sócias fazem vistorias e emitem laudos pelo sistema |
| 2. Operação | Propostas, contratos com assinatura digital, agenda, financeiro, portal do cliente | O ciclo do orçamento ao pagamento roda no sistema |
| 3. Crescimento | Site com captação, equipe e contratos de pessoas, relatórios gerenciais | A empresa contrata e capta clientes sem mudar de ferramenta |

Os sprints de cada fase estão em [ARQUITETURA.md](ARQUITETURA.md#parte-4--roteiro-por-fases). A prova de conceito do offline (sprints 3 a 5) vem primeiro. Desenvolvimento feito junto com o Claude, que lê este arquivo, a ARQUITETURA e o `prototipo/dados.js` a cada sessão.

## 9. Pontos em aberto

As decisões de produto ficam em [ARQUITETURA.md](ARQUITETURA.md#pendências-de-produto). As principais:

- [ ] Prazo e orçamento do desenvolvimento.
- [ ] Nome definitivo do sistema e domínio ("Vistoria" é nome de trabalho).
- [ ] Modelo de laudo: seções e norma (ABNT, IBAPE).
- [ ] Cobrança (Pix, boleto ou cartão) e provedor; confirmar os 50% e 50%.
- [ ] Provedor de assinatura e revisão do contrato por advogado.
- [ ] Volume esperado de vistorias e laudos por mês.
- [ ] Arquivo vetorial da logo, fornecido pela empresa.

## 10. Arquivos e fontes

| Arquivo | Conteúdo |
|---|---|
| [ARQUITETURA.md](ARQUITETURA.md) | Decisões de stack, diagrama, banco, regras, sincronização offline, roteiro por sprint e pendências |
| [PESQUISA.md](PESQUISA.md) | 11 concorrentes; hoje serve de referência para o app de campo |
| [STITCH-PROMPTS.md](STITCH-PROMPTS.md) | Design system e 7 prompts do app de campo, mais design system e 10 prompts da web (site, login, portal e as 7 telas do painel) |
| [REFERENCIAS-WEB.md](REFERENCIAS-WEB.md) | 16 sites de referência para o site institucional |
| [prototipo/](prototipo/) | Site, portal e painel navegáveis, com a identidade da cliente |
| [assets/](assets/) | Banner desta documentação e ícone do app de campo |
| [design/design-system.html](design/design-system.html) e [design/storybook.html](design/storybook.html) | Design system (cores, fontes, formas) e catálogo de componentes, gerados de [design/design.json](design/design.json) com `node scripts/gtw proto projeto <pasta>` |
