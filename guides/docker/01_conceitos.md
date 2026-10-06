# Docker — Conceitos Fundamentais

---

## O que são Containers

Containers são unidades de software que empacotam o código de uma aplicação junto com todas as suas dependências — bibliotecas, frameworks, variáveis de ambiente, arquivos de configuração e binários necessários — em um único pacote portável e isolado. O objetivo é garantir que a aplicação rode de forma idêntica em qualquer ambiente: no notebook do desenvolvedor, no servidor de staging, na nuvem, independentemente do sistema operacional ou configuração do host.

O que torna os containers possíveis são dois recursos do kernel Linux:

- **Namespaces** — isolam o que o processo enxerga: cada container tem seu próprio namespace de processo (PID), rede, sistema de arquivos (mount), hostname (UTS), usuários (user), e comunicação entre processos (IPC). Do ponto de vista do processo dentro do container, ele está sozinho no sistema.
- **cgroups (Control Groups)** — limitam e contabilizam o uso de recursos físicos: CPU, memória, I/O de disco, rede. Isso impede que um container monopolize os recursos do host.

Diferente de uma VM, um container **não virtualiza hardware nem carrega um sistema operacional completo** — ele compartilha o kernel do sistema operacional host. Isso o torna muito mais leve (MBs em vez de GBs) e muito mais rápido para iniciar (segundos em vez de minutos), pois não há boot de SO nem emulação de hardware.

Uma analogia útil: se uma VM é como alugar um apartamento inteiro (com encanamento, fiação, estrutura próprios), um container é como alugar um quarto em uma república — você tem seu espaço privado, mas compartilha a infraestrutura comum do prédio (o kernel).

---

## O que são VMs

Máquinas Virtuais (VMs) emulam um computador completo, incluindo hardware virtual (CPU, memória, disco, placa de rede) e um sistema operacional próprio e completo. Cada VM roda sobre um **hypervisor** — um software que gerencia e abstrai o hardware físico, permitindo que múltiplos sistemas operacionais rodem simultaneamente no mesmo servidor.

Existem dois tipos de hypervisor:

- **Tipo 1 (bare-metal):** roda diretamente sobre o hardware, sem sistema operacional intermediário. Exemplos: VMware ESXi, Microsoft Hyper-V, Xen. São usados em servidores de produção e datacenters por oferecerem melhor performance e isolamento.
- **Tipo 2 (hosted):** roda como um aplicativo dentro de um sistema operacional host. Exemplos: VirtualBox, VMware Workstation, Parallels. São usados em desktops e ambientes de desenvolvimento.

VMs oferecem **isolamento mais completo** do que containers: cada VM tem seu próprio kernel, drivers, e stack de SO. Um kernel com bug ou comprometido em uma VM não afeta outras VMs nem o host. Esse nível de isolamento é importante em ambientes onde múltiplos clientes compartilham o mesmo servidor físico (cloud pública), ou onde os requisitos de segurança são muito rigorosos.

A desvantagem é o overhead: cada VM carrega um sistema operacional completo (geralmente GBs), o boot leva minutos, e o hypervisor consome CPU e memória adicionais para gerenciar a virtualização.

| | Container | VM |
|---|---|---|
| Inicialização | Segundos | Minutos |
| Tamanho | MBs | GBs |
| Isolamento | Namespace (processo) | Hardware virtualizado |
| Kernel | Compartilhado com o host | Próprio por VM |
| Overhead | Mínimo | Significativo |
| Caso de uso | Microserviços, deploy rápido | Isolamento forte, múltiplos SOs |

Na prática, containers e VMs não são concorrentes diretos — são complementares. É comum rodar containers dentro de VMs: a VM fornece isolamento forte entre clientes, e os containers dentro dela fornecem densidade e agilidade para as aplicações.

---

## Docker Engine

O Docker Engine é o runtime responsável por construir, distribuir e executar containers. Não é um único binário monolítico — é composto por um conjunto de componentes que se comunicam entre si:

- **dockerd (Docker Daemon)** — o processo principal que fica rodando em background como um serviço do sistema operacional. É responsável por gerenciar o estado de todos os objetos Docker: imagens, containers, volumes, redes e plugins. Ele expõe uma API REST que recebe comandos e retorna resultados. Toda operação que você faz com a CLI passa por essa API.

- **Docker CLI** — a interface de linha de comando (`docker`) que o usuário utiliza para interagir com o daemon. A CLI não executa nada diretamente — ela traduz seus comandos em chamadas HTTP para a API REST do daemon e formata as respostas para exibição no terminal. Por isso, a CLI pode se conectar a um daemon rodando em outro servidor (via `DOCKER_HOST`).

- **containerd** — um runtime de container de nível intermediário que o `dockerd` usa internamente. O containerd é responsável pelo ciclo de vida dos containers: criação, execução, pausa, parada e remoção. Ele também gerencia o armazenamento de imagens e snapshots. O containerd é um projeto independente da CNCF (Cloud Native Computing Foundation) e pode ser usado sem o Docker.

- **runc** — o runtime de container de mais baixo nível. É o componente que de fato cria e inicia o container, interagindo diretamente com os namespaces e cgroups do kernel Linux. O containerd delega a criação de containers para o runc. O runc implementa a especificação OCI (Open Container Initiative), garantindo que containers criados com Docker sejam compatíveis com outros runtimes.

O fluxo de um `docker run` percorre toda essa cadeia: CLI → dockerd (API) → containerd → runc → kernel (namespaces + cgroups).

---

## O que é Docker Hub

O **Docker Hub** é o registry público oficial do Docker — um serviço centralizado na nuvem onde imagens de containers são armazenadas, versionadas, distribuídas e compartilhadas. Funciona de forma análoga ao que o GitHub é para código-fonte: um repositório central acessível por qualquer pessoa.

Quando você executa `docker run nginx` e a imagem não existe localmente, o Docker automaticamente faz um `pull` do Docker Hub, baixa a imagem e a armazena no cache local. Nas próximas execuções, a imagem local é usada sem precisar baixar novamente (a menos que você force com `docker pull`).

O Docker Hub oferece:

- **Imagens oficiais** — mantidas diretamente por organizações parceiras ou pela equipe do Docker. São verificadas, seguem boas práticas de segurança e recebem atualizações de patches. Exemplos: `nginx`, `postgres`, `node`, `python`, `redis`, `ubuntu`. Essas imagens não têm prefixo de usuário — `nginx` em vez de `alguem/nginx`.

- **Imagens da comunidade** — publicadas por qualquer usuário no formato `usuario/repositorio`. Podem ser úteis, mas requerem mais cautela: verifique o número de pulls, estrelas, data de atualização e o Dockerfile antes de usar em produção.

- **Imagens privadas** — repositórios acessíveis apenas com autenticação. O plano gratuito permite um repositório privado; planos pagos oferecem mais.

As imagens são identificadas pelo formato `[registry/][usuario/]repositorio[:tag]`. Quando o registry é omitido, o Docker assume o Docker Hub. Quando a tag é omitida, o Docker assume `latest`. Exemplos:

```
nginx                        → docker.io/library/nginx:latest
nginx:1.21.6-alpine          → docker.io/library/nginx:1.21.6-alpine
meuusuario/minha-app:v2.0    → docker.io/meuusuario/minha-app:v2.0
```

Usar tags específicas de versão (como `nginx:1.21.6-alpine`) em vez de `latest` é uma boa prática em produção — garante que o ambiente seja reproduzível e que uma atualização inesperada da imagem não quebre a aplicação.
