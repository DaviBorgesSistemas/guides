# Docker — Imagens

---

## O que é uma Imagem

Uma imagem Docker é o modelo (template) imutável a partir do qual containers são criados. Ela contém tudo que a aplicação precisa para rodar: o sistema de arquivos base, as dependências instaladas, os arquivos da aplicação, variáveis de ambiente padrão, o comando de inicialização e outras configurações. Pense na imagem como uma "receita" — ela não roda por si só, mas a partir dela você cria quantos containers quiser.

Imagens são **somente leitura** e nunca são alteradas após criadas. Qualquer mudança feita dentro de um container fica na camada de escrita exclusiva daquele container — a imagem subjacente permanece intacta.

---

## Estrutura de Camadas (Layers)

Uma imagem Docker não é um arquivo monolítico — ela é um conjunto ordenado de **layers imutáveis**, onde cada layer representa um conjunto de mudanças no filesystem aplicadas sobre a layer anterior. Cada instrução no Dockerfile que modifica o filesystem (`RUN`, `COPY`, `ADD`) gera uma nova layer.

Quando você executa `docker run`, o Docker monta todas as layers da imagem em sequência e acrescenta uma **camada de escrita** exclusiva no topo — chamada de **container layer**:

```
┌──────────────────────────┐
│   Container Layer (R/W)  │  ← criada ao iniciar o container (exclusiva)
├──────────────────────────┤
│   Image Layer 4 (R/O)    │  ← ex: COPY . /app
├──────────────────────────┤
│   Image Layer 3 (R/O)    │  ← ex: RUN npm install
├──────────────────────────┤
│   Image Layer 2 (R/O)    │  ← ex: RUN apt-get install -y curl
├──────────────────────────┤
│   Image Layer 1 (R/O)    │  ← ex: FROM ubuntu:22.04
└──────────────────────────┘
```

As layers da imagem são **somente leitura, imutáveis e compartilhadas** entre todos os containers que usam essa imagem. Se você tiver 50 containers rodando `nginx:latest`, todos eles usam as mesmas layers físicas no disco — nenhuma cópia é feita. Apenas a container layer é exclusiva de cada container e aceita escrita.

---

## OverlayFS — Como o Docker Armazena os Dados

### O que é OverlayFS

O **OverlayFS** (Overlay Filesystem) é o driver de armazenamento padrão utilizado pelo Docker para gerenciar o filesystem de containers. Ele é um tipo de **union filesystem** — apresenta múltiplos diretórios sobrepostos como uma visão unificada única, sem duplicar arquivos fisicamente no disco.

É o mecanismo que viabiliza uma das características mais valiosas do Docker: **100 containers rodando a mesma imagem nginx ocupam aproximadamente o mesmo espaço no disco que 1 container** — porque todos compartilham as mesmas layers somente leitura.

O OverlayFS é nativo do kernel Linux desde a versão 3.18 e foi adotado como driver padrão do Docker a partir da versão 1.13.

---

### Como o OverlayFS Funciona

O OverlayFS opera com quatro diretórios no filesystem do host, todos armazenados em `/var/lib/docker/overlay2/`:

| Diretório | Papel |
|---|---|
| `lowerdir` | As layers somente leitura da imagem, empilhadas em ordem (pode ser múltiplas) |
| `upperdir` | A camada de escrita exclusiva do container — onde todas as modificações vão parar |
| `workdir` | Diretório interno usado pelo kernel para operações atômicas de copy-on-write |
| `merged` | O ponto de montagem final — a visão unificada de todas as camadas, apresentada como o `/` do container |

Quando um processo dentro do container acessa um arquivo, o OverlayFS segue uma ordem de precedência:

1. Verifica primeiro se o arquivo existe no `upperdir` (camada de escrita do container)
2. Se não encontrar, percorre as camadas do `lowerdir` de cima para baixo
3. Retorna o primeiro arquivo encontrado

Para o processo, tudo isso é completamente transparente — ele enxerga um único filesystem unificado em `merged`, sem saber que os arquivos vêm de camadas diferentes.

---

### Copy-on-Write (CoW)

**Copy-on-Write** é a estratégia fundamental que torna o OverlayFS eficiente. O princípio: arquivos das layers somente leitura nunca são copiados antecipadamente — a cópia só acontece no momento em que há uma tentativa de **escrita**.

Quando um container precisa **modificar** um arquivo que existe apenas em uma das layers somente leitura da imagem:

1. O OverlayFS detecta que o arquivo a ser escrito está no `lowerdir`
2. **Copia** o arquivo inteiro para o `upperdir` (camada de escrita do container)
3. Aplica a modificação na cópia
4. A versão original no `lowerdir` permanece intacta

**Implicações práticas:**

- A imagem base **nunca é modificada** — mudanças sempre vão para o `upperdir` do container
- Dois containers rodando a mesma imagem **não interferem um no outro**
- O overhead de disco é proporcional apenas ao que foi modificado
- **Atenção com arquivos grandes:** modificar um arquivo de 500MB dentro do container implica copiar os 500MB inteiros para o `upperdir` antes de escrever. Por isso, dados que mudam frequentemente devem ficar em volumes — que bypassam o CoW

---

### O que Acontece ao Remover um Container

O ciclo de vida do `upperdir` está diretamente ligado ao ciclo de vida do container:

- **`docker stop`** — para o processo, mas o `upperdir` continua existindo no disco
- **`docker start`** — reinicia o processo, o `upperdir` com todas as modificações está intacto
- **`docker rm`** — remove o container e **destrói o `upperdir`** — todas as alterações feitas dentro do container são perdidas permanentemente

As layers da imagem no `lowerdir` **não são afetadas** pela remoção do container.

Para persistir dados além do ciclo de vida do container:

- **Volumes (`-v nome:/caminho`)** — diretórios gerenciados pelo Docker em `/var/lib/docker/volumes/`, independentes do container
- **Bind mounts (`-v /caminho/host:/caminho/container`)** — montagem direta de um diretório do host no container

---

### Inspecionando o OverlayFS na Prática

```bash
# Ver os diretórios exatos do OverlayFS de um container
docker inspect {id ou nome} | grep -A 10 "GraphDriver"
```

A saída retorna os caminhos reais no host:

```json
"GraphDriver": {
    "Data": {
        "LowerDir": "/var/lib/docker/overlay2/abc.../diff:/var/lib/docker/overlay2/def.../diff",
        "MergedDir": "/var/lib/docker/overlay2/xyz.../merged",
        "UpperDir": "/var/lib/docker/overlay2/xyz.../diff",
        "WorkDir": "/var/lib/docker/overlay2/xyz.../work"
    },
    "Name": "overlay2"
}
```

- **`LowerDir`** — layers somente leitura da imagem, separadas por `:`, da mais recente para a mais antiga
- **`UpperDir`** — tudo que o container criou ou modificou está aqui
- **`MergedDir`** — o `/` que o container enxerga
- **`WorkDir`** — uso interno do kernel para operações atômicas

---

## Comandos de Imagem

### `docker image ls`

```bash
docker image ls
```

Lista todas as imagens presentes no cache local do host. O Docker armazena as imagens baixadas para reutilização — cada `docker run` verifica o cache antes de baixar do registry.

| Coluna | Descrição |
|---|---|
| `REPOSITORY` | Nome do repositório (ex: `nginx`, `postgres`) |
| `TAG` | Versão ou variante (ex: `latest`, `1.21.6-alpine`) |
| `IMAGE ID` | Hash SHA256 truncado que identifica unicamente a imagem |
| `CREATED` | Quando a imagem foi criada (não quando foi baixada) |
| `SIZE` | Tamanho total no disco |

```
REPOSITORY   TAG              IMAGE ID       CREATED        SIZE
nginx        latest           a6bd71f48f68   2 weeks ago    187MB
nginx        1.21.6-alpine    b46db85084b8   8 months ago    23.4MB
postgres     15-alpine        d3b1e1571af0   3 weeks ago    243MB
```

```bash
# Incluir imagens intermediárias (dangling — sem tag)
docker image ls -a

# Exibir apenas os IDs
docker image ls -q

# Filtrar por repositório
docker image ls nginx

# Filtrar imagens sem tag
docker image ls --filter "dangling=true"
```

---

### `docker images`

```bash
docker images
```

Atalho histórico para `docker image ls`. Comportamento idêntico — existe por razões de compatibilidade. Ambos aceitam as mesmas flags e filtros. Em scripts, prefira `docker image ls` por ser mais explícito.

---

### `docker image inspect`

```bash
docker image inspect {imagem}
```

Retorna um JSON detalhado com todos os metadados de uma imagem. É a fonte de verdade sobre o que a imagem contém e como ela se comporta ao ser executada.

O JSON inclui:

- **Id** — hash SHA256 completo
- **RepoTags** — todas as tags associadas ao mesmo ID
- **Created** — timestamp de criação pelo build
- **Architecture / Os** — CPU (`amd64`, `arm64`) e SO alvo
- **RootFS.Layers** — hashes de cada layer em ordem
- **Config.Env** — variáveis de ambiente (`ENV` no Dockerfile)
- **Config.Cmd** — comando padrão (`CMD` no Dockerfile)
- **Config.Entrypoint** — entrypoint (`ENTRYPOINT` no Dockerfile)
- **Config.ExposedPorts** — portas declaradas (`EXPOSE` no Dockerfile)
- **Config.WorkingDir** — diretório de trabalho padrão
- **GraphDriver** — caminhos das layers no filesystem do host

```bash
# Inspecionar uma imagem completa
docker image inspect nginx:latest

# Extrair apenas o entrypoint
docker image inspect --format '{{.Config.Entrypoint}}' nginx:latest

# Ver as layers
docker image inspect --format '{{.RootFS.Layers}}' nginx:latest

# Ver variáveis de ambiente
docker image inspect --format '{{.Config.Env}}' postgres:15
```
