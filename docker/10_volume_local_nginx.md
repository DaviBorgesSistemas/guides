# Docker — Volume Local com Nginx

---

## O Que é um Volume Local

Um **volume local** é o tipo padrão de volume gerenciado pelo Docker. O Docker armazena os dados no próprio host, em `/var/lib/docker/volumes/<nome>/_data`, sem depender de nenhum driver externo ou rede.

É o que você usa quando quer persistir dados num único host — diferente de volumes distribuídos que sincronizam entre múltiplas máquinas.

---

## Exemplo: Servir Arquivos com Nginx

O Nginx serve arquivos HTML a partir do diretório `/usr/share/nginx/html` dentro do container. Por padrão, esse diretório contém apenas a página de boas-vindas da imagem. Para servir seu próprio conteúdo — e para que ele persista mesmo se o container for recriado — você monta um volume nesse caminho.

### Passo 1 — Criar o Volume

```bash
docker volume create nginx-html
```

Cria um volume chamado `nginx-html` gerenciado pelo Docker. Neste momento ele está vazio.

---

### Passo 2 — Subir o Nginx Usando o Volume

Existem duas formas equivalentes de montar o volume:

#### Forma 1: `--mount` (explícita, moderna)

```bash
docker run -d \
  --mount type=volume,source=nginx-html,target=/usr/share/nginx/html \
  nginx
```

- **`-d`** — roda o container em background (detached)
- **`--mount type=volume`** — indica que é um volume Docker gerenciado (não um bind mount)
- **`source=nginx-html`** — nome do volume criado no passo anterior
- **`target=/usr/share/nginx/html`** — caminho dentro do container onde o volume é montado

#### Forma 2: `-v` (abreviada, mais comum em exemplos)

```bash
docker run -d \
  -v nginx-html:/usr/share/nginx/html \
  nginx
```

- A sintaxe é `<nome-do-volume>:<caminho-no-container>`
- O Docker identifica que `nginx-html` é um nome de volume (não um caminho absoluto) e monta como volume gerenciado
- Se o volume não existir, o Docker cria automaticamente

As duas formas produzem exatamente o mesmo resultado.

---

## Como os Dados Fluem

```
Host
└── /var/lib/docker/volumes/nginx-html/_data/   ← arquivos ficam aqui
        │
        └── montado em
                │
Container
└── /usr/share/nginx/html/                       ← Nginx lê daqui
```

Qualquer arquivo colocado no volume aparece para o Nginx. Para adicionar seu próprio HTML:

```bash
# Copiar um arquivo para dentro do volume via container temporário
docker run --rm \
  --mount type=volume,source=nginx-html,target=/usr/share/nginx/html \
  alpine sh -c "echo '<h1>Meu Site</h1>' > /usr/share/nginx/html/index.html"

# Ou copiar do host diretamente para um container em execução
docker cp index.html <id-do-container>:/usr/share/nginx/html/index.html
```

---

## Por Que Usar Volume Aqui

Sem volume, o Nginx serve apenas os arquivos que vieram na imagem. Se você remover o container e criar um novo, tudo que foi adicionado some.

Com o volume montado:

- Os arquivos persistem independentemente do ciclo de vida do container
- Você pode parar, remover e recriar o container apontando para o mesmo volume — o conteúdo continua lá
- Vários containers Nginx podem compartilhar o mesmo volume simultaneamente

---

## Diferença: `type=volume` vs `type=bind`

| | `type=volume` | `type=bind` |
|---|---|---|
| `source` | nome do volume Docker | caminho absoluto no host |
| Gerenciado por | Docker | você |
| Criado automaticamente se não existir | Sim | Não (erro) |
| Aparece em `docker volume ls` | Sim | Não |
| Caso de uso com Nginx | Persistência em produção | Desenvolvimento com live reload |

Para desenvolvimento, onde você quer editar o HTML no host e ver o resultado imediatamente no browser:

```bash
# Bind mount — edições no ./html do host aparecem no Nginx na hora
docker run -d \
  --mount type=bind,source=$(pwd)/html,target=/usr/share/nginx/html \
  -p 8080:80 \
  nginx
```
