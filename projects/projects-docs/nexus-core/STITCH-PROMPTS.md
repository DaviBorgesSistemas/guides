# Nexus Core — Prompts para Google Stitch

![Nexus Core: portfólio com painel próprio](assets/banner.svg)

Prompts prontos para colar no Google Stitch, extraídos do layout do projeto atual (Visual Reskin Proposal) e da expansão planejada (Nexus Core v2).

**Paleta:** Primary `#1e3a8a` · Primary Light `#3b82f6` · Accent `#f97316` · Secondary `#475569` · Foreground `#0f172a` · Background `#ffffff`
**Tipografia:** Headings em Space Grotesk (500/600/700) · Corpo em Inter (300–700)
**Forma:** radius base 12px · sombras suaves · ícones estilo lucide-react

---

## Parte 1 — Protótipo atual (3 telas)

### 0. Design System

```
Crie um design system chamado "Nexus Core" para um portfólio profissional de desenvolvedor full stack, com o seguinte tema:

CORES
- Primary (azul profundo): #1e3a8a — usado em títulos-chave, ícones, botões primários do painel admin
- Primary Light: #3b82f6 — hover/variações
- Accent (laranja/coral): #f97316 — CTAs principais do site público (botões, bullets, badges de destaque)
- Secondary (slate): #475569
- Foreground (texto principal): #0f172a
- Background: #ffffff
- Border: #e2e8f0
- Destructive: #dc2626
- Escala neutra (cinza azulado): 50 #f8fafc, 100 #f1f5f9, 200 #e2e8f0, 300 #cbd5e1, 400 #94a3b8, 500 #64748b, 600 #475569, 700 #334155, 800 #1e293b, 900 #0f172a

TIPOGRAFIA
- Headings (H1–H4): "Space Grotesk", pesos 500/600/700, tracking levemente negativo (-0.02em) em títulos grandes, line-height 1.1–1.2
- Corpo de texto: "Inter", pesos 300–700, line-height 1.6–1.7
- Escala: H1 Hero 72px bold; H2 Section 48px bold; H3 Card 24px semibold; H4 20px semibold; Body Large 20px; Body 16px; Small 14px medium

FORMA E ESPAÇAMENTO
- Border radius base: 12px (variações: sm 8px, md 10px, lg 12px, xl 16px, full pill)
- Grid de espaçamento em base 8px
- Sombras: Subtle "0 1px 3px rgba(0,0,0,.1)"; Medium "0 10px 25px -5px rgba(0,0,0,.1)"; Large "0 20px 25px -5px rgba(0,0,0,.1)"; Accent (para CTA laranja) "0 10px 25px -5px rgba(249,115,22,.3)"
- Bordas padrão 1px #e2e8f0, hover #cbd5e1 ou #1e3a8a

ÍCONES
- Estilo line/outline, peso fino, no padrão da biblioteca lucide-react, cor padrão #1e3a8a, 20x20 padrão e 24x24 em cards

TOM VISUAL GERAL
- Tema claro, limpo, profissional, tons de azul-marinho + laranja como contraste quente, bastante espaço em branco, sombras suaves, sem gradientes fortes (apenas blobs decorativos muito sutis, opacidade 6–8%).
```

### 1. Portfolio (Landing Page) — rota `/`

```
Gere uma landing page de portfólio profissional (one-page, tema Nexus Core: azul #1e3a8a + laranja #f97316, Space Grotesk nos títulos, Inter no corpo), com as seguintes seções empilhadas verticalmente:

1) HEADER fixo no topo, altura 64px, fundo branco translúcido com blur, borda inferior sutil. Esquerda: nome da pessoa como logo em Space Grotesk bold. Centro (desktop): 5 links âncora — Sobre, Habilidades, Experiência, Projetos, Contato. Direita: seletor de idioma PT/EN com bandeiras, 3 ícones sociais (GitHub, LinkedIn, Email), divisor vertical, ícone de engrenagem (acesso admin). Em mobile, colapsa em menu hambúrguer.

2) HERO em tela cheia, centralizado: dois blobs decorativos desfocados (azul no canto superior direito, laranja no canto inferior esquerdo, opacidade baixa). Badge "Disponível para novos projetos" com ponto verde pulsante. H1 grande em duas linhas (segunda linha em azul). Parágrafo subtítulo. 3 CTAs: botão laranja sólido "Ver projetos" com seta, botão outline "Entre em contato", link "Baixar CV". Abaixo, uma faixa com 3 estatísticas (número grande azul + label cinza), ex: "5+ Anos de experiência", "50+ Projetos concluídos", "20+ Clientes satisfeitos".

3) SKILLS (fundo cinza claro): badge "Habilidades", H2 "Expertise técnica e competências". Grid de 4 cards (4 colunas desktop, 2 tablet, 1 mobile): cada card com ícone 48x48 em fundo cinza claro, título da categoria (Frontend, Backend, DevOps, Soft Skills) e lista de itens com bullet laranja. Hover eleva o card e a borda fica azul.

4) EXPERIÊNCIA (fundo branco): badge "Trajetória", H2 "Experiência profissional". Timeline vertical com linha cinza à esquerda e dots (preenchido azul com glow no item atual). Cards de experiência com ícone de maleta, cargo, empresa em azul, período com badge laranja "Atual" quando aplicável, localização, descrição, lista de conquistas (bullets laranja) e tags de tecnologias. CTA final centralizado: botão azul "Baixar currículo completo".

5) PROJETOS (fundo branco): badge laranja "Portfólio", H2 "Projetos em destaque". Grid 2 colunas (1 em mobile) de cards: imagem no topo (altura 256px) com overlay escuro em hover revelando botões flutuantes (GitHub, ver ao vivo); corpo com título, descrição e chips de tecnologia. Hover eleva o card inteiro com sombra grande.

6) CONTATO (fundo cinza claro), duas colunas: esquerda — badge "Contato", H2 "Vamos trabalhar juntos", parágrafo, e 4 itens de contato (Email, GitHub, LinkedIn, Localização) cada um com ícone em box 48x48; direita — formulário com Nome, Email, Mensagem (textarea) e botão laranja full-width "Enviar mensagem".

7) FOOTER simples: copyright com ano atual à esquerda, 3 links âncora à direita (Sobre, Projetos, Contato).

Use bastante espaço em branco, cantos arredondados de 12px, sombras suaves, e mantenha o contraste alto entre texto e fundo.
```

### 2. Login Administrativo — rota `/admin`

```
Gere uma tela de login administrativo simples (tema Nexus Core: azul #1e3a8a, fundo branco/cinza bem claro), estrutura:

- Header fixo minimalista, mesma altura do header público (64px), contendo apenas um botão "Voltar ao portfólio" com seta para esquerda.
- Conteúdo centralizado vertical e horizontalmente na tela.
- Um card branco central (largura máxima ~400px), cantos bem arredondados (16px), borda sutil, sombra grande e suave, padding generoso (32px).
- No topo do card: ícone quadrado arredondado azul (engrenagem/settings) 56x56px, título "Área Administrativa" (H1, Space Grotesk), subtítulo "Faça login para acessar o painel" (cinza).
- Formulário vertical: campo "Usuário" (input texto), campo "Senha" (input password com ícone de olho para mostrar/ocultar dentro do próprio campo, à direita).
- Espaço para mensagem de erro em vermelho (ex: "Usuário ou senha inválidos."), exibida condicionalmente acima do botão.
- Botão "Entrar" azul, full-width, texto branco, cantos arredondados, com leve efeito de scale ao clicar.
- Texto pequeno e discreto abaixo do card: "Acesso restrito ao administrador do portfólio".

Mantenha a composição minimalista, muito espaço em branco ao redor do card, sem elementos decorativos chamativos.
```

### 3. Painel Administrativo — Shell (sidebar + header) — rota `/admin/dashboard`

```
Gere a estrutura-base (shell) do painel administrativo (CMS interno) no tema Nexus Core (azul #1e3a8a + laranja #f97316 de destaque), layout sidebar + conteúdo, mostrando a aba "Perfil" como estado ativo:

HEADER fixo (64px, fundo branco translúcido com blur): esquerda — título "Painel Administrativo" + badge pill azul pequeno "Admin"; direita — link "Ver portfólio" (ícone de link externo) e botão "Sair" (ícone logout).

SIDEBAR esquerda fixa (largura ~208px, sticky no scroll), com 4 itens de navegação em lista vertical, cada um com ícone + label:
- Perfil (ícone de usuário) — ATIVO nesta tela
- Projetos (ícone de pasta)
- Experiências (ícone de maleta)
- Habilidades (ícone de raio)
O item ativo tem fundo azul sólido, texto branco, cantos arredondados (12px); os inativos são transparentes com texto cinza, hover com fundo cinza muito claro.

ÁREA DE CONTEÚDO à direita da sidebar: barra superior com o título da aba ativa (H1, ex. "Perfil") e um botão "Salvar" (ícone de disquete) alinhado à direita — no estado padrão é azul sólido; ao clicar, muda por alguns segundos para verde com o texto "Salvo!". Esta tela serve de referência de navegação — o conteúdo de cada aba é detalhado nos prompts seguintes.
```

### 4. Aba Perfil

```
Gere a tela "Perfil" do painel administrativo Nexus Core, dentro do shell sidebar (208px) + conteúdo já estabelecido (header com "Painel Administrativo", sidebar com Perfil ativo em azul). Conteúdo da área principal:

- Barra superior: H1 "Perfil" + botão "Salvar" (ícone disquete) à direita.
- Formulário de largura média (max ~640px), campos empilhados verticalmente, cada um com label acima:
  - Nome (input texto)
  - Título profissional (textarea curta, ex: "Desenvolvedor Full Stack")
  - Subtítulo (textarea, frase de destaque)
  - GitHub URL (input texto com ícone GitHub)
  - LinkedIn URL (input texto com ícone LinkedIn)
  - E-mail (input texto com ícone de envelope)
  - Localização (input texto com ícone de pin)
  - Toggle switch "Disponível para novos projetos" (pill azul quando ativo, cinza quando inativo, bolinha branca deslizante)
- Seção "Estatísticas" abaixo, com título H3 e grid de 3 colunas, cada coluna com dois campos empilhados: "Valor" (ex: "5+") e "Label" (ex: "Anos de experiência").

Estilo: cards com fundo branco, borda cinza clara (#e2e8f0), cantos arredondados 12px, inputs com padding confortável e foco em azul (borda + anel suave ao redor). Tipografia Space Grotesk nos títulos, Inter no restante.
```

### 5. Aba Projetos (lista)

```
Gere a tela "Projetos" do painel administrativo Nexus Core, dentro do shell sidebar + conteúdo (sidebar com "Projetos" ativo em azul). Conteúdo da área principal:

- Barra superior: H1 "Projetos" + botão "Salvar" à direita + botão secundário "Novo projeto" (ícone de mais, azul outline) que abriria um modal de criação.
- Lista vertical de cards de projeto (um por item), cada card com:
  - Cabeçalho clicável: miniatura pequena da imagem do projeto (thumbnail 48x48 arredondado), título do projeto, badge com contagem de tecnologias, botão de editar (ícone lápis) e botão de excluir (ícone lixeira, fica vermelho no hover), e uma seta (chevron) para expandir/colapsar detalhes inline.
  - Estado expandido (mostrar ao menos 1 card expandido como exemplo): descrição curta do projeto, chips de tecnologia (fundo cinza claro, texto slate), links de preview para GitHub e "ver ao vivo".
- Ao menos 3 cards de exemplo na lista (ex: "E-commerce Platform", "Dashboard Analytics", "Mobile App Fitness Tracker"), um deles expandido.
- Botão "Adicionar projeto" em estilo tracejado (dashed border azul), full width, no fim da lista.

Estilo: cards brancos, borda cinza clara, cantos arredondados 12px, espaçamento generoso entre cards.
```

### 5m. Modal — Novo/Editar Projeto

```
Gere um modal (dialog centralizado sobre overlay escuro semi-transparente) para criar/editar um projeto do portfólio, no tema Nexus Core:

- Overlay: fundo preto com opacidade ~50%, cobrindo toda a tela.
- Modal: card branco centralizado, largura ~560px, cantos arredondados 16px, sombra grande, padding 32px, com scroll interno se o conteúdo for longo.
- Cabeçalho do modal: título "Novo Projeto" (ou "Editar Projeto"), botão de fechar (X) no canto superior direito.
- Formulário:
  - Título do projeto (input texto)
  - Descrição (textarea, 4 linhas)
  - URL da imagem de capa (input texto) com preview pequeno da imagem ao lado ou abaixo
  - GitHub URL (input texto com ícone)
  - URL ao vivo / demo (input texto com ícone de link externo)
  - Editor de tags de tecnologia: chips removíveis (com "x") já adicionados (ex: "React", "Node.js", "PostgreSQL"), mais um campo "Nova tag" com botão "+" ao lado para adicionar via Enter ou clique.
- Rodapé do modal: botão "Cancelar" (outline cinza) e botão "Salvar projeto" (azul sólido), alinhados à direita.

Estilo consistente com o design system: Space Grotesk no título, Inter no restante, inputs com foco azul + anel suave, chips com fundo cinza claro.
```

### 6. Aba Experiências (lista)

```
Gere a tela "Experiências" do painel administrativo Nexus Core, dentro do shell sidebar + conteúdo (sidebar com "Experiências" ativo em azul). Conteúdo da área principal:

- Barra superior: H1 "Experiências" + botão "Salvar" à direita + botão secundário "Nova experiência" (ícone de mais, azul outline).
- Lista vertical de cards, cada card com cabeçalho clicável mostrando "Cargo @ Empresa", período (ex: "2022 — Atual"), badge laranja "Atual" quando aplicável, botão editar (lápis), botão excluir (lixeira, vermelho no hover) e chevron para expandir/colapsar.
- Estado expandido (mostrar ao menos 1 exemplo): localização com ícone de pin, descrição do cargo, lista de "Principais conquistas" (bullets laranja), lista de tags de "Tecnologias" (chips cinza).
- Ao menos 3 cards de exemplo (cargos diferentes em ordem cronológica decrescente), um expandido.
- Botão "Adicionar experiência" em estilo tracejado (dashed border azul), full width, no fim da lista.

Estilo: cards brancos, borda cinza clara, cantos arredondados 12px.
```

### 6m. Modal — Nova/Editar Experiência

```
Gere um modal (dialog centralizado sobre overlay escuro semi-transparente) para criar/editar uma experiência profissional, no tema Nexus Core:

- Overlay preto ~50% opacidade cobrindo a tela.
- Modal: card branco centralizado, largura ~560px, cantos arredondados 16px, sombra grande, padding 32px, scroll interno se necessário.
- Cabeçalho: título "Nova Experiência" (ou "Editar Experiência"), botão fechar (X) no canto superior direito.
- Formulário em grid de 2 colunas para os campos curtos:
  - Cargo (input texto)
  - Empresa (input texto)
  - Localização (input texto)
  - Período (input texto, ex: "2022 — Atual")
  - Toggle switch "Emprego atual" (largura total, abaixo do grid)
  - Descrição (textarea, 3 linhas, largura total)
  - Lista editável "Principais conquistas": itens existentes com botão de remover (x) ao lado, mais um campo de texto + botão "Adicionar" para novo item
  - Lista editável "Tecnologias": chips removíveis + campo "Nova tecnologia" com botão "+"
- Rodapé: botão "Cancelar" (outline cinza) e botão "Salvar experiência" (azul sólido), alinhados à direita.

Estilo consistente: Space Grotesk no título, Inter no restante, inputs com foco azul + anel suave.
```

### 7. Aba Habilidades (categorias)

```
Gere a tela "Habilidades" do painel administrativo Nexus Core, dentro do shell sidebar + conteúdo (sidebar com "Habilidades" ativo em azul). Conteúdo da área principal:

- Barra superior: H1 "Habilidades" + botão "Salvar" à direita + botão secundário "Nova categoria" (ícone de mais, azul outline).
- Grid ou lista de cards de categoria (não colapsáveis), cada card com:
  - Input de título da categoria no topo (ex: "Frontend", "Backend", "DevOps", "Soft Skills"), editável inline
  - Botão de excluir categoria (ícone lixeira) no canto do card
  - Lista de chips de habilidades removíveis (com "x"), ex: "React", "TypeScript", "Tailwind CSS"
  - Campo "Nova habilidade" com botão "+" para adicionar um novo chip
- Mostrar ao menos 3 cards de categoria de exemplo lado a lado ou empilhados.
- Botão "Adicionar categoria" em estilo tracejado (dashed border azul), full width, ao final.

Estilo: cards brancos, borda cinza clara, cantos arredondados 12px, chips com fundo cinza claro (#f1f5f9) e texto slate (#334155).
```

### 7m. Modal — Nova Categoria de Habilidade

```
Gere um modal (dialog centralizado sobre overlay escuro semi-transparente) para criar uma nova categoria de habilidades, no tema Nexus Core:

- Overlay preto ~50% opacidade cobrindo a tela.
- Modal: card branco centralizado, largura ~440px (mais compacto que os outros modais, formulário simples), cantos arredondados 16px, sombra grande, padding 32px.
- Cabeçalho: título "Nova Categoria de Habilidades", botão fechar (X) no canto superior direito.
- Formulário:
  - Nome da categoria (input texto, ex: "Frontend")
  - Ícone da categoria: seletor simples com 4-6 opções de ícone em grid (ex: Code, Terminal, Rocket, Zap, Layers, Database), cada opção como botão quadrado que fica com fundo azul claro quando selecionado
  - Editor de habilidades iniciais: campo de texto + botão "Adicionar" para ir populando uma lista de chips removíveis abaixo (pode começar vazio, com texto auxiliar "Nenhuma habilidade adicionada ainda")
- Rodapé: botão "Cancelar" (outline cinza) e botão "Criar categoria" (azul sólido), alinhados à direita.

Estilo consistente: Space Grotesk no título, Inter no restante, inputs com foco azul + anel suave.
```

---

## Parte 2 — Expansão Nexus Core v2 (18 telas novas)

Organizadas em 4 fases: **A) Autenticação real → B) Multi-tenant/SaaS → C) Admin robusto → D) Público/social.**

### Fase A — Autenticação real

> Hoje o login é usuário/senha fixo salvo no navegador. Esta fase cobre o fluxo completo de conta real.

#### A1. Cadastro (Sign up)

```
Gere uma tela de cadastro (sign up) para o Nexus Core, no mesmo estilo da tela de Login já existente (header minimalista com "Voltar", card branco centralizado ~420px, cantos arredondados 16px, sombra grande):

- Ícone quadrado arredondado azul no topo do card (ícone de usuário/pessoa+), título "Criar sua conta" (H1, Space Grotesk), subtítulo "Comece a construir seu portfólio em minutos".
- Formulário vertical: Nome completo (input), E-mail (input com ícone de envelope), Senha (input password com toggle de visibilidade e um indicador de força da senha abaixo — barra colorida fraca/média/forte), Confirmar senha (input password).
- Checkbox "Concordo com os Termos de Uso e Política de Privacidade" (com links sublinhados em azul).
- Botão "Criar conta" azul, full-width, com estado de loading ("Criando conta...").
- Divisor "ou" e um botão secundário outline "Continuar com Google" (com ícone do Google).
- Rodapé do card: "Já tem uma conta? Entrar" (link em azul) apontando para o login.

Estilo consistente: Space Grotesk nos títulos, Inter no resto, inputs com foco azul + anel suave, mesma paleta azul #1e3a8a / laranja #f97316.
```

#### A2. Esqueci minha senha

```
Gere a tela "Esqueci minha senha" do Nexus Core, mesmo padrão visual do login (card branco centralizado ~400px):

- Ícone circular azul no topo (cadeado ou envelope), título "Recuperar senha" (H1), subtítulo "Informe seu e-mail e enviaremos um link para redefinir sua senha".
- Campo único: E-mail (input com ícone de envelope).
- Botão "Enviar link de recuperação" azul, full-width, com estado de loading.
- Estado de sucesso (mostrar como variante ou estado alternativo dentro do mesmo card): ícone de check verde, mensagem "Link enviado! Verifique sua caixa de entrada.", e um botão secundário outline "Reenviar e-mail".
- Rodapé: link "Voltar para o login" com seta para esquerda, em azul.

Estilo minimalista, muito espaço em branco, mesma tipografia (Space Grotesk / Inter) e paleta do design system Nexus Core.
```

#### A3. Redefinir senha

```
Gere a tela "Redefinir senha" do Nexus Core (acessada por link de e-mail), mesmo padrão de card centralizado:

- Ícone circular azul no topo (cadeado aberto), título "Criar nova senha" (H1), subtítulo "Escolha uma senha forte para proteger sua conta".
- Formulário: Nova senha (input password com toggle de visibilidade + indicador de força), Confirmar nova senha (input password).
- Lista de requisitos de senha abaixo dos campos, cada item com ícone de check (cinza se não atendido, verde se atendido): "Mínimo de 8 caracteres", "Uma letra maiúscula", "Um número", "Um caractere especial".
- Botão "Redefinir senha" azul, full-width, desabilitado até os requisitos serem atendidos (mostrar estado desabilitado em cinza claro).
- Estado de erro alternativo: mensagem "Este link expirou ou é inválido." com botão "Solicitar novo link".

Mesma tipografia e paleta do Nexus Core, minimalista.
```

#### A4. Verificação de e-mail

```
Gere a tela "Verifique seu e-mail" do Nexus Core, card centralizado (~420px):

- Ilustração/ícone grande centralizado (envelope com um selo de check, em azul e laranja, estilo simples/flat).
- Título "Verifique seu e-mail" (H1), parágrafo "Enviamos um link de confirmação para **davi@exemplo.com**. Clique no link para ativar sua conta." (o e-mail em destaque/bold).
- Botão outline azul "Reenviar e-mail" com um contador discreto abaixo ("Você pode reenviar em 00:45", desabilitando o botão durante a contagem).
- Link secundário pequeno "Errou o e-mail? Editar" em cinza, sublinhado no hover.
- Rodapé: link "Voltar para o login".

Estilo minimalista e acolhedor, mesma paleta e tipografia Nexus Core.
```

#### A5. Conta e segurança

```
Gere a tela "Conta e Segurança" dentro do painel administrativo Nexus Core, reaproveitando o shell existente (header + sidebar). Adicione um novo item à sidebar: "Conta" (ícone de escudo/shield), abaixo de "Habilidades".

Conteúdo da área principal, dividido em seções empilhadas com título H3 cada:

1) "Informações da conta": avatar circular com botão "Alterar foto" sobreposto, campos Nome e E-mail (com badge "Verificado" verde ao lado do e-mail).

2) "Alterar senha": campos Senha atual, Nova senha, Confirmar nova senha, botão "Atualizar senha" (azul).

3) "Autenticação em dois fatores (2FA)": card com toggle switch "Ativar 2FA via aplicativo autenticador", texto explicativo abaixo, e quando ativado mostrar um badge verde "Ativado".

4) "Sessões ativas": lista de cards, cada um representando um dispositivo/sessão (ícone de dispositivo — desktop ou celular —, nome do navegador/SO, localização aproximada, "Ativo agora" ou última atividade), com botão "Encerrar sessão" (vermelho, outline) em cada item exceto a sessão atual (que tem badge azul "Este dispositivo").

5) "Zona de perigo": card com borda vermelha clara, título "Excluir conta", texto de aviso, botão "Excluir minha conta" (vermelho sólido).

Estilo: cards brancos com borda cinza clara, cantos arredondados 12px, espaçamento generoso entre seções, mesma tipografia/paleta Nexus Core.
```

### Fase B — Multi-tenant / SaaS

> Cada usuário passa a poder criar seu próprio portfólio dentro do Nexus Core, escolher um plano e, opcionalmente, colaborar em equipe.

#### B1. Onboarding

```
Gere uma tela de onboarding em formato wizard (assistente por etapas) para criar um novo portfólio no Nexus Core, logo após o cadastro:

- Topo: barra de progresso com 3 passos ("Sobre você" → "Escolha seu endereço" → "Escolha um template"), passo atual destacado em azul, passos futuros em cinza claro, passos concluídos com check verde.
- Card central largo (~640px):
  - Passo 1 "Sobre você": campos Nome, Profissão/título, foto de perfil (upload circular com ícone de câmera sobreposto).
  - Passo 2 "Escolha seu endereço" (mostrar como estado ativo principal): campo de texto para o slug do portfólio com preview ao vivo abaixo mostrando a URL completa (ex: "nexuscore.app/**davi-borges**", a parte digitada em azul), com um indicador de disponibilidade (ícone de check verde "Disponível!" ou X vermelho "Já em uso").
  - Passo 3 "Escolha um template" (mostrar como miniatura ao fundo/preview): grid de 3 cards de template com thumbnail de preview, nome do template (ex: "Clássico", "Minimalista", "Criativo") e um radio de seleção, o selecionado com borda azul e check.
- Rodapé fixo: botão "Voltar" (outline, à esquerda) e botão "Continuar" / "Criar meu portfólio" (azul sólido, à direita).

Estilo: fundo levemente colorido ou com blobs decorativos sutis (como no hero da landing), card branco com sombra grande, tipografia Space Grotesk/Inter.
```

#### B2. Planos e preços

```
Gere uma página de planos e preços para o Nexus Core, tema claro consistente com a landing page pública:

- Header centralizado: badge "Planos", H2 "Escolha o plano ideal para o seu portfólio", subtítulo, e um toggle "Mensal / Anual" (pill com destaque laranja no lado selecionado, mostrando "Economize 20%" no modo anual).
- Grid de 3 cards de plano lado a lado (empilhados em mobile):
  1) "Grátis": preço "R$0", lista de features com ícone de check cinza (ex: "1 portfólio", "Template básico", "Analytics simples"), botão outline "Começar grátis".
  2) "Pro" (destacado como "Mais popular" — badge laranja no topo do card, borda azul mais grossa, leve elevação/sombra maior que os outros): preço "R$29/mês", lista maior de features com check azul, botão azul sólido "Assinar Pro".
  3) "Business": preço "R$79/mês", features adicionais (equipe, domínio customizado, suporte prioritário), botão outline "Assinar Business".
- Seção de FAQ abaixo (accordion simples com 4 perguntas comuns sobre cobrança/cancelamento).

Estilo: mesma paleta e tipografia Nexus Core, muito espaço em branco, cards com cantos arredondados 12-16px.
```

#### B3. Meus Portfólios

```
Gere a tela "Meus Portfólios" do Nexus Core — acessível a partir de um seletor no header do painel administrativo (dropdown com o nome do portfólio atual + seta, que leva a esta tela "Ver todos"):

- Topo: H1 "Meus portfólios", botão azul "Criar novo portfólio" (ícone de mais) alinhado à direita.
- Grid de cards (2-3 colunas), um por portfólio: thumbnail/preview no topo (screenshot simulado da home do portfólio), nome do portfólio, slug/URL abaixo em cinza (ex: "nexuscore.app/davi-borges"), badge de status ("Publicado" verde ou "Rascunho" cinza), e um menu de três pontinhos no canto (ações: Editar, Configurações, Excluir).
- Cada card, ao passar o mouse, eleva levemente e mostra um botão "Abrir painel" sobreposto.
- Card adicional ao final do grid, em estilo tracejado, com ícone de "+" grande e texto "Criar novo portfólio" — mesmo efeito de clique dos outros cards.

Estilo: cards brancos com borda cinza clara, cantos arredondados 12px, sombra sutil, grid responsivo.
```

#### B4. Equipe / colaboradores

```
Gere a tela "Equipe" dentro do painel administrativo Nexus Core (novo item de sidebar "Equipe", ícone de pessoas em grupo), reaproveitando o shell existente:

- Barra superior: H1 "Equipe" + botão azul "Convidar pessoa" (ícone de mais) à direita.
- Tabela ou lista de membros, colunas: Avatar + Nome, E-mail, Papel (badge: "Proprietário" azul, "Editor" cinza, "Visualizador" cinza claro) com um dropdown para alterar o papel (exceto o proprietário), Status ("Ativo" verde ou "Convite pendente" laranja), e um menu de ações (remover membro / reenviar convite).
- Estado vazio de exemplo não necessário — mostrar 4-5 linhas de exemplo, incluindo ao menos um "Convite pendente".
- Modal (mostrar como overlay sobre a tela) "Convidar pessoa": campo de e-mail, seletor de papel (Editor/Visualizador), botão "Enviar convite" azul e "Cancelar" outline.

Estilo: tabela com linhas zebradas sutis ou divisores finos, cantos arredondados 12px no container, tipografia Nexus Core.
```

### Fase C — Admin mais robusto

> Analytics de verdade, um blog editorial, prova social via depoimentos, upload real de mídia e configurações de domínio/SEO.

#### C1. Analytics

```
Gere a tela "Analytics" dentro do painel administrativo Nexus Core (novo item de sidebar "Analytics", ícone de gráfico de barras), reaproveitando o shell existente:

- Barra superior: H1 "Analytics" + seletor de período (dropdown "Últimos 7 dias / 30 dias / 90 dias") alinhado à direita.
- Linha de 4 cards de estatística (KPI tiles) lado a lado: "Visitas totais" (número grande + variação percentual com seta verde para cima ou vermelha para baixo), "Visitantes únicos", "Cliques em projetos", "Taxa de conversão do formulário de contato" — cada card com um ícone pequeno no canto e a cor da variação (verde/vermelho).
- Gráfico de linha grande (largura total) mostrando visitas ao longo do tempo, linha azul com preenchimento em gradiente azul bem sutil, grid de fundo discreto, tooltip ao passar o mouse.
- Duas colunas abaixo:
  - Esquerda — "Páginas mais visitadas": lista com nome da seção (ex: "Projetos", "Sobre", "Contato") e barra horizontal proporcional ao número de visitas.
  - Direita — "Origem do tráfego": gráfico de rosca (donut chart) com legendas coloridas (Direto, Busca orgânica, Redes sociais, Referência).

Estilo: cards brancos com borda cinza clara, cantos arredondados 12px, cores de gráfico usando a paleta Nexus Core (azul primário, laranja de destaque, e tons neutros de apoio), tipografia tabular para os números.
```

#### C2. Blog — gestão (lista de posts)

```
Gere a tela "Blog" dentro do painel administrativo Nexus Core (novo item de sidebar "Blog", ícone de documento/texto), reaproveitando o shell existente:

- Barra superior: H1 "Blog" + botão azul "Novo artigo" (ícone de mais) à direita.
- Barra de filtros: busca por título (input com ícone de lupa), dropdown de status (Todos / Publicado / Rascunho).
- Tabela de artigos, colunas: thumbnail pequena, Título + trecho da descrição, Status (badge "Publicado" verde ou "Rascunho" cinza), Data de publicação, Visualizações (número), e menu de ações (Editar, Duplicar, Excluir).
- Mostrar 5 linhas de exemplo com títulos plausíveis de artigos técnicos (ex: "Como estruturei este portfólio com React e Tailwind", "5 lições que aprendi migrando para TypeScript").

Estilo: tabela com divisores finos, cantos arredondados 12px no container, tipografia Nexus Core.
```

#### C2m. Editor de post

```
Gere a tela "Editor de artigo" do Blog do Nexus Core, layout de duas colunas dentro da área de conteúdo do admin (sem sidebar de navegação do blog, só o shell principal):

- Barra superior: botão "Voltar" (seta esquerda) + campo de título editável em destaque (grande, estilo H1, placeholder "Título do artigo"), e à direita dois botões: "Salvar rascunho" (outline) e "Publicar" (azul sólido).
- Coluna principal (esquerda, mais larga): editor de texto rico simulado — barra de ferramentas com ícones (negrito, itálico, link, lista, citação, imagem, código) e uma área de conteúdo abaixo com texto de exemplo já formatado (parágrafos, um subtítulo, uma lista).
- Coluna lateral (direita, estreita, ~280px): card "Publicação" com campo de Slug/URL, seletor de categoria, campo de tags (chips removíveis); card "Imagem de capa" com upload/preview de imagem; card "SEO" com campos Meta título e Meta descrição (com contador de caracteres).

Estilo: fundo branco, divisores sutis entre as colunas, cantos arredondados 12px nos cards laterais, tipografia Nexus Core (o editor de texto pode usar Inter para o corpo simulado).
```

#### C3. Depoimentos — gestão

```
Gere a tela "Depoimentos" dentro do painel administrativo Nexus Core (novo item de sidebar "Depoimentos", ícone de aspas/citação), reaproveitando o shell existente:

- Barra superior: H1 "Depoimentos" + botão azul "Novo depoimento" à direita.
- Grid de cards (2 colunas), cada um com: avatar circular do autor, nome e cargo/empresa do autor, estrelas de avaliação (1-5, preenchidas em laranja), trecho do depoimento (texto entre aspas), badge "Publicado" ou "Oculto" no canto, e menu de ações (Editar, Ocultar/Mostrar, Excluir).
- Mostrar 4 cards de exemplo com depoimentos plausíveis de clientes sobre projetos de desenvolvimento.

Estilo: cards brancos com borda cinza clara, cantos arredondados 12px, tipografia Nexus Core.
```

#### C3m. Modal — novo depoimento

```
Gere um modal (dialog centralizado sobre overlay escuro ~50%) para adicionar/editar um depoimento no Nexus Core:

- Modal branco centralizado, largura ~480px, cantos arredondados 16px, sombra grande, padding 32px.
- Cabeçalho: título "Novo Depoimento", botão fechar (X).
- Formulário: Nome do autor (input), Cargo/Empresa (input), Foto do autor (upload circular pequeno com preview), seletor de estrelas (1 a 5, clicável, preenchendo em laranja), Depoimento (textarea, 4 linhas), toggle switch "Publicar imediatamente".
- Rodapé: botão "Cancelar" (outline) e "Salvar depoimento" (azul sólido).

Estilo consistente Nexus Core: Space Grotesk no título, Inter no resto, inputs com foco azul.
```

#### C4. Biblioteca de mídia

```
Gere a tela "Biblioteca de Mídia" dentro do painel administrativo Nexus Core (novo item de sidebar "Mídia", ícone de imagem), reaproveitando o shell existente:

- Barra superior: H1 "Biblioteca de mídia" + indicador de uso de armazenamento (ex: "240 MB de 1 GB usados", com uma barra de progresso fina azul) + botão azul "Enviar arquivo" à direita.
- Área de drop zone tracejada no topo do grid: ícone de upload, texto "Arraste arquivos aqui ou clique para selecionar".
- Grid de arquivos (thumbnails quadradas, 4-6 colunas): cada item mostra a miniatura da imagem (ou ícone de arquivo genérico para não-imagens), nome do arquivo truncado abaixo, tamanho do arquivo em cinza pequeno, e ao passar o mouse um overlay escuro com ícones de ação (copiar link, baixar, excluir).
- Barra de filtro no topo do grid: busca por nome (input com lupa) e dropdown "Todos / Imagens / Documentos".

Estilo: fundo branco, thumbnails com cantos arredondados 10px e borda cinza clara, tipografia Nexus Core.
```

#### C5. Configurações do site

```
Gere a tela "Configurações do site" dentro do painel administrativo Nexus Core (novo item de sidebar "Configurações", ícone de engrenagem), reaproveitando o shell existente. Use navegação secundária em abas horizontais no topo do conteúdo: "Geral", "Domínio", "SEO", "Integrações" (aba "Domínio" ativa por padrão).

Conteúdo da aba "Domínio" (mostrar como principal):
- Card "Domínio padrão": mostra a URL atual (ex: "nexuscore.app/davi-borges") com botão "Copiar link" e botão outline "Alterar slug".
- Card "Domínio customizado" (feature de plano pago, mostrar um badge laranja "Pro"): campo para inserir domínio próprio (ex: "www.seudominio.com"), botão "Verificar", e abaixo instruções passo a passo para configurar os registros DNS (uma tabela simples com colunas Tipo, Nome, Valor — exibindo registros CNAME/A de exemplo), com um status "Aguardando verificação" (badge laranja) ou "Conectado" (badge verde).

Deixar as abas "Geral", "SEO" e "Integrações" apenas como abas navegáveis (não precisa detalhar o conteúdo delas nesta tela).

Estilo: cards brancos com borda cinza clara, cantos arredondados 12px, tabela de DNS com fonte monoespaçada para os valores, tipografia Nexus Core.
```

### Fase D — Público / social

> Blog navegável, páginas de case study por projeto, prova social e uma forma de encontrar projetos por tecnologia.

#### D1. Blog público (lista)

```
Gere a página pública "Blog" do portfólio Nexus Core, reaproveitando o header e footer do site público já existentes:

- Topo da página (abaixo do header): badge "Blog", H1 "Ideias, aprendizados e bastidores dos meus projetos", parágrafo introdutório curto.
- Barra de filtro por categoria: pills horizontais (ex: "Todos", "Frontend", "Backend", "Carreira"), a selecionada em azul sólido, as demais outline cinza.
- Grid de cards de post (2 colunas desktop, 1 mobile): imagem de capa no topo (altura ~180px), categoria em badge pequeno sobre a imagem, título do post (H3), trecho/resumo, e rodapé do card com data de publicação e tempo estimado de leitura (ex: "12 mai 2026 · 6 min de leitura").
- Paginação simples no final (números de página + setas anterior/próximo).

Estilo: mesma paleta e tipografia da landing page Nexus Core (azul + laranja, Space Grotesk/Inter), cards com hover elevando levemente.
```

#### D2. Post individual

```
Gere a página pública de um artigo de blog individual do Nexus Core, reaproveitando header e footer do site público:

- Cabeçalho do artigo: link "Voltar ao blog" com seta, badge de categoria, H1 do título do artigo (grande, Space Grotesk), linha com avatar do autor + nome + data de publicação + tempo de leitura.
- Imagem de capa grande, largura total do container de conteúdo, cantos arredondados.
- Corpo do artigo em coluna de leitura confortável (largura máxima ~680px, centralizada): parágrafos de texto (Inter, line-height generoso), um subtítulo H2 no meio do texto, uma citação em destaque (blockquote com borda esquerda laranja), e uma lista com bullets.
- Barra lateral flutuante de compartilhamento (ícones verticais de LinkedIn, Twitter/X, copiar link) fixa à esquerda do texto em desktop.
- Seção final "Artigos relacionados": 3 cards pequenos de outros posts (mesmo estilo do grid da lista de blog, mas compacto).

Estilo: tipografia de leitura confortável, mesma paleta Nexus Core, bastante espaço em branco.
```

#### D3. Case study de projeto

```
Gere a página pública "Case Study" de um projeto individual do portfólio Nexus Core (acessada ao clicar em um card de projeto na home), reaproveitando header e footer:

- Cabeçalho: link "Voltar aos projetos" com seta, H1 com o nome do projeto, subtítulo curto descrevendo o projeto, linha de chips de tecnologia usadas, e dois botões: "Ver ao vivo" (laranja sólido, ícone de link externo) e "Ver código" (outline, ícone GitHub).
- Imagem/mockup de capa grande em destaque, cantos arredondados, sombra suave.
- Seção "Visão geral" em duas colunas: esquerda — texto descritivo do problema/contexto e da solução; direita — card com uma "ficha técnica" (Cliente, Duração, Papel/função, Stack) em formato de lista label/valor.
- Seção "Galeria": grid de 2-3 imagens adicionais do projeto (mockups/screenshots), cantos arredondados.
- Seção "Resultados": 3 KPI tiles lado a lado com números de impacto (ex: "+40% conversão", "-2s tempo de carregamento", "10k+ usuários ativos"), número grande em azul + label abaixo.
- CTA final: card com fundo levemente colorido, "Gostou do que viu? Vamos construir algo juntos.", botão laranja "Entrar em contato".

Estilo: mesma paleta e tipografia Nexus Core, layout editorial com boa hierarquia visual.
```

#### D4. Busca e filtro de projetos

```
Gere uma página pública "Todos os projetos" do Nexus Core (versão expandida da seção de projetos da home, com busca e filtro), reaproveitando header e footer:

- Topo: H1 "Projetos", campo de busca grande (input com ícone de lupa, placeholder "Buscar por nome ou tecnologia...").
- Barra de filtros abaixo da busca: pills de tecnologia clicáveis (ex: "React", "Node.js", "TypeScript", "Python", "Docker" — múltipla seleção, selecionadas em azul sólido com um "x" para remover, as demais em outline cinza), e um contador "12 projetos encontrados" alinhado à direita.
- Grid de cards de projeto (2 colunas desktop, 1 mobile) — mesmo estilo dos cards já existentes na home (imagem topo com overlay em hover, título, descrição, chips de tecnologia).
- Estado vazio (mostrar como variante): ilustração simples, texto "Nenhum projeto encontrado com esses filtros.", botão outline "Limpar filtros".

Estilo: mesma paleta e tipografia Nexus Core, pills de filtro com transição suave ao selecionar/desselecionar.
```

---

**Ordem sugerida de implementação:** Design System → Portfolio → Login → Dashboard Shell → abas do dashboard → Fase A (auth real) → Fase B (multi-tenant) → Fase C (admin robusto) → Fase D (público/social).
