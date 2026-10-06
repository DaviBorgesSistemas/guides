# Docker — Volumes

---

## Por que Volumes Existem

Por padrão, tudo que um container cria ou modifica no filesystem fica na sua **container layer** — a camada de escrita do OverlayFS exclusiva daquele container. Quando o container é removido com `docker rm`, essa camada é destruída junto e todos os dados são perdidos permanentemente.

Isso é intencional: containers são **efêmeros por natureza**. Mas aplicações reais precisam persistir dados — bancos de dados, uploads de usuários, logs, arquivos de configuração. Volumes e bind mounts resolvem esse problema ao mover os dados para fora do ciclo de vida do container.

Além da persistência, há outro motivo para usar volumes: **performance**. O OverlayFS tem overhead de Copy-on-Write — toda vez que o container escreve em um arquivo que estava na imagem, precisa copiar o arquivo inteiro antes de modificar. Para arquivos grandes que mudam frequentemente (como arquivos de banco de dados), isso é ineficiente. Volumes bypassam completamente o OverlayFS e escrevem direto no filesystem do host.

---

## Tipos de Persistência

### Volume (Gerenciado pelo Docker)

```bash
docker run -v nome-do-volume:/caminho/no/container imagem
```

Um **volume** é um diretório gerenciado pelo Docker, armazenado em `/var/lib/docker/volumes/` no host. O Docker controla o ciclo de vida desse diretório — você cria, lista, inspeciona e remove volumes com os comandos `docker volume *`.

Características:
- Persiste independentemente de qualquer container — sobrevive ao `docker rm`
- Pode ser compartilhado entre múltiplos containers simultaneamente
- Pode ser gerenciado com backup, restore e migração via `docker volume`
- É a forma recomendada pelo Docker para persistência em produção

```bash
# Criar um volume explicitamente
docker volume create meu-volume

# Usar o volume em um container
docker run -d \
  -v meu-volume:/var/lib/postgresql/data \
  postgres:15

# O volume continua existindo após remover o container
docker rm meu-postgres
docker volume ls   # meu-volume ainda aparece aqui
```

---

### Bind Mount (Diretório do Host)

```bash
docker run -v /caminho/absoluto/no/host:/caminho/no/container imagem
```

Um **bind mount** monta diretamente um diretório ou arquivo do filesystem do host dentro do container. O Docker não gerencia esse diretório — ele precisa existir no host antes de montar.

Características:
- Alterações no host são imediatamente visíveis dentro do container (e vice-versa)
- O diretório fica no caminho exato que você especificou no host — você controla onde
- Ideal para desenvolvimento: você edita o código no host e o container vê as mudanças instantaneamente
- Não aparece em `docker volume ls` — o Docker não rastreia bind mounts

```bash
# Montar o diretório atual do projeto no container
docker run -d \
  -v $(pwd)/src:/app/src \
  -p 3000:3000 \
  minha-app-node

# Montar um arquivo de configuração específico
docker run -d \
  -v $(pwd)/nginx.conf:/etc/nginx/nginx.conf \
  nginx
```

---

### Comparação

| | Volume | Bind Mount |
|---|---|---|
| Gerenciado por | Docker | Você (filesystem do host) |
| Localização | `/var/lib/docker/volumes/` | Qualquer caminho do host |
| Aparece em `docker volume ls` | Sim | Não |
| Portabilidade | Alta — funciona igual em qualquer host | Baixa — depende do caminho no host |
| Uso recomendado | Produção, bancos de dados | Desenvolvimento, injeção de configs |
| Compartilhamento entre containers | Sim | Sim |

---

## Comandos de Volume

### `docker volume create`

```bash
docker volume create {nome}
```

Cria um volume gerenciado pelo Docker. Você pode criar volumes explicitamente antes de usá-los, ou o Docker cria automaticamente se você usar um nome de volume novo em `-v`.

```bash
docker volume create dados-postgres
docker volume create dados-redis
```

---

### `docker volume ls`

```bash
docker volume ls
```

Lista todos os volumes gerenciados pelo Docker no host.

```
DRIVER    VOLUME NAME
local     dados-postgres
local     dados-redis
local     meu-volume
```

```bash
# Filtrar volumes sem uso (dangling)
docker volume ls --filter "dangling=true"
```

---

### `docker volume inspect`

```bash
docker volume inspect {nome}
```

Retorna metadados do volume em JSON, incluindo o caminho real no filesystem do host (`Mountpoint`) onde os dados estão armazenados.

```json
[
    {
        "Name": "dados-postgres",
        "Driver": "local",
        "Mountpoint": "/var/lib/docker/volumes/dados-postgres/_data",
        "Labels": {},
        "Scope": "local"
    }
]
```

O `Mountpoint` é o caminho real no host — você pode acessar os dados diretamente nesse caminho (com permissões de root).

---

### `docker volume rm`

```bash
docker volume rm {nome}
```

Remove um volume permanentemente. O volume não pode estar sendo usado por nenhum container (nem parado).

```bash
docker volume rm dados-postgres

# Remover múltiplos
docker volume rm volume1 volume2
```

---

### `docker volume prune`

```bash
docker volume prune
```

Remove todos os volumes **não utilizados** por nenhum container. Pede confirmação antes.

```bash
# Sem confirmação
docker volume prune -f
```

> **Atenção:** diferente de `docker container prune` ou `docker network prune`, remover volumes apaga dados reais de aplicação — bancos de dados, uploads, etc. Use com cuidado.
