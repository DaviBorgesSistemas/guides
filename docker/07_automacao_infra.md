# Docker — Automação de Infraestrutura

> Referências:
> - https://galaxy.ansible.com/ui/standalone/roles/geerlingguy/docker/
> - https://gns3.com/

---

## Ansible: Instalação Automatizada do Docker

### O que é Ansible

Ansible é uma ferramenta de **automação de infraestrutura** que permite instalar software, configurar sistemas e orquestrar deploys em múltiplos servidores simultaneamente — sem agentes, usando apenas SSH. A configuração é descrita em arquivos YAML chamados **playbooks**.

---

### Ansible Galaxy e a Role `geerlingguy.docker`

**Ansible Galaxy** é o repositório central de roles Ansible — análogo ao Docker Hub, mas para automação. Roles são pacotes reutilizáveis que encapsulam tarefas, templates e configurações para um propósito específico.

A role **`geerlingguy.docker`**, mantida por Jeff Geerling, é a forma mais utilizada para instalar Docker em servidores Linux via Ansible. Ela suporta:

- Ubuntu (20.04, 22.04, 24.04)
- Debian (10, 11, 12)
- CentOS / RHEL (7, 8, 9)
- Fedora
- Rocky Linux / AlmaLinux

O que a role faz automaticamente:
1. Adiciona o repositório oficial do Docker para a distro correta
2. Instala `docker-ce`, `docker-ce-cli`, `containerd.io`, `docker-compose-plugin`
3. Inicia e habilita o serviço Docker no systemd
4. Adiciona usuários ao grupo `docker` (opcional)
5. Configura opções do Docker daemon via `/etc/docker/daemon.json`

---

### Instalação

```bash
# Instalar a role via Ansible Galaxy
ansible-galaxy install geerlingguy.docker

# Ou declarar em requirements.yml e instalar em lote
ansible-galaxy install -r requirements.yml
```

```yaml
# requirements.yml
roles:
  - name: geerlingguy.docker
    version: "7.4.1"   # fixar versão é boa prática em produção
```

---

### Uso Básico

```yaml
# playbook.yml
---
- name: Instalar Docker nos servidores
  hosts: servidores
  become: true   # executa com sudo

  roles:
    - role: geerlingguy.docker
```

```ini
# inventory.ini
[servidores]
192.168.1.10
192.168.1.11
192.168.1.12
```

```bash
# Executar o playbook
ansible-playbook -i inventory.ini playbook.yml
```

---

### Variáveis de Configuração

A role expõe variáveis que permitem customizar a instalação sem editar a role em si:

```yaml
# playbook.yml — com variáveis customizadas
---
- name: Instalar e configurar Docker
  hosts: servidores
  become: true

  vars:
    # Versão específica do Docker (padrão: latest)
    docker_version: "26.1"

    # Usuários que serão adicionados ao grupo docker
    docker_users:
      - deploy
      - ubuntu

    # Instalar Docker Compose plugin
    docker_install_compose_plugin: true

    # Configurações do daemon
    docker_daemon_options:
      log-driver: "json-file"
      log-opts:
        max-size: "10m"
        max-file: "3"
      default-address-pools:
        - base: "172.30.0.0/16"
          size: 24

  roles:
    - role: geerlingguy.docker
```

| Variável | Padrão | Descrição |
|---|---|---|
| `docker_edition` | `ce` | Edição: `ce` (Community) ou `ee` (Enterprise) |
| `docker_version` | `""` | Versão específica ou vazio para latest |
| `docker_users` | `[]` | Usuários adicionados ao grupo `docker` |
| `docker_install_compose_plugin` | `true` | Instala o plugin `docker compose` |
| `docker_daemon_options` | `{}` | Opções do `daemon.json` |
| `docker_service_state` | `started` | Estado do serviço após instalação |
| `docker_service_enabled` | `true` | Habilitar no boot |

---

### Cenário Real: Provisionar um Cluster

```yaml
# site.yml
---
- name: Provisionar servidores Docker
  hosts: docker_hosts
  become: true

  vars_files:
    - vars/docker.yml

  pre_tasks:
    - name: Atualizar cache de pacotes
      apt:
        update_cache: true
        cache_valid_time: 3600
      when: ansible_os_family == "Debian"

  roles:
    - role: geerlingguy.docker

  post_tasks:
    - name: Verificar instalação
      command: docker --version
      register: docker_version_output
      changed_when: false

    - name: Exibir versão instalada
      debug:
        msg: "{{ docker_version_output.stdout }}"
```

```yaml
# vars/docker.yml
docker_users:
  - "{{ ansible_user }}"

docker_daemon_options:
  log-driver: "json-file"
  log-opts:
    max-size: "50m"
    max-file: "5"
  storage-driver: "overlay2"
  live-restore: true
```

```bash
ansible-playbook -i inventory.ini site.yml
```

---

## GNS3: Simulação de Redes com Docker

### O que é GNS3

**GNS3 (Graphical Network Simulator 3)** é um simulador de redes de código aberto que permite montar **topologias de rede complexas** em um ambiente virtual — roteadores, switches, firewalls, servidores — e testar configurações sem hardware físico.

O diferencial do GNS3 é a capacidade de usar imagens reais de dispositivos (Cisco IOS, pfSense, VyOS) e **containers Docker como nós da topologia** — o que permite criar laboratórios que combinam roteamento real com aplicações containerizadas.

---

### Integração Docker + GNS3

O GNS3 pode usar containers Docker como **appliances de rede** dentro de suas topologias. Isso é especialmente útil para:

- Testar configurações de rede macvlan antes de aplicar em produção
- Simular servidores de aplicação em uma topologia de redes
- Criar laboratórios com múltiplas VLANs, roteadores e serviços Docker reais
- Validar comportamento de redes overlay do Docker Swarm
- Estudar protocolos de roteamento (BGP, OSPF) em combinação com serviços containerizados

---

### Arquitetura do GNS3

```
┌──────────────────────────────────────────┐
│             GNS3 GUI (cliente)           │
│          (Windows / macOS / Linux)       │
└──────────────────┬───────────────────────┘
                   │ WebSocket API
┌──────────────────▼───────────────────────┐
│           GNS3 Server (gns3server)       │
│     (pode ser local ou remoto via SSH)   │
│                                          │
│  ┌──────────────┐  ┌──────────────────┐  │
│  │  Dynamips    │  │   Docker Engine  │  │
│  │ (Cisco IOS)  │  │  (containers)    │  │
│  └──────────────┘  └──────────────────┘  │
│  ┌──────────────┐  ┌──────────────────┐  │
│  │  QEMU/KVM    │  │  VirtualBox VMs  │  │
│  │ (pfSense...) │  │                  │  │
│  └──────────────┘  └──────────────────┘  │
└──────────────────────────────────────────┘
```

O **GNS3 Server** gerencia todos os emuladores — incluindo o Docker daemon local. O **GNS3 GUI** é apenas a interface visual que se conecta ao servidor.

---

### Configurar um Container Docker como Appliance no GNS3

1. No GNS3 GUI: **Edit → Preferences → Docker containers → New**
2. Informe o nome da imagem Docker (ex: `alpine:latest`, `ubuntu:22.04`, `nicolaka/netshoot`)
3. Configure adaptadores de rede (número de interfaces que o container terá)
4. Opcionalmente defina variáveis de ambiente e volumes
5. O appliance fica disponível na paleta para arrastar para a topologia

```
Topologia de exemplo:
                     
  [Router pfSense]
       │
   [Switch L2]
   │    │    │
[web] [db] [monitor]
(nginx)(postgres)(netshoot)
```

Cada nó `[web]`, `[db]`, `[monitor]` é um container Docker gerenciado pelo GNS3. Eles se comunicam através da topologia simulada do GNS3 — podendo testar VLANs, ACLs e roteamento antes de implementar em hardware real.

---

### Imagens Docker Úteis para Redes no GNS3

| Imagem | Uso |
|---|---|
| `nicolaka/netshoot` | Kit completo de diagnóstico de rede (ping, traceroute, tcpdump, curl, nmap) |
| `alpine:latest` | Host leve para testes básicos |
| `nginx:alpine` | Simular servidor web |
| `appropriate/curl` | Testes HTTP em topologias |
| `patrickvannieteghem/openvpn` | Gateway VPN na topologia |

---

### GNS3 VM (Recomendado para Windows/macOS)

Em Windows e macOS, o GNS3 não pode usar o Docker local diretamente (pois o Docker roda dentro de uma VM). A solução é a **GNS3 VM**: uma máquina virtual Linux pré-configurada com Docker e todos os emuladores, que o GNS3 GUI usa como backend.

```bash
# A GNS3 VM é distribuída como imagem para:
# - VMware Workstation / Fusion
# - VirtualBox
# - Hyper-V
# - ESXi (produção)
# Download: https://gns3.com/software/download-vm
```

Com a GNS3 VM, o workflow fica:

```
GNS3 GUI (Windows) → GNS3 VM (Linux + Docker) → containers rodando na VM
```

---

### Caso de Uso: Validar macvlan 802.1Q antes do Deploy

Um uso prático da combinação GNS3 + Docker é testar configurações de rede macvlan com trunk 802.1Q em laboratório antes de mexer na infraestrutura de produção:

1. Montar no GNS3 uma topologia com um switch configurado com VLANs (usando VyOS ou Cisco IOU)
2. Conectar containers Docker às portas trunk do switch virtual
3. Configurar sub-interfaces e redes macvlan dentro da GNS3 VM
4. Validar que containers em VLANs corretas se comunicam — e que o isolamento funciona
5. Reproduzir a configuração validada nos servidores físicos

Isso evita erros de configuração que poderiam causar downtime em redes de produção.
