# Contexto do projeto

App financeiro web e celular, em português do Brasil. Primeira versão feita para amadurecer a ideia.

## Decisões do dono do projeto
- Público: finanças pessoais e casal/família.
- Funções da primeira versão: orçamento por categoria, cartões e faturas, metas e dívidas, relatórios, além de receitas e despesas.
- Visual: "vidro e verde-água" (painéis translúcidos, teal), baseado na imagem de referência FinEdge em scripts/image-downloader/download/finance_web_ux_ui (mandatória). Cores em `src/styles.css`.
- Pediu o código do app real.

## Sugestão adotada (pode ser revista)
- React + Vite, instalável como PWA, com Supabase. Se for preciso publicar na App Store e no Google Play, considerar React Native com Expo.

## Referências enviadas
- https://www.behance.net/search/projects/app%20financeiro
- https://www.magnific.com/br/fotos-vetores-gratis/design-aplicativo-financeiro
- https://lovable.dev/pt-br/templates/apps/finance
- https://dribbble.com/tags/finance-app

## Estado atual
Veja o `README.md` (como rodar, regras de cálculo e limites). Dinheiro é sempre guardado em centavos. `npm test` e `npm run build` passavam na entrega. O modo Supabase nunca foi testado em um projeto real.

## Pontos em aberto
- Desfazer pagamento de fatura/parcela (editar lançamento já existe).
- Pagar parcela de dívida faz duas gravações separadas; tornar atômico no banco.
- Testar login e convites em um Supabase real, depois publicar.
- Ideias ainda não discutidas a fundo: importar extrato, divisão de despesas no casal, lembretes de vencimento.
