# Guia: Ollama + Dolphin3 + n8n (gerar histórias e salvar em .md)

## 1. Instalar o Ollama

1. Baixe em https://ollama.com (Windows, Mac ou Linux).
2. Instale normalmente, como qualquer programa.
3. Abra o terminal e confirme que funcionou:
   ```
   ollama --version
   ```

## 2. Baixar o modelo Dolphin3

No terminal:
```
ollama pull dolphin3
```

Isso baixa o modelo (alguns GB, dependendo do tamanho). Espere terminar.

**Teste rápido** para ver se está tudo certo:
```
ollama run dolphin3
```
Digite uma frase, veja se ele responde. Depois é só digitar `/bye` pra sair.

## 3. Deixar o Ollama "escutando" para o n8n

O Ollama já roda um servidor local automaticamente na porta `11434` assim que você o instala.
Para confirmar que está de pé:
```
curl http://localhost:11434
```
Se aparecer algo como "Ollama is running", está funcionando.

## 4. Instalar o n8n

Se ainda não tiver:
```
npx n8n
```
ou, se preferir Docker:
```
docker run -it --rm -p 5678:5678 n8nio/n8n
```
Depois acesse `http://localhost:5678` no navegador.

> ⚠️ Se o n8n estiver em Docker e o Ollama no seu computador (fora do Docker), troque `localhost` por `host.docker.internal` nas configurações do workflow (passo 6).

## 5. Importar o workflow pronto

1. No n8n, clique no menu **⋮** (canto superior direito) → **Import from File**.
2. Selecione o arquivo [`ollama-dolphin3-para-md.json`](ollama-dolphin3-para-md.json), que fica ao lado deste guia. Se estiver lendo o PDF, copie o JSON do [apêndice no fim deste guia](#apêndice-workflow-completo-ollama-dolphin3-para-mdjson), salve como `ollama-dolphin3-para-md.json` e importe.
3. O workflow vai aparecer com 6 caixinhas conectadas (nodes).

## 6. Ajustar 2 configurações antes de rodar

1. Clique no node **"Chamar Ollama"**.
   - Confirme que a URL é `http://localhost:11434/api/generate`.
   - Se o n8n estiver em Docker, troque `localhost` por `host.docker.internal`.
2. Clique no node **"Salvar .md em disco"**.
   - No campo do caminho, troque `/data/historias/` pelo caminho onde você quer salvar os arquivos.
   - Exemplo Windows: `C:\Users\SeuNome\historias\`
   - Exemplo Mac/Linux: `/home/seunome/historias/`

## 7. Testar o workflow

1. Clique no botão **Execute Workflow** (canto inferior).
2. Acompanhe cada node acender em verde conforme executa.
3. Vá até a pasta configurada no passo 6 e veja se o arquivo `.md` apareceu.

O nome do arquivo sai automático, tipo:
```
2026-09-25-a-cidade-que-esqueceu-o-sol.md
```

## 8. Personalizar a história

Para gerar histórias diferentes, edite o node **"Definir prompt e titulo"**:

- **titulo**: o nome da história (vira parte do nome do arquivo também)
- **prompt**: o que você quer que o Dolphin3 escreva

Exemplo de prompt:
```
Escreva um conto de terror curto sobre uma casa que muda de formato à noite.
Foque em suspense. Português do Brasil.
```

## 9. (Opcional) Automatizar

Se quiser que ele gere uma história sozinho todo dia:

1. Troque o node **"Manual Trigger"** por um node **"Schedule Trigger"**.
2. Configure o horário (ex: todo dia às 9h).
3. Salve o workflow como **ativo** (botão no canto superior direito).

## 10. Problemas comuns

| Sintoma | Causa provável | O que fazer |
|---|---|---|
| `ECONNREFUSED 127.0.0.1:11434` no node "Chamar Ollama" | O n8n está em Docker e `localhost` aponta para o próprio container | Use `http://host.docker.internal:11434` (Windows/Mac). No Linux, adicione `extra_hosts: ["host.docker.internal:host-gateway"]` ao serviço do n8n |
| Conexão recusada mesmo com a URL certa | O Ollama só escuta em `127.0.0.1` | Defina `OLLAMA_HOST=0.0.0.0` (seção 3) e reinicie o Ollama |
| `model "dolphin3" not found` | O modelo não foi baixado, ou o nome no node difere do de `ollama list` | Rode `ollama pull dolphin3` e copie o nome exato de `ollama list` |
| Timeout na primeira execução | O modelo está sendo carregado na memória (pode levar dezenas de segundos) | Aumente o timeout do node HTTP Request e rode de novo; as próximas são mais rápidas |
| Resposta cortada no meio | Limite de tokens ou de contexto | Ajuste `options` no corpo da requisição (por exemplo `num_predict` e `num_ctx`; confira a documentação da sua versão do Ollama) |
| Máquina travando ou muito lenta | O modelo não cabe na RAM/VRAM e vai para o disco | Use um modelo menor ou mais quantizado (veja o [capítulo de inferência local](11-inferencia-local-e-producao.md)) |
| Arquivo `.md` não aparece | O caminho do node "Salvar .md em disco" não existe ou o container não enxerga a pasta | Em Docker, monte a pasta como volume (`-v C:\historias:/data/historias`) e use o caminho de dentro do container |
| A história sai em inglês ou fora do tom | Prompt vago | Peça idioma, tom e tamanho no prompt (seção 8) |

## 11. Usar outro modelo

O workflow não depende do Dolphin3. Para testar outro modelo, baixe-o com `ollama pull <nome>` e troque o campo `model` no corpo da requisição do node "Chamar Ollama". Nomes e tamanhos disponíveis mudam com frequência: confira a biblioteca do Ollama. Como regra de bolso, modelos de 7 a 8 bilhões de parâmetros quantizados em 4 bits costumam rodar em máquinas com 8 a 16 GB de RAM; modelos menores (1 a 3 bilhões) rodam em máquinas mais modestas, com qualidade menor.

## 12. Próximos passos

- Quer que o fluxo responda perguntas sobre os seus próprios documentos? Faça o [Projeto 7: assistente com RAG no n8n](projetos/07-n8n-assistente-com-rag.md).
- Para entender o que o modelo faz por dentro e como escolher e servir modelos, veja [Como LLMs funcionam](01-fundamentos-llm.md) e [Inferência local e produção](11-inferencia-local-e-producao.md).
- Para escrever prompts melhores (a seção 8 é só o começo), veja [Prompt e context engineering](02-prompt-e-context-engineering.md).
- Para o contexto geral do stack (Docker, Ollama, n8n, MCP), volte ao [roadmap](00-guia-de-estudos.md).

## Resumo do fluxo

```
Trigger → Definir prompt → Ollama gera texto → Monta markdown → Salva arquivo .md
```

Cada vez que rodar, uma história nova é criada e salva na pasta que você escolheu, com título, data e o nome do modelo no cabeçalho do arquivo.

---

## Apêndice: workflow completo (`ollama-dolphin3-para-md.json`)

Conteúdo integral do arquivo importado no passo 5.

```json
{
  "name": "Ollama Dolphin3 -> Markdown",
  "nodes": [
    {
      "parameters": {},
      "id": "1",
      "name": "Manual Trigger",
      "type": "n8n-nodes-base.manualTrigger",
      "typeVersion": 1,
      "position": [240, 300]
    },
    {
      "parameters": {
        "assignments": {
          "assignments": [
            {
              "id": "a1",
              "name": "titulo",
              "value": "A Cidade que Esqueceu o Sol",
              "type": "string"
            },
            {
              "id": "a2",
              "name": "prompt",
              "value": "Escreva um conto curto de ficção científica sobre uma cidade onde o sol desapareceu há 10 anos. Foque em atmosfera e em um personagem principal. Português do Brasil.",
              "type": "string"
            }
          ]
        }
      },
      "id": "2",
      "name": "Definir prompt e titulo",
      "type": "n8n-nodes-base.set",
      "typeVersion": 3.4,
      "position": [460, 300]
    },
    {
      "parameters": {
        "method": "POST",
        "url": "http://localhost:11434/api/generate",
        "sendBody": true,
        "specifyBody": "json",
        "jsonBody": "={{ JSON.stringify({ model: \"dolphin3\", prompt: $json.prompt, stream: false }) }}",
        "options": {}
      },
      "id": "3",
      "name": "Chamar Ollama",
      "type": "n8n-nodes-base.httpRequest",
      "typeVersion": 4.2,
      "position": [680, 300]
    },
    {
      "parameters": {
        "jsCode": "const titulo = $('Definir prompt e titulo').first().json.titulo;\nconst texto = $json.response;\nconst data = new Date().toISOString().slice(0,10);\n\nconst slug = titulo\n  .toLowerCase()\n  .normalize('NFD').replace(/[\\u0300-\\u036f]/g, '')\n  .replace(/[^a-z0-9]+/g, '-')\n  .replace(/(^-|-$)/g, '');\n\nconst frontmatter = `---\\ntitulo: \"${titulo}\"\\ndata: ${data}\\nmodelo: dolphin3\\n---\\n\\n`;\n\nreturn [{\n  json: {\n    nomeArquivo: `${data}-${slug}.md`,\n    conteudo: frontmatter + `# ${titulo}\\n\\n` + texto\n  }\n}];"
      },
      "id": "4",
      "name": "Montar Markdown",
      "type": "n8n-nodes-base.code",
      "typeVersion": 2,
      "position": [900, 300]
    },
    {
      "parameters": {
        "operation": "toText",
        "sourceProperty": "conteudo",
        "options": {
          "fileName": "={{ $json.nomeArquivo }}"
        }
      },
      "id": "5",
      "name": "Converter para arquivo",
      "type": "n8n-nodes-base.convertToFile",
      "typeVersion": 1.1,
      "position": [1120, 300]
    },
    {
      "parameters": {
        "operation": "write",
        "fileName": "=/data/historias/{{ $('Montar Markdown').item.json.nomeArquivo }}",
        "options": {}
      },
      "id": "6",
      "name": "Salvar .md em disco",
      "type": "n8n-nodes-base.readWriteFile",
      "typeVersion": 1,
      "position": [1340, 300]
    }
  ],
  "connections": {
    "Manual Trigger": { "main": [[{ "node": "Definir prompt e titulo", "type": "main", "index": 0 }]] },
    "Definir prompt e titulo": { "main": [[{ "node": "Chamar Ollama", "type": "main", "index": 0 }]] },
    "Chamar Ollama": { "main": [[{ "node": "Montar Markdown", "type": "main", "index": 0 }]] },
    "Montar Markdown": { "main": [[{ "node": "Converter para arquivo", "type": "main", "index": 0 }]] },
    "Converter para arquivo": { "main": [[{ "node": "Salvar .md em disco", "type": "main", "index": 0 }]] }
  }
}
```
