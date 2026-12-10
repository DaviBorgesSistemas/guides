# Finanças (web e celular)

App de finanças pessoais, de casal e de família, em React. Visual "vidro e verde-água".

Tem painel com indicadores e variação sobre o mês anterior, gráfico de saldo, rosca por categoria, fluxo de caixa, lançamentos com busca, filtro, edição e exportação CSV, orçamento, cartões com faturas e parcelas, metas, dívidas e relatórios.

## Rodar no computador
Precisa do Node 22 ou mais novo.

    npm install
    npm run dev      # abre em http://localhost:5173
    npm test         # testa as regras de dinheiro e as permissões do banco

Sem configuração, roda em **modo demonstração**: dados de exemplo, salvos só no navegador.

## Ligar o banco de dados (login e compartilhamento)
1. Crie um projeto em https://supabase.com.
2. No SQL Editor, cole e execute `supabase/schema.sql`.
3. Mantenha a confirmação de e-mail ligada em Authentication (os convites dependem dela).
4. Copie `.env.example` para `.env` e preencha a URL do projeto e a chave pública (anon). Nunca use a chave `service_role` no app.
5. Em Authentication > URL Configuration, informe o endereço do app publicado.
6. Rode `npm run dev` de novo.

## Publicar e instalar no celular
Publique em um serviço de site estático (Vercel, Netlify, Cloudflare Pages), com comando `npm run build`, pasta `dist` e as duas variáveis do `.env`.
No celular, abra o endereço e use "Adicionar à tela de início".

## Como as contas são feitas
- Compra no cartão entra no orçamento na data da compra, mas só sai do saldo quando a fatura é marcada como paga.
- Compra depois do dia de fechamento vai para a fatura seguinte.
- Guardar dinheiro em uma meta só atualiza a meta; não mexe no saldo.
- Pagar parcela de dívida cria uma despesa e avança o contador.

## Limites desta primeira versão
- Não importa extrato nem conecta com bancos.
- Não desfaz pagamento de fatura ou parcela.
- Compras parceladas são excluídas uma parcela por vez.
- Sem internet, o app abre, mas com o Supabase não carrega nem grava dados.
- O modo com Supabase não foi testado contra um projeto real; as permissões foram testadas em um Postgres local.
