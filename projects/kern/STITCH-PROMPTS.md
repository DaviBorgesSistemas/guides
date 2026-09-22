# Screen Regeneration Prompts — Kern (Google Stitch)

> Exhaustive set of prompts covering the entire Kern application (Central de Documentações), a B2B multi-tenant document management and governance SaaS. Each prompt below is self-contained — paste it directly into Stitch to regenerate that screen individually while keeping fidelity to the shared design system.
>
> **Global design system** (repeat/reinforce in any prompt that needs fine-tuning): Material Design 3, primary color `#002045`, primary-container `#1A365D`, secondary-container `#D5E2E9`, error `#BA1A1A`, error-container `#FFDAD6`, background `#F7FAFC`, font **Inter** (400/500/700), icons **Material Symbols Outlined**, soft corners (default 0.25rem, 0.25–0.5rem on cards/buttons), 8px spacing grid, "Corporate Minimalism" style — sober, no gradients, thin borders instead of heavy shadows.
>
> **Recommended generation order:** Section A (Authentication) → Section B (Admin Portal) → Section C (Client Portal) → Section D (Modals & Overlays). Within each section, generate prompts in numeric order, since later screens reuse the sidebar/topbar generated in earlier ones. In Stitch, from the 2nd screen onward, use the "keep consistency with screens already created in this project" option whenever available.
>
> **Scope note:** this file supersedes the previous Portuguese-only version. It documents every screen currently implemented in the app's codebase, every screen implied by the product architecture but not yet designed, and every modal/overlay the interaction flows require. Nothing described in `ARQUITETURA.md` or the current React implementation has been intentionally left out.

---

## Section A — Authentication (Autenticação)

### A1. Login

```
Create the Login screen of a B2B system called "Central de Documentações" (internal product: Kern).

Style: Material Design 3, minimalist, corporate, sober. Font Inter. Primary color #002045 (dark navy blue), background #F7FAFC. Soft rounded corners (rounded-lg/xl), no gradients, Material Symbols Outlined icons.

Layout: centered screen (max-width 440px), no sidebar.
- Header: "description" icon inside a 48x48 navy blue (#002045) rounded square; title "Central de Documentações" (headline, bold, primary color); subtitle "Acesse os documentos oficiais dos seus projetos com segurança." (blue-gray text, centered, max width ~320px)
- Login card (white background, subtle light gray border, generous padding, light shadow):
  - "E-mail" field with "mail" icon on the left, placeholder "exemplo@empresa.com.br"
  - "Senha" field with "lock" icon on the left, bullet placeholder, and a "visibility" icon on the right to toggle show/hide password; "Esqueci minha senha" link aligned right, above the field
  - Primary button "Entrar" (navy blue background, white text, full width, "arrow_forward" icon on the right)
- Footer below the card: "Não possui acesso? Contate o administrador" (navy blue link on "Contate o administrador")

No background image, no illustration — the focus is on typography and the minimalist identity.
```

---

### A2. Forgot Password (Esqueci Minha Senha)

```
Generate the "Forgot Password" screen of the B2B system "Central de Documentações" (Kern), reusing the same layout as the Login screen already created (same centered screen, max-width 440px, no sidebar, same header with "description" icon in a navy blue square).

Style: Material Design 3, primary color #002045, background #F7FAFC, font Inter, Material Symbols Outlined icons.

Layout:
- Header: "lock_reset" icon in a 48x48 rounded navy blue square; title "Recuperar Senha" (headline, bold, primary color); subtitle "Informe seu e-mail corporativo para receber o link de redefinição." (blue-gray text, centered)
- Card (white background, subtle border, generous padding):
  - "E-mail corporativo" field with "mail" icon on the left, placeholder "exemplo@empresa.com.br"
  - Primary button "Enviar link de redefinição" (navy blue background, white text, full width, "send" icon on the right)
  - Alternative success state (show as a second variation of the same screen): large envelope-with-checkmark icon inside a green circle, title "Link enviado!", text "Verifique sua caixa de entrada em exemplo@empresa.com.br. O link expira em 30 minutos.", secondary button "Reenviar e-mail" (plain text) and button "Voltar ao login" (outlined)
- Footer: "Voltar ao login" link with a left arrow, below the card

No background image, no illustration — same minimalist tone as the Login screen.
```

---

### A3. Accept Invitation (Aceite de Convite — definição de senha inicial)

```
Generate the "Accept Invitation" screen of the B2B system "Central de Documentações" (Kern) — reached via a unique link emailed when an Administrator or Client Manager invites a new user.

Reuse the centered layout from the Login screen (max-width 440px, no sidebar, same header with "description" icon in a navy blue square, background #F7FAFC).

Layout:
- Header: "person_add" icon in a rounded navy blue square; title "Complete seu Cadastro" (headline, bold); subtitle "Você foi convidado por Ricardo Mendes (Kern) para acessar a Central de Documentações como Gestor do cliente da empresa Global Tech Solutions S.A."
- Card:
  - Read-only info block at the top (light gray background, blue left border): "Convite para: joao.silva@globaltech.com.br" + role badge "Gestor do cliente"
  - "Nome completo" field (text)
  - "Crie uma senha" field with "lock" icon and show/hide toggle, helper text "Mínimo 8 caracteres, com letras e números"
  - "Confirme a senha" field with the same icon and toggle
  - Password strength indicator (horizontal segmented bar: weak in red, medium in yellow, strong in green)
  - Primary button "Ativar minha conta" (navy blue background, full width, "check_circle" icon on the right)
- Footer: small text "Ao continuar, você concorda com os Termos de Uso e a Política de Privacidade da Kern" with underlined links

Also include an alternative error state: card with a red alert icon, title "Convite expirado ou inválido", text "Este link não é mais válido. Solicite um novo convite ao administrador responsável.", button "Voltar ao login".
```

---

## Section B — Admin Portal (Portal Administrativo)

### B1. Administrator Dashboard (Dashboard do Administrador)

```
Create the administrative Dashboard screen of a B2B system called "Central de Documentações" (product: Kern), for the Administrator/Internal Team profile.

Style: sober, corporate Material Design 3. Font Inter, Material Symbols Outlined icons. Primary color #002045, primary-container #1A365D, secondary-container #D5E2E9, background #F7FAFC, white cards with a thin light gray border, no heavy shadows.

Layout: fixed left sidebar (280px) + topbar + main content.

SIDEBAR (white background, thin right border):
- Top: "admin_panel_settings" icon in a rounded navy blue square + title "Admin Portal" (bold) + subtitle "Gestão Técnica" (gray, smaller)
- Vertical menu, in this exact order, each item with a Material Symbols icon on the left:
  1. dashboard — Dashboard (ACTIVE ITEM: light blue secondary-container background, bold text)
  2. business — Clientes
  3. folder_shared — Projetos
  4. description — Documentações
  5. fact_check — Aprovações
  6. group — Usuários
  7. history_edu — Auditoria
  8. settings — Configurações
- Sidebar footer, separated by a divider line: logout — Sair

TOPBAR (~80px height, white background, thin bottom border):
- Title "Central de Documentações" on the left
- Pill-shaped search field in the center, placeholder "Pesquisar...", magnifying glass icon
- On the right: notification bell icon (with red alert indicator), help icon, circular avatar + "Admin User" / "Perfil"

MAIN CONTENT:
- Header: title "Dashboard Administrativo" (large, primary color) + subtitle "Visão geral do sistema e métricas de desempenho." + primary button "Nova documentação" (icon "add") aligned right
- 4 KPI cards side by side (4-column grid):
  1. icon "people" — badge "+2 novos" — label "Total de clientes" — big number "42"
  2. icon "account_tree" — badge "Em andamento" — label "Projetos ativos" — number "128"
  3. icon "file_present" — badge "Últimos 30 dias" — label "Documentos publicados" — number "1.2k"
  4. icon "pending_actions" (light red background, thick red left border) — badge "Atenção" in bold red — label "Pendentes de aceite" — number "15"
- Two columns below the KPIs:
  - Larger column (2/3): "Aprovações Pendentes" table (with a "Ver todas" link in the corner), columns: Documento (name + type/size, e.g. "PDF • 2.4MB"), Cliente, Data, Status (colored badge: "Análise" in light blue, "Urgente" in light red), Ação (eye icon). 3 example rows with technical document names and fictional clients like "TechCorp S.A.", "Global Inova", "BuildSmart Ltd."
  - Smaller column (1/3): "Atividade Recente" panel — vertical timeline with a connecting line and 4 events, each with a colored icon, bold title, description and relative time ("Há 10 minutos", "Há 2 horas" etc.): file upload, approval completed, new user registered, FTP sync error (this last one with a red alert icon)

Add a simplified bottom navigation bar visible only on mobile, with 4 icons: Dashboard, Docs, Aprovações, Ajustes.
```

---

### B2. Document Management (Gerenciamento de Documentações — listagem)

```
Create the document listing and management screen of a B2B system "Central de Documentações" (Kern), Administrator/Internal Team profile.

Same sidebar as the Administrator Dashboard (280px, items: Dashboard, Clientes, Projetos, Documentações [ACTIVE], Aprovações, Usuários, Auditoria, Configurações, Sair), same topbar (search "Buscar documento", notifications, help, avatar+Perfil). Material Design 3 corporate style, primary color #002045, font Inter, Material Symbols Outlined icons.

CONTENT:
- Header: title "Documentações" + subtitle "Gerencie e acompanhe todos os artefatos técnicos da plataforma." + primary button "Nova documentação" (icon "add") on the right
- Filter panel in a card (grid of 5 fields side by side):
  1. Cliente (dropdown: Todos os clientes / Logística Express / Banco Horizonte / Tech Nova)
  2. Projeto (dropdown: Todos os projetos / Expansão Malha Norte / API de Pagamentos / Cloud Infrastructure)
  3. Tipo de documento (dropdown: Todos os tipos / Arquitetura / Requisito / Manual / Contrato)
  4. Status (dropdown: Todos os status / Rascunho / Em revisão / Publicado / Pendente / Aprovado / Arquivado)
  5. Data de publicação (date field)
- Main table with columns: Título (with a file icon varying by type), Cliente/Projeto, Tipo, Versão, Status (colored badge — green for Publicado, blue for Em revisão, orange for Pendente, gray for Rascunho), Publicado em, Responsável (avatar + name), Ações (icons appearing on hover: view, edit, new version, archive in red)
- 4 example rows covering the 4 different statuses, with technical names like "Arquitetura de Sistemas v2.0", "Plano de Backup e Disaster Recovery", "SLA de Atendimento Corporativo", "Mapeamento de Processos RH", linked to fictional clients (Logística Express, Banco Horizonte, Tech Nova, Interno)
- Pagination footer: "Exibindo 1 a 4 de 42 documentos" + page numbers

Add a subtle decorative background effect (very translucent navy blue dots/particles, almost imperceptible) behind the main content.
```

---

### B3. New Document (Nova Documentação — formulário)

```
Create the "Nova Documentação" form screen of a B2B system "Central de Documentações" (Kern), Administrator/Internal Team profile.

Same sidebar (active item "Documentações") and topbar as the rest of the Admin Portal. Breadcrumb "Documentações > Nova documentação" above the title "Nova documentação" + description "Preencha as informações técnicas e administrativas para criar um novo registro." Material Design 3 style, primary color #002045, font Inter.

Two-column layout (larger left column with the form, smaller right column as a side panel):

LEFT COLUMN — 3 stacked cards:
1. Card "Identificação e Contexto": Cliente (dropdown: NexGen Solutions / BlueSky Logistics / Alpha Corp), Projeto (dropdown: Infra Cloud Migration / ERP Integration / Security Audit 2024), Título do Documento (text field, placeholder "Ex: Manual de Operação da Infraestrutura"), Tipo de Documento (dropdown: Manual Técnico / Relatório de Auditoria / Arquitetura de Sistemas / Termo de Aceite), Categoria (text field, placeholder "Ex: Infraestrutura, Segurança")
2. Card "Conteúdo e Detalhes": Descrição Resumida (textarea), Versão (text field, placeholder "Ex: 1.0.0"), Responsável (read-only field, pre-filled with "Ricardo Oliveira"), Tags (removable chips "Cloud" and "AWS" + field to add a new tag)
3. Card "Arquivos e Documentos": dashed dropzone area with a large cloud-upload icon, text "Arraste e solte arquivos aqui" / "PDF, DOCX, PNG até 50MB" and button "Selecionar do Computador"

RIGHT COLUMN:
- Card "Configurações de Publicação": toggle switch "Exige aceite do cliente?" with description "O cliente deve aprovar para validar."; radio group "Permissão de Visualização" with options "Público (Time & Cliente)" (selected) and "Restrito (Apenas Admin)"
- Status card: "Status Atual" with badge "RASCUNHO", "Última Atualização: Hoje, 14:32", "Visibilidade: Público" (with icon), "Histórico de Versões" showing "v1.0.0 (Atual) — Criado por Ricardo Oliveira" and italic gray text "Nenhuma versão anterior encontrada."
- Informational card with a soft navy blue background (primary-container): "Dica de Gestão" with short text about the importance of good tags and descriptions, with a large decorative lightbulb icon

STICKY FOOTER (fixed at the bottom of the screen): three buttons aligned right — "Cancelar" (plain text), "Salvar rascunho" (outlined), "Publicar Documento" (filled, primary color)
```

---

### B4. Document Details (Detalhes do Documento)

```
Create the detail screen for a specific document in the B2B system "Central de Documentações" (Kern), Administrator/Internal Team profile, with an embedded approval flow.

Same sidebar (active item "Documentações") and standard Admin Portal topbar. Material Design 3 style, primary color #002045, font Inter.

PAGE HEADER:
- Breadcrumb "Documentações > Projeto Alfa"
- Large title "Especificação Técnica de Infraestrutura - V4.2" + pill badge "Aguardando Aprovação" (soft yellow/gold background, clock icon)
- Two buttons on the right: "Compartilhar" (outlined, share icon) and "Download PDF" (filled, download icon)

Two-column layout (smaller left column 1/3, larger right column 2/3):

LEFT COLUMN:
- Card "Metadados do Documento": Cliente = "Global Tech Solutions S.A.", Projeto = "Migração Cloud 2024", Tipo = "Arquitetura", Versão = "4.2.0-beta", Responsável = avatar + "Ricardo Mendonça", Data de Criação = "14 Outubro, 2023 - 14:30"
- Card "Histórico" ("Ver todos" link): vertical timeline with dots — "Versão 4.2 Enviada" (Hoje, 09:15, highlighted blue dot) and "Versão 4.1 Rejeitada" (Ontem, 16:40, gray dot)

RIGHT COLUMN:
- Highlight bar with navy blue background (primary-container) and light text: "Revise os detalhes técnicos abaixo e forneça seu parecer oficial." + two buttons: "Reprovar" (outlined, white border) and "Aprovar" (white background, navy blue text)
- Large "Conteúdo do Documento" card (document icon, "Página 1 de 24" in the corner): native HTML rendering of the technical content —
  - Title "Especificação Técnica de Infraestrutura" with a thick blue line below; subtitle "Documento Técnico • Projeto: Migração Cloud 2024 - Fase 1"
  - Numbered section "1. Visão Geral" with 2 paragraphs about AWS/EKS/Terraform infrastructure
  - Section "2. Topologia de Rede (VPC)" with a 3-row table: Camada / CIDR Block / Acesso (Pública 10.0.1.0/24 Internet Gateway, Privada App 10.0.10.0/20 NAT Gateway, Privada DB 10.0.30.0/24 Apenas Interno)
  - Section "3. Requisitos de Segurança" with a checkmark list: KMS AES-256 encryption, Calico Network Policies, vulnerability scanning, IRSA
  - Section "4. Definição de Compute (EKS)" with a 4-mini-card grid: Instância "m5.xlarge", Versão K8s "1.28 Stable", Auto-scaling "Karpenter", Observabilidade "CloudWatch + X-Ray"
  - Footer "Fim da visualização da página 1. Faça o download para ler o documento completo." + numbered pagination (1 to 24)
- Below, a section with tabs "Comentários (4)" and "Histórico de Alterações". In the Comentários tab: thread with 2 comments (one from "Ana Costa" requesting a review of network diagrams, and an indented reply from "Ricardo Mendonça"), each with avatar, name, timestamp and "Responder" button; a new comment field with a textarea (placeholder "Adicionar um comentário técnico ou dúvida...") and buttons "Anexar arquivo" / "Enviar Comentário"

Include a modal (hidden by default, triggered by the Reprovar button) "Reprovar Documento" with a red title, a required "Motivo da Reprovação" textarea (placeholder "Descreva tecnicamente o que precisa ser ajustado..."), and buttons "Cancelar" / "Confirmar Reprovação" (red).
```

---

### B5. Document Details — Compact Variant (Detalhes do Documento — Versão Compacta, Conteúdo Nativo)

```
Generate a more compact variant of the already-created "Document Details" screen (same "Central de Documentações" / Kern system, same sidebar, topbar, metadata for "Global Tech Solutions S.A." / "Ricardo Mendonça", same VPC network topology table, same sections 1-4, same comments from "Ana Costa" and "Ricardo Mendonça", same rejection modal).

Differences in this compact variant:
- Reduced internal spacing between sections and cards (less "air" between blocks)
- Slightly smaller document title font
- More discreet "Aprovação Pendente" bar, no extra shadow, shorter supporting text (just "Revise os detalhes técnicos abaixo e forneça seu parecer oficial.")
- "Requisitos de Segurança" list as a simple bulleted list, without check icons
- Smaller bottom pagination buttons

Keep the visual identity identical (primary color #002045, font Inter, Material Symbols Outlined) — it's the same screen, just with higher information density per screen area.
```

---

### B6. Document Approval Flow (Fluxo de Aprovação de Documento — preview em PDF/imagem)

```
Create a "focus mode" screen for document approval in the B2B system "Central de Documentações" (Kern), WITHOUT the standard sidebar or topbar — a full-bleed layout dedicated to the decision.

Material Design 3 style, primary color #002045, font Inter, Material Symbols Outlined icons.

PAGE HEADER:
- "Voltar para Projetos" link with a left arrow
- Title "Relatório de Impacto Ambiental - Fase 02" + subtitle "Documento técnico referente à expansão da Unidade Industrial Norte."
- Badge "Aprovação Pendente" + text "Enviado em: 14 de Outubro, 2023"

3-column horizontal layout:

MAIN COLUMN (larger, ~9/12) — document preview as a file/image:
- Toolbar: "Páginas 1 de 24" / "Zoom: 100%" control with zoom in/out buttons, "Baixar PDF" button
- Area with light gray background showing the document page as an A4-format image (portrait), with a subtle translucent diagonal watermark reading "REVISÃO TÉCNICA" across the page

NARROW RIGHT PANEL — "Instruções" (fixed, with independent scroll):
- 3 checkmark-icon items: verify technical attachments on page 12, validate schedule dates on page 4, warning that approval unlocks the project's billing stage
- "Histórico de Versões" section: "Versão 2.1 (Atual) — Eng. Carlos Silva" and "Versão 2.0 — Reprovado em 10/10/2023" (dimmed)

DECISION SIDEBAR (fixed on the right, ~320px, white background with left border):
- Title "Decisão"
- Label "Observações (Obrigatório em caso de reprovação)" with a large textarea
- Two large stacked buttons: "Aprovar documento" (filled, check icon) and "Reprovar documento" (red outlined, X icon)
- Footer with avatar + "Ricardo Almeida" / "Diretor de Projetos" (identifying the current approver)

Include a success modal (hidden by default): completed-task icon in a circle, title "Ação Concluída", text "A sua decisão foi registrada com sucesso e o responsável pelo documento já foi notificado.", button "Continuar".
```

---

### B7. Native Document View (Visualização de Documento Nativa — aprovação com conteúdo HTML)

```
Generate a variant of the already-created "Document Approval Flow" screen, same "Central de Documentações" system (Kern), same 3-column layout (content + instructions + fixed decision panel), same header ("Voltar para Projetos", "Relatório de Impacto Ambiental - Fase 02", badge "Aprovação Pendente"), same decision panel with "Ricardo Almeida — Diretor de Projetos" and the same success modal "Ação Concluída".

The ONLY difference is the main column: instead of showing the document as an image/PDF with a watermark, render the document's NATIVE CONTENT as structured, readable HTML:
- Sticky bar at the top of the content: "Modo de Visualização: Web Nativo" + button "Baixar PDF Original"
- Styled article (like a document page, with a light shadow, comfortable max-width for reading):
  - "1. Introdução e Escopo" with reference "Ref: RIA-F2-2023-014" in italics, paragraphs about environmental licensing (CONAMA, direct/indirect area of influence, water resources)
  - "2. Especificações Técnicas": two highlight mini-cards — "Capacidade de Tratamento: 450 m³/dia" and "Área de Supressão: 0.85 Hectares" — followed by a list of details about 3-stage filtering, 24/7 IoT monitoring, contingency plan
  - "3. Diagramas de Fluxo e Plantas": a technical diagram image with a hover overlay showing "Ampliar Diagrama 02-B" and caption "Figura 1: Planta baixa do sistema de filtragem de efluentes - Ala Norte."
  - "4. Conclusão da Revisão": highlighted block (soft light blue background, colored left border) with text about the approval enabling the next contractual stage
  - Footer "Fim do conteúdo renderizado - Total de 24 páginas disponíveis no PDF completo."

Keep the same visual identity (primary color #002045, font Inter).
```

---

### B8. User Management (Gerenciamento de Usuários)

```
Create the user management screen of the B2B system "Central de Documentações" (Kern), Administrator profile.

Same Admin Portal sidebar (active item "Usuários"), same topbar (no central search on this screen; avatar with initials "JD"). Material Design 3 style, primary color #002045, font Inter.

CONTENT:
- Header: "Usuários e Permissões" + "Gerencie os acessos e perfis de segurança de todos os colaboradores e clientes." + button "Novo usuário" (add icon) on the right
- 4 KPI cards: "Total de Usuários: 1.284" (+4%, green upward trend icon), "Ativos Agora: 42" (with a pulsing green online-status indicator), "Gestores de Cliente: 86" (7.2% of total), "Solicitações Pendentes: 12" ("Urgente" text in red)
- Search bar "Buscar por nome, e-mail ou cliente..." + buttons "Filtros" and "Exportar"
- Table with columns: Nome (avatar + name + email), Cliente (linked company), Perfil (colored badge), Status (active/inactive indicator + text), Último acesso, Ações (three-dot menu)
- 4 example rows demonstrating the system's 4 profiles:
  1. "Ana Rocha" (ana.rocha@empresa.com) — Cliente: "Central Interna" — Perfil: badge "Administrador" — Status: Ativo (green) — "Hoje, 09:42"
  2. "Carlos Eduardo" (cadu@logistica-global.br) — Cliente: "Logística Global S.A." — Perfil: badge "Gestor do cliente" — Status: Ativo — "Ontem, 16:15"
  3. "Mariana Silva" (mariana@tecnologia.io) — Cliente: "Inova Tech" — Perfil: badge "Cliente" — Status: Inativo (gray) — "12 Set, 2023"
  4. "Ricardo Borges" (r.borges@central.com.br) — Cliente: "Central Interna" — Perfil: badge "Equipe interna" — Status: Ativo — "Hoje, 08:30"
- Pagination footer: "Mostrando 1-4 de 1.284 usuários" + page numbers
```

---

### B9. Audit Trail (Trilha de Auditoria)

```
Create the audit trail/log screen of the B2B system "Central de Documentações" (Kern), Administrator profile.

Same Admin Portal sidebar (active item "Auditoria"), same topbar with search "Buscar logs por documento ou usuário...". Material Design 3 style, primary color #002045, font Inter.

CONTENT:
- Header: "Relatório de Auditoria" + "Rastreabilidade completa de todas as ações executadas no sistema."
- 4 KPI cards: "Ações Hoje: 1.284" (+12% vs. yesterday), "Novos Documentos: 42" (Últimas 24h), "Alertas de Permissão: 3" (in red, "Requer atenção"), "Usuários Ativos: 156" (Sessões simultâneas)
- Filter bar: dropdown "Filtrar por: Todos os tipos de ação" (options: Documento enviado / Documento publicado / Nova versão / Documento aprovado / Permissão alterada), two date fields (period "até"), button "Aplicar Filtros" and button "Exportar CSV"
- Log table with columns: Usuário (avatar + name + role), Ação (colored badge), Data e Hora, Cliente/Projeto, Documento (icon + filename), IP, Status (green "Sucesso" badge or amber "Atenção" badge)
- 4 example rows:
  1. "Ricardo Mendes" (Admin) — badge "Documento publicado" — "15 Out, 2023 14:23:45" — "Construtora Alfa / Torre Sul - Estrutural" — "plano_mestre_v4.pdf" — IP "192.168.1.45" — Sucesso
  2. "Juliana Silva" (Engenharia) — badge "Nova versão" — "15 Out, 2023 13:10:02" — "Mineradora Vale / Projeto Hidro-01" — "especif_tecnica_v2.docx" — IP "177.34.12.9" — Sucesso
  3. "Ana Costa" (Gestor) — badge "Permissão alterada" — "15 Out, 2023 11:45:12" — "Geral / Sistema de Arquivos" — "Acesso Grupo 2" — IP "10.0.0.125" — Atenção (amber)
  4. "Fabio Braga" (QA Specialist) — badge "Documento aprovado" — "15 Out, 2023 09:12:30" — "Petrobras BR / Plataforma P-74" — "check_lista_final.pdf" — IP "201.22.45.1" — Sucesso
- Footer: "Exibindo 1-20 de 1.284 resultados" + pagination

Simplified mobile navigation bar (Início, Docs, Auditoria, Ajustes).
```

---

### B10. Client (Tenant) Details (Detalhes do Cliente)

```
Create the details screen for a Client (contracting company/tenant) in the B2B system "Central de Documentações" (Kern), Administrator/Internal Team profile.

Same Admin Portal sidebar (active item "Clientes") and standard topbar. Breadcrumb "Clientes > Global Tech Solutions S.A." Material Design 3 style, primary color #002045, font Inter.

HEADER: large title "Global Tech Solutions S.A." + "Ativo" badge (green) + subtitle "Cliente desde Março de 2022 • CNPJ 12.345.678/0001-90". Buttons on the right: "Editar cliente" (outlined) and "Novo projeto" (filled, add icon).

Two-column layout (smaller left column 1/3, larger right column 2/3):

LEFT COLUMN:
- Card "Informações da Conta": Razão Social, CNPJ, Endereço, Segmento ("Infraestrutura & Logística"), contract start date
- Card "Contatos Principais": list of 2 contacts with avatar, name, role ("Gestor do cliente"), email and phone
- Card "Plano e Faturamento": badge "Plano Enterprise", "Renovação em: 15 Mar, 2025", storage usage bar (e.g. "42GB de 100GB utilizados")

RIGHT COLUMN:
- 3 side-by-side KPI cards: "Projetos ativos" (05), "Documentos publicados" (312), "Usuários vinculados" (18)
- "Projetos deste cliente" table with columns: Nome do Projeto, Status (badge: Ativo/Concluído/Arquivado), Documentos (count), Última atividade — 4 example rows with names like "Migração Cloud 2024", "Expansão Malha Norte"
- "Usuários vinculados a este cliente" table with columns: Nome, Papel (Gestor do cliente/Cliente), Status, Último acesso — 3 example rows

Add a three-dot menu in the top-right corner of the header with options "Suspender cliente" (red text) and "Exportar dados".
```

---

### B11. Project Details (Detalhes do Projeto)

```
Create the project details screen of the B2B system "Central de Documentações" (Kern), Administrator/Internal Team profile.

Same Admin Portal sidebar (active item "Projetos") and standard topbar. Breadcrumb "Clientes > Global Tech Solutions S.A. > Migração Cloud 2024". Material Design 3 style, primary color #002045, font Inter.

HEADER: title "Migração Cloud 2024" + status badge "Em andamento" (blue) + subtitle "Cliente: Global Tech Solutions S.A. • Início: 10 Jan, 2024 • Previsão de encerramento: 30 Jun, 2025". Button "Nova documentação" (filled, add icon) and button "Editar projeto" (outlined) on the right.

Two-column layout (smaller left column 1/3, larger right column 2/3):

LEFT COLUMN:
- Card "Resumo do Projeto": short scope description, Responsável técnico (avatar + name + role "Arquiteto Cloud Líder"), Categoria ("Infraestrutura/Segurança")
- Card "Progresso Geral": large circular progress bar showing "68%" with caption "17 de 25 documentos aprovados"
- Card "Linha do Tempo": 4 vertical milestones (Kickoff, Fase de Levantamento, Fase de Implementação [current, highlighted], Homologação Final) with dates

RIGHT COLUMN:
- 3 KPI cards: "Documentos totais" (25), "Pendentes de aprovação" (03, orange), "Pendentes de aceite do cliente" (02, red)
- "Documentos do Projeto" table with columns: Título, Tipo, Versão, Status (colored badge), Publicado em, Ações (view/download icons) — 4 example rows reusing names already used in other screens ("Arquitetura de Sistemas v2.0", "Plano de Backup e Disaster Recovery")
- "Atividade Recente do Projeto" section: compact timeline with 3 events (document approved, new version submitted, comment added)
```

---

### B12. Pending Approvals Queue (Fila de Aprovações Pendentes — listagem)

```
Create the consolidated "Aprovações Pendentes" listing screen of the B2B system "Central de Documentações" (Kern), Administrator/Internal Team/Client Manager profile — the full queue behind the Dashboard's "Ver todas" link.

Same Admin Portal sidebar (active item "Aprovações") and standard topbar ("Buscar por documento, cliente ou aprovador..."). Material Design 3 style, primary color #002045, font Inter.

CONTENT:
- Header: title "Aprovações Pendentes" + subtitle "Documentos aguardando parecer técnico ou homologação do cliente."
- 3 KPI cards: "Total pendente" (23), "Urgentes" (05, red, "SLA vencendo em 24h"), "Aguardando há mais de 7 dias" (08, amber)
- Filter panel: dropdown Cliente (Todos/Global Tech Solutions/Logística Global), dropdown Tipo de documento, dropdown Prioridade (Todas/Urgente/Normal), toggle "Somente atribuídas a mim"
- Table with columns: Documento (icon + name + version), Cliente/Projeto, Enviado por, Data de envio, Prioridade (badge "Urgente" red / "Normal" gray), Tempo em fila (e.g. "2 dias"), Ação (button "Revisar" that would lead to the focus-mode Approval Flow)
- 5 example rows varying priority and queue time, reusing technical document names already used in other screens
- Footer: "Exibindo 1-5 de 23 aprovações pendentes" + pagination

Add an alternative kanban-style card view with 2 columns — "Aguardando parecer técnico" and "Aguardando aceite do cliente" — each card showing the document name, client and priority badge, to illustrate an alternative way of organizing the work.
```

---

### B13. System Settings (Configurações do Sistema)

```
Create the "Configurações" screen of the B2B system "Central de Documentações" (Kern), Administrator profile.

Same Admin Portal sidebar (active item "Configurações") and standard topbar. Material Design 3 style, primary color #002045, font Inter.

CONTENT:
- Header: title "Configurações" + subtitle "Gerencie preferências globais, integrações e segurança da plataforma."
- Layout with vertical tabs on the left (~220px width) + content panel on the right:
  Tabs: "Geral" (active), "Segurança e Acesso", "Notificações", "Integrações", "Marca e Identidade Visual", "Backup e Retenção"

"GERAL" PANEL (active tab content):
- Card "Informações da Organização": field Nome da empresa operadora ("Kern Consultoria Técnica"), field Domínio corporativo, small logo upload dropzone
- Card "Preferências Regionais": dropdown Fuso horário ("America/Sao_Paulo (GMT-3)"), dropdown Idioma padrão ("Português (Brasil)"), dropdown Formato de data
- Card "Limites do Sistema": numeric field "Tamanho máximo de upload (MB)" with value 50, field "Dias de expiração de URLs assinadas" with value 5
- Fixed footer buttons: "Cancelar" (plain text) and "Salvar alterações" (filled, navy blue)

Also show, as a visual reference for the "Segurança e Acesso" tab (can be a second variation of the same screen): toggle "Exigir autenticação de dois fatores para Administradores", field "Duração máxima de sessão (minutos)", "Sessões ativas" list with device/IP/last activity and an "Encerrar" button per row.
```

---

### B14. My Profile (Meu Perfil — conta do Admin)

```
Create the "Meu Perfil" screen of the B2B system "Central de Documentações" (Kern), accessible from the "Admin User" avatar in the topbar, for any Internal Team profile (Administrador/Equipe interna).

Same Admin Portal sidebar (no specific active item, since it's accessed via the topbar) and standard topbar. Material Design 3 style, primary color #002045, font Inter.

CONTENT:
- Header: large circular avatar with initials, small overlapping camera button to change the photo; next to it, name "Ricardo Mendonça", role "Arquiteto Cloud Líder", role badge "Equipe interna"
- Card "Informações Pessoais": fields Nome completo, E-mail (read-only, with lock icon), Telefone, Cargo — button "Salvar alterações"
- Card "Segurança": button "Alterar senha" (opens an inline form with Senha atual/Nova senha/Confirmar nova senha), toggle "Autenticação de dois fatores" with status "Desativada"
- Card "Preferências de Notificação": list of toggles — "Notificar por e-mail quando um documento for aprovado", "Notificar quando eu for mencionado em um comentário", "Resumo semanal de atividades"
- Card "Sessões Ativas": list with 2 sessions (device, browser, approximate location, "Sessão atual" highlighted) and button "Encerrar todas as outras sessões"
```

---

## Section C — Client Portal (Portal do Cliente)

### C1. Client Portal — Home (Portal do Cliente — Início)

```
Create the home (dashboard) screen of the CLIENT PORTAL of a B2B system "Central de Documentações" (Kern) — a separate experience from the Admin Portal, for the Gestor do cliente / Cliente profiles.

Material Design 3 style, primary color #002045, font Inter, same visual tokens as the Admin Portal, but a DIFFERENT and leaner sidebar (this is the external client's experience, with no access to administration):

CLIENT SIDEBAR (280px), in this exact order:
1. dashboard — Início (ACTIVE)
2. description — Meus documentos
3. fact_check — Pendentes de aceite
4. folder_shared — Projetos
5. notifications — Notificações
6. settings — Minha conta
- Footer: logout — Log out
(do NOT include Clientes, Usuários, or Auditoria items — the client has no access to those areas)

TOPBAR: search "Buscar documentos ou projetos...", notification bell icon with alert, help icon, avatar + "Perfil"

CONTENT:
- Greeting "Olá, Marcos" + "Acompanhe aqui os documentos dos seus projetos ativos."
- 4 KPI cards: "Documentos disponíveis: 148" (+12 este mês), "Pendentes de aceite: 03" (in red, "Urgente"), "Projetos ativos: 07", "Últimas atualizações: Hoje"
- "Documentos recentes" section with a project selector (Todos os Projetos / Edifício Horizonte / Complexo Portuário Sul / Planta Industrial Nova) and button "Acessar biblioteca". Table with columns Documento, Projeto, Data, Status, Ações:
  1. "Memorial Descritivo de Instalações.pdf" (v2.4 • 4.2 MB) — Edifício Horizonte — 12 Mai, 2024 — green badge "Aprovado" — download button
  2. "Planta Baixa - Nível 02.dwg" (v1.0 • 18.7 MB) — Edifício Horizonte — 10 Mai, 2024 — red badge "Pendente Aceite" — history button
  3. "Cronograma Físico-Financeiro.xlsx" (v3.1 • 1.1 MB) — Complexo Portuário Sul — 08 Mai, 2024 — blue badge "Em Revisão" — view button
- Bottom highlight section in two parts:
  - Large card (solid navy blue background, white text): "Novo Projeto Disponível" with text about a newly released "Centro Logístico Industrial" + button "Ver Detalhes do Projeto" (decoration: large translucent architecture icon in the background)
  - Card "Ações rápidas": button "Enviar Evidência" (upload icon, "Upload de arquivos para revisão") and button "Falar com Consultor" (support icon, "Dúvidas sobre documentação")

Floating circular button in the bottom-right corner with a support/service icon.
Mobile navigation bar: Início, Documentos, Projetos, Conta.
```

---

### C2. Client Document Library (Biblioteca de Documentos do Cliente)

```
Create the "Biblioteca de Documentos" screen of the CLIENT PORTAL of a B2B system "Central de Documentações" (Kern), for the Gestor do cliente / Cliente profiles.

IMPORTANT: use the CLIENT SIDEBAR (the same one from the "Client Portal — Home" screen), NOT the Admin Portal sidebar:
1. dashboard — Início
2. description — Meus documentos (ACTIVE)
3. fact_check — Pendentes de aceite
4. folder_shared — Projetos
5. notifications — Notificações
6. settings — Minha conta
- Footer: logout — Log out

Material Design 3 style, primary color #002045, font Inter, Material Symbols Outlined icons. Same Client Portal topbar.

CONTENT:
- Header: "Biblioteca de Documentos" + "Acesse e visualize todos os arquivos técnicos e administrativos dos seus projetos."
- Filter panel: search field "Nome ou código do arquivo...", dropdown Projeto (Todos os Projetos / Expansão Planta Sul / Infra Hub Logístico), dropdown Tipo (Todos os Tipos / Relatório / Planta Baixa / Cronograma), dropdown Status (Qualquer Status / Aprovado / Em Revisão), button "Filtrar"
- Table with columns: Título do Documento (with a code, e.g. "DOC-2023-0892"), Tipo, Projeto, Versão, Status (colored badge), Data, Ações ("Visualizar" button + download icon)
- 4 example rows:
  1. "Relatório de Impacto Ambiental - V2" (DOC-2023-0892) — Relatório Técnico — Expansão Planta Sul — v2.4.0 — green badge "Aprovado" — 12 Out, 2023
  2. "Planta Baixa - Galpão Logístico" (DWG-2023-0112) — Planta / Desenho — Infra Hub Logístico — v1.0.2 — blue badge "Em Revisão" — 08 Out, 2023
  3. "Cronograma de Atividades Q4" (SCH-2023-005) — Cronograma — Expansão Planta Sul — v3.1.0 — green badge "Aprovado" — 29 Set, 2023
  4. "Memorial Descritivo Elétrico" (MEM-2023-442) — Memorial — Infra Hub Logístico — v1.2.0 — green badge "Aprovado" — 15 Set, 2023
- Footer: "Mostrando 4 de 24 documentos" + pagination

Also include an alternative empty state (for when the search finds no results): large icon of a search with no result, title "Nenhum documento encontrado", text suggesting adjusting the filters, button "Limpar filtros".

Mobile navigation bar: Início, Documentos (active), Projetos, Ajustes.
```

---

### C3. Pending Acceptance (Pendentes de Aceite — Portal do Cliente)

```
Create the "Pendentes de Aceite" screen of the CLIENT PORTAL of the B2B system "Central de Documentações" (Kern), for the Gestor do cliente/Cliente profiles.

Use the CLIENT SIDEBAR (Início, Meus documentos, Pendentes de aceite [ACTIVE, with a red "3" badge], Projetos, Notificações, Minha conta, footer Log out). Same Client Portal topbar. Material Design 3 style, primary color #002045, font Inter.

CONTENT:
- Header: title "Pendentes de Aceite" + subtitle "Documentos que aguardam sua homologação ou assinatura formal para avançar no projeto." + red badge "3 pendentes"
- Highlighted notice (soft amber background, alert icon): "Documentos não aceitos em até 5 dias úteis podem impactar o cronograma do projeto."
- List of cards (not a table) — one card per pending document, each with: file-type icon, document title, linked project, version, "Enviado há 3 dias", short context text ("Requer validação técnica da planta baixa revisada"), and two buttons: "Ver documento" (outlined) and "Aceitar e Assinar" (filled, signature icon)
- 3 example cards: "Planta Baixa - Nível 02.dwg" (Edifício Horizonte), "Termo de Responsabilidade Técnica.pdf" (Complexo Portuário Sul), "Cronograma Revisado v2.pdf" (Planta Industrial Nova)
- Alternative empty state (show as a variation): large green checkmark circle icon/illustration, title "Tudo em dia!", text "Você não tem nenhum documento pendente de aceite no momento."
```

---

### C4. Projects (Projetos — Portal do Cliente)

```
Create the "Meus Projetos" screen of the CLIENT PORTAL of the B2B system "Central de Documentações" (Kern), for the Gestor do cliente/Cliente profiles.

Use the CLIENT SIDEBAR (active item "Projetos"). Same Client Portal topbar. Material Design 3 style, primary color #002045, font Inter.

CONTENT:
- Header: title "Meus Projetos" + subtitle "Acompanhe o andamento de todos os projetos ativos da sua organização."
- Grid of project cards (3 columns), each card with: project name ("Edifício Horizonte"), status badge (Em andamento/Concluído/Planejamento), progress bar with percentage, count "42 documentos • 3 pendentes", Kern technical responsible (avatar + name), "Ver detalhes" button at the bottom of the card
- 3 example cards: "Edifício Horizonte" (68%, Em andamento), "Complexo Portuário Sul" (34%, Em andamento), "Planta Industrial Nova" (100%, Concluído, green badge)
- Bottom section "Linha do tempo consolidada": simple horizontal timeline showing recent milestones across projects (e.g. "Aprovação de plantas — Edifício Horizonte — Ontem", "Nova fase iniciada — Complexo Portuário Sul — 3 dias atrás")
```

---

### C5. Notifications (Notificações — Portal do Cliente)

```
Create the "Notificações" screen of the CLIENT PORTAL of the B2B system "Central de Documentações" (Kern), for the Gestor do cliente/Cliente profiles.

Use the CLIENT SIDEBAR (active item "Notificações"). Same Client Portal topbar. Material Design 3 style, primary color #002045, font Inter.

CONTENT:
- Header: title "Notificações" + subtitle "Acompanhe atualizações sobre seus documentos e projetos." + text button "Marcar todas como lidas" aligned right
- Filter tabs: "Todas" (active), "Não lidas", "Aprovações", "Documentos", "Sistema"
- Notification list (not a table), each item with: colored icon by type (green check for approval, blue document for a new file, amber alert for a pending item), notification text with partial bold (e.g. "Seu documento **Planta Baixa - Nível 02.dwg** foi aprovado"), relative timestamp ("Há 2 horas"), unread indicator (blue dot to the left of the item)
- 5 example items covering the different types: document approval, new version available, pending acceptance created, new project released, SLA reminder
- Footer: "Carregar notificações anteriores" (centered text button)
```

---

### C6. My Account (Minha Conta — Portal do Cliente)

```
Create the "Minha Conta" screen of the CLIENT PORTAL of the B2B system "Central de Documentações" (Kern), for the Gestor do cliente/Cliente profiles.

Use the CLIENT SIDEBAR (active item "Minha conta"). Same Client Portal topbar. Material Design 3 style, primary color #002045, font Inter.

CONTENT:
- Header: large avatar with initials "MA", name "Marcos Almeida", role "Gestor do Cliente", linked organization name "Inova Empreendimentos S.A." with badge "Conta Homologada"
- Card "Dados Pessoais": Nome completo, E-mail (read-only), Telefone, Cargo — button "Salvar alterações"
- Card "Segurança da Conta": button "Alterar senha", toggle "Autenticação de dois fatores"
- Card "Organização Vinculada": Razão social, CNPJ, Endereço, text "Para alterar dados cadastrais da empresa, contate seu consultor Kern"
- Card "Preferências de Comunicação": toggles — "Receber e-mail quando houver pendência de aceite", "Receber e-mail em novas publicações de documento", "Receber resumo semanal"
```

---

## Section D — Modals & Overlays (Modais e Sobreposições)

> These are not full-page screens — they are overlays (modals/dropdowns) that the interaction flows above require. Generate each one by asking Stitch to "add a modal/overlay" to the corresponding already-created screen, rather than as an isolated new screen.

### D1. Modal — Reject Document (Reprovar Documento — Detalhes do Documento)

```
Add a "Reprovar Documento" confirmation modal to the already-created "Document Details" screen, triggered by the "Reprovar" button in the approval bar.

Centered modal (~440px width, white background, rounded corners, dark semi-transparent overlay behind it):
- Header: alert icon in a light red circle, title "Reprovar Documento" in dark red, "X" close button in the top-right corner
- Supporting text: "Esta ação notificará o responsável pelo documento e reabrirá a versão para ajustes. Descreva tecnicamente o motivo."
- Required textarea "Motivo da Reprovação" (minimum 20 characters, character counter in the bottom-right corner of the field), placeholder "Ex: Inconsistência nos cálculos de drenagem na seção 3.2, revisar antes de reenviar."
- Modal footer: button "Cancelar" (plain text, gray) and button "Confirmar Reprovação" (filled, dark red, disabled until the minimum character count is reached)

Visual style consistent with the Kern design system (Material Design 3, Inter, error color #BA1A1A).
```

---

### D2. Modal — Invite New User (Convidar Novo Usuário)

```
Add an "Convidar Novo Usuário" modal to the already-created "User Management" screen, triggered by the "Novo usuário" button.

Centered modal (~480px width, white background, rounded corners):
- Header: title "Convidar Novo Usuário", subtitle "O convidado receberá um e-mail com um link de ativação válido por 72 horas.", "X" close button
- "E-mail do convidado" field with an envelope icon, placeholder "nome@empresa.com.br"
- "Nome completo" field (optional, supporting text "Pode ser preenchido pelo próprio usuário no aceite")
- "Papel de acesso" dropdown with options: Administrador, Equipe interna, Gestor do cliente, Cliente — each option showing a short description below when selected (e.g. "Gestor do cliente: aprova documentos e acompanha tudo do próprio projeto")
- "Cliente vinculado" dropdown (automatically disabled/hidden if the selected role is Administrador or Equipe interna), with search, placeholder "Selecione a empresa cliente..."
- Footer: button "Cancelar" and button "Enviar Convite" (filled, navy blue, send icon)

Include an alternative success state (variation of the same screen): green check icon, title "Convite enviado!", text "Um e-mail foi enviado para joao@empresa.com.br com as instruções de ativação.", button "Concluir".
```

---

### D3. User Actions Menu (Menu de Ações do Usuário — dropdown)

```
Add a dropdown menu to the already-created "User Management" screen, triggered by the three-dot icon in the "Ações" column of each table row.

Compact menu (~200px width, white background, light shadow, rounded corners, anchored to the right of the clicked icon):
- Item "Ver perfil completo" (eye icon)
- Item "Editar permissões" (pencil icon)
- Item "Reenviar convite" (envelope icon, visible only for users with status "Pendente" — show this variation as an example)
- Divider
- Item "Desativar usuário" (lock icon, amber text) — for active users
- Item "Remover usuário" (trash icon, red text)

Visual style consistent with the Kern design system, items with a light gray hover, icons aligned to the left of the text.
```

---

### D4. Modal — Audit Event Detail (Detalhe de Evento de Auditoria)

```
Add an "Detalhe do Evento" modal to the already-created "Audit Trail" screen, triggered by clicking any row in the log table.

Centered modal (~560px width, white background, rounded corners):
- Header: action badge (e.g. "Documento publicado", green), title "Evento #AUD-88291", "X" close button
- Metadata block in a 2-column grid: Usuário (avatar + name + role), full Data e Hora, IP Address, approximate location (e.g. "São Paulo, BR"), Cliente/Projeto, affected Documento (with icon), Status (Sucesso/Atenção badge)
- "Payload Técnico" section (monospace code block, dark gray background, light text) showing an example JSON with the event fields (action, resource_id, previous_status, new_status)
- "Assinatura Criptográfica" section: SHA-256 hash of the event with a copy button, text "Este registro é imutável e foi validado pelo ledger interno Kern"
- Footer: button "Fechar" (plain text) and button "Exportar este evento" (outlined, download icon)
```

---

### D5. Modal — New Document Version (Nova Versão de Documento)

```
Add an "Enviar Nova Versão" modal to the already-created "Document Management" screen, triggered by the "Nova versão" action that appears on hover in each table row.

Centered modal (~480px width, white background, rounded corners):
- Header: title "Nova Versão — Arquitetura de Sistemas v2.0", subtitle "A versão atual (v2.0) será preservada no histórico.", "X" close button
- "Número da nova versão" field pre-filled with the suggestion "v2.1" and helper text "Sugestão automática baseada no versionamento semântico"
- Dashed dropzone area with an upload icon, text "Arraste o novo arquivo aqui" / "PDF, DOCX, PNG até 50MB"
- "Notas da versão" field (textarea, optional), placeholder "Ex: Correção nos diagramas de rede da seção 2, conforme solicitado em revisão."
- Toggle "Reiniciar fluxo de aprovação" (enabled by default, with helper text "A nova versão entrará novamente em fila de revisão")
- Footer: button "Cancelar" and button "Enviar Nova Versão" (filled, navy blue, upload icon)
```

---

### D6. Modal — Confirm Document Archiving (Confirmar Arquivamento de Documento)

```
Add a simple "Arquivar Documento" confirmation modal to the already-created "Document Management" screen, triggered by the "Arquivar" action (red icon on row hover in the table).

Small centered modal (~400px width, white background, rounded corners):
- Archive box icon in a gray circle at the top, centered
- Centered title "Arquivar este documento?"
- Centered text: "\"Plano de Backup e Disaster Recovery\" deixará de aparecer nas listagens ativas e no Portal do Cliente. Esta ação pode ser revertida em até 30 dias pelo histórico de auditoria."
- Footer with two equal-width side-by-side buttons: "Cancelar" (outlined) and "Arquivar" (filled, dark neutral color, archive icon)
```

---

## Final Notes

- **Screen not included here:** `portal_de_governan_a_corporativa` has no wireframe — only a `DESIGN.md` with style tokens (already folded into the global design system instructions above). Treat it as a future backlog item with no regeneration prompt yet.
- **Applied fix:** prompt C2 (Client Document Library) already uses the correct Client Portal sidebar — the original export mistakenly reused the Admin Portal's menu for this screen.
- For screens with small variations between them (B4/B5, B6/B7, or between prompts C3–C6), generate the "main" version first and then ask Stitch to "duplicate and adjust" instead of generating from scratch — this tends to better preserve visual consistency between the two.
- **Behavior without a dedicated screen (no Stitch prompt needed):** a few items are pure behavior/routing, not new visual design — they don't need a Stitch prompt, just implementation: a 404/route-not-found error page, the real logout flow (calling `POST /auth/logout` before redirecting), and the reusable "More actions" dropdown on the Document Management table (Download/Edit/New version/Archive), which triggers modals D5 and D6 but whose own trigger dropdown follows the same pattern as D3.
- **Suggested implementation priority:** first prompts D1–D6 (modals), since they unlock actions that already have a button in the UI but no destination; then B10–B12 (Client Details, Project Details, Pending Approvals Queue) as they are central Admin Portal navigation; finally A2–A3 and B13–B14 plus C3–C6, which are secondary flows (authentication, settings, account) but equally anticipated by `ARQUITETURA.md`.
