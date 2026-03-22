# Docker — Guia de Referência CLI

---

## Conceitos Fundamentais

### O que são Containers

Containers são unidades de software que empacotam o código e todas as suas dependências (bibliotecas, variáveis de ambiente, arquivos de configuração) para que a aplicação rode de forma rápida e confiável em qualquer ambiente. Diferente de uma VM, um container **não virtualiza hardware** — ele compartilha o kernel do sistema operacional host, o que o torna muito mais leve e rápido para iniciar.

### O que são VMs

Máquinas Virtuais (VMs) emulam um computador completo, incluindo hardware virtual e um sistema operacional próprio. Cada VM precisa de um **hypervisor** (como VirtualBox ou VMware) para rodar. São mais pesadas e lentas para iniciar do que containers, mas oferecem isolamento mais completo, pois cada VM tem seu próprio kernel.

| | Container | VM |
|---|---|---|
| Inicialização | Segundos | Minutos |
| Tamanho | MBs | GBs |
| Isolamento | Processo | Hardware |
| Kernel | Compartilhado com o host | Próprio |

### Docker Engine

O Docker Engine é o runtime responsável por construir e executar containers. É composto por:

- **dockerd** — o daemon que fica rodando em background e gerencia imagens, containers, volumes e redes
- **Docker CLI** — a interface de linha de comando que o usuário utiliza para se comunicar com o daemon via API REST
- **containerd** — runtime de baixo nível que o dockerd usa internamente para gerenciar o ciclo de vida dos containers

### O que é Docker Hub

O **Docker Hub** é o registry público oficial do Docker — um repositório centralizado na nuvem onde imagens de containers são armazenadas, versionadas e compartilhadas.

Quando você executa `docker run nginx`, o Docker busca automaticamente a imagem `nginx` no Docker Hub caso ela não exista localmente. Qualquer pessoa pode:

- **Baixar** imagens públicas gratuitamente
- **Publicar** suas próprias imagens (públicas ou privadas)
- **Usar imagens oficiais** mantidas por organizações como nginx, postgres, node, python, etc.

As imagens no Docker Hub são identificadas pelo formato `usuario/repositorio:tag` (ex: `nginx:1.21.6-alpine`). Imagens oficiais omitem o prefixo de usuário.

---

## Comandos de Ajuda e Informação

### `docker`

```bash
docker
```

Exibe a ajuda geral do Docker, listando todos os grupos de comandos disponíveis (Management Commands e Commands). Útil para descobrir o que está disponível na versão instalada.

---

### `docker run --help`

```bash
docker run --help
```

Exibe a documentação completa do comando `docker run` diretamente no terminal, listando todas as flags disponíveis com suas descrições. Útil para consultar opções sem precisar acessar a documentação online.

---

### `docker container -h`

```bash
docker container -h
```

Exibe o help do grupo de comandos `docker container`, listando todos os subcomandos disponíveis com uma linha de descrição para cada um. A flag `-h` é equivalente a `--help` e funciona em qualquer subcomando do Docker.

**Exemplo com subcomando:**
```bash
docker container run -h
docker container ls -h
```

---

## Gerenciamento de Imagens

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

## Ciclo de Vida de Containers

### `docker run`

```bash
docker run {opções} {imagem} {comando}
```

Cria e inicia um novo container a partir de uma imagem. Se a imagem não existir localmente, o Docker a baixa automaticamente do Docker Hub. É o comando mais utilizado no dia a dia.

**Flags comuns:**

| Flag | Descrição |
|---|---|
| `-d` | Roda em background (detached mode) |
| `-p host:container` | Mapeia uma porta específica do host para o container |
| `-P` | Mapeia **todas** as portas expostas da imagem para portas aleatórias do host |
| `--name` | Define um nome para o container |
| `-e` | Define variável de ambiente |
| `-v` | Monta um volume |
| `--rm` | Remove o container automaticamente ao parar |
| `-it` | Modo interativo com terminal (útil para shells) |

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

### `docker run -d -P nginx:1.21.6-alpine`

```bash
docker run -d -P nginx:1.21.6-alpine
```

Similar ao anterior, mas com `-P` (maiúsculo) em vez de `-p`. A diferença:

- `-P` — publica **todas** as portas declaradas como `EXPOSE` na imagem para portas **aleatórias e efêmeras** do host

Para descobrir qual porta foi atribuída, use `docker ps` e observe a coluna `PORTS`:

```
0.0.0.0:49153->80/tcp
```

Nesse exemplo, a porta 80 do container foi mapeada para a porta 49153 do host. Útil quando você não se importa com a porta específica, apenas quer garantir que o serviço esteja acessível.

---

### `docker ps`

```bash
docker ps
```

Lista os containers **em execução** no momento. A saída inclui: ID do container, imagem utilizada, comando em execução, data de criação, status, portas mapeadas e nome.

```bash
# Ver também os containers parados
docker ps -a
```

A flag `-a` (ou `--all`) mostra todos os containers independentemente do status — incluindo os que foram parados, falharam ou já encerraram.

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

### `docker start`

```bash
docker start {id ou nome}
```

Inicia um container que está **parado** (`Exited`). Diferente do `docker run`, que cria um container novo do zero, o `docker start` retoma um container já existente preservando seu estado (filesystem, variáveis definidas, etc).

**Exemplo:**
```bash
docker start meu-nginx
```

Use `docker ps -a` para listar containers parados e obter o ID ou nome.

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

### `docker pause`

```bash
docker pause {id ou nome}
```

**Suspende** todos os processos dentro do container sem encerrá-lo. O container continua existindo e alocando memória, mas seu CPU é congelado — ele não processa nada enquanto pausado.

```bash
# Retomar o container pausado
docker unpause {id ou nome}
```

Diferente de `docker stop`, o estado em memória é preservado integralmente. Útil para liberar CPU temporariamente sem encerrar o processo.

---

### `docker rm`

```bash
docker rm {id ou nome}
```

Remove um container **parado** do sistema. O container precisa estar no estado `Exited` para ser removido — containers em execução precisam ser parados antes.

```bash
# Forçar remoção mesmo com container rodando
docker rm -f {id ou nome}

# Remover múltiplos containers de uma vez
docker rm {id1} {id2} {id3}
```

---

### `docker container prune` / `docker system prune`

```bash
docker container prune
```

Remove **todos** os containers parados de uma vez. Solicita confirmação antes de executar.

```bash
# Remover também imagens sem uso, volumes e cache de build
docker system prune
```

`docker system prune` é mais abrangente — limpa containers parados, imagens não utilizadas (dangling), redes não utilizadas e cache de build. Use a flag `-a` para incluir também imagens que não estejam associadas a nenhum container:

```bash
docker system prune -a
```

---

## Inspecionar e Monitorar Containers

### `docker logs`

```bash
docker logs {id ou nome}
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

---

### `docker top`

```bash
docker top {id ou nome}
```

Exibe os **processos em execução dentro do container** — equivalente ao comando `top` ou `ps aux` do Linux, mas executado a partir do host sem precisar entrar no container.

A saída mostra PID, usuário, comando e outros campos no formato da tabela de processos do sistema operacional:

```
UID    PID    PPID   C   STIME   TTY   TIME     CMD
root   1234   1200   0   10:00   ?     00:00:00  nginx: master process
```

Útil para verificar rapidamente o que está rodando dentro de um container sem precisar acessá-lo com `exec`.

---

### `docker stats`

```bash
docker stats {id ou nome}
```

Exibe um painel de **monitoramento em tempo real** do consumo de recursos do container, atualizado a cada segundo:

| Coluna | Descrição |
|---|---|
| `CPU %` | Percentual de CPU sendo utilizado |
| `MEM USAGE / LIMIT` | Memória usada vs. limite configurado |
| `MEM %` | Percentual de memória utilizado |
| `NET I/O` | Tráfego de rede (entrada / saída) |
| `BLOCK I/O` | I/O de disco (leitura / escrita) |

```bash
# Monitorar todos os containers em execução
docker stats
```

Para exibir apenas um snapshot sem ficar em modo contínuo, use `--no-stream`.

---

## Interagir com Containers

### `docker attach`

```bash
docker attach {id ou nome}
```

**Conecta o terminal atual** ao processo principal (`PID 1`) de um container em execução. Você passa a ver a saída do processo e pode enviar input para ele diretamente.

**Atenção:** pressionar `Ctrl+C` dentro de um `attach` envia `SIGINT` para o processo principal, o que pode **encerrar o container**. Para desconectar sem parar o container, use a sequência `Ctrl+P` + `Ctrl+Q`.

Diferente do `docker exec`, o `attach` não abre um novo processo — ele se conecta ao que já está rodando.

---

### `docker exec`

```bash
docker exec {opções} {id ou nome} {comando}
```

Executa um **novo comando** dentro de um container que já está em execução, sem interferir no processo principal. É o principal meio de inspecionar ou operar dentro de um container rodando.

**Exemplos:**

```bash
# Listar arquivos no container
docker exec meu-nginx ls /etc/nginx

# Ver conteúdo de um arquivo
docker exec meu-nginx cat /etc/nginx/nginx.conf

# Ver variáveis de ambiente do container
docker exec meu-nginx env
```

**Flags comuns:**

| Flag | Descrição |
|---|---|
| `-i` | Mantém o `stdin` aberto (modo interativo) |
| `-t` | Aloca um pseudo-TTY (terminal) |
| `-it` | Combinação de `-i` e `-t` — abre um shell interativo |
| `-e` | Define variável de ambiente para o comando executado |
| `-u` | Define o usuário que executa o comando |

---

### `docker exec -it`

```bash
docker exec -it {id ou nome} {shell}
```

A combinação `-it` é o uso mais comum do `exec` — abre um **shell interativo** dentro do container, permitindo navegar pelo filesystem, inspecionar arquivos e executar comandos como se estivesse dentro do sistema:

```bash
# Abrir bash (disponível em imagens baseadas em Debian/Ubuntu)
docker exec -it meu-container bash

# Abrir sh (disponível em imagens Alpine e outras minimalistas)
docker exec -it meu-nginx sh
```

Para sair do shell sem parar o container, use `exit` ou `Ctrl+D`.

---

## Ferramentas de Rede / Teste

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

-----
tenho novos comandos para serem explicados, mas quero tambem que o arquivo(docker\comandos_cli.md) seja re-organizado: