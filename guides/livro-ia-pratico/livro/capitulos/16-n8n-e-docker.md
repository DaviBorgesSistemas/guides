# Capítulo 16: n8n e Docker

## O que vamos fazer

Montar no n8n um fluxo visual que gera uma história com o Ollama/Dolphin3 e **salva um arquivo `.md` na sua pasta**, manualmente ou todo dia em um horário. Vamos rodar o n8n em Docker, construir o fluxo nó a nó (em vez de importar um arquivo pronto, para você entender cada peça) e resolver os problemas clássicos de rede e de permissão de arquivos.

## Quando n8n e quando script

Você já tem o `historia.py`. Para que n8n, então?

| | Script Python | n8n |
|---|---------------|-----|
| Lógica complexa (pipeline do Capítulo 15) | Melhor | Possível, mas desajeitado |
| Agendar, encadear com e-mail, planilhas, webhooks | Você programa tudo | Já vem pronto |
| Ver o fluxo e depurar clicando | Não | Sim |
| Versionar em git | Natural | Exportando o fluxo em JSON |
| Dependência extra | Nenhuma | Docker (ou Node) |

Regra prática: **use n8n para automação com outros serviços e agendamento simples; use código quando a lógica for o centro do trabalho.** Os dois conversam: um nó do n8n pode, por exemplo, chamar o Ollama como o nosso script faz.

## Faça: subir o n8n

Precisa do Docker instalado (Docker Desktop no Windows e macOS; Docker Engine no Linux). Na pasta `lab/n8n`:

```yaml
# n8n/docker-compose.yml
# n8n em Docker, escrevendo histórias na pasta ./historias do seu computador.
# Uso:   mkdir -p historias && docker compose up -d      (depois abra http://localhost:5678)
services:
  n8n:
    image: docker.n8n.io/n8nio/n8n
    restart: unless-stopped
    ports:
      - "5678:5678"
    environment:
      - GENERIC_TIMEZONE=America/Sao_Paulo
      - TZ=America/Sao_Paulo
      # O nó "Read/Write Files from Disk" só escreve em pastas permitidas.
      # Permitimos apenas a pasta de histórias.
      - N8N_RESTRICT_FILE_ACCESS_TO=/home/node/.n8n-files
    volumes:
      - n8n_data:/home/node/.n8n
      # pasta do seu computador -> pasta permitida dentro do contêiner
      - ./historias:/home/node/.n8n-files
    extra_hosts:
      # necessário no Linux para o contêiner enxergar o Ollama do seu computador
      - "host.docker.internal:host-gateway"

volumes:
  n8n_data:
```

```bash
cd lab/n8n
mkdir -p historias
docker compose up -d
```

Abra `http://localhost:5678` e crie a conta de administrador local. Cada linha do arquivo importa:

- **`ports`**: expõe a interface do n8n no seu computador. Não exponha essa porta para a internet.
- **`volumes: n8n_data`**: guarda fluxos e credenciais fora do contêiner, para sobreviverem a atualizações.
- **`./historias:/home/node/.n8n-files`**: a pasta `historias/` do seu computador aparece **dentro** do contêiner, e é para lá que o fluxo vai gravar.
- **`N8N_RESTRICT_FILE_ACCESS_TO`**: versões recentes do n8n só permitem ao nó de arquivos acessar uma pasta específica (por padrão, `~/.n8n-files`). Declaramos explicitamente a pasta permitida. Esta é a causa mais comum de "o arquivo não aparece".
- **`extra_hosts`**: no Linux, o contêiner não conhece `host.docker.internal`; esta linha o ensina a achar o seu computador.

No Linux, a pasta montada precisa ser gravável pelo usuário do contêiner (UID 1000):

```bash
sudo chown -R 1000:1000 historias
```

### Fazer o contêiner enxergar o Ollama

O Ollama roda no **seu** computador, fora do contêiner. Dentro do contêiner, `localhost` é o próprio contêiner. Por isso, no n8n o endereço do Ollama é:

```text
http://host.docker.internal:11434
```

Teste de dentro do contêiner:

```bash
docker compose exec n8n wget -qO- http://host.docker.internal:11434
```

Deve responder "Ollama is running". Se der "conexão recusada" no Linux, o Ollama pode estar escutando só em `127.0.0.1`. A saída é configurá-lo para escutar em todas as interfaces (`OLLAMA_HOST=0.0.0.0`, na configuração do serviço do Ollama), **sabendo que isso o expõe à sua rede local**: use o firewall do sistema para permitir só o necessário.

## Faça: construir o fluxo

Em *Create workflow*, adicione os nós nesta ordem e renomeie cada um (os nomes são usados em expressões):

**1. Manual Trigger.** Para testar clicando em *Execute workflow*.

**2. Edit Fields (Set)**, renomeie para `Definir história`. Crie dois campos de texto:
- `titulo`: `A Casa que Muda`
- `prompt`: `Escreva um conto de terror curto sobre uma casa que muda de formato à noite. Foque em suspense. Português do Brasil.`

**3. HTTP Request**, renomeie para `Chamar Ollama`:
- Method: `POST`
- URL: `http://host.docker.internal:11434/api/chat`
- Send Body: ligado; Body Content Type: JSON; *Specify Body*: Using JSON.
- Em *JSON*, use uma expressão (clique em *Expression*) com este conteúdo:

```text
{{ JSON.stringify({
  model: "dolphin3",
  stream: false,
  messages: [
    { role: "system", content: "Você é um escritor de ficção em português do Brasil. Escreva prosa narrativa com cenas, diálogos e detalhes sensoriais. Entregue só a história, sem comentários." },
    { role: "user", content: $json.prompt }
  ],
  options: { temperature: 0.9, top_p: 0.95, repeat_penalty: 1.1, num_ctx: 8192, num_predict: 1500 }
}) }}
```

- Em *Options*, adicione **Timeout** com um valor alto (por exemplo, 600000 ms): em CPU, a geração é lenta e o padrão estoura antes.

É exatamente a chamada do Capítulo 2, só que feita por um nó.

**4. Code**, renomeie para `Montar markdown`, modo *Run Once for Each Item*, linguagem JavaScript. Cole o conteúdo de `n8n/montar-markdown.js` e use, no lugar do comentário final, as linhas de uso:

```javascript
// n8n/montar-markdown.js
// Conteúdo do nó "Code" do n8n (modo: Run Once for Each Item, linguagem: JavaScript).
// Entrada: a resposta do Ollama (message.content, model, done_reason) e o titulo do nó anterior.
// Saída: markdown (texto do arquivo) e arquivo (nome do arquivo).
function slug(titulo) {
  return titulo
    .toLowerCase()
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'sem-titulo';
}

function montar(titulo, texto, modelo, dia, truncada) {
  const md = [
    '---',
    `titulo: "${titulo}"`,
    `data: ${dia}`,
    `modelo: ${modelo}`,
    ...(truncada ? ['truncada: true'] : []),
    'tags: [historia]',
    '---',
    '',
    `# ${titulo}`,
    '',
    texto.trim(),
    '',
  ].join('\n');
  return { markdown: md, arquivo: `${dia}-${slug(titulo)}.md` };
}

// --- dentro do n8n, use apenas isto: ---
// const titulo = $('Definir história').first().json.titulo;
// const dia = new Date().toISOString().slice(0, 10);
// const truncada = $json.done_reason === 'length';
// return { json: montar(titulo, $json.message.content, $json.model, dia, truncada) };

if (typeof module !== 'undefined') module.exports = { slug, montar };
```

As duas linhas de uso, descomentadas, ficam:

```javascript
const titulo = $('Definir história').first().json.titulo;
const dia = new Date().toISOString().slice(0, 10);
const truncada = $json.done_reason === 'length';
return { json: montar(titulo, $json.message.content, $json.model, dia, truncada) };
```

Esse código gera o **mesmo nome de arquivo** que o `historia.py`: os testes do livro conferem que `slug` em Python e em JavaScript dão resultados idênticos.

**5. Convert to File.** Transforma o texto do campo `markdown` em um arquivo. Escolha a operação de texto e aponte para o campo `markdown`. Os nomes exatos das opções mudam entre versões do n8n: consulte a documentação do nó na sua versão.

**6. Read/Write Files from Disk**, operação *Write File to Disk*:
- File Path and Name (expressão):

```text
/home/node/.n8n-files/{{ $('Montar markdown').item.json.arquivo }}
```

Referenciar o nó anterior pelo nome garante o nome do arquivo mesmo que o nó 5 não o preserve.

Clique em *Execute workflow*. Cada nó fica verde conforme termina. Confira a pasta `historias/` no seu computador: o `.md` deve estar lá. Abra no Obsidian (aponte um vault para essa pasta, ou copie para dentro do seu).

### Rodar todo dia

1. Troque o *Manual Trigger* por um **Schedule Trigger** (por exemplo, todo dia às 7h).
2. **Ative** o fluxo (interruptor no canto superior direito): fluxos inativos não rodam sozinhos.
3. Lembre que a geração usa CPU e RAM. Agende para um horário em que o computador esteja livre e ligado.

### Guarde o fluxo no git

No menu do fluxo, escolha *Download* para obter um arquivo JSON, e salve em `n8n/workflow-historia.json`. Assim você versiona o fluxo como código e consegue reimportá-lo em outra máquina. Antes de compartilhar, abra o JSON e confirme que não há credenciais nem caminhos pessoais.

## Por que funciona

O n8n é um orquestrador: cada nó recebe itens (JSON), faz uma coisa e passa adiante. O nosso fluxo é o mesmo pipeline do Capítulo 14 (prompt → modelo → markdown → arquivo), só que desenhado em caixas. O que o n8n acrescenta é o **ambiente**: agendador, interface, histórico de execuções. O que ele **não** acrescenta é inteligência: a qualidade da história continua dependendo do modelo, do prompt e dos parâmetros.

Tudo roda localmente: o texto das suas histórias não sai da sua máquina, a menos que você adicione um nó que o envie para fora.

## Problemas comuns

| Sintoma | Causa provável | O que fazer |
|---------|----------------|-------------|
| `ECONNREFUSED` no nó `Chamar Ollama` | URL com `localhost` dentro do contêiner | Use `host.docker.internal:11434` |
| Idem, mas no Linux | Falta `extra_hosts`, ou Ollama só escuta em `127.0.0.1` | Confira o `docker-compose.yml`; considere `OLLAMA_HOST=0.0.0.0` com firewall |
| `model "dolphin3" not found` | Modelo não baixado ou nome diferente | `ollama pull dolphin3` e confira o nome em `ollama list` |
| Timeout na primeira execução | Modelo carregando na memória | Aumente o timeout do nó; a segunda vez é mais rápida |
| "Access to the file is not allowed" ou "file is not writable" | Pasta fora da permitida, ou sem permissão de escrita | Grave em `/home/node/.n8n-files/`, confira `N8N_RESTRICT_FILE_ACCESS_TO`, o volume montado e o `chown` (Linux) |
| Arquivo não aparece no seu computador | Volume não montado no lugar certo | `docker compose exec n8n ls /home/node/.n8n-files` e compare com `./historias` |
| História cortada no meio | `num_predict` baixo | Aumente, e confira `done_reason` (o fluxo já marca `truncada: true`) |
| Máquina travando | Modelo grande demais para a RAM | Feche programas pesados ou use modelo menor |

Um aviso sobre materiais antigos: guias e fluxos escritos para versões anteriores do n8n costumam gravar em pastas como `/data/historias/`. Em versões recentes isso é bloqueado pela restrição de acesso a arquivos. Se você importar um fluxo desses, ajuste o caminho do último nó para a pasta permitida.

## Quebre de propósito

1. Troque a URL para `http://localhost:11434/api/chat` e leia o erro. É o erro que você verá toda vez que esquecer que está dentro de um contêiner.
2. Mude o caminho de gravação para `/tmp/teste.md` e veja a recusa de acesso.
3. Tire o `Timeout` do nó HTTP e gere uma história longa.
4. Coloque `num_predict: 80` e confirme que o arquivo sai com `truncada: true`.
5. Deixe o fluxo ativo com agendamento a cada 5 minutos por meia hora e observe o que acontece com a CPU e com a pasta. Depois desative.

## Desafios

1. Acrescente um nó que escolhe o gênero ao acaso a cada execução (um nó *Code* com uma lista), e use-o no prompt.
2. Gere a história e **também** um resumo de duas frases, em uma segunda chamada ao Ollama, gravando o resumo no frontmatter.
3. Use um nó *Webhook* para que `curl -X POST ... -d '{"titulo":"...","prompt":"..."}'` dispare a geração.
4. Faça o fluxo chamar o `escritor.py` do Capítulo 15 em vez de uma geração única. (Pense: o contêiner precisa enxergar o Python e o Ollama. O que muda no compose?)
5. Compare, em 5 prompts, o custo de tempo do fluxo no n8n com o do `historia.py`. A diferença é relevante?

## Checklist

- [ ] O n8n sobe em Docker e abre em `localhost:5678`.
- [ ] O contêiner consegue falar com o Ollama (`host.docker.internal`).
- [ ] O fluxo gera uma história e o `.md` aparece na sua pasta.
- [ ] Você sabe a função de cada linha do `docker-compose.yml`.
- [ ] Você diagnostica os três erros mais comuns (conexão, modelo, acesso a arquivo).
- [ ] O fluxo foi exportado e guardado no git, sem dados pessoais.
