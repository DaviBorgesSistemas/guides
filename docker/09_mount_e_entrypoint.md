# Docker — --mount, Gerenciamento de Volumes e Entrypoint

---

## Gerenciamento de Volumes

O Docker expõe um grupo de comandos para gerenciar volumes diretamente, sem precisar subir nenhum container.

```bash
docker volume <subcomando>
```

### `docker volume create`

```bash
docker volume create <nome>
```

Cria um volume gerenciado pelo Docker. O volume fica em `/var/lib/docker/volumes/<nome>/_data` no host. Você pode criá-lo antes de usar, ou deixar o Docker criar automaticamente na primeira vez que você referenciá-lo num `docker run`.

```bash
docker volume create meus-arquivos
```

---

### `docker volume ls`

```bash
docker volume ls
```

Lista todos os volumes gerenciados pelo Docker no host.

```
DRIVER    VOLUME NAME
local     meus-arquivos
local     dados-postgres
```

---

### `docker volume inspect`

```bash
docker volume inspect <nome>
```

Retorna os metadados do volume em JSON. O campo mais útil é `Mountpoint` — o caminho real no filesystem do host onde os dados ficam armazenados.

```bash
docker volume inspect meus-arquivos
```

```json
[
    {
        "Name": "meus-arquivos",
        "Driver": "local",
        "Mountpoint": "/var/lib/docker/volumes/meus-arquivos/_data",
        "Scope": "local"
    }
]
```

---

### `docker volume rm`

```bash
docker volume rm <nome>
```

Remove um volume permanentemente. O volume não pode estar em uso por nenhum container — nem por containers parados.

```bash
docker volume rm meus-arquivos

# Remover múltiplos de uma vez
docker volume rm vol1 vol2 vol3
```

---

### `docker volume prune`

```bash
docker volume prune
```

Remove todos os volumes que não estão sendo usados por nenhum container. Pede confirmação antes.

```bash
# Sem confirmação interativa
docker volume prune -f
```

> **Atenção:** diferente de limpar containers ou imagens, remover volumes apaga dados reais de aplicação. Não tem como desfazer.

---

## Volume Binding com `--mount`

O `--mount` é a forma explícita e moderna de montar volumes e bind mounts — alternativa à flag `-v`. A diferença é que `--mount` usa pares `chave=valor` separados por vírgula, sem abreviações, o que torna a intenção mais clara.

### Sintaxe

```bash
docker run --mount type=<tipo>,source=<origem>,target=<destino> imagem
```

- **`type`** — tipo da montagem: `bind`, `volume` ou `tmpfs`
- **`source`** — no caso de bind: caminho absoluto no host. No caso de volume: nome do volume Docker
- **`target`** — caminho dentro do container onde o conteúdo será montado

### Bind Mount com `--mount`

```bash
docker run -it -w /app \
  --mount type=bind,source=$(pwd)/target,target=/app \
  imagem
```

- **`type=bind`** — monta um diretório do host diretamente no container
- **`source=$(pwd)/target`** — o diretório `./target` do host (caminho absoluto via `$(pwd)`)
- **`target=/app`** — onde esse diretório aparecerá dentro do container
- **`-w /app`** — define `/app` como diretório de trabalho padrão dentro do container (o shell abre já nesse caminho)

Qualquer arquivo que o container criar em `/app` aparecerá em `./target` no host, e vice-versa.

### `--mount` vs `-v`

| | `--mount` | `-v` |
|---|---|---|
| Legibilidade | Alta — chave=valor explícito | Baixa — tudo separado por `:` |
| Comportamento se `source` não existe | Erro claro | Cria o diretório automaticamente (bind) |
| Suporte a todas as opções | Sim | Parcial |
| Recomendação atual | Preferida | Ainda funciona, mais comum em exemplos antigos |

---

## Imagens de Ferramentas: `docker.io/amazon/aws-cli`

```bash
docker.io/amazon/aws-cli:latest
```

O Docker Hub (`docker.io`) hospeda imagens oficiais de ferramentas de linha de comando, incluindo a AWS CLI. Em vez de instalar a AWS CLI na sua máquina, você executa a ferramenta dentro de um container.

O prefixo `docker.io/` é o registry padrão — na maioria dos comandos ele é omitido porque o Docker o assume implicitamente. Estas duas formas são equivalentes:

```bash
docker pull docker.io/amazon/aws-cli:latest
docker pull amazon/aws-cli:latest
```

**Vantagem:** a ferramenta roda isolada, sem instalar dependências no host. Útil para usar versões específicas da CLI sem conflito com o que está instalado localmente.

---

## Sobrescrevendo o Entrypoint

```bash
docker run --entrypoint "" -it amazon/aws-cli sh
```

### O que é o Entrypoint

O **entrypoint** é o comando que o Docker executa quando o container sobe. A imagem `amazon/aws-cli` define seu entrypoint como `/usr/local/bin/aws` — ou seja, por padrão qualquer `docker run amazon/aws-cli <args>` passa os argumentos direto para o binário `aws`.

```bash
# Comportamento padrão — executa "aws s3 ls"
docker run amazon/aws-cli s3 ls
```

### Por que Sobrescrever

Às vezes você quer **inspecionar o container** — ver o que tem dentro, testar o ambiente, depurar — em vez de executar a ferramenta diretamente. Para isso, você substitui o entrypoint por um shell.

```bash
docker run --entrypoint "" -it amazon/aws-cli sh
```

- **`--entrypoint ""`** — cancela o entrypoint definido na imagem (string vazia = sem entrypoint)
- **`-it`** — `-i` mantém stdin aberto, `-t` aloca um pseudo-terminal. Juntos permitem um shell interativo
- **`sh`** — o comando que será executado no lugar do entrypoint original

Resultado: você entra num shell dentro do container e pode explorar livremente.

```sh
# Dentro do container após o comando acima
/ # which aws
/usr/local/bin/aws
/ # aws --version
aws-cli/2.x.x
/ # ls /usr/local/lib/
...
```

### Combinando com `--mount`

O caso de uso completo é: montar um diretório local no container e usar a AWS CLI para operar sobre ele (ex: sincronizar com S3).

```bash
# Abrir shell interativo com a pasta ./target montada em /app
docker run -it \
  --entrypoint "" \
  -w /app \
  --mount type=bind,source=$(pwd)/target,target=/app \
  amazon/aws-cli \
  sh

# Dentro do container, os arquivos de ./target estão em /app
# e a AWS CLI está disponível normalmente
/ # aws s3 sync /app s3://meu-bucket/pasta
```

---

## Resumo dos Conceitos

| Conceito | O que faz |
|---|---|
| `docker volume create/ls/inspect/rm/prune` | Gerencia o ciclo de vida de volumes Docker |
| `--mount type=bind,source=...,target=...` | Monta diretório do host no container de forma explícita |
| `-w /caminho` | Define o diretório de trabalho inicial dentro do container |
| `docker.io/amazon/aws-cli` | Imagem oficial da AWS CLI no Docker Hub |
| `--entrypoint ""` | Cancela o entrypoint da imagem para rodar um comando customizado |
| `-it` | Habilita modo interativo com terminal (necessário para shells) |
