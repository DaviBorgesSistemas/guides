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
2. Selecione o arquivo `ollama-dolphin3-para-md.json` que te enviei antes.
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

## Resumo do fluxo

```
Trigger → Definir prompt → Ollama gera texto → Monta markdown → Salva arquivo .md
```

Cada vez que rodar, uma história nova é criada e salva na pasta que você escolheu, com título, data e o nome do modelo no cabeçalho do arquivo.
