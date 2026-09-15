# Prompts de Regeneração das Telas — Kern (Google Stitch)

> Reconstituídos a partir do export local em `C:\Users\DaviCezárioBorges\Downloads\sss\stitch_login_central_de_documenta_es\` (sem acesso ao projeto original do Stitch). Cada prompt abaixo é autônomo — pode ser colado direto no Stitch para regenerar aquela tela individualmente, mantendo fidelidade ao design original.
>
> **Design system global** (repita/reforce em qualquer prompt que precisar de ajuste fino): Material Design 3, cor primária `#002045`, primary-container `#1A365D`, secondary-container `#D5E2E9`, error `#BA1A1A`, error-container `#FFDAD6`, fundo `#F7FAFC`, fonte **Inter** (400/500/700), ícones **Material Symbols Outlined**, cantos suaves (padrão 0.25rem, cards/botões 0.25–0.5rem), grid de espaçamento em base 8px, estilo "Minimalismo Corporativo" — sóbrio, sem gradientes, bordas finas em vez de sombras pesadas.
>
> **Ordem recomendada de geração:** 1 (Login) → 2 (Dashboard Admin) → depois as demais na ordem em que aparecem aqui, já que telas seguintes reaproveitam a sidebar/topbar geradas nas primeiras. No Stitch, ao gerar a 2ª tela em diante, use a opção de manter consistência com telas já criadas no mesmo projeto sempre que disponível.

---

## 1. Login

```
Crie a tela de Login de um sistema B2B chamado "Central de Documentações" (produto interno: Kern).

Estilo: Material Design 3, minimalista, corporativo, sóbrio. Fonte Inter. Cor primária #002045 (azul-marinho escuro), fundo #F7FAFC. Cantos arredondados suaves (rounded-lg/xl), sem gradientes, ícones Material Symbols Outlined.

Layout: tela centralizada (max-width 440px), sem sidebar.
- Cabeçalho: ícone "description" dentro de um quadrado 48x48 azul-marinho (#002045) com cantos arredondados; título "Central de Documentações" (headline, bold, cor primária); subtítulo "Acesse os documentos oficiais dos seus projetos com segurança." (texto cinza-azulado, centralizado, largura máxima ~320px).
- Card de login (fundo branco, borda sutil cinza-claro, padding generoso, sombra leve):
  - Campo "E-mail" com ícone "mail" à esquerda, placeholder "exemplo@empresa.com.br"
  - Campo "Senha" com ícone "lock" à esquerda, placeholder em bullets, e um ícone "visibility" à direita para alternar mostrar/ocultar senha; link "Esqueci minha senha" alinhado à direita, acima do campo
  - Botão primário "Entrar" (fundo azul-marinho, texto branco, largura total, ícone seta para frente "arrow_forward" à direita)
- Rodapé abaixo do card: "Não possui acesso? Contate o administrador" (link em azul-marinho no texto "Contate o administrador")

Sem imagem de fundo, sem ilustração — o foco é a tipografia e a identidade minimalista.
```

---

## 2. Dashboard do Administrador

```
Crie a tela de Dashboard administrativo de um sistema B2B chamado "Central de Documentações" (produto: Kern), voltada ao perfil Administrador/Equipe Interna.

Estilo: Material Design 3 corporativo e sóbrio. Fonte Inter, ícones Material Symbols Outlined. Cor primária #002045, primary-container #1A365D, secondary-container #D5E2E9, fundo #F7FAFC, cards brancos com borda fina cinza-clara, sem sombras pesadas.

Layout: sidebar fixa à esquerda (280px) + topbar + conteúdo principal.

SIDEBAR (fundo branco, borda direita fina):
- Topo: ícone "admin_panel_settings" em quadrado azul-marinho arredondado + título "Admin Portal" (bold) + subtítulo "Gestão Técnica" (cinza, menor)
- Menu vertical, nesta ordem exata, cada item com ícone Material Symbols à esquerda:
  1. dashboard — Dashboard (ITEM ATIVO: fundo azul-claro secondary-container, texto em negrito)
  2. business — Clientes
  3. folder_shared — Projetos
  4. description — Documentações
  5. fact_check — Aprovações
  6. group — Usuários
  7. history_edu — Auditoria
  8. settings — Configurações
- Rodapé da sidebar, separado por linha divisória: logout — Sair

TOPBAR (altura ~80px, fundo branco, borda inferior fina):
- Título "Central de Documentações" à esquerda
- Campo de busca em formato pill no centro, placeholder "Pesquisar...", ícone de lupa
- À direita: ícone de notificações (com indicador vermelho de alerta), ícone de ajuda, avatar circular + "Admin User" / "Perfil"

CONTEÚDO PRINCIPAL:
- Cabeçalho: título "Dashboard Administrativo" (grande, cor primária) + subtítulo "Visão geral do sistema e métricas de desempenho." + botão primário "Nova documentação" (ícone "add") alinhado à direita
- 4 cards de KPI lado a lado (grid 4 colunas):
  1. ícone "people" — selo "+2 novos" — label "Total de clientes" — número grande "42"
  2. ícone "account_tree" — selo "Em andamento" — label "Projetos ativos" — número "128"
  3. ícone "file_present" — selo "Últimos 30 dias" — label "Documentos publicados" — número "1.2k"
  4. ícone "pending_actions" (fundo vermelho claro, borda esquerda vermelha grossa) — selo "Atenção" em vermelho negrito — label "Pendentes de aceite" — número "15"
- Duas colunas abaixo dos KPIs:
  - Coluna maior (2/3): tabela "Aprovações Pendentes" (com link "Ver todas" no canto), colunas: Documento (nome + tipo/tamanho, ex: "PDF • 2.4MB"), Cliente, Data, Status (badge colorido: "Análise" em azul-claro, "Urgente" em vermelho-claro), Ação (ícone de olho). 3 linhas de exemplo com nomes de documentos técnicos e clientes fictícios como "TechCorp S.A.", "Global Inova", "BuildSmart Ltd."
  - Coluna menor (1/3): painel "Atividade Recente" — timeline vertical com linha conectora e 4 eventos, cada um com ícone colorido, título em negrito, descrição e tempo relativo ("Há 10 minutos", "Há 2 horas" etc.): upload de arquivo, aprovação concluída, novo usuário registrado, erro de sincronização com FTP (este último com ícone de alerta vermelho)

Adicione uma barra de navegação inferior simplificada visível apenas em mobile, com 4 ícones: Dashboard, Docs, Aprovações, Ajustes.
```

---

## 3. Gerenciamento de Documentações

```
Crie a tela de listagem e gestão de documentos de um sistema B2B "Central de Documentações" (Kern), perfil Administrador/Equipe Interna.

Mesma sidebar do Dashboard Administrativo (280px, itens: Dashboard, Clientes, Projetos, Documentações [ATIVO], Aprovações, Usuários, Auditoria, Configurações, Sair), mesma topbar (busca "Buscar documento", notificações, ajuda, avatar+Perfil). Estilo Material Design 3 corporativo, cor primária #002045, fonte Inter, ícones Material Symbols Outlined.

CONTEÚDO:
- Cabeçalho: título "Documentações" + subtítulo "Gerencie e acompanhe todos os artefatos técnicos da plataforma." + botão primário "Nova documentação" (ícone "add") à direita
- Painel de filtros em card (grid de 5 campos lado a lado):
  1. Cliente (dropdown: Todos os clientes / Logística Express / Banco Horizonte / Tech Nova)
  2. Projeto (dropdown: Todos os projetos / Expansão Malha Norte / API de Pagamentos / Cloud Infrastructure)
  3. Tipo de documento (dropdown: Todos os tipos / Arquitetura / Requisito / Manual / Contrato)
  4. Status (dropdown: Todos os status / Rascunho / Em revisão / Publicado / Pendente / Aprovado / Arquivado)
  5. Data de publicação (campo de data)
- Tabela principal com colunas: Título (com ícone de arquivo variando por tipo), Cliente/Projeto, Tipo, Versão, Status (badge colorido — verde para Publicado, azul para Em revisão, laranja para Pendente, cinza para Rascunho), Publicado em, Responsável (avatar + nome), Ações (ícones que aparecem no hover: visualizar, editar, nova versão, arquivar em vermelho)
- 4 linhas de exemplo cobrindo os 4 status diferentes, com nomes técnicos como "Arquitetura de Sistemas v2.0", "Plano de Backup e Disaster Recovery", "SLA de Atendimento Corporativo", "Mapeamento de Processos RH", vinculados a clientes fictícios (Logística Express, Banco Horizonte, Tech Nova, Interno)
- Rodapé de paginação: "Exibindo 1 a 4 de 42 documentos" + números de página

Adicione um efeito sutil de fundo decorativo (pontos/partículas azul-marinho muito translúcidos, quase imperceptível) atrás do conteúdo principal.
```

---

## 4. Nova Documentação (formulário)

```
Crie a tela de formulário "Nova Documentação" de um sistema B2B "Central de Documentações" (Kern), perfil Administrador/Equipe Interna.

Mesma sidebar (item ativo "Documentações") e topbar do restante do Admin Portal. Breadcrumb "Documentações > Nova documentação" acima do título "Nova documentação" + descrição "Preencha as informações técnicas e administrativas para criar um novo registro." Estilo Material Design 3, cor primária #002045, fonte Inter.

Layout em duas colunas (esquerda maior, formulário; direita menor, painel lateral):

COLUNA ESQUERDA — 3 cards empilhados:
1. Card "Identificação e Contexto": Cliente (dropdown: NexGen Solutions / BlueSky Logistics / Alpha Corp), Projeto (dropdown: Infra Cloud Migration / ERP Integration / Security Audit 2024), Título do Documento (campo texto, placeholder "Ex: Manual de Operação da Infraestrutura"), Tipo de Documento (dropdown: Manual Técnico / Relatório de Auditoria / Arquitetura de Sistemas / Termo de Aceite), Categoria (campo texto, placeholder "Ex: Infraestrutura, Segurança")
2. Card "Conteúdo e Detalhes": Descrição Resumida (textarea), Versão (campo texto, placeholder "Ex: 1.0.0"), Responsável (campo somente leitura, preenchido com "Ricardo Oliveira"), Tags (chips removíveis "Cloud" e "AWS" + campo para adicionar nova tag)
3. Card "Arquivos e Documentos": área de dropzone tracejada com ícone grande de upload na nuvem, texto "Arraste e solte arquivos aqui" / "PDF, DOCX, PNG até 50MB" e botão "Selecionar do Computador"

COLUNA DIREITA:
- Card "Configurações de Publicação": toggle switch "Exige aceite do cliente?" com descrição "O cliente deve aprovar para validar."; grupo de rádio "Permissão de Visualização" com opções "Público (Time & Cliente)" (selecionado) e "Restrito (Apenas Admin)"
- Card de status: "Status Atual" com badge "RASCUNHO", "Última Atualização: Hoje, 14:32", "Visibilidade: Público" (com ícone), "Histórico de Versões" mostrando "v1.0.0 (Atual) — Criado por Ricardo Oliveira" e texto itálico cinza "Nenhuma versão anterior encontrada."
- Card informativo com fundo azul-marinho suave (primary-container): "Dica de Gestão" com texto curto sobre a importância de boas tags e descrições, com um ícone grande de lâmpada decorativo

RODAPÉ FIXO (sticky na base da tela): três botões alinhados à direita — "Cancelar" (texto simples), "Salvar rascunho" (contornado), "Publicar Documento" (preenchido, cor primária)
```

---

## 5. Detalhes do Documento

```
Crie a tela de detalhes de um documento específico do sistema B2B "Central de Documentações" (Kern), perfil Administrador/Equipe Interna, com fluxo de aprovação embutido.

Mesma sidebar (item ativo "Documentações") e topbar padrão do Admin Portal. Estilo Material Design 3, cor primária #002045, fonte Inter.

CABEÇALHO DA PÁGINA:
- Breadcrumb "Documentações > Projeto Alfa"
- Título grande "Especificação Técnica de Infraestrutura - V4.2" + badge pill "Aguardando Aprovação" (fundo amarelo/dourado suave, ícone de relógio)
- Dois botões à direita: "Compartilhar" (contornado, ícone compartilhar) e "Download PDF" (preenchido, ícone download)

LAYOUT em duas colunas (esquerda menor 1/3, direita maior 2/3):

COLUNA ESQUERDA:
- Card "Metadados do Documento": Cliente = "Global Tech Solutions S.A.", Projeto = "Migração Cloud 2024", Tipo = "Arquitetura", Versão = "4.2.0-beta", Responsável = avatar + "Ricardo Mendonça", Data de Criação = "14 Outubro, 2023 - 14:30"
- Card "Histórico" (link "Ver todos"): linha do tempo vertical com bolinhas — "Versão 4.2 Enviada" (Hoje, 09:15, bolinha destacada em azul) e "Versão 4.1 Rejeitada" (Ontem, 16:40, bolinha cinza)

COLUNA DIREITA:
- Faixa de destaque com fundo azul-marinho (primary-container) e texto claro: "Revise os detalhes técnicos abaixo e forneça seu parecer oficial." + dois botões: "Reprovar" (contornado, borda branca) e "Aprovar" (fundo branco, texto azul-marinho)
- Card grande "Conteúdo do Documento" (ícone de documento, "Página 1 de 24" no canto): renderização nativa em HTML do conteúdo técnico —
  - Título "Especificação Técnica de Infraestrutura" com linha grossa azul abaixo; subtítulo "Documento Técnico • Projeto: Migração Cloud 2024 - Fase 1"
  - Seção numerada "1. Visão Geral" com 2 parágrafos sobre infraestrutura AWS/EKS/Terraform
  - Seção "2. Topologia de Rede (VPC)" com uma tabela de 3 linhas: Camada / CIDR Block / Acesso (Pública 10.0.1.0/24 Internet Gateway, Privada App 10.0.10.0/20 NAT Gateway, Privada DB 10.0.30.0/24 Apenas Interno)
  - Seção "3. Requisitos de Segurança" com lista de checkmarks: criptografia KMS AES-256, Network Policies Calico, scan de vulnerabilidades, IRSA
  - Seção "4. Definição de Compute (EKS)" com grid de 4 mini-cards: Instância "m5.xlarge", Versão K8s "1.28 Stable", Auto-scaling "Karpenter", Observabilidade "CloudWatch + X-Ray"
  - Rodapé "Fim da visualização da página 1. Faça o download para ler o documento completo." + paginação numerada (1 a 24)
- Abaixo, seção com abas "Comentários (4)" e "Histórico de Alterações". Na aba Comentários: thread com 2 comentários (um de "Ana Costa" pedindo revisão de diagramas de rede, e uma resposta indentada de "Ricardo Mendonça"), cada um com avatar, nome, timestamp e botão "Responder"; campo para novo comentário com textarea (placeholder "Adicionar um comentário técnico ou dúvida...") e botões "Anexar arquivo" / "Enviar Comentário"

Inclua um modal (oculto por padrão, acionado pelo botão Reprovar) "Reprovar Documento" com título em vermelho, textarea obrigatória "Motivo da Reprovação" (placeholder "Descreva tecnicamente o que precisa ser ajustado...") e botões "Cancelar" / "Confirmar Reprovação" (vermelho).
```

---

## 6. Detalhes do Documento — Versão Compacta (Conteúdo Nativo)

```
Gere uma variante mais compacta da tela "Detalhes do Documento" já criada (mesmo sistema "Central de Documentações" / Kern, mesma sidebar, topbar, metadados de "Global Tech Solutions S.A." / "Ricardo Mendonça", mesma tabela de topologia de rede VPC, mesmas seções 1-4, mesmos comentários de "Ana Costa" e "Ricardo Mendonça", mesmo modal de reprovação).

Diferenças desta variante compacta:
- Espaçamentos internos reduzidos entre seções e cards (menos "ar" entre os blocos)
- Título do documento em fonte um pouco menor
- Faixa de "Aprovação Pendente" mais discreta, sem sombra extra, com texto de apoio mais curto (apenas "Revise os detalhes técnicos abaixo e forneça seu parecer oficial.")
- Lista de "Requisitos de Segurança" como lista simples com marcadores, sem ícones de check
- Botões de paginação inferiores menores

Mantenha a identidade visual idêntica (cor primária #002045, fonte Inter, Material Symbols Outlined) — é a mesma tela, apenas com densidade de informação maior por área de tela.
```

---

## 7. Fluxo de Aprovação de Documento (preview em PDF/imagem)

```
Crie uma tela de "modo foco" para aprovação de documento no sistema B2B "Central de Documentações" (Kern), SEM sidebar nem topbar padrão — layout full-bleed dedicado à decisão.

Estilo Material Design 3, cor primária #002045, fonte Inter, ícones Material Symbols Outlined.

CABEÇALHO DA PÁGINA:
- Link "Voltar para Projetos" com seta para a esquerda
- Título "Relatório de Impacto Ambiental - Fase 02" + subtítulo "Documento técnico referente à expansão da Unidade Industrial Norte."
- Badge "Aprovação Pendente" + texto "Enviado em: 14 de Outubro, 2023"

LAYOUT em 3 colunas horizontais:

COLUNA PRINCIPAL (maior, ~9/12) — Preview do documento como arquivo/imagem:
- Barra de ferramentas: "Páginas 1 de 24" / controle de "Zoom: 100%" com botões de zoom in/out, botão "Baixar PDF"
- Área com fundo cinza-claro exibindo a página do documento como uma imagem no formato A4 (retrato), com uma marca d'água diagonal sutil e translúcida escrita "REVISÃO TÉCNICA" atravessando a página

PAINEL DIREITO ESTREITO — "Instruções" (fixo, com scroll independente):
- 3 itens com ícone de check: verificar anexos técnicos na página 12, validar datas do cronograma na página 4, aviso de que a aprovação desbloqueia a etapa de faturamento do projeto
- Seção "Histórico de Versões": "Versão 2.1 (Atual) — Eng. Carlos Silva" e "Versão 2.0 — Reprovado em 10/10/2023" (esmaecida)

BARRA LATERAL DE DECISÃO (fixa à direita, ~320px, fundo branco com borda esquerda):
- Título "Decisão"
- Label "Observações (Obrigatório em caso de reprovação)" com textarea grande
- Dois botões grandes empilhados: "Aprovar documento" (preenchido, ícone check) e "Reprovar documento" (contornado vermelho, ícone X)
- Rodapé com avatar + "Ricardo Almeida" / "Diretor de Projetos" (identificando o aprovador atual)

Inclua um modal de sucesso (oculto por padrão): ícone de tarefa concluída em círculo, título "Ação Concluída", texto "A sua decisão foi registrada com sucesso e o responsável pelo documento já foi notificado.", botão "Continuar".
```

---

## 8. Visualização de Documento Nativa (aprovação com conteúdo HTML)

```
Gere uma variante da tela de "Fluxo de Aprovação de Documento" já criada, mesmo sistema "Central de Documentações" (Kern), mesmo layout de 3 colunas (conteúdo + instruções + painel de decisão fixo), mesmo cabeçalho ("Voltar para Projetos", "Relatório de Impacto Ambiental - Fase 02", badge "Aprovação Pendente"), mesmo painel de decisão com "Ricardo Almeida — Diretor de Projetos" e mesmo modal de sucesso "Ação Concluída".

A ÚNICA diferença é a coluna principal: em vez de mostrar o documento como imagem/PDF com marca d'água, renderize o CONTEÚDO NATIVO do documento como HTML estruturado e legível:
- Barra sticky no topo do conteúdo: "Modo de Visualização: Web Nativo" + botão "Baixar PDF Original"
- Artigo estilizado (como página de documento, com sombra leve, largura máxima confortável para leitura):
  - "1. Introdução e Escopo" com referência "Ref: RIA-F2-2023-014" em itálico, parágrafos sobre licenciamento ambiental (CONAMA, área de influência direta/indireta, recursos hídricos)
  - "2. Especificações Técnicas": dois mini-cards de destaque — "Capacidade de Tratamento: 450 m³/dia" e "Área de Supressão: 0.85 Hectares" — seguidos de lista com detalhes de filtragem em 3 estágios, monitoramento IoT 24/7, plano de contingência
  - "3. Diagramas de Fluxo e Plantas": uma imagem de diagrama técnico com um overlay ao passar o mouse mostrando "Ampliar Diagrama 02-B" e legenda "Figura 1: Planta baixa do sistema de filtragem de efluentes - Ala Norte."
  - "4. Conclusão da Revisão": bloco destacado (fundo azul-claro suave, borda esquerda colorida) com texto sobre a aprovação viabilizar a próxima etapa contratual
  - Rodapé "Fim do conteúdo renderizado - Total de 24 páginas disponíveis no PDF completo."

Mantenha a mesma identidade visual (cor primária #002045, fonte Inter).
```

---

## 9. Gerenciamento de Usuários

```
Crie a tela de gestão de usuários do sistema B2B "Central de Documentações" (Kern), perfil Administrador.

Mesma sidebar do Admin Portal (item ativo "Usuários"), mesma topbar (sem busca central nesta tela; avatar com iniciais "JD"). Estilo Material Design 3, cor primária #002045, fonte Inter.

CONTEÚDO:
- Cabeçalho: "Usuários e Permissões" + "Gerencie os acessos e perfis de segurança de todos os colaboradores e clientes." + botão "Novo usuário" (ícone add) à direita
- 4 cards de KPI: "Total de Usuários: 1.284" (+4%, ícone de tendência de alta em verde), "Ativos Agora: 42" (com indicador verde pulsante de status online), "Gestores de Cliente: 86" (7.2% do total), "Solicitações Pendentes: 12" (texto "Urgente" em vermelho)
- Barra de busca "Buscar por nome, e-mail ou cliente..." + botões "Filtros" e "Exportar"
- Tabela com colunas: Nome (avatar + nome + e-mail), Cliente (empresa vinculada), Perfil (badge colorido), Status (indicador de ativo/inativo + texto), Último acesso, Ações (menu de três pontos)
- 4 linhas de exemplo demonstrando os 4 perfis do sistema:
  1. "Ana Rocha" (ana.rocha@empresa.com) — Cliente: "Central Interna" — Perfil: badge "Administrador" — Status: Ativo (verde) — "Hoje, 09:42"
  2. "Carlos Eduardo" (cadu@logistica-global.br) — Cliente: "Logística Global S.A." — Perfil: badge "Gestor do cliente" — Status: Ativo — "Ontem, 16:15"
  3. "Mariana Silva" (mariana@tecnologia.io) — Cliente: "Inova Tech" — Perfil: badge "Cliente" — Status: Inativo (cinza) — "12 Set, 2023"
  4. "Ricardo Borges" (r.borges@central.com.br) — Cliente: "Central Interna" — Perfil: badge "Equipe interna" — Status: Ativo — "Hoje, 08:30"
- Rodapé de paginação: "Mostrando 1-4 de 1.284 usuários" + números de página
```

---

## 10. Trilha de Auditoria

```
Crie a tela de trilha de auditoria/log do sistema B2B "Central de Documentações" (Kern), perfil Administrador.

Mesma sidebar do Admin Portal (item ativo "Auditoria"), mesma topbar com busca "Buscar logs por documento ou usuário...". Estilo Material Design 3, cor primária #002045, fonte Inter.

CONTEÚDO:
- Cabeçalho: "Relatório de Auditoria" + "Rastreabilidade completa de todas as ações executadas no sistema."
- 4 cards de KPI: "Ações Hoje: 1.284" (+12% vs ontem), "Novos Documentos: 42" (Últimas 24h), "Alertas de Permissão: 3" (em vermelho, "Requer atenção"), "Usuários Ativos: 156" (Sessões simultâneas)
- Barra de filtros: dropdown "Filtrar por: Todos os tipos de ação" (opções: Documento enviado / Documento publicado / Nova versão / Documento aprovado / Permissão alterada), dois campos de data (período "até"), botão "Aplicar Filtros" e botão "Exportar CSV"
- Tabela de log com colunas: Usuário (avatar + nome + cargo), Ação (badge colorido), Data e Hora, Cliente/Projeto, Documento (ícone + nome do arquivo), IP, Status (badge "Sucesso" verde ou "Atenção" âmbar)
- 4 linhas de exemplo:
  1. "Ricardo Mendes" (Admin) — badge "Documento publicado" — "15 Out, 2023 14:23:45" — "Construtora Alfa / Torre Sul - Estrutural" — "plano_mestre_v4.pdf" — IP "192.168.1.45" — Sucesso
  2. "Juliana Silva" (Engenharia) — badge "Nova versão" — "15 Out, 2023 13:10:02" — "Mineradora Vale / Projeto Hidro-01" — "especif_tecnica_v2.docx" — IP "177.34.12.9" — Sucesso
  3. "Ana Costa" (Gestor) — badge "Permissão alterada" — "15 Out, 2023 11:45:12" — "Geral / Sistema de Arquivos" — "Acesso Grupo 2" — IP "10.0.0.125" — Atenção (âmbar)
  4. "Fabio Braga" (QA Specialist) — badge "Documento aprovado" — "15 Out, 2023 09:12:30" — "Petrobras BR / Plataforma P-74" — "check_lista_final.pdf" — IP "201.22.45.1" — Sucesso
- Rodapé: "Exibindo 1-20 de 1.284 resultados" + paginação

Barra de navegação mobile simplificada (Início, Docs, Auditoria, Ajustes).
```

---

## 11. Portal do Cliente — Início

```
Crie a tela inicial (dashboard) do PORTAL DO CLIENTE de um sistema B2B "Central de Documentações" (Kern) — experiência separada do Admin Portal, para os perfis Gestor do cliente / Cliente.

Estilo Material Design 3, cor primária #002045, fonte Inter, mesmos tokens visuais do Admin Portal, mas sidebar DIFERENTE e mais enxuta (esta é a experiência do cliente externo, sem acesso a administração):

SIDEBAR DO CLIENTE (280px), nesta ordem exata:
1. dashboard — Início (ATIVO)
2. description — Meus documentos
3. fact_check — Pendentes de aceite
4. folder_shared — Projetos
5. notifications — Notificações
6. settings — Minha conta
- Rodapé: logout — Log out
(NÃO incluir itens de Clientes, Usuários ou Auditoria — o cliente não tem acesso a essas áreas)

TOPBAR: busca "Buscar documentos ou projetos...", ícone de notificações com alerta, ícone de ajuda, avatar + "Perfil"

CONTEÚDO:
- Saudação "Olá, Marcos" + "Acompanhe aqui os documentos dos seus projetos ativos."
- 4 cards de KPI: "Documentos disponíveis: 148" (+12 este mês), "Pendentes de aceite: 03" (em vermelho, "Urgente"), "Projetos ativos: 07", "Últimas atualizações: Hoje"
- Seção "Documentos recentes" com seletor de projeto (Todos os Projetos / Edifício Horizonte / Complexo Portuário Sul / Planta Industrial Nova) e botão "Acessar biblioteca". Tabela com colunas Documento, Projeto, Data, Status, Ações:
  1. "Memorial Descritivo de Instalações.pdf" (v2.4 • 4.2 MB) — Edifício Horizonte — 12 Mai, 2024 — badge verde "Aprovado" — botão download
  2. "Planta Baixa - Nível 02.dwg" (v1.0 • 18.7 MB) — Edifício Horizonte — 10 Mai, 2024 — badge vermelho "Pendente Aceite" — botão de histórico
  3. "Cronograma Físico-Financeiro.xlsx" (v3.1 • 1.1 MB) — Complexo Portuário Sul — 08 Mai, 2024 — badge azul "Em Revisão" — botão visualizar
- Seção de destaque inferior em duas partes:
  - Card grande (fundo azul-marinho sólido, texto branco): "Novo Projeto Disponível" com texto sobre um "Centro Logístico Industrial" recém-liberado + botão "Ver Detalhes do Projeto" (decoração: ícone grande translúcido de arquitetura ao fundo)
  - Card "Ações rápidas": botão "Enviar Evidência" (ícone de upload, "Upload de arquivos para revisão") e botão "Falar com Consultor" (ícone de suporte, "Dúvidas sobre documentação")

Botão flutuante circular no canto inferior direito com ícone de suporte/atendimento.
Barra de navegação mobile: Início, Documentos, Projetos, Conta.
```

---

## 12. Biblioteca de Documentos do Cliente

```
Crie a tela "Biblioteca de Documentos" do PORTAL DO CLIENTE de um sistema B2B "Central de Documentações" (Kern), para os perfis Gestor do cliente / Cliente.

IMPORTANTE: use a SIDEBAR DO CLIENTE (a mesma da tela "Portal do Cliente — Início"), NÃO a sidebar do Admin Portal:
1. dashboard — Início
2. description — Meus documentos (ATIVO)
3. fact_check — Pendentes de aceite
4. folder_shared — Projetos
5. notifications — Notificações
6. settings — Minha conta
- Rodapé: logout — Log out

Estilo Material Design 3, cor primária #002045, fonte Inter, ícones Material Symbols Outlined. Mesma topbar do Portal do Cliente.

CONTEÚDO:
- Cabeçalho: "Biblioteca de Documentos" + "Acesse e visualize todos os arquivos técnicos e administrativos dos seus projetos."
- Painel de filtros: campo de busca "Nome ou código do arquivo...", dropdown Projeto (Todos os Projetos / Expansão Planta Sul / Infra Hub Logístico), dropdown Tipo (Todos os Tipos / Relatório / Planta Baixa / Cronograma), dropdown Status (Qualquer Status / Aprovado / Em Revisão), botão "Filtrar"
- Tabela com colunas: Título do Documento (com código, ex: "DOC-2023-0892"), Tipo, Projeto, Versão, Status (badge colorido), Data, Ações (botão "Visualizar" + ícone download)
- 4 linhas de exemplo:
  1. "Relatório de Impacto Ambiental - V2" (DOC-2023-0892) — Relatório Técnico — Expansão Planta Sul — v2.4.0 — badge verde "Aprovado" — 12 Out, 2023
  2. "Planta Baixa - Galpão Logístico" (DWG-2023-0112) — Planta / Desenho — Infra Hub Logístico — v1.0.2 — badge azul "Em Revisão" — 08 Out, 2023
  3. "Cronograma de Atividades Q4" (SCH-2023-005) — Cronograma — Expansão Planta Sul — v3.1.0 — badge verde "Aprovado" — 29 Set, 2023
  4. "Memorial Descritivo Elétrico" (MEM-2023-442) — Memorial — Infra Hub Logístico — v1.2.0 — badge verde "Aprovado" — 15 Set, 2023
- Rodapé: "Mostrando 4 de 24 documentos" + paginação

Inclua também um estado vazio alternativo (para quando a busca não encontra resultados): ícone grande de busca sem resultado, título "Nenhum documento encontrado", texto sugerindo ajustar os filtros, botão "Limpar filtros".

Barra de navegação mobile: Início, Documentos (ativo), Projetos, Ajustes.
```

---

## Notas finais

- **Telas não incluídas aqui:** `portal_de_governan_a_corporativa` não tem wireframe — só um `DESIGN.md` de tokens de estilo (já incorporado às instruções gerais acima). Trate essa tela como item de backlog futuro, sem prompt de regeneração ainda.
- **Correção aplicada:** o prompt 12 (Biblioteca de Documentos do Cliente) já usa a sidebar correta do Portal do Cliente — no export original essa tela usava por engano a sidebar do Admin Portal.
- Para telas com pequenas variações entre si (5/6 e 7/8), gere primeiro a versão "principal" e depois peça ao Stitch para "duplicar e ajustar" em vez de gerar do zero — tende a preservar melhor a consistência visual entre as duas.
