# Docker — Containers

---

## Comandos de Ajuda

### `docker`

```bash
docker
```

Executar `docker` sem nenhum subcomando exibe a ajuda geral, listando todos os grupos de comandos disponíveis. A saída é dividida em duas categorias:

- **Management Commands** — comandos organizados por objeto: `docker container`, `docker image`, `docker network`, `docker volume`. São a forma moderna e explícita.
- **Commands** — atalhos históricos: `docker run`, `docker ps`, `docker images`. Continuam funcionando por compatibilidade.

`docker ps` é atalho para `docker container ls`; `docker images` é atalho para `docker image ls`. Ambos funcionam, mas os Management Commands são mais consistentes.

---

### `docker run --help` / `docker container -h`

```bash
docker run --help
docker container -h
```

Exibe a documentação completa de qualquer comando diretamente no terminal. O padrão `--help` (ou `-h`) funciona em qualquer nível da hierarquia:

```bash
docker --help                # ajuda geral
docker run --help            # todas as flags do run
docker container --help      # subcomandos do grupo container
docker container ls --help   # flags do ls
```

O grupo `docker container` e seus equivalentes curtos:

| Comando moderno | Atalho |
|---|---|
| `docker container run` | `docker run` |
| `docker container ls` | `docker ps` |
| `docker container stop` | `docker stop` |
| `docker container rm` | `docker rm` |
| `docker container logs` | `docker logs` |
| `docker container exec` | `docker exec` |
| `docker container inspect` | `docker inspect` |

---

## Ciclo de Vida

### `docker run`

```bash
docker run {opções} {imagem} {comando}
```

O `docker run` é o comando mais usado do Docker. Ele combina duas operações: cria um novo container a partir de uma imagem (`docker create`) e imediatamente o inicia (`docker start`). Se a imagem não existir localmente, o Docker a baixa do registry automaticamente.

Cada `docker run` cria sempre um **container novo e independente** — mesmo executando o mesmo comando duas vezes, você terá dois containers distintos com filesystems separados.

O parâmetro `{comando}` ao final é opcional e substitui o `CMD` padrão da imagem. Por exemplo, `docker run nginx bash` executa `bash` em vez do servidor web — útil para inspecionar a imagem.

**Flags comuns:**

| Flag | Descrição |
|---|---|
| `-d` | Detached — roda em background e retorna o ID |
| `-p host:container` | Publica uma porta específica do container no host |
| `-P` | Publica todas as portas `EXPOSE` em portas aleatórias do host |
| `--name` | Atribui um nome ao container |
| `-e CHAVE=VALOR` | Define variável de ambiente |
| `-v origem:destino` | Monta um volume ou bind mount |
| `--rm` | Remove o container automaticamente quando para |
| `-it` | Modo interativo com terminal |
| `--network` | Especifica a rede à qual o container será conectado |
| `--restart` | Política de restart: `no`, `always`, `on-failure`, `unless-stopped` |
| `--memory` | Limita a memória (ex: `--memory 512m`) |
| `--cpus` | Limita CPUs (ex: `--cpus 1.5`) |

---

### `docker run -d -p 8080:80 nginx:1.21.6-alpine`

```bash
docker run -d -p 8080:80 nginx:1.21.6-alpine
```

Sobe um servidor nginx em background. Cada parte em detalhe:

**`-d` (detached mode)**
Inicia o container em background e retorna imediatamente ao terminal, imprimindo apenas o ID do container. Sem `-d`, o terminal fica bloqueado exibindo os logs até `Ctrl+C` (o que para o container).

**`-p 8080:80` (port mapping)**
Configura uma regra de port forwarding via `iptables`. O formato é `porta_do_host:porta_do_container`:
- Requisições na porta **8080 do host** são encaminhadas para a porta **80 do container**
- Sem esse mapeamento, a porta 80 do container seria inacessível a partir do host
- Acesso: `http://localhost:8080`

**`nginx:1.21.6-alpine`**
A variante `-alpine` é baseada no Alpine Linux (~5MB), resultando em imagens muito menores (~23MB) do que a Debian-based (~187MB). A tag de versão exata garante reprodutibilidade — o mesmo comando sempre usará exatamente a mesma imagem.

---

### `docker run -d -P nginx:1.21.6-alpine`

```bash
docker run -d -P nginx:1.21.6-alpine
```

Usa `-P` (maiúsculo): publica automaticamente **todas as portas `EXPOSE`** da imagem para portas **aleatórias e efêmeras** do host (faixa 49152–65535). Você não controla qual porta será usada.

Para descobrir qual porta foi atribuída, use `docker ps` e observe a coluna `PORTS`:

```
0.0.0.0:49153->80/tcp
```

O prefixo `0.0.0.0` significa que o binding está em todas as interfaces do host. Útil ao subir vários containers da mesma imagem sem conflito de porta, ou quando a porta específica não importa.

---

### `docker run --network {rede} -it alpine sh`

```bash
docker run --network {rede} -it alpine sh
```

Sobe um container Alpine temporário, interativo, conectado a uma rede específica. É o comando clássico para **diagnosticar problemas de rede** — você entra em um container leve que está dentro da mesma rede que os seus serviços e testa a conectividade a partir de dentro.

Cada parte:

**`--network {rede}`**
Conecta o container à rede especificada. Isso é fundamental para o diagnóstico: um container na rede `minha-rede` pode alcançar outros containers nessa mesma rede pelo nome — exatamente como seus serviços reais fariam. Sem essa flag, o container vai para a bridge padrão e não enxerga os serviços da sua rede customizada.

**`-it`**
Abre um shell interativo. `-i` mantém o `stdin` aberto; `-t` aloca um pseudo-terminal (necessário para o prompt aparecer corretamente). A combinação `-it` é necessária para qualquer shell interativo.

**`alpine`**
A imagem Alpine é a escolha padrão para containers de diagnóstico por ser extremamente pequena (~5MB) e ter o `sh` disponível. Baixa rápido, usa pouca memória, e tem utilitários básicos como `ping`, `wget`, `nslookup`.

**`sh`**
Substitui o CMD padrão da imagem Alpine (`/bin/sh`) — na prática é o mesmo, mas deixa explícito que você quer um shell. Dentro do container, você pode usar ferramentas como:

```bash
# Testar resolução de nome DNS (verifica se o serviço é encontrado na rede)
nslookup backend

# Testar conectividade HTTP com um serviço pelo nome
wget -qO- http://backend:3000/health

# Verificar se uma porta está aberta
nc -zv backend 5432

# Ping para verificar alcançabilidade
ping backend
```

**Exemplo real de uso:**

```bash
# Você tem dois containers na rede "app-network" e quer testar se
# o "frontend" consegue alcançar o "backend":
docker run --rm --network app-network -it alpine sh

# Dentro do container alpine:
/ # wget -qO- http://backend:3000/
/ # nslookup backend
/ # ping backend
```

A flag `--rm` é comumente usada junto para que o container seja removido automaticamente quando você sair do shell, não deixando lixo:

```bash
docker run --rm --network {rede} -it alpine sh
```

---

### `docker ps`

```bash
docker ps
```

Lista os containers **atualmente em execução**. A saída inclui sete colunas:

| Coluna | Descrição |
|---|---|
| `CONTAINER ID` | Hash SHA256 truncado (12 caracteres) |
| `IMAGE` | Imagem utilizada |
| `COMMAND` | Comando em execução (truncado) |
| `CREATED` | Há quanto tempo foi criado |
| `STATUS` | Estado: `Up X minutes`, `Exited (0)`, `Paused`, etc. |
| `PORTS` | Mapeamentos ativos (`host:porta->container:porta/protocolo`) |
| `NAMES` | Nome do container (aleatório se não definido com `--name`) |

```bash
# Ver também os containers parados
docker ps -a

# Apenas IDs (útil em scripts)
docker ps -q

# IDs de todos (incluindo parados)
docker ps -aq

# Filtrar por status
docker ps --filter "status=exited"

# Filtrar por imagem
docker ps --filter "ancestor=nginx"

# Parar todos os containers em execução
docker stop $(docker ps -q)
```

---

### `docker container`

```bash
docker container {subcomando}
```

Grupo canônico de comandos para gerenciar containers. Subcomandos principais:

| Subcomando | Atalho | Descrição |
|---|---|---|
| `ls` | `docker ps` | Lista containers em execução |
| `ls -a` | `docker ps -a` | Lista todos, incluindo parados |
| `run` | `docker run` | Cria e inicia um novo container |
| `start {id}` | `docker start` | Inicia um container parado |
| `stop {id}` | `docker stop` | Para graciosamente (SIGTERM → SIGKILL) |
| `restart {id}` | `docker restart` | Para e reinicia |
| `pause {id}` | `docker pause` | Congela CPU (cgroup freezer) |
| `unpause {id}` | `docker unpause` | Retoma um container pausado |
| `rm {id}` | `docker rm` | Remove um container parado |
| `exec {id} {cmd}` | `docker exec` | Executa comando em container em execução |
| `logs {id}` | `docker logs` | Exibe os logs |
| `inspect {id}` | `docker inspect` | Metadados detalhados em JSON |
| `top {id}` | `docker top` | Processos dentro do container |
| `stats {id}` | `docker stats` | Uso de recursos em tempo real |
| `cp` | `docker cp` | Copia arquivos entre container e host |
| `rename` | `docker rename` | Renomeia um container |

---

### `docker start`

```bash
docker start {id ou nome}
```

Inicia um container **parado** (`Exited`). Diferente do `docker run`, não cria um container novo — retoma um container já existente preservando todo seu estado:

- Filesystem do container (container layer com todas as modificações) intacto
- Variáveis de ambiente, rede e volumes iguais
- Reinicia executando o mesmo processo principal

```bash
docker start meu-nginx

# Iniciar e conectar ao terminal
docker start -ai meu-container

# Ver containers parados disponíveis
docker ps -a --filter "status=exited"
```

---

### `docker stop`

```bash
docker stop {id ou nome}
```

Para um container de forma **graciosa** em duas etapas:

1. **SIGTERM** — pedido cortês de encerramento. A aplicação pode capturá-lo e executar seu shutdown: fechar conexões de banco, finalizar requisições em andamento, salvar estado.
2. **Timeout (10s padrão) → SIGKILL** — se o processo não encerrar dentro do prazo, o Docker o mata forçadamente.

```bash
# Aumentar o timeout para 30 segundos
docker stop -t 30 meu-container

# Parar múltiplos containers
docker stop container1 container2 container3
```

Após parar, o container vai para `Exited` e pode ser reiniciado com `docker start` ou removido com `docker rm`.

---

### `docker pause`

```bash
docker pause {id ou nome}
```

**Congela** todos os processos do container via `cgroup freezer` do kernel — eles ficam parados no meio da execução sem processar nenhuma instrução. A memória é mantida, as conexões ficam abertas, mas não há processamento.

```bash
docker pause meu-container
docker unpause meu-container   # retoma de onde parou
```

| | `docker stop` | `docker pause` |
|---|---|---|
| Processo | Encerrado (SIGTERM/SIGKILL) | Congelado (cgroup freezer) |
| Memória | Liberada | Mantida |
| Estado em memória | Perdido | Preservado |
| Para retomar | `docker start` (reinicia) | `docker unpause` (continua) |

---

### `docker rm`

```bash
docker rm {id ou nome}
```

Remove permanentemente um container parado. Destrói a container layer (todas as modificações feitas dentro do container) e os metadados. Não afeta a imagem nem volumes nomeados.

```bash
# Remover um container parado
docker rm meu-container

# Forçar remoção de container em execução
docker rm -f meu-container

# Remover múltiplos
docker rm container1 container2

# Remover todos os parados
docker container prune
```

---

### `docker container prune` / `docker system prune`

```bash
docker container prune
```

Remove **todos** os containers parados de uma vez. Pede confirmação antes de executar. Use `-f` para suprimir em scripts.

**`docker system prune`** é mais abrangente — remove em uma única operação:

- Todos os containers parados
- Todas as redes não utilizadas
- Todas as imagens dangling (sem tag)
- Todo o cache de build

```bash
# Incluir imagens não usadas por nenhum container
docker system prune -a

# Ver uso de espaço antes de limpar
docker system df
docker system df -v
```

---

## Inspecionar e Monitorar

### `docker logs`

```bash
docker logs {id ou nome}
```

Exibe os logs gerados pelo container — tudo que o processo principal escreve em `stdout` e `stderr`. O Docker captura esses streams automaticamente e os armazena no log driver (padrão: `json-file`).

Isso significa que a aplicação não precisa fazer nada especial: qualquer `print`, `console.log`, `fmt.Println` que vai para stdout aparece no `docker logs`. Por isso, a convenção para aplicações containerizadas é sempre escrever logs em stdout/stderr, nunca em arquivos dentro do container.

```bash
# Ver todos os logs
docker logs meu-nginx

# Seguir em tempo real (tail -f)
docker logs -f meu-nginx

# Últimas 50 linhas
docker logs --tail 50 meu-nginx

# Seguir a partir das últimas 50 linhas
docker logs -f --tail 50 meu-nginx

# Logs dos últimos 10 minutos
docker logs --since 10m meu-nginx

# Logs com timestamps
docker logs -t meu-nginx
```

**Atenção:** o driver `json-file` por padrão não tem limite de tamanho. Em produção, configure limites para evitar que os logs consumam todo o disco:

```bash
docker run --log-opt max-size=10m --log-opt max-file=3 nginx
```

---

### `docker top`

```bash
docker top {id ou nome}
```

Exibe os **processos em execução dentro do container** sem precisar entrar nele. O Docker executa `ps` no namespace de PID do container — você vê apenas os processos daquele container, não os do host.

```
UID    PID    PPID   C   STIME   TTY   TIME     CMD
root   1234   1200   0   10:00   ?     00:00:00  nginx: master process
nobody 1235   1234   0   10:00   ?     00:00:00  nginx: worker process
```

Os PIDs exibidos são os PIDs do ponto de vista do host. Dentro do container, o processo principal tem sempre PID 1.

```bash
# Com mais colunas (memória, CPU)
docker top meu-nginx aux
```

---

### `docker stats`

```bash
docker stats {id ou nome}
```

Painel de **monitoramento em tempo real** atualizado a cada segundo. As métricas vêm diretamente dos cgroups do kernel.

| Coluna | Descrição |
|---|---|
| `CPU %` | Percentual de CPU utilizado |
| `MEM USAGE / LIMIT` | Memória usada vs. limite configurado |
| `MEM %` | Percentual de memória |
| `NET I/O` | Tráfego de rede acumulado (entrada / saída) |
| `BLOCK I/O` | I/O de disco acumulado (leitura / escrita) |
| `PIDS` | Número de processos e threads |

```bash
# Monitorar todos os containers
docker stats

# Snapshot sem modo contínuo
docker stats --no-stream

# Formato customizado
docker stats --no-stream --format "table {{.Name}}\t{{.CPUPerc}}\t{{.MemUsage}}"
```

---

## Interagir com Containers

### `docker attach`

```bash
docker attach {id ou nome}
```

**Conecta o terminal atual** ao processo principal (`PID 1`) do container em execução. Você passa a ver a saída do processo e pode enviar input diretamente para ele.

Não abre um novo processo — multiplica os streams do processo que já está rodando. Se três terminais fizerem `attach` no mesmo container, todos veem a mesma saída.

**Atenção:** `Ctrl+C` envia `SIGINT` ao processo principal, o que pode **encerrar o container**. Para desconectar sem interferir, use `Ctrl+P` + `Ctrl+Q`.

| | `docker attach` | `docker exec -it` |
|---|---|---|
| Processo | Conecta ao existente (PID 1) | Cria um novo processo |
| `Ctrl+C` | Pode parar o container | Não afeta o container |
| Uso | Processo interativo já rodando | Abrir shell, diagnósticos |

---

### `docker exec`

```bash
docker exec {opções} {id ou nome} {comando}
```

Executa um **novo processo** dentro de um container em execução. O processo roda no mesmo namespace do container (filesystem, rede, variáveis de ambiente) mas é independente do processo principal — encerrá-lo não afeta o container.

Internamente, o Docker usa `setns()` para ingressar nos namespaces do container e depois faz `exec()` do comando.

```bash
# Listar arquivos de configuração
docker exec meu-nginx ls /etc/nginx

# Ver conteúdo de um arquivo
docker exec meu-nginx cat /etc/nginx/nginx.conf

# Ver variáveis de ambiente
docker exec meu-nginx env

# Testar conectividade a partir do container
docker exec meu-nginx curl -s http://outro-servico:3000/health

# Executar como usuário específico
docker exec -u nginx meu-nginx whoami
```

| Flag | Descrição |
|---|---|
| `-i` | Mantém stdin aberto |
| `-t` | Aloca um pseudo-TTY |
| `-it` | Combinação — necessário para shells interativos |
| `-d` | Executa em background |
| `-e CHAVE=VALOR` | Define variável apenas para esse comando |
| `-u {usuário}` | Executa como usuário específico |
| `-w {caminho}` | Define diretório de trabalho |

---

### `docker exec -it` e `docker exec -it {id} sh`

```bash
docker exec -it {id ou nome} bash
docker exec -it {id ou nome} sh
```

Abre um **shell interativo** dentro do container. É o uso mais frequente do `exec` no dia a dia — permite navegar pelo filesystem, editar arquivos, rodar diagnósticos como se estivesse logado diretamente no container.

**Por que `-i` e `-t` são necessários juntos:**
- **`-i`:** mantém o `stdin` aberto. Sem isso, o shell fecha imediatamente ao receber EOF.
- **`-t`:** aloca um pseudo-terminal. Sem isso, o shell funciona mas sem colorização, sem prompt, sem autocompletar.

**Quando usar `bash` vs `sh`:**

| Shell | Quando usar |
|---|---|
| `bash` | Imagens baseadas em Debian, Ubuntu — têm bash instalado |
| `sh` | Imagens Alpine, BusyBox — não têm bash por padrão |

Tentar `bash` em uma imagem Alpine resulta em:

```
OCI runtime exec failed: exec: "bash": executable file not found in $PATH
```

Para verificar quais shells estão disponíveis:

```bash
docker exec meu-container cat /etc/shells
```

Para sair do shell sem parar o container: `exit` ou `Ctrl+D`.
