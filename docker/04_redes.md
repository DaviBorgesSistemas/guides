# Docker — Redes

> Referência: https://docs.docker.com/engine/network/#network-drivers

---

## Como Funciona a Rede no Docker

Quando um container é iniciado, ele precisa de uma interface de rede para se comunicar — seja com outros containers, com o host, ou com a internet. O Docker resolve isso através dos **network drivers**: plugins de rede que determinam como a comunicação é feita em cada cenário.

A escolha do driver certo tem impacto direto em performance, isolamento e compatibilidade com a infraestrutura existente. Um container pode estar conectado a **múltiplas redes simultaneamente** — de tipos diferentes — funcionando de forma análoga a um servidor físico com várias placas de rede, cada uma conectada a uma rede diferente.

---

## Network Drivers

### Visão Geral

| Driver | Descrição resumida |
|---|---|
| `bridge` | Padrão. Rede isolada no host, com acesso à internet via NAT |
| `host` | Remove o isolamento — container compartilha a pilha de rede do host |
| `none` | Isolamento total — container sem nenhuma interface de rede |
| `overlay` | Conecta múltiplos daemons Docker (usado com Docker Swarm) |
| `ipvlan` | Integra containers a VLANs externas existentes |
| `macvlan` | Containers aparecem como dispositivos físicos na rede do host |

---

### `bridge` (padrão)

O driver `bridge` é o padrão do Docker Engine e o mais utilizado. Ele cria uma **rede virtual privada** dentro do host — uma espécie de switch virtual de software. Containers conectados a uma rede bridge se comunicam entre si, mas ficam isolados de containers em outras redes.

Sem `--network`, o container vai para a **default bridge network** (`docker0`). O acesso à internet funciona via **masquerading (NAT)**: o tráfego que sai do container tem o IP de origem substituído pelo IP do host.

**Limitação da bridge padrão:** containers na `docker0` só se comunicam por IP — não há resolução de nomes. Se o IP mudar (após restart), a comunicação quebra.

**Redes bridge definidas pelo usuário** resolvem isso: o Docker provê um **servidor DNS interno** que resolve o nome do container para seu IP atual.

```bash
# Criar uma rede bridge customizada
docker network create -d bridge minha-rede

# Subir containers nessa rede
docker run -d --name backend --network minha-rede minha-api
docker run -d --name frontend --network minha-rede minha-app

# O frontend alcança o backend pelo nome:
# http://backend:3000
```

**Quando usar:** desenvolvimento local, ambientes single-host, comunicação entre serviços no mesmo servidor.

---

### `host`

O container **não recebe sua própria interface de rede** — compartilha diretamente a pilha de rede do host: mesmas interfaces, mesmo IP, mesmas rotas, mesmas portas.

Uma aplicação na porta 80 dentro do container ocupa a porta 80 do host — sem NAT, sem `-p`.

```bash
docker run -d --network host nginx
# nginx acessível em http://localhost:80 sem -p 80:80
```

**Vantagem:** performance de rede — elimina o overhead do NAT, reduz latência.

**Desvantagem:** perda de isolamento. Duas aplicações não podem escutar na mesma porta simultaneamente.

**Quando usar:** alta performance de rede, monitoramento de interfaces do host.

> **Nota:** funciona apenas em Linux. No Docker Desktop (macOS/Windows) não tem efeito — o Docker roda dentro de uma VM.

---

### `none`

Isolamento de rede total. O container tem apenas a interface de loopback (`lo`, `127.0.0.1`) — não se comunica com nenhuma rede, nem com o host, nem com a internet.

```bash
docker run --network none minha-imagem
```

**Quando usar:** pipelines batch sem necessidade de rede, execução segura de código isolado, sandboxes.

---

### `overlay`

Projetado para ambientes **multi-host**. Cria uma rede virtual distribuída que se estende por múltiplos daemons Docker, encapsulando o tráfego em túneis VXLAN. Para os containers, a comunicação parece local — eles não sabem que o outro container está em um servidor diferente.

É o mecanismo de rede nativo do **Docker Swarm**.

```bash
# Criar rede overlay (requer Swarm inicializado)
docker network create -d overlay minha-rede-distribuida

# Criar serviço que usa essa rede
docker service create --name meu-servico --network minha-rede-distribuida nginx
```

**Quando usar:** clusters Docker Swarm, comunicação entre serviços em múltiplos hosts.

---

### `ipvlan`

Integra containers diretamente à **infraestrutura de rede física**, incluindo VLANs existentes. Todos os containers compartilham o **mesmo endereço MAC** da interface física do host — apenas os IPs são distintos. Isso é importante onde os switches têm limite de MACs por porta.

Suporta dois modos:
- **L2:** containers na mesma subnet da rede física, conectados diretamente ao switch.
- **L3:** o host funciona como roteador, permite subnets diferentes por container.

```bash
docker network create -d ipvlan \
  --subnet=192.168.1.0/24 \
  --gateway=192.168.1.1 \
  -o ipvlan_mode=l2 \
  -o parent=eth0 \
  minha-rede-ipvlan
```

**Quando usar:** VLANs corporativas, ambientes com limite de MACs por porta.

---

### `macvlan`

Cada container recebe seu próprio **endereço MAC único** e **IP direto na rede física** — aparece como um dispositivo de hardware independente conectado ao switch. Indistinguível de um servidor físico do ponto de vista da rede.

```bash
docker network create -d macvlan \
  --subnet=192.168.1.0/24 \
  --gateway=192.168.1.1 \
  -o parent=eth0 \
  minha-rede-macvlan

docker run -d \
  --network minha-rede-macvlan \
  --ip 192.168.1.50 \
  nginx
# nginx acessível em 192.168.1.50 na rede local
```

**Limitação:** por padrão, o host não se comunica diretamente com containers macvlan. Pode ser contornado com uma sub-interface macvlan no host.

**Quando usar:** aplicações legadas que esperam IP direto na rede física, migração de VMs para containers.

---

### Gateway Priority

Quando um container está conectado a **múltiplas redes**, o parâmetro `gw-priority` define qual será usada como **gateway padrão**. A rede com maior valor de prioridade vence.

```bash
docker network connect --gw-priority 10 rede-interna meu-container
docker network connect --gw-priority 100 rede-externa meu-container
# Tráfego sem rota específica sai por rede-externa (prioridade maior)
```

Sem `gw-priority`, o gateway padrão depende da ordem de conexão — comportamento imprevisível. Defini-lo explicitamente torna o comportamento determinístico.

---

## Comandos de Rede

### `docker network`

```bash
docker network {subcomando}
```

Grupo que centraliza todos os comandos de gerenciamento de redes. Ao instalar o Docker, três redes são criadas automaticamente e não podem ser removidas:

| Nome | Driver | Descrição |
|---|---|---|
| `bridge` | bridge | Rede padrão (`docker0`). Todo container sem `--network` vai aqui |
| `host` | host | Representa a pilha de rede do host |
| `none` | null | Isolamento total |

| Subcomando | Descrição |
|---|---|
| `ls` | Lista todas as redes |
| `create` | Cria uma nova rede |
| `inspect` | Metadados detalhados de uma rede |
| `connect` | Conecta um container a uma rede |
| `disconnect` | Desconecta um container de uma rede |
| `rm` | Remove uma ou mais redes |
| `prune` | Remove todas as redes não utilizadas |

---

### `docker network ls`

```bash
docker network ls
```

Lista todas as redes presentes no host. É o ponto de partida para entender quais redes existem antes de criar containers ou diagnosticar problemas de conectividade.

| Coluna | Descrição |
|---|---|
| `NETWORK ID` | Hash SHA256 truncado (12 caracteres) |
| `NAME` | Nome da rede |
| `DRIVER` | Driver utilizado |
| `SCOPE` | `local` (apenas este host) ou `swarm` (distribuída) |

```
NETWORK ID     NAME      DRIVER    SCOPE
a1b2c3d4e5f6   bridge    bridge    local
b2c3d4e5f6a7   host      host      local
c3d4e5f6a7b8   none      null      local
```

```bash
# Filtrar por driver
docker network ls --filter driver=bridge

# Apenas IDs
docker network ls -q

# Formato customizado
docker network ls --format "table {{.Name}}\t{{.Driver}}\t{{.Scope}}"
```

---

### `docker network create`

```bash
docker network create {opções} {nome}
```

Cria uma nova rede. Por padrão (sem `-d`), cria uma rede `bridge`.

Criar redes próprias em vez de usar a bridge padrão (`docker0`) é fortemente recomendado: redes definidas pelo usuário oferecem resolução de nomes por DNS, melhor isolamento e controle de subnet.

```bash
# Rede bridge simples
docker network create minha-rede

# Especificando driver
docker network create -d bridge minha-rede

# Com subnet e gateway definidos
docker network create \
  --subnet=172.20.0.0/16 \
  --gateway=172.20.0.1 \
  minha-rede

# Rede overlay (requer Swarm)
docker network create -d overlay minha-rede-swarm

# Com label
docker network create --label projeto=meu-app minha-rede
```

| Flag | Descrição |
|---|---|
| `-d`, `--driver` | Driver (`bridge`, `overlay`, `macvlan`, `ipvlan`) |
| `--subnet` | Subnet em CIDR (ex: `172.20.0.0/16`) |
| `--gateway` | IP do gateway |
| `--ip-range` | Range de IPs alocáveis |
| `--internal` | Sem acesso externo — isolada da internet |
| `--attachable` | Permite containers avulsos em rede overlay |
| `-o`, `--opt` | Opções do driver (ex: `-o parent=eth0`) |
| `--label` | Metadados para organização |

---

### `docker network inspect`

```bash
docker network inspect {nome ou id}
```

Retorna um JSON completo com todos os metadados de uma rede: configuração, driver, subnet, gateway, e os **containers atualmente conectados** com seus IPs e MACs dentro da rede. É a ferramenta principal para diagnosticar problemas de conectividade.

```json
[
    {
        "Name": "minha-rede",
        "Driver": "bridge",
        "IPAM": {
            "Config": [{ "Subnet": "172.20.0.0/16", "Gateway": "172.20.0.1" }]
        },
        "Containers": {
            "a1b2c3...": {
                "Name": "backend",
                "IPv4Address": "172.20.0.2/16"
            },
            "d4e5f6...": {
                "Name": "frontend",
                "IPv4Address": "172.20.0.3/16"
            }
        }
    }
]
```

```bash
# Inspecionar pelo nome
docker network inspect minha-rede

# Múltiplas redes
docker network inspect bridge minha-rede

# Extrair apenas a subnet
docker network inspect --format '{{range .IPAM.Config}}{{.Subnet}}{{end}}' minha-rede

# Ver apenas containers conectados e seus IPs
docker network inspect --format '{{json .Containers}}' minha-rede
```

---

### `docker network connect`

```bash
docker network connect {rede} {container}
```

Conecta um container a uma rede — mesmo que esteja em execução. A operação é dinâmica: o Docker adiciona uma nova interface de rede virtual ao container em tempo real, sem precisar parar ou recriar o container.

Um container pode estar conectado a quantas redes forem necessárias — cada conexão adiciona uma nova interface (visível com `ip addr` dentro do container).

```bash
# Conectar container em execução
docker network connect minha-rede meu-container

# Com IP fixo
docker network connect --ip 172.20.0.50 minha-rede meu-container

# Com alias de nome alternativo
docker network connect --alias api minha-rede meu-container
# O container pode ser alcançado como "api" nessa rede

# Ao criar o container (via docker run)
docker run -d --network minha-rede --name backend minha-imagem
```

---

### `docker network prune`

```bash
docker network prune
```

Remove todas as redes **não utilizadas** por nenhum container (nem em execução, nem parados). As três redes padrão (`bridge`, `host`, `none`) nunca são removidas.

```bash
# Com confirmação interativa
docker network prune

# Sem confirmação (scripts)
docker network prune -f

# Filtrar por label
docker network prune --filter "label=projeto=meu-app"

# Remover redes criadas há mais de 24h
docker network prune --filter "until=24h"
```

O `docker network prune` também é executado pelo `docker system prune`, que limpa containers, imagens, redes e cache em uma operação só.

---

### `docker network rm`

```bash
docker network rm {nome ou id}
```

Remove redes específicas. Diferente do `prune` (que remove todas as não usadas), o `rm` remove exatamente as redes que você nomear.

**Condição:** a rede precisa estar sem containers conectados. Se houver containers conectados — mesmo parados — o Docker rejeita:

```
Error response from daemon: error while removing network: network minha-rede id abc123 has active endpoints
```

```bash
# Remover uma rede
docker network rm minha-rede

# Remover múltiplas
docker network rm rede1 rede2 rede3
```

**Fluxo para remover rede com containers:**

```bash
# 1. Ver quais containers estão conectados
docker network inspect minha-rede

# 2. Desconectar cada um
docker network disconnect minha-rede backend
docker network disconnect minha-rede frontend

# 3. Remover a rede
docker network rm minha-rede
```

---

## Ferramentas de Teste de Rede

### `curl {ip}`

```bash
curl {ip}
curl http://localhost:8080
```

Faz uma requisição **HTTP GET** para o endereço especificado e imprime o corpo da resposta no terminal. Usado para testar se um container está respondendo corretamente.

```bash
# Seguir redirecionamentos (301, 302)
curl -L http://localhost:8080

# Timeout de 5 segundos
curl --max-time 5 http://localhost:8080

# POST com JSON
curl -X POST -H "Content-Type: application/json" \
  -d '{"chave": "valor"}' \
  http://localhost:8080/api

# Silencioso (útil em scripts)
curl -s http://localhost:8080

# Extrair apenas o status code
curl -s -o /dev/null -w "%{http_code}" http://localhost:8080
```

---

### `curl -I {ip}`

```bash
curl -I http://localhost:8080
```

Envia uma requisição **HTTP HEAD** — retorna **apenas os headers** da resposta, sem o corpo. Muito mais eficiente para verificações rápidas: você obtém todos os metadados sem trafegar o conteúdo.

```
HTTP/1.1 200 OK
Server: nginx/1.21.6
Content-Type: text/html
Content-Length: 615
```

- **Status code** — confirma se o serviço responde corretamente
- **`Server`** — identifica o software e versão (confirma que o container certo está rodando)
- **`Content-Type`** — tipo MIME do conteúdo
- **`Cache-Control` / `ETag`** — políticas de cache
