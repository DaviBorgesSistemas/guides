# Docker — Guia de Referência CLI

## O que são Containers

Containers são unidades de software que empacotam o código e todas as suas dependências (bibliotecas, variáveis de ambiente, arquivos de configuração) para que a aplicação rode de forma rápida e confiável em qualquer ambiente. Diferente de uma VM, um container **não virtualiza hardware** — ele compartilha o kernel do sistema operacional host, o que o torna muito mais leve e rápido para iniciar.

## O que são VMs

Máquinas Virtuais (VMs) emulam um computador completo, incluindo hardware virtual e um sistema operacional próprio. Cada VM precisa de um **hypervisor** (como VirtualBox ou VMware) para rodar. São mais pesadas e lentas para iniciar do que containers, mas oferecem isolamento mais completo, pois cada VM tem seu próprio kernel.

| | Container | VM |
|---|---|---|
| Inicialização | Segundos | Minutos |
| Tamanho | MBs | GBs |
| Isolamento | Processo | Hardware |
| Kernel | Compartilhado com o host | Próprio |

## Docker Engine

O Docker Engine é o runtime responsável por construir e executar containers. É composto por:

- **dockerd** — o daemon que fica rodando em background e gerencia imagens, containers, volumes e redes
- **Docker CLI** — a interface de linha de comando que o usuário utiliza para se comunicar com o daemon via API REST
- **containerd** — runtime de baixo nível que o dockerd usa internamente para gerenciar o ciclo de vida dos containers

---

## Comandos CLI

### `docker`

```bash
docker
```

Exibe a ajuda geral do Docker, listando todos os grupos de comandos disponíveis (Management Commands e Commands). Útil para descobrir o que está disponível na versão instalada.

---

### `docker image ls`

```bash
docker image ls
```

Lista todas as imagens presentes localmente no host. Exibe informações como repositório, tag, ID da imagem, data de criação e tamanho.

```
REPOSITORY   TAG       IMAGE ID       CREATED        SIZE
nginx        latest    a6bd71f48f68   2 weeks ago    187MB
```

---

### `docker images`

```bash
docker images
```

Atalho para `docker image ls`. Comportamento idêntico — lista as imagens locais. Aceita as mesmas flags, como `-a` para incluir imagens intermediárias (dangling).

---

### `docker image inspect`

```bash
docker image inspect {imagem}
```

Retorna um JSON detalhado com todos os metadados de uma imagem, incluindo:

- Layers que compõem a imagem
- Variáveis de ambiente definidas
- Entrypoint e CMD padrão
- Arquitetura e sistema operacional alvo
- Configurações de rede e volumes expostos

**Exemplo:**
```bash
docker image inspect nginx:latest
```

---

### `docker run`

```bash
docker run {opções} {imagem} {comando}
```

Cria e inicia um novo container a partir de uma imagem. Se a imagem não existir localmente, o Docker a baixa automaticamente do Docker Hub. É o comando mais utilizado no dia a dia.

**Flags comuns:**

| Flag | Descrição |
|---|---|
| `-d` | Roda em background (detached mode) |
| `-p host:container` | Mapeia porta do host para o container |
| `--name` | Define um nome para o container |
| `-e` | Define variável de ambiente |
| `-v` | Monta um volume |
| `--rm` | Remove o container automaticamente ao parar |
| `-it` | Modo interativo com terminal (útil para shells) |

---

### `docker container`

```bash
docker container {subcomando}
```

Grupo de subcomandos para gerenciar o ciclo de vida dos containers. Os principais subcomandos são:

| Subcomando | Descrição |
|---|---|
| `ls` | Lista containers em execução |
| `ls -a` | Lista todos os containers, incluindo os parados |
| `stop {id}` | Para um container |
| `start {id}` | Inicia um container parado |
| `rm {id}` | Remove um container parado |
| `exec {id} {cmd}` | Executa um comando dentro de um container em execução |
| `inspect {id}` | Retorna metadados detalhados do container |

---

### `docker run --help`

```bash
docker run --help
```

Exibe a documentação completa do comando `docker run` diretamente no terminal, listando todas as flags disponíveis com suas descrições. Útil para consultar opções sem precisar acessar a documentação online.

---

### `docker ps`

```bash
docker ps
```

Lista os containers **em execução** no momento. Para ver também os containers parados, use a flag `-a`:

```bash
docker ps -a
```

A saída inclui: ID do container, imagem utilizada, comando em execução, data de criação, status, portas mapeadas e nome.

---

### `docker stop`

```bash
docker stop {id ou nome}
```

Para um container em execução de forma **graciosa**: envia o sinal `SIGTERM` ao processo principal, aguarda 10 segundos e, se ele não tiver encerrado, envia `SIGKILL`. Isso permite que a aplicação finalize conexões abertas antes de encerrar.

**Exemplo:**
```bash
docker stop meu-nginx
```

---

### `docker run -d -p 8080:80 nginx:1.21.6-alpine`

```bash
docker run -d -p 8080:80 nginx:1.21.6-alpine
```

Sobe um servidor **nginx** em background utilizando a imagem Alpine (versão leve, baseada em Alpine Linux). Detalhe de cada parte:

- `-d` — roda em background (detached), liberando o terminal
- `-p 8080:80` — mapeia a porta **8080 do host** para a porta **80 do container** (porta padrão do nginx)
- `nginx:1.21.6-alpine` — imagem específica do nginx com tag de versão, garantindo reprodutibilidade

Após executar, o nginx estará acessível em `http://localhost:8080`.

---

### `curl {ip}`

```bash
curl {ip}
curl http://localhost:8080
```

Realiza uma requisição HTTP GET para o endereço especificado e exibe o corpo da resposta no terminal. Utilizado para testar se o container está respondendo corretamente, verificando se o conteúdo HTML é retornado como esperado.

---

### `curl -I {ip}`

```bash
curl -I {ip}
curl -I http://localhost:8080
```

Realiza uma requisição HTTP do tipo **HEAD** — igual ao `curl` comum, mas retorna **apenas os headers** da resposta, sem o corpo. Útil para verificar rapidamente:

- Status code (`200 OK`, `404 Not Found`, etc.)
- Tipo de servidor (`Server: nginx/1.21.6`)
- Tipo de conteúdo (`Content-Type`)
- Políticas de cache

---

### `docker logs`

```bash
docker logs {id ou nome do container}
```

Exibe os logs de `stdout` e `stderr` gerados pelo container desde que foi iniciado. Flags úteis:

| Flag | Descrição |
|---|---|
| `-f` | Segue os logs em tempo real (equivalente ao `tail -f`) |
| `--tail {n}` | Exibe apenas as últimas `n` linhas |
| `--since {tempo}` | Exibe logs a partir de um tempo específico (ex: `--since 10m`) |

**Exemplo:**
```bash
docker logs -f --tail 100 meu-nginx
```
