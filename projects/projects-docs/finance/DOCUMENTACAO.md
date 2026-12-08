# Finanças — finanças pessoais, de casal e de família

![Finanças: finanças pessoais, de casal e de família](assets/banner.svg)

| Ficha | |
|---|---|
| Estado | desenvolvimento |
| Atualizado em | 2026-12-08 |
| Plataforma | Web e celular (PWA instalável), pt-BR |
| Stack | React 19, TypeScript e Vite; Supabase (Postgres, auth e RLS); Vitest e PGlite nos testes |
| Código | nesta pasta ([src/](../../fila/finance/src/), [supabase/](../../fila/finance/supabase/), [tests/](../../fila/finance/tests/)); ainda não tem repositório próprio |

> **Fonte:** o código desta pasta, o [README.md](../../fila/finance/README.md) (como rodar e regras de cálculo) e o [CLAUDE.md](../../fila/finance/CLAUDE.md) (decisões do dono e pontos em aberto). Pela regra "código manda", este documento descreve o que o código faz. É a **primeira versão, feita para amadurecer a ideia**. O nome "Finanças" é provisório (o PWA usa esse nome). Conforme o [PADRAO.md](../../PADRAO.md), um projeto com código deve ter repositório próprio; aqui o código ainda mora em `fila/`.

## 1. Visão

**Em uma frase:** registrar receitas e despesas, planejar o orçamento por categoria, acompanhar cartões, faturas, metas e dívidas, e ver para onde o dinheiro foi, sozinho ou em casal ou família.

**Problema e público:** finanças pessoais e de casal ou família, em português do Brasil. Cada pessoa tem um **espaço** (pessoal, casal ou família) e pode convidar outras por e-mail.

**Princípios**

1. **Dinheiro em centavos**, sempre inteiro, para nunca arredondar errado.
2. **Funciona sem configurar:** sem Supabase, roda em modo demonstração com dados de exemplo no navegador.
3. **Permissões no banco**, não só na tela: as políticas de RLS foram testadas num Postgres local.
4. **Visual "vidro e verde-água":** painéis translúcidos e destaque teal, baseado na imagem de referência FinEdge (mandatória, segundo o dono).

## 2. Escopo

| Funcionalidade | Triagem | Observação |
|---|---|---|
| Lançamentos com busca, filtro, edição e exportação CSV | essencial | Feito |
| Orçamento por categoria | essencial | Feito |
| Cartões com faturas e parcelas | essencial | Feito |
| Metas e dívidas (parcelas) | essencial | Feito |
| Painel com variação sobre o mês anterior, saldo, rosca por categoria e fluxo de caixa | essencial | Feito |
| Relatórios dos últimos 6 meses e detalhe por categoria | essencial | Feito |
| Espaços compartilhados (casal e família) com convite por e-mail | essencial | Feito, nunca testado num Supabase real |
| Desfazer pagamento de fatura ou parcela | depois | Hoje só se edita o lançamento |
| Pagar parcela de dívida de forma atômica | depois | Hoje são duas gravações separadas |
| Importar extrato e conectar com bancos | depois | Não discutido a fundo |
| Divisão de despesas no casal e lembretes de vencimento | depois | Não discutido a fundo |
| Publicar na App Store e no Google Play | depois | Se preciso, considerar React Native com Expo |

**MVP:** as seis primeiras linhas, que a primeira entrega cobre. **Pronto quando** o app roda com login e compartilhamento num Supabase real e está publicado; hoje só o modo demonstração foi validado de ponta a ponta.

## 3. Telas e fluxos

Seis páginas no menu lateral (no celular viram abas curtas):

| Página | O que se faz nela |
|---|---|
| Visão geral | Ver indicadores do mês com variação sobre o anterior, gráfico de saldo, rosca por categoria, fluxo de caixa, últimos lançamentos, orçamento, faturas abertas e metas |
| Lançamentos | Lançar receita ou despesa (inclusive parcelada e no cartão), buscar, filtrar, editar, excluir e exportar CSV |
| Orçamento | Definir um limite por categoria e ver o gasto do mês |
| Cartões | Cadastrar cartão (dia de fechamento, vencimento e limite), ver faturas por mês e marcar como paga |
| Metas e dívidas | Guardar dinheiro numa meta; acompanhar dívida em parcelas e pagar a próxima |
| Relatórios | Entradas e saídas dos últimos 6 meses, para onde foi o dinheiro e detalhe por categoria |

O topo tem o seletor de mês, as abas de espaço, o convite de membros e a criação de novos espaços (casal ou família). Em modo Supabase há login e cadastro por e-mail e senha (mínimo de 8 caracteres).

**Fluxo principal**

```mermaid
flowchart LR
    A["Entrar ou usar a demonstração"] --> B["Escolher o espaço"] --> C["Lançar receitas e despesas"] --> D["Orçamento e cartões"] --> E["Visão geral e relatórios"]
    B -. "convite por e-mail" .-> F["Outra pessoa entra no próximo login"]
```

## 4. Regras de negócio

As regras estão em [src/lib.ts](../../fila/finance/src/lib.ts) e testadas em [src/lib.test.ts](../../fila/finance/src/lib.test.ts).

1. **Compra no cartão** entra no orçamento na data da compra, mas só sai do saldo quando a fatura é marcada como paga.
2. **Fechamento:** compra depois do dia de fechamento vai para a fatura do mês seguinte.
3. **Vencimento:** se o dia de vencimento é maior que o de fechamento, vence no mesmo mês da fatura; senão, no mês seguinte.
4. **Saldo** = receitas até a data − despesas sem cartão até a data − pagamentos de fatura até a data.
5. **Receita do mês** não conta a categoria "Saldo inicial".
6. **Guardar dinheiro numa meta** só atualiza a meta; não mexe no saldo.
7. **Pagar parcela de dívida** cria uma despesa e avança o contador de parcelas.
8. **Parcelamento** divide o total em centavos inteiros, com o resto distribuído nas primeiras parcelas.
9. A variação sobre o mês anterior só existe quando o mês anterior teve valor.
10. Uma gravação por vez: o app recusa uma segunda enquanto a primeira não termina, para evitar pagamento em dobro.

## 5. Dados e arquitetura

```mermaid
flowchart TB
    UI["React: App.tsx e pages.tsx"] --> S["store.ts: mesma interface para dois modos"]
    S --> D["Modo demonstração: dados de exemplo no navegador"]
    S --> B[("Supabase: Postgres, auth e RLS")]
    UI --> L["lib.ts: regras de dinheiro, faturas e saldo"]
```

O detalhe (decisões, pastas, fluxos e segurança) está na [ARQUITETURA.md](ARQUITETURA.md). Tabelas ([supabase/schema.sql](../../fila/finance/supabase/schema.sql)): `spaces`, `space_members`, `space_invites`, `cards`, `transactions`, `budgets`, `invoice_payments`, `goals` e `debts`. Quase todas pertencem a um `space_id`, e uma política única permite ler e escrever só a quem é membro do espaço; o convite é restrito ao dono. Categorias de despesa: Moradia, Mercado, Transporte, Saúde, Educação, Lazer, Dívidas e Outros; de receita: Salário, Renda extra, Saldo inicial e Outros.

Testes: [src/lib.test.ts](../../fila/finance/src/lib.test.ts) (regras de dinheiro) e [tests/rls.test.ts](../../fila/finance/tests/rls.test.ts) (permissões, num Postgres local via PGlite). Segundo o CLAUDE.md, `npm test` e `npm run build` passavam na entrega.

## 6. Identidade visual

**Estilo "vidro e verde-água":** um grande painel de vidro (fundo translúcido com blur) sobre um degradê verde-água e azul-claro, com cartões de vidro e destaque teal. As cores estão em [src/styles.css](../../fila/finance/src/styles.css).

![O logo do Finanças](assets/logo.svg)

**Logo:** três barras crescentes brancas num quadrado com o degradê teal do próprio app (`#2FB8A9` para `#0B6F67`, o mesmo do `.logo` do menu). As barras lembram o saldo e os relatórios; o crescimento, a meta. Arquivos: [logo.svg](assets/logo.svg) (ícone), [mark.svg](assets/mark.svg) (só o símbolo) e [banner.svg](assets/banner.svg). O app hoje usa uma moeda no menu e um ícone PWA azul-marinho (`#0B1B5C`); o logo novo é uma proposta, e ainda não foi aplicado ao `public/` nem ao manifesto.

| Token | Valor | Uso |
|---|---|---|
| `--bg1` / `--bg2` | `#DDF1EF` / `#E7EEFB` | Fundo em degradê |
| `--accent` / `--accent-2` | `#0F8F84` / `#0B6F67` | Destaque e item ativo |
| `--soft` | `#CDEBE7` | Fundo do item ativo |
| `--text` / `--muted` | `#10252B` / `#5A6E75` | Texto |
| `--ok` / `--alert` | `#0F8F5B` / `#C4382F` | Receita e alerta |
| `--violet` / `--blue` / `--amber` | `#7A5AF8` / `#3E7BEA` / `#E49B2F` | Indicadores e gráficos |

Tipografia Manrope; cantos de 20 a 28 px.

## 7. Como rodar ou visualizar

Precisa do Node 22 ou mais novo.

```
npm install
npm run dev      # http://localhost:5173
npm test
npm run build
```

Sem configuração, roda em modo demonstração. Para ligar o Supabase: criar o projeto, executar `supabase/schema.sql`, manter a confirmação de e-mail ligada, copiar `.env.example` para `.env` com a URL e a chave pública (anon), nunca a `service_role`, e informar o endereço publicado em Authentication. Detalhes e a publicação (Vercel, Netlify ou Cloudflare Pages) estão no [README.md](../../fila/finance/README.md).

## 8. Roteiro

| Etapa | Entrega | Pronto quando |
|---|---|---|
| 1. Validar o Supabase | Login e convites testados num projeto real | Duas contas compartilham um espaço |
| 2. Publicar | Deploy estático e instalação no celular | O PWA instala e abre |
| 3. Fechar as pontas | Desfazer pagamento; parcela de dívida atômica no banco | Sem gravações soltas |
| 4. Evoluir | Importar extrato, divisão no casal e lembretes | Decidido com o dono |

## 9. Pontos em aberto

- [ ] Testar login e convites num Supabase real e publicar.
- [ ] Desfazer pagamento de fatura ou parcela (editar lançamento já existe).
- [ ] Pagar parcela de dívida faz duas gravações; tornar atômico no banco.
- [ ] Compras parceladas são excluídas uma parcela por vez.
- [ ] Sem internet o app abre, mas com o Supabase não carrega nem grava.
- [ ] Aprovar o logo e aplicá-lo a `public/` e ao manifesto, hoje azul-marinho e fora da paleta teal.
- [ ] Nome definitivo e disponibilidade da marca **(não verificado)**.
- [ ] Mover o código para um repositório próprio, como pede o PADRAO.md, e deixar aqui só a documentação.
- [ ] O CLAUDE.md cita a imagem de referência em `scripts/image-downloader/download/finance_web_ux_ui`, que não conferi.
- [ ] **Duas cópias:** a original fica em `fila/finance/` (ao lado do código) e `projects-docs/finance/` é uma cópia só da documentação para o índice dos projetos. Atualizar as duas juntas.

## 10. Arquivos e fontes

| Arquivo | Conteúdo |
|---|---|
| [ARQUITETURA.md](ARQUITETURA.md) | Camadas, decisões, modelo de dados, fluxos e segurança |
| [README.md](../../fila/finance/README.md) | Como rodar, ligar o banco, publicar, regras de cálculo e limites |
| [CLAUDE.md](../../fila/finance/CLAUDE.md) | Decisões do dono, referências, estado e pontos em aberto |
| [src/](../../fila/finance/src/) | App React: páginas, regras de dinheiro (`lib.ts`), acesso a dados (`store.ts`) e estilos |
| [supabase/schema.sql](../../fila/finance/supabase/schema.sql) | Tabelas, funções e políticas de RLS |
| [tests/](../../fila/finance/tests/) | Teste das permissões no Postgres local |
| [public/](../../fila/finance/public/) | Ícones, manifesto PWA e service worker |
| [assets/](assets/) | Logo, símbolo e banner |
| [design/design-system.html](design/design-system.html) e [design/storybook.html](design/storybook.html) | Design system (cores, fontes, formas) e catálogo de componentes, gerados de [design/design.json](design/design.json) com `node scripts/gtw proto projeto <pasta>` |
