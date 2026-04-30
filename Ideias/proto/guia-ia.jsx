import { useState } from "react";

const topics = [
  {
    id: "docker",
    emoji: "🐳",
    tag: "Infraestrutura",
    title: "Docker",
    subtitle: "Comece aqui — é a base de tudo",
    color: "#93C5FD",
    accent: "#1D4ED8",
    level: "Iniciante → Intermediário",
    duration: "1 semana",
    description:
      "Docker permite isolar cada serviço do seu stack de IA em containers independentes. Com ele você sobe Ollama, n8n e qualquer ferramenta com um único comando, sem bagunçar seu sistema.",
    steps: [
      {
        title: "Conceitos fundamentais",
        content:
          "Image = template imutável. Container = instância rodando. Volume = dados persistentes fora do container. Network = comunicação entre containers. docker-compose = orquestrar múltiplos containers.",
        resources: [
          { label: "Docker Getting Started", url: "https://docs.docker.com/get-started/" },
          { label: "Docker Desktop", url: "https://www.docker.com/products/docker-desktop/" },
        ],
      },
      {
        title: "Instalar o Docker Desktop",
        content:
          "Baixe o Docker Desktop para Windows, Mac ou Linux em docker.com. Após instalar, abra o terminal e rode `docker run hello-world` — se aparecer uma mensagem de boas-vindas, está funcionando.",
        resources: [
          { label: "Docker Desktop Download", url: "https://www.docker.com/products/docker-desktop/" },
        ],
      },
      {
        title: "Primeiros comandos essenciais",
        content:
          "`docker ps` lista containers rodando. `docker images` lista imagens baixadas. `docker run -d -p 8080:80 nginx` sobe um servidor web. `docker stop <id>` para um container. `docker logs <id>` vê o que está acontecendo.",
        resources: [
          { label: "Docker CLI Reference", url: "https://docs.docker.com/reference/cli/docker/" },
        ],
      },
      {
        title: "docker-compose.yml para o stack de IA",
        content:
          "Crie um arquivo docker-compose.yml com serviços: ollama, open-webui, n8n e postgres. Defina uma network compartilhada para que os containers se comuniquem pelo nome do serviço.",
        resources: [
          { label: "Compose File Reference", url: "https://docs.docker.com/compose/compose-file/" },
        ],
      },
      {
        title: "Volumes e persistência de dados",
        content:
          "Sempre defina volumes para dados que devem sobreviver a restarts: modelos do Ollama, dados do n8n, banco de dados do Postgres. Sem volume = dados perdidos ao recriar o container.",
        resources: [
          { label: "Docker Volumes Docs", url: "https://docs.docker.com/storage/volumes/" },
        ],
      },
      {
        title: "GPU no Docker (para Ollama)",
        content:
          "Para usar GPU NVIDIA: instale nvidia-container-toolkit e adicione `deploy.resources.reservations.devices` no compose com driver=nvidia. Sem GPU? Tudo bem, CPU funciona para modelos pequenos.",
        resources: [
          { label: "Ollama Docker GPU", url: "https://github.com/ollama/ollama/blob/main/docs/docker.md" },
          { label: "NVIDIA Container Toolkit", url: "https://docs.nvidia.com/datacenter/cloud-native/container-toolkit/latest/install-guide.html" },
        ],
      },
    ],
  },
  {
    id: "ollama",
    emoji: "🦙",
    tag: "LLM Local",
    title: "Ollama",
    subtitle: "Modelos de IA no seu computador",
    color: "#FDE68A",
    accent: "#D97706",
    level: "Iniciante",
    duration: "3–5 dias",
    description:
      "Ollama permite rodar grandes modelos de linguagem (LLMs) localmente, sem depender de APIs pagas, com privacidade total dos seus dados.",
    steps: [
      {
        title: "Instalação do Ollama",
        content:
          "Download direto em ollama.ai. Disponível para macOS, Linux e Windows. Após instalar, um serviço sobe automaticamente na porta 11434. Ou suba via Docker com `docker run -d -p 11434:11434 ollama/ollama`.",
        resources: [
          { label: "ollama.ai — Download", url: "https://ollama.ai" },
        ],
      },
      {
        title: "Rodando seu primeiro modelo",
        content:
          "No terminal: `ollama run llama3.2` — ele baixa e inicia um chat. Use `ollama list` para ver modelos instalados e `ollama pull mistral` para baixar sem iniciar. Para hardware modesto, comece com llama3.2:3b.",
        resources: [
          { label: "Ollama Model Library", url: "https://ollama.ai/library" },
        ],
      },
      {
        title: "API REST local",
        content:
          "Ollama expõe uma API compatível com OpenAI em http://localhost:11434. Você pode usar qualquer cliente que suporte OpenAI (LangChain, LiteLLM, n8n) apontando para localhost.",
        resources: [
          { label: "Ollama API Docs", url: "https://github.com/ollama/ollama/blob/main/docs/api.md" },
        ],
      },
      {
        title: "Modelos recomendados por uso",
        content:
          "Llama 3.2 3B (rápido, pouca RAM), Llama 3.2 8B (qualidade boa), Mistral (raciocínio), CodeLlama (código), Phi-3 (leve), Gemma 2 (Google, ótimo custo-benefício), Qwen2.5 (multilingual, bom em português).",
        resources: [
          { label: "Comparativo de modelos", url: "https://ollama.ai/library" },
        ],
      },
      {
        title: "Ollama + Open WebUI",
        content:
          "Open WebUI é uma interface gráfica (estilo ChatGPT) para usar com Ollama. Roda em Docker com um único comando e oferece histórico, upload de documentos (RAG) e múltiplos modelos.",
        resources: [
          { label: "Open WebUI GitHub", url: "https://github.com/open-webui/open-webui" },
        ],
      },
    ],
  },
  {
    id: "n8n",
    emoji: "⚡",
    tag: "Automação",
    title: "n8n",
    subtitle: "Automação de fluxos com IA",
    color: "#C4B5FD",
    accent: "#7C3AED",
    level: "Intermediário",
    duration: "1–2 semanas",
    description:
      "n8n é uma plataforma de automação low-code/no-code que conecta centenas de serviços. Com nodes de IA, você cria pipelines inteligentes sem escrever muito código.",
    steps: [
      {
        title: "O que é n8n e por que usá-lo?",
        content:
          "n8n é open-source, auto-hospedável e tem nodes nativos para OpenAI, Anthropic, Ollama e agentes de IA. Substitui Zapier/Make quando você quer controle total e privacidade.",
        resources: [
          { label: "n8n.io", url: "https://n8n.io" },
          { label: "n8n no Docker Hub", url: "https://hub.docker.com/r/n8nio/n8n" },
        ],
      },
      {
        title: "Subindo n8n com Docker",
        content:
          "`docker run -p 5678:5678 -v ~/.n8n:/home/node/.n8n n8nio/n8n` — abre em localhost:5678. Para produção, use docker-compose com volume persistente e variáveis de ambiente.",
        resources: [
          { label: "n8n Docker Docs", url: "https://docs.n8n.io/hosting/installation/docker/" },
        ],
      },
      {
        title: "Nodes de IA no n8n",
        content:
          "Nodes importantes: AI Agent, OpenAI Chat Model, Anthropic Chat Model, Ollama Chat Model, Vector Store, Embeddings, Tool nodes (para criar tools que o agente usa).",
        resources: [
          { label: "n8n AI Nodes", url: "https://docs.n8n.io/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain.agent/" },
        ],
      },
      {
        title: "Criando seu primeiro agente",
        content:
          "1. Adicione trigger (Webhook ou Manual). 2. Adicione AI Agent node. 3. Conecte um Chat Model (OpenAI ou Ollama). 4. Adicione Tools (Calculator, HTTP Request, etc). 5. Execute e teste.",
        resources: [
          { label: "n8n AI Agent Tutorial", url: "https://docs.n8n.io/advanced-ai/intro-tutorial/" },
        ],
      },
      {
        title: "Integrando n8n + Ollama",
        content:
          "No node 'Ollama Chat Model', aponte para http://ollama:11434 (se ambos em Docker na mesma rede) ou http://host.docker.internal:11434 (Ollama no host, n8n em Docker).",
        resources: [
          { label: "n8n + Ollama Guide", url: "https://docs.n8n.io/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain.lmollama/" },
        ],
      },
    ],
  },
  {
    id: "mcp",
    emoji: "🔌",
    tag: "Protocolo",
    title: "MCP & Skills",
    subtitle: "Model Context Protocol",
    color: "#6EE7B7",
    accent: "#059669",
    level: "Intermediário",
    duration: "1–2 semanas",
    description:
      "MCP é um protocolo aberto criado pela Anthropic que permite que modelos de IA se conectem a ferramentas externas, APIs e fontes de dados de forma padronizada.",
    steps: [
      {
        title: "O que é MCP?",
        content:
          "Model Context Protocol define como um modelo de IA conversa com 'servidores' externos. Pense como um USB universal para IA — qualquer ferramenta que implemente o protocolo pode ser plugada.",
        resources: [
          { label: "Documentação oficial MCP", url: "https://modelcontextprotocol.io" },
          { label: "Anthropic MCP Guide", url: "https://docs.anthropic.com/en/docs/build-with-claude/mcp" },
        ],
      },
      {
        title: "Arquitetura: Host, Client e Server",
        content:
          "Host = aplicação que usa o LLM (ex: Claude Desktop). Client = instância que conecta ao servidor MCP. Server = processo leve que expõe ferramentas, recursos e prompts.",
        resources: [
          { label: "MCP Architecture Docs", url: "https://modelcontextprotocol.io/docs/concepts/architecture" },
        ],
      },
      {
        title: "Criando seu primeiro servidor MCP",
        content:
          "Use o SDK oficial (Python ou TypeScript). Defina 'tools' com nomes, descrições e schemas de entrada. O modelo chama automaticamente quando necessário.",
        resources: [
          { label: "Python SDK", url: "https://github.com/modelcontextprotocol/python-sdk" },
          { label: "TypeScript SDK", url: "https://github.com/modelcontextprotocol/typescript-sdk" },
        ],
      },
      {
        title: "Skills no Claude.ai",
        content:
          "Skills são arquivos SKILL.md que descrevem capacidades ao Claude. Funcionam como memória de procedimento: ensinam o modelo a executar tarefas complexas de forma consistente.",
        resources: [
          { label: "Claude Skills (claude.ai)", url: "https://claude.ai" },
        ],
      },
      {
        title: "Servidores MCP prontos para usar",
        content:
          "Existem servidores MCP públicos para GitHub, Google Drive, Slack, bancos de dados SQL, filesystem local e muito mais. Você pode conectar sem escrever código.",
        resources: [
          { label: "MCP Servers Registry", url: "https://github.com/modelcontextprotocol/servers" },
        ],
      },
    ],
  },
];

const roadmap = [
  { order: 1, id: "docker", label: "Docker", desc: "Base para tudo" },
  { order: 2, id: "ollama", label: "Ollama", desc: "Modelos locais" },
  { order: 3, id: "n8n", label: "n8n", desc: "Automações" },
  { order: 4, id: "mcp", label: "MCP & Skills", desc: "Agentes avançados" },
];

export default function StudyGuide() {
  const [active, setActive] = useState("docker");
  const [openStep, setOpenStep] = useState(0);
  const [completed, setCompleted] = useState({});

  const topic = topics.find((t) => t.id === active);
  const currentIndex = roadmap.findIndex((r) => r.id === active);
  const nextTopic = roadmap[currentIndex + 1];

  function toggleComplete(topicId, stepIndex) {
    const key = `${topicId}-${stepIndex}`;
    setCompleted((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  function topicProgress(topicId) {
    const t = topics.find((x) => x.id === topicId);
    const done = t.steps.filter((_, i) => completed[`${topicId}-${i}`]).length;
    return { done, total: t.steps.length, pct: Math.round((done / t.steps.length) * 100) };
  }

  const prog = topicProgress(active);

  return (
    <div style={{ fontFamily: "'Segoe UI', system-ui, sans-serif", background: "#0f0f14", minHeight: "100vh", color: "#e2e8f0" }}>

      {/* Header */}
      <div style={{ background: "linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)", padding: "2.5rem 2rem 2rem", borderBottom: "1px solid #1e293b" }}>
        <div style={{ maxWidth: 860, margin: "0 auto" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "0.5rem" }}>
            <span style={{ fontSize: "1.75rem" }}>🧠</span>
            <span style={{ fontSize: "0.7rem", letterSpacing: "0.2em", textTransform: "uppercase", color: "#64748b", fontWeight: 600 }}>Guia de Estudos</span>
          </div>
          <h1 style={{ margin: 0, fontSize: "clamp(1.6rem, 4vw, 2.4rem)", fontWeight: 800, letterSpacing: "-0.03em", color: "#f8fafc" }}>
            Stack de IA Moderno
          </h1>
          <p style={{ margin: "0.5rem 0 0", color: "#94a3b8", fontSize: "0.95rem" }}>
            MCP · Ollama · n8n · Docker — do zero ao stack completo
          </p>
        </div>
      </div>

      {/* START HERE banner */}
      <div style={{ background: "#0c1a10", borderBottom: "1px solid #14532d", padding: "1rem 2rem" }}>
        <div style={{ maxWidth: 860, margin: "0 auto", display: "flex", flexWrap: "wrap", alignItems: "center", gap: "1rem", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "flex-start", gap: "0.75rem" }}>
            <span style={{ fontSize: "1.3rem", lineHeight: 1 }}>🚀</span>
            <div>
              <div style={{ fontWeight: 800, fontSize: "0.88rem", color: "#4ade80", marginBottom: "0.2rem" }}>Por onde começar?</div>
              <p style={{ margin: 0, fontSize: "0.82rem", color: "#86efac", lineHeight: 1.6, maxWidth: 560 }}>
                Instale o <strong>Docker Desktop</strong> primeiro. Depois rode <code style={{ background: "#0f2d1a", padding: "0.1rem 0.4rem", borderRadius: 4, fontSize: "0.8rem" }}>docker run hello-world</code> no terminal — se funcionar, você já está pronto para tudo mais.
              </p>
            </div>
          </div>
          <button
            onClick={() => { setActive("docker"); setOpenStep(0); }}
            style={{ background: "#16a34a", color: "#fff", border: "none", borderRadius: 8, padding: "0.5rem 1.1rem", fontWeight: 700, fontSize: "0.82rem", cursor: "pointer", whiteSpace: "nowrap" }}
          >
            Começar com Docker →
          </button>
        </div>
      </div>

      {/* Roadmap */}
      <div style={{ background: "#111827", borderBottom: "1px solid #1e293b", padding: "1.1rem 2rem", overflowX: "auto" }}>
        <div style={{ maxWidth: 860, margin: "0 auto", display: "flex", alignItems: "center", gap: "0.5rem", minWidth: "fit-content" }}>
          <span style={{ fontSize: "0.68rem", letterSpacing: "0.15em", textTransform: "uppercase", color: "#475569", marginRight: "0.4rem", whiteSpace: "nowrap" }}>Caminho →</span>
          {roadmap.map((r, i) => {
            const t = topics.find((x) => x.id === r.id);
            const p = topicProgress(r.id);
            const isActive = active === r.id;
            return (
              <div key={r.id} style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
                <button
                  onClick={() => { setActive(r.id); setOpenStep(0); }}
                  style={{
                    position: "relative", display: "flex", flexDirection: "column", alignItems: "center",
                    padding: "0.45rem 0.85rem", borderRadius: 8, border: "none", cursor: "pointer",
                    background: isActive ? t.accent : "#1e293b",
                    color: isActive ? "#fff" : "#94a3b8",
                    transition: "all 0.2s", whiteSpace: "nowrap", overflow: "hidden"
                  }}
                >
                  {p.pct > 0 && (
                    <div style={{ position: "absolute", bottom: 0, left: 0, height: 3, width: `${p.pct}%`, background: isActive ? "#fff5" : t.color, borderRadius: 2 }} />
                  )}
                  <span style={{ fontSize: "0.6rem", opacity: 0.7 }}>{r.order}°</span>
                  <span style={{ fontSize: "0.78rem", fontWeight: 700 }}>{r.label}</span>
                  <span style={{ fontSize: "0.58rem", opacity: 0.7 }}>{p.done}/{p.total}</span>
                </button>
                {i < roadmap.length - 1 && <span style={{ color: "#334155", fontSize: "1rem" }}>›</span>}
              </div>
            );
          })}
        </div>
      </div>

      {/* Topic tabs */}
      <div style={{ background: "#0f0f14", borderBottom: "1px solid #1e293b", padding: "0 2rem", overflowX: "auto" }}>
        <div style={{ maxWidth: 860, margin: "0 auto", display: "flex", minWidth: "fit-content" }}>
          {topics.map((t) => (
            <button
              key={t.id}
              onClick={() => { setActive(t.id); setOpenStep(0); }}
              style={{
                padding: "0.85rem 1rem", background: "none", border: "none",
                borderBottom: active === t.id ? `2.5px solid ${t.color}` : "2.5px solid transparent",
                color: active === t.id ? t.color : "#64748b",
                fontWeight: 700, fontSize: "0.8rem", cursor: "pointer", transition: "all 0.2s",
                display: "flex", alignItems: "center", gap: "0.35rem", whiteSpace: "nowrap"
              }}
            >
              {t.emoji} {t.title}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div style={{ maxWidth: 860, margin: "0 auto", padding: "2rem" }}>

        {/* Topic header */}
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-start", justifyContent: "space-between", gap: "1rem", marginBottom: "1.5rem" }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", marginBottom: "0.4rem" }}>
              <span style={{ fontSize: "2rem" }}>{topic.emoji}</span>
              <span style={{ fontSize: "0.65rem", letterSpacing: "0.15em", textTransform: "uppercase", color: topic.color, fontWeight: 700, background: topic.accent + "22", padding: "0.2rem 0.6rem", borderRadius: 4 }}>{topic.tag}</span>
            </div>
            <h2 style={{ margin: 0, fontSize: "1.6rem", fontWeight: 800, color: "#f1f5f9" }}>{topic.title}</h2>
            <p style={{ margin: "0.2rem 0 0", color: "#64748b", fontSize: "0.85rem" }}>{topic.subtitle}</p>
          </div>
          <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap", alignItems: "center" }}>
            {[{ icon: "📊", val: topic.level }, { icon: "⏱", val: topic.duration }].map((badge) => (
              <div key={badge.val} style={{ background: "#1e293b", borderRadius: 8, padding: "0.45rem 0.8rem", fontSize: "0.75rem", color: "#94a3b8", display: "flex", alignItems: "center", gap: "0.3rem" }}>
                {badge.icon} {badge.val}
              </div>
            ))}
            <div style={{ background: topic.accent + "22", border: `1px solid ${topic.accent}44`, borderRadius: 8, padding: "0.45rem 0.8rem", fontSize: "0.75rem", color: topic.color, fontWeight: 700 }}>
              {prog.done}/{prog.total} passos
            </div>
          </div>
        </div>

        {/* Progress bar */}
        <div style={{ height: 4, background: "#1e293b", borderRadius: 4, marginBottom: "1.5rem", overflow: "hidden" }}>
          <div style={{ height: "100%", width: `${prog.pct}%`, background: topic.color, borderRadius: 4, transition: "width 0.4s" }} />
        </div>

        <p style={{ color: "#94a3b8", marginBottom: "1.75rem", lineHeight: 1.7, fontSize: "0.92rem", background: "#111827", borderLeft: `3px solid ${topic.color}`, padding: "0.9rem 1.2rem", borderRadius: "0 8px 8px 0" }}>
          {topic.description}
        </p>

        {/* Steps */}
        <div style={{ display: "flex", flexDirection: "column", gap: "0.6rem" }}>
          {topic.steps.map((step, i) => {
            const isOpen = openStep === i;
            const isDone = !!completed[`${active}-${i}`];
            return (
              <div key={i} style={{ background: isOpen ? "#111827" : "#0d1117", border: `1px solid ${isDone ? topic.accent + "66" : isOpen ? topic.accent + "44" : "#1e293b"}`, borderRadius: 10, overflow: "hidden", transition: "all 0.2s", opacity: isDone && !isOpen ? 0.7 : 1 }}>
                <button
                  onClick={() => setOpenStep(isOpen ? -1 : i)}
                  style={{ width: "100%", background: "none", border: "none", padding: "1rem 1.2rem", display: "flex", alignItems: "center", gap: "0.9rem", color: isDone ? topic.color : isOpen ? "#f1f5f9" : "#94a3b8", cursor: "pointer", textAlign: "left" }}
                >
                  <span style={{ minWidth: 26, height: 26, borderRadius: "50%", background: isDone ? topic.accent : isOpen ? topic.accent : "#1e293b", color: isDone || isOpen ? "#fff" : "#475569", display: "flex", alignItems: "center", justifyContent: "center", fontSize: isDone ? "0.9rem" : "0.72rem", fontWeight: 800, transition: "all 0.2s", flexShrink: 0 }}>
                    {isDone ? "✓" : i + 1}
                  </span>
                  <span style={{ fontWeight: 600, fontSize: "0.9rem", flex: 1, textDecoration: isDone ? "line-through" : "none", opacity: isDone ? 0.7 : 1 }}>{step.title}</span>
                  <span style={{ color: topic.color, fontSize: "1rem", transform: isOpen ? "rotate(90deg)" : "none", transition: "transform 0.2s" }}>›</span>
                </button>
                {isOpen && (
                  <div style={{ padding: "0 1.2rem 1.2rem 3.5rem" }}>
                    <p style={{ margin: "0 0 1rem", color: "#cbd5e1", lineHeight: 1.7, fontSize: "0.88rem" }}>{step.content}</p>
                    {step.resources?.length > 0 && (
                      <div style={{ marginBottom: "1rem" }}>
                        <div style={{ fontSize: "0.65rem", letterSpacing: "0.12em", textTransform: "uppercase", color: "#475569", marginBottom: "0.5rem", fontWeight: 700 }}>Recursos</div>
                        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem" }}>
                          {step.resources.map((r) => (
                            <a key={r.url} href={r.url} target="_blank" rel="noreferrer" style={{ fontSize: "0.78rem", color: topic.color, background: topic.accent + "18", border: `1px solid ${topic.accent}44`, borderRadius: 6, padding: "0.3rem 0.7rem", textDecoration: "none", fontWeight: 500 }}>
                              🔗 {r.label}
                            </a>
                          ))}
                        </div>
                      </div>
                    )}
                    <button
                      onClick={() => toggleComplete(active, i)}
                      style={{ padding: "0.4rem 0.9rem", borderRadius: 6, border: `1px solid ${topic.accent}66`, background: isDone ? topic.accent + "33" : "transparent", color: isDone ? topic.color : "#64748b", fontSize: "0.75rem", fontWeight: 700, cursor: "pointer" }}
                    >
                      {isDone ? "✓ Concluído" : "Marcar como feito"}
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Next topic CTA */}
        {nextTopic && prog.done === prog.total && (
          <div style={{ marginTop: "1.5rem", background: "#0c1a10", border: "1px solid #14532d", borderRadius: 12, padding: "1.1rem 1.3rem", display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "1rem" }}>
            <div>
              <div style={{ fontWeight: 800, color: "#4ade80", fontSize: "0.85rem", marginBottom: "0.2rem" }}>🎉 Tópico concluído!</div>
              <p style={{ margin: 0, color: "#86efac", fontSize: "0.82rem" }}>Próximo passo: <strong>{topics.find(t => t.id === nextTopic.id)?.title}</strong></p>
            </div>
            <button onClick={() => { setActive(nextTopic.id); setOpenStep(0); }} style={{ background: "#16a34a", color: "#fff", border: "none", borderRadius: 8, padding: "0.5rem 1.1rem", fontWeight: 700, fontSize: "0.82rem", cursor: "pointer" }}>
              Continuar →
            </button>
          </div>
        )}

        {/* Dica */}
        <div style={{ marginTop: "1.5rem", background: "#111827", borderRadius: 10, padding: "1rem 1.2rem", border: "1px solid #1e293b", display: "flex", gap: "0.75rem", alignItems: "flex-start" }}>
          <span style={{ fontSize: "1.1rem" }}>💡</span>
          <div>
            <div style={{ fontWeight: 700, fontSize: "0.8rem", color: "#f1f5f9", marginBottom: "0.2rem" }}>Dica</div>
            <p style={{ margin: 0, fontSize: "0.8rem", color: "#64748b", lineHeight: 1.6 }}>
              {topic.id === "docker" && "Comece aqui mesmo que pareça 'só infraestrutura'. Entender Docker vai acelerar 3× seu aprendizado dos outros temas."}
              {topic.id === "ollama" && "Comece com llama3.2:3b (leve e rápido). Só mude para modelos maiores quando quiser mais qualidade — você vai sentir a diferença."}
              {topic.id === "n8n" && "Crie primeiro um workflow simples sem IA (ex: receber webhook → salvar planilha). Depois adicione o AI Agent node. Separar os problemas acelera o aprendizado."}
              {topic.id === "mcp" && "Domine Ollama + Docker primeiro. Depois crie um servidor MCP simples em Python que exponha 1 tool — você vai entender toda a arquitetura com um exemplo real."}
            </p>
          </div>
        </div>
      </div>

      <div style={{ maxWidth: 860, margin: "0 auto", padding: "0 2rem 2.5rem", textAlign: "center" }}>
        <p style={{ color: "#1e293b", fontSize: "0.72rem" }}>Clique nos passos para expandir · Marque como feito para acompanhar seu progresso</p>
      </div>
    </div>
  );
}
