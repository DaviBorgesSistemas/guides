# Guia de Estudos - Stack de IA Moderno (guia-ia.html)

Página única interativa de guia de estudos que organiza, em cinco tópicos e um roteiro sequencial, o aprendizado de Docker, modelos de IA (Ollama e APIs), n8n, MCP e MCPs práticos. Destinada a quem quer montar um stack de IA local/híbrido do zero; protótipo funcional, com progresso mantido apenas em memória.

## 1. Visão geral e objetivo

O título da página é "Guia de Estudos - Stack de IA Moderno" e o subtítulo "MCP · Ollama · n8n · Docker - do zero ao stack completo". O guia sugere uma ordem de estudo (Docker, Modelos de IA, n8n, MCP, MCPs por Ferramenta), com passos expansíveis, links de recursos e marcação de conclusão com barras de progresso.

## 2. Conteúdo

Arquivo único (375 linhas).

| Parte | Tipo | Para que serve |
|---|---|---|
| `<style>` | CSS | Tema escuro, header, banner, roadmap, abas, passos, CTA, dica |
| Corpo HTML | HTML | Cabeçalho, banner "Por onde começar?", contêineres de roadmap, abas e conteúdo, rodapé |
| `<script>` | JavaScript | Dados dos tópicos (`topics`), roteiro (`roadmap`), estado e `render()` |

## 3. Funcionalidades e fluxos

- **Banner inicial**: orienta instalar o Docker Desktop e rodar `docker run hello-world`; botão "Começar com Docker" leva ao tópico Docker.
- **Roadmap**: botões numerados (1° a 5°) com título, contagem de passos concluídos e barra de progresso; setas entre eles.
- **Abas**: uma por tópico, com emoji; a ativa assume a cor do tópico.
- **Cabeçalho do tópico**: tag, título, subtítulo, selos de nível e duração, selo de progresso (X/Y passos) e barra de progresso.
- **Passos (acordeão)**: clicar expande um passo por vez (o primeiro abre ao trocar de tópico); dentro, texto, lista de recursos (links externos em nova aba) e botão "Marcar como feito"/"Concluído". Passo concluído fica com número substituído por marca, título riscado e opacidade reduzida.
- **CTA de próximo tópico**: ao concluir todos os passos do tópico atual (e se existir próximo no roadmap), aparece "Tópico concluído! Próximo passo: ..." com botão "Continuar".
- **Dica**: caixa com dica por tópico.

### Tópicos embutidos

| id | Título | Nível | Duração | Passos |
|---|---|---|---|---|
| docker | Docker | Iniciante a Intermediário | 1 semana | 6 (conceitos, instalação, comandos, docker-compose do stack, volumes, GPU) |
| ollama | Modelos de IA | Iniciante | 3-5 dias | 6 (Ollama, modelos locais, APIs na nuvem, LiteLLM, Open WebUI, escolha do modelo) |
| n8n | n8n | Intermediário | 1-2 semanas | 5 (o que é, Docker, nodes de IA, primeiro agente, n8n + Ollama) |
| mcp | MCP - Protocolo | Intermediário | 1-2 semanas | 4 (o que é, primeiro servidor, MCPs oficiais, descobrir mais) |
| mcps-praticos | MCPs por Ferramenta | Intermediário a Avançado | 1 semana | 7 (Figma, Google Workspace, GitHub, Notion, Browser, Banco de dados, Slack) |

Cada passo tem `title`, `content` e `resources` (rótulo e URL), apontando para documentação oficial e repositórios (docs.docker.com, ollama.ai, docs.n8n.io, modelcontextprotocol.io, github.com, etc.).

## 4. Arquitetura e tecnologias

- **Stack**: HTML/CSS/JS puros, sem CDN, sem bibliotecas; fonte `Segoe UI`/system-ui. Os únicos recursos externos são os links dos passos.
- **Dados**: array `topics` (campos `id, emoji, tag, title, subtitle, color, accent, level, duration, description, tip, steps`) e array `roadmap` (`order`, `id`).
- **Estado**: `activeId` (tópico ativo), `openStep` (passo aberto, -1 para nenhum), `completed` (objeto com chaves `"<id>-<índice>"`).

| Função | Papel |
|---|---|
| `topicProgress(id)` | Retorna `{done, total, pct}` do tópico |
| `setActive(id)` | Troca de tópico e abre o primeiro passo |
| `toggleStep(i)` | Abre/fecha passo |
| `markDone(id, i)` | Alterna conclusão do passo |
| `render()` | Reconstrói roadmap, abas e conteúdo por template strings com `innerHTML`; usa o estado e as cores do tópico |

Os handlers são inline (`onclick`). O conteúdo dos passos é inserido como HTML sem escape (dados confiáveis, embutidos).

## 5. Design e identidade visual

- Tema escuro fixo: fundo `#0f0f14`, texto `#e2e8f0`, header com gradiente `#1a1a2e` a `#0f3460`, banner verde (`#0c1a10`, `#4ade80`).
- Cada tópico tem cor de destaque e cor de acento: Docker `#93C5FD`/`#1D4ED8`, Ollama `#FDE68A`/`#D97706`, n8n `#C4B5FD`/`#7C3AED`, MCP `#6EE7B7`/`#059669`, MCPs práticos `#F9A8D4`/`#BE185D`.
- Emojis são usados como ícones na interface (conteúdo do próprio arquivo).
- Largura de conteúdo 860px; breakpoint de 600px reduz o padding.

## 6. Como visualizar ou executar

Abrir `projects/proto/guia-ia.html` em um navegador. Não requer servidor nem build; os links dos recursos exigem internet.

## 7. Pendências e próximos passos visíveis

Não há TODOs explícitos. O próprio guia sugere como próximos passos operacionais: instalar Docker Desktop e validar com `hello-world`.

## 8. Lacunas e inconsistências

- O progresso (`completed`) não é persistido: recarregar zera tudo.
- Há uma classe `.tab-btn.active` vazia no CSS; o estilo ativo é aplicado via estilo inline.
- Os tópicos "Modelos de IA" (id `ollama`) têm abas e roadmap com títulos diferentes do id, o que pode confundir manutenção (inferido).
- Informações de modelos, estrelas de repositórios ("30k+ stars", "11k+", "15k+") e nomes de modelos são pontuais e podem estar desatualizadas; o arquivo não indica data.
- Comando `npx @modelcontextprotocol/server-github` e outros são citados como instruções, sem validação no arquivo.
- Conteúdo dos passos é inserido sem sanitização (aceitável para dados embutidos).

## 9. Fontes

- `projects/proto/guia-ia.html` (leitura integral, 375 linhas).
