# Docker — macvlan 802.1Q Trunk Bridge Mode

> Referência: https://docs.docker.com/engine/network/drivers/macvlan/#8021q-trunk-bridge-mode

---

## Contexto: VLANs e Trunk

Antes de entender o trunk mode do macvlan, é necessário entender dois conceitos de redes físicas:

**VLAN (Virtual LAN):** uma segmentação lógica de uma rede física. Em vez de separar departamentos ou ambientes com switches físicos diferentes, você divide uma única infraestrutura em redes isoladas identificadas por um número — o **VLAN ID** (1 a 4094). Tráfego de VLANs diferentes não se mistura, mesmo passando pelos mesmos cabos e switches.

**802.1Q:** padrão IEEE que define como VLANs são implementadas. Ele funciona inserindo uma **tag de 4 bytes** no header Ethernet de cada pacote, contendo o VLAN ID. Switches e interfaces que entendem 802.1Q sabem para qual VLAN rotear o tráfego de acordo com essa tag.

**Porta trunk:** uma porta de switch configurada para transportar tráfego de **múltiplas VLANs simultaneamente** — ao contrário de uma porta de acesso, que pertence a apenas uma VLAN. O tráfego que sai de uma porta trunk carrega as tags 802.1Q para identificar a VLAN de origem.

---

## O Problema que o Trunk Mode Resolve

O driver `macvlan` padrão (sem trunk) conecta todos os containers criados naquela rede à **mesma VLAN** — aquela da interface pai (`parent=eth0`). Se você precisa que containers diferentes pertençam a VLANs diferentes, precisaria criar uma rede macvlan separada para cada VLAN, com interfaces físicas separadas — o que é inviável em servidores com uma única placa de rede.

O **trunk bridge mode** resolve isso: permite que um único link físico (porta trunk do switch) transporte múltiplas VLANs para o host, e cada VLAN ganha sua própria rede macvlan com containers independentes.

---

## Como Funciona

O Linux suporta criar **sub-interfaces 802.1Q** sobre uma interface física. Uma sub-interface aparece no sistema como `eth0.10` (interface `eth0`, VLAN ID `10`). O kernel trata o tráfego dessa sub-interface adicionando ou removendo automaticamente as tags 802.1Q correspondentes.

No contexto do Docker:

1. A interface física do host (`eth0`) está conectada a uma porta trunk do switch
2. Você cria sub-interfaces por VLAN: `eth0.10`, `eth0.20`, `eth0.30`
3. Para cada sub-interface, você cria uma rede macvlan com `parent=eth0.10`
4. Containers conectados a cada rede pertencem à VLAN correspondente
5. O tráfego entre containers e a rede física já sai com a tag correta

```
Switch (porta trunk: VLANs 10, 20, 30)
         │
      eth0 (host)
         │
    ┌────┴──────┐
 eth0.10      eth0.20
 VLAN 10      VLAN 20
    │             │
macvlan-10   macvlan-20
    │             │
container-A  container-B
```

---

## Configuração Passo a Passo

### 1. Criar as sub-interfaces no host

```bash
# Criar sub-interface para VLAN 10
ip link add link eth0 name eth0.10 type vlan id 10
ip link set eth0.10 up

# Criar sub-interface para VLAN 20
ip link add link eth0 name eth0.20 type vlan id 20
ip link set eth0.20 up

# Verificar que foram criadas
ip link show type vlan
```

> As sub-interfaces são criadas automaticamente pelo Docker quando você usa a sintaxe `eth0.10` como `parent` — mas criá-las manualmente dá mais controle.

---

### 2. Criar as redes macvlan no Docker

```bash
# Rede para VLAN 10 — segmento de produção
docker network create -d macvlan \
  --subnet=10.10.10.0/24 \
  --gateway=10.10.10.1 \
  -o parent=eth0.10 \
  vlan10-producao

# Rede para VLAN 20 — segmento de staging
docker network create -d macvlan \
  --subnet=10.20.20.0/24 \
  --gateway=10.20.20.1 \
  -o parent=eth0.20 \
  vlan20-staging
```

O Docker cria a sub-interface `eth0.10` automaticamente se ela não existir, desde que `eth0` exista e suporte 802.1Q.

---

### 3. Subir containers em cada VLAN

```bash
# Container na VLAN 10 (produção)
docker run -d \
  --name api-producao \
  --network vlan10-producao \
  --ip 10.10.10.50 \
  minha-api:latest

# Container na VLAN 20 (staging)
docker run -d \
  --name api-staging \
  --network vlan20-staging \
  --ip 10.20.20.50 \
  minha-api:latest
```

Do ponto de vista da rede física:
- `api-producao` aparece como `10.10.10.50` na VLAN 10
- `api-staging` aparece como `10.20.20.50` na VLAN 20
- Os dois são completamente isolados — como se estivessem em redes físicas diferentes

---

## Comunicação entre VLANs

Por padrão, containers em VLANs diferentes **não se comunicam** — esse é o propósito de VLANs. Para permitir comunicação inter-VLAN, você precisa de **roteamento L3**: um roteador ou firewall (físico ou virtual, como pfSense ou VyOS) conectado à porta trunk que faz o inter-VLAN routing.

```
Container VLAN 10 → Switch → Roteador (gateway 10.10.10.1) → Switch → Container VLAN 20
```

---

## Limitação: Host não acessa containers macvlan

Por uma restrição do kernel, a interface física (`eth0`) não pode se comunicar diretamente com interfaces macvlan criadas sobre ela. Isso significa que o **host não consegue acessar diretamente os containers** pela rede macvlan.

**Solução:** criar uma interface macvlan no próprio host e atribuir um IP a ela:

```bash
# Criar interface macvlan no host para VLAN 10
ip link add mac0.10 link eth0.10 type macvlan mode bridge
ip addr add 10.10.10.1/24 dev mac0.10
ip link set mac0.10 up

# Agora o host pode acessar containers na VLAN 10 por 10.10.10.x
```

---

## Comparação: macvlan simples vs trunk

| | macvlan padrão | macvlan trunk (802.1Q) |
|---|---|---|
| Sub-interfaces | Não | Sim (`eth0.10`, `eth0.20`, ...) |
| Múltiplas VLANs | Não — uma rede, uma VLAN | Sim — uma rede por VLAN |
| Requisito no switch | Porta de acesso | Porta trunk |
| Casos de uso | Migração simples de VMs | Ambientes multi-VLAN existentes |

---

## Quando Usar

- Infraestrutura de rede com VLANs já definidas que você quer aproveitar para containers
- Migração de VMs com VLANs atribuídas para containers Docker
- Ambientes de laboratório com um único servidor físico que precisa simular múltiplos segmentos de rede
- Cenários onde a separação de tráfego por VLAN é um requisito de segurança ou compliance

---

## Persistência das sub-interfaces

Sub-interfaces criadas com `ip link` são **temporárias** — somem após reboot. Para persistir, configure via `systemd-networkd` (Debian/Ubuntu) ou `nmcli` (RHEL/Fedora):

```bash
# systemd-networkd — criar arquivo de configuração
cat > /etc/systemd/network/eth0.10.netdev << EOF
[NetDev]
Name=eth0.10
Kind=vlan

[VLAN]
Id=10
EOF

cat > /etc/systemd/network/eth0.10.network << EOF
[Match]
Name=eth0.10

[Network]
# Sem IP — o macvlan do Docker gerencia
EOF

systemctl restart systemd-networkd
```
