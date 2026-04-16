# Docker — Tipos de Armazenamento

---

## O Container é Feito para Morrer

Um container é, na essência, um **processo**. Quando o processo termina — seja por um `docker stop`, um crash, ou o fim natural da aplicação — o container para. Quando você executa `docker rm`, ele é destruído.

Tudo que o container escreveu no seu próprio filesystem durante a execução fica na **container layer** — uma camada temporária de escrita que existe apenas enquanto aquele container existe. Ao remover o container, essa camada vai junto. Os dados somem.

```
Container A em execução
├── imagem (read-only layers)
└── container layer (read-write) ← dados aqui morrem com o container
```

Isso não é um bug — é o comportamento esperado. Containers são descartáveis por design. O problema aparece quando a aplicação dentro do container precisa que dados sobrevivam além do seu ciclo de vida: bancos de dados, arquivos de upload, logs, configurações dinâmicas.

A solução é mover os dados para **fora** do container, usando um dos três mecanismos de armazenamento externo.

---

## Os Três Tipos de Armazenamento

### 1. Container Layer (Efêmero)

É o comportamento padrão — sem nenhuma configuração extra. O container lê e escreve no seu próprio filesystem isolado.

**Quando usar:** dados temporários que não precisam persistir. Cache de processamento, arquivos intermediários, qualquer coisa descartável.

**Quando não usar:** qualquer dado que precisa sobreviver ao container.

---

### 2. Volume (Gerenciado pelo Docker)

```bash
docker run -v nome-do-volume:/caminho/no/container imagem
```

Um **volume** é um diretório armazenado em `/var/lib/docker/volumes/` no host, gerenciado pelo Docker. O volume existe independentemente de qualquer container — ele sobrevive a `docker rm` e pode ser reutilizado por novos containers.

```bash
# Criar um volume
docker volume create dados-postgres

# Usar o volume
docker run -d \
  -v dados-postgres:/var/lib/postgresql/data \
  postgres:15

# Remover o container — o volume continua existindo
docker rm meu-postgres
docker volume ls   # dados-postgres ainda aparece
```

**Características:**
- Persiste entre containers
- Pode ser compartilhado entre múltiplos containers simultaneamente
- Gerenciável com `docker volume create/ls/inspect/rm/prune`
- Bypass do OverlayFS — melhor performance para I/O intenso (bancos de dados)
- Portável: funciona igual em qualquer host Docker

**Quando usar:** produção, bancos de dados, qualquer dado que precisa persistir com gerenciamento pelo Docker.

---

### 3. Bind Mount (Diretório do Host)

```bash
docker run -v /caminho/absoluto/no/host:/caminho/no/container imagem
```

Um **bind mount** monta diretamente um diretório ou arquivo do filesystem do host dentro do container. O Docker não gerencia o diretório — ele precisa existir no host.

```bash
# Montar código-fonte para desenvolvimento
docker run -d \
  -v $(pwd)/src:/app/src \
  -p 3000:3000 \
  minha-app-node

# Injetar arquivo de configuração
docker run -d \
  -v $(pwd)/nginx.conf:/etc/nginx/nginx.conf \
  nginx
```

**Características:**
- Alterações no host são visíveis no container em tempo real (e vice-versa)
- Você controla o caminho exato no host
- Não aparece em `docker volume ls`
- Portabilidade baixa — depende da estrutura de diretórios do host

**Quando usar:** desenvolvimento local (live reload), injeção de configs, scripts de inicialização.

---

### 4. Distributed (Armazenamento Distribuído)

```bash
docker run -v nome-do-volume:/caminho/no/container --volume-driver=driver imagem
```

Volumes distribuídos usam **drivers de volume** que permitem armazenar dados fora do host local — em sistemas de arquivos de rede, storage em nuvem ou clusters de armazenamento. O container enxerga o mesmo caminho de sempre, mas os dados estão em outro lugar.

O Docker suporta drivers externos via plugins. Exemplos comuns:

#### NFS (Network File System)

```bash
docker volume create \
  --driver local \
  --opt type=nfs \
  --opt o=addr=192.168.1.100,rw \
  --opt device=:/exports/dados \
  volume-nfs

docker run -d \
  -v volume-nfs:/app/dados \
  minha-app
```

#### Cloud Storage (AWS EFS, Azure Files, GCS)

```bash
# Exemplo com plugin Rexray para AWS EFS
docker plugin install rexray/efs

docker volume create \
  --driver rexray/efs \
  --name meu-efs-volume

docker run -d \
  -v meu-efs-volume:/dados \
  minha-app
```

**Características:**
- Dados acessíveis por múltiplos hosts simultaneamente — essencial em clusters
- Sobrevive à perda de qualquer host individual
- Necessário em ambientes com múltiplos nós (Docker Swarm, Kubernetes)
- Requer configuração de infraestrutura de rede/storage

**Quando usar:** ambientes multi-host, alta disponibilidade, clusters onde containers podem migrar entre nós.

---

## Comparação Geral

| | Container Layer | Volume | Bind Mount | Distributed |
|---|---|---|---|---|
| Persiste após `docker rm` | Não | Sim | Sim | Sim |
| Gerenciado pelo Docker | — | Sim | Não | Parcialmente |
| Acessível em múltiplos hosts | Não | Não | Não | Sim |
| Portabilidade | — | Alta | Baixa | Alta |
| Caso de uso principal | Dados temporários | Produção/BD | Desenvolvimento | Clusters/HA |

---

## Regra Prática

- **Desenvolvimento** → bind mount: você edita no host, o container vê na hora.
- **Produção, banco de dados** → volume: Docker gerencia, performance melhor, portável.
- **Cluster, múltiplos hosts** → distributed: dados compartilhados independente de qual nó roda o container.
