# Proposta Comercial — Kern (Central de Documentações)

> Plataforma de gestão documental e governança para relacionamento com clientes B2B

---

## 1. Resumo Executivo

O **Kern** é uma plataforma web sob medida para empresas que precisam **organizar, aprovar e formalizar a entrega de documentação técnica e contratual** para seus clientes — substituindo a troca de arquivos por e-mail, planilhas de controle paralelas e a falta de rastreabilidade sobre quem aprovou o quê e quando.

Com o Kern, cada cliente passa a ter um **portal próprio e isolado**, onde acompanha em tempo real o status dos seus documentos (relatórios, manuais, plantas, contratos, termos de aceite), participa do fluxo de aprovação e mantém um histórico auditável de toda a comunicação documental do projeto.

O protótipo visual completo do produto **já foi desenvolvido** (17 telas, cobrindo login, dashboard administrativo, gestão de documentos, fluxo de aprovação, gestão de usuários, trilha de auditoria e portal do cliente), o que reduz significativamente o risco e o tempo de desenvolvimento em relação a um projeto que começaria do zero.

---

## 2. O Problema

Empresas que prestam serviços técnicos recorrentes a múltiplos clientes (engenharia, consultoria, infraestrutura, TI) hoje costumam gerenciar documentação de projeto de forma fragmentada:

- Documentos técnicos trocados por e-mail, sem controle de versão confiável.
- Aprovações informais ("ok, pode seguir" numa thread de e-mail), sem registro formal de quem aprovou e com base em qual versão.
- Nenhuma visibilidade centralizada de quais documentos estão pendentes de aceite do cliente.
- Ausência de trilha de auditoria — em caso de disputa ou auditoria externa, é difícil reconstruir quem acessou, aprovou ou alterou um documento e quando.
- Cada cliente pede um formato diferente de acompanhamento, gerando retrabalho manual.

## 3. A Solução

O Kern centraliza todo esse fluxo em uma única plataforma com dois ambientes conectados:

### 3.1 Portal Administrativo (uso interno da equipe)
Onde a equipe técnica gerencia todos os clientes, projetos e documentos a partir de um único painel:
- Visão consolidada de clientes, projetos e volume de documentos publicados.
- Cadastro de novos documentos com metadados completos (tipo, categoria, versão, responsável, visibilidade).
- Fila de aprovações pendentes com priorização visual (urgente/em análise).
- Gestão de usuários e permissões por cliente.
- Trilha de auditoria completa e exportável.

### 3.2 Portal do Cliente (uso do cliente contratante)
Um ambiente exclusivo e isolado por empresa cliente, onde o contratante:
- Visualiza todos os documentos disponíveis do seu projeto.
- Recebe alertas de documentos pendentes de aceite.
- Aprova ou solicita revisão de documentos formalmente, com justificativa registrada.
- Acompanha o histórico de versões e comentários.
- Envia evidências e fala diretamente com o consultor responsável.

### 3.3 Fluxo de Aprovação Formal
O coração do produto: quando um documento é enviado para aprovação, o aprovador designado (um gestor do lado do cliente, ou a própria equipe interna) recebe uma tela dedicada com checklist de verificação, visualização do conteúdo e duas ações claras — **Aprovar** ou **Reprovar** (com justificativa obrigatória). A decisão é registrada, notificada automaticamente ao responsável e some da fila de pendências — sem ambiguidade sobre o status do documento a qualquer momento.

### 3.4 Trilha de Auditoria
Todo evento relevante do sistema — envio de documento, publicação, nova versão, aprovação, alteração de permissão — é registrado automaticamente com usuário, data/hora, IP de origem e resultado, com filtros por período e ação, e exportação em CSV para fins de compliance ou auditoria externa.

---

## 4. Perfis de Acesso

| Perfil | Quem é | O que pode fazer |
|---|---|---|
| **Administrador** | Equipe interna, gestão do sistema | Acesso completo: todos os clientes, projetos, documentos, usuários e auditoria |
| **Equipe interna** | Time técnico/operacional | Cria e gerencia documentação, participa de aprovações |
| **Gestor do cliente** | Ponto focal do lado do cliente contratante | Aprova/reprova documentos, acompanha tudo do próprio projeto |
| **Cliente** | Usuário final da empresa contratante | Visualiza, baixa e aceita documentos do próprio projeto |

Cada empresa cliente enxerga **apenas seus próprios dados** — isolamento total entre clientes é um princípio central do produto.

---

## 5. Estado Atual do Projeto

✅ **Já concluído:**
- Design completo e validado de 17 telas, cobrindo os dois portais (Admin e Cliente) e todos os fluxos-chave (login, dashboard, gestão de documentos, aprovação, usuários, auditoria).
- Identidade visual definida (paleta, tipografia, componentes) — pronta para implementação.

🔜 **Próxima etapa:** desenvolvimento full-stack da plataforma (front-end + back-end + banco de dados + infraestrutura), a partir do design já aprovado.

Por já existir o design pronto e validado, o desenvolvimento pode começar imediatamente pela construção técnica, sem etapa adicional de descoberta/wireframing — o que reduz prazo e risco em relação a um projeto típico do zero.

---

## 6. Escopo da Entrega

| Entregável | Descrição |
|---|---|
| Portal Administrativo completo | Dashboard, gestão de clientes/projetos/documentos, fluxo de aprovação, gestão de usuários, trilha de auditoria, configurações |
| Portal do Cliente completo | Dashboard, biblioteca de documentos, pendências de aceite, notificações, conta |
| Autenticação e controle de acesso | Login seguro, convite de novos usuários por e-mail, permissões por papel e por cliente |
| Armazenamento de documentos | Upload de arquivos (PDF, DOCX, imagens) com controle de versão e visualização integrada |
| Notificações | Alertas automáticos por e-mail/painel em decisões de aprovação e pendências |
| Infraestrutura e deploy | Ambiente de produção configurado, com backups e monitoramento básico |

**Fora de escopo nesta fase** (podem ser propostos como evolução futura): módulo de faturamento integrado, assinatura eletrônica avançada com certificado digital, aplicativo mobile nativo, portal de "Governança Corporativa" (mencionado no design mas ainda sem especificação funcional).

---

## 7. Cronograma Estimado

Desenvolvimento estruturado em **10 sprints semanais** (~2,5 meses), com entregas incrementais testáveis a cada etapa:

| Fase | Semanas | Entrega |
|---|---|---|
| Fundação | 1–2 | Ambiente configurado, autenticação, cadastro de clientes e usuários |
| Núcleo documental | 3–4 | Cadastro e gestão de documentos, upload e versionamento |
| Aprovação | 5 | Fluxo completo de aprovação/reprovação com notificações |
| Colaboração | 6 | Comentários em documentos, notificações automáticas |
| Portal do Cliente | 7 | Ambiente exclusivo do cliente, pendências de aceite |
| Governança | 8 | Trilha de auditoria completa e exportação |
| Estabilização | 9–10 | Testes ponta a ponta, segurança, deploy em produção |

Cada sprint entrega funcionalidade testável — o cliente acompanha o progresso semanalmente, sem esperar até o final para ver o produto funcionando.

---

## 8. Por que este investimento faz sentido

- **Redução de risco operacional:** elimina aprovações informais por e-mail, criando um registro formal e auditável de toda decisão sobre documentos de projeto.
- **Profissionalização da relação com o cliente:** um portal dedicado eleva a percepção de organização e transparência perante os clientes contratantes.
- **Compliance e auditoria:** trilha de auditoria completa facilita respostas a auditorias externas ou disputas contratuais.
- **Escalabilidade:** a arquitetura multi-cliente permite atender dezenas de empresas contratantes simultaneamente sem retrabalho por cliente.
- **Time-to-market reduzido:** com o design já pronto, o prazo de entrega é significativamente menor do que um projeto equivalente partindo do zero.

---

## 9. Próximos Passos

1. Validação final do escopo e cronograma descritos nesta proposta.
2. Definição de infraestrutura (hospedagem, domínio, e-mail transacional).
3. Início da Sprint 0 (ambiente + fundação).

---

*Documento preparado a partir do protótipo funcional já desenvolvido para o projeto Kern (Central de Documentações). Para o detalhamento técnico completo de arquitetura, banco de dados e API, ver [ARQUITETURA.md](ARQUITETURA.md).*
