# O que um DevOps deve aprender?

DevOps não é uma ferramenta nem um cargo isolado. É a combinação de **mentalidade, engenharia, automação, operação e colaboração** para entregar software com velocidade, segurança e confiabilidade.

Então, o que um DevOps deve aprender de verdade?

A resposta completa é: **um DevOps precisa aprender a reduzir atrito entre desenvolvimento, infraestrutura, segurança e operação**, transformando processos manuais e frágeis em sistemas previsíveis, automatizados e observáveis.

Vou organizar isso do jeito mais útil: do fundamento até o avançado.

---

## Índice

1. [Entender o que é DevOps de fato](#1-entender-o-que-é-devops-de-fato)
2. [Sistema operacional e linha de comando](#2-sistema-operacional-e-linha-de-comando)
3. [Redes](#3-redes)
4. [Fundamentos de desenvolvimento](#4-fundamentos-de-desenvolvimento)
5. [Git e controle de versão](#5-git-e-controle-de-versão)
6. [CI/CD](#6-cicd)
7. [Containers](#7-containers)
8. [Orquestração de containers](#8-orquestração-de-containers)
9. [Infraestrutura como Código](#9-infraestrutura-como-código)
10. [Cloud](#10-cloud)
11. [Observabilidade](#11-observabilidade)
12. [SRE, confiabilidade e operação](#12-sre-confiabilidade-e-operação)
13. [Segurança no ciclo DevOps](#13-segurança-no-ciclo-devops)
14. [Bancos de dados e persistência](#14-bancos-de-dados-e-persistência)
15. [Servidores web, proxy e balanceamento](#15-servidores-web-proxy-e-balanceamento)
16. [Automação](#16-automação)
17. [Gerenciamento de configuração](#17-gerenciamento-de-configuração)
18. [Arquitetura de software e infraestrutura](#18-arquitetura-de-software-e-infraestrutura)
19. [Mensageria e integração](#19-mensageria-e-integração)
20. [Performance e capacidade](#20-performance-e-capacidade)
21. [Custos e eficiência](#21-custos-e-eficiência)
22. [Ambientes e estratégia de deploy](#22-ambientes-e-estratégia-de-deploy)
23. [Documentação e padronização](#23-documentação-e-padronização)
24. [Soft skills](#24-soft-skills)
25. [Mentalidade de produto e negócio](#25-mentalidade-de-produto-e-negócio)
26. [Ferramentas que costumam aparecer no caminho](#26-ferramentas-que-costumam-aparecer-no-caminho)
27. [O que estudar primeiro, depois e por último](#27-o-que-estudar-primeiro-depois-e-por-último)
28. [O que um DevOps júnior, pleno e sênior normalmente sabe](#28-o-que-um-devops-júnior-pleno-e-sênior-normalmente-sabe)
29. [Erros comuns de quem está aprendendo DevOps](#29-erros-comuns-de-quem-está-aprendendo-devops)
30. [Uma visão prática do que um DevOps realmente precisa saber fazer](#30-uma-visão-prática-do-que-um-devops-realmente-precisa-saber-fazer)
31. [Roteiro de estudo realmente sólido](#31-roteiro-de-estudo-realmente-sólido)
32. [O que diferencia um DevOps excelente](#32-o-que-diferencia-um-devops-excelente)
33. [Resposta mais honesta possível em uma frase](#33-resposta-mais-honesta-possível-em-uma-frase)
34. [O que eu recomendaria como stack inicial de estudo](#34-o-que-eu-recomendaria-como-stack-inicial-de-estudo)
35. [Fechamento direto](#35-fechamento-direto)

---

# 1. Entender o que é DevOps de fato

Antes das tecnologias, um DevOps precisa entender o propósito.

DevOps existe para resolver problemas como:

- deploys arriscados
- ambientes inconsistentes
- dependência de processos manuais
- lentidão para entregar mudanças
- dificuldade para diagnosticar falhas
- conflito entre times de desenvolvimento e operações
- baixa confiabilidade em produção

Na prática, DevOps busca:

- **entregar mais rápido**
- **quebrar menos**
- **recuperar mais rápido quando quebrar**
- **ter visibilidade do sistema**
- **padronizar processos**
- **automatizar o máximo possível**

Um bom DevOps pensa sempre em perguntas como:

- Como isso entra em produção sem intervenção manual?
- Como reproduzo o ambiente?
- Como detecto problema antes do cliente?
- Como volto atrás com segurança?
- Como escalo isso?
- Como audito quem mudou o quê?
- Como evitar que o conhecimento fique preso em uma pessoa?

Esse pensamento é mais importante do que saber usar uma ferramenta específica.

---

# 2. Sistema operacional e linha de comando

Essa é a base. Sem isso, o resto fica superficial.

## O que aprender em Linux

Um DevOps deve ter bastante conforto com Linux, porque grande parte dos servidores, containers e pipelines roda nesse ecossistema.

Precisa saber:

- estrutura de diretórios
- permissões de arquivo
- usuários e grupos
- processos
- serviços
- portas
- variáveis de ambiente
- logs
- gerenciamento de pacotes
- systemd
- rede básica no sistema operacional
- shell scripting

## Comandos que precisa dominar

Não é decorar tudo. É saber trabalhar com fluidez.

Exemplos importantes:

- `ls`, `cd`, `cp`, `mv`, `rm`, `mkdir`
- `cat`, `less`, `tail`, `head`
- `grep`, `sed`, `awk`, `cut`, `sort`, `uniq`
- `find`, `xargs`
- `chmod`, `chown`
- `ps`, `top`, `htop`, `kill`
- `systemctl`, `journalctl`
- `curl`, `wget`
- `ssh`, `scp`, `rsync`
- `netstat`, `ss`, `lsof`
- `df`, `du`, `free`
- `tar`, `gzip`, `zip`, `unzip`

## Shell

Aprender Bash ou shell scripting é muito importante para:

- automatizar tarefas
- criar scripts de deploy
- validar condições
- integrar comandos em pipelines
- fazer troubleshooting rápido

Não precisa virar especialista em shell obscuro, mas precisa conseguir escrever scripts confiáveis.

---

# 3. Redes

Muita gente pula redes e depois sofre em cloud, containers e produção.

Um DevOps precisa entender bem:

- IP
- DNS
- máscara/sub-rede
- gateway
- NAT
- roteamento
- portas
- TCP e UDP
- HTTP e HTTPS
- TLS/SSL
- balanceamento de carga
- proxy reverso
- firewall
- VPN
- conceitos de tráfego interno e externo

## Por que isso importa?

Porque boa parte dos problemas reais parece “erro da aplicação”, mas é:

- DNS resolvendo errado
- porta fechada
- certificado expirado
- proxy mal configurado
- regra de firewall bloqueando
- timeout entre serviços
- health check incorreto
- carga indo para backend errado

## Nível esperado

Não precisa ser um engenheiro de redes avançado no início, mas precisa conseguir:

- testar conectividade
- entender como uma requisição sai do cliente e chega na aplicação
- diagnosticar gargalo entre app, LB, proxy e banco
- interpretar erros de rede em cloud e Kubernetes

---

# 4. Fundamentos de desenvolvimento

DevOps não precisa ser o melhor programador do time, mas precisa entender como software é construído e executado.

Deve aprender:

- lógica de programação
- estruturas básicas
- APIs REST
- JSON
- autenticação básica
- bibliotecas e dependências
- build
- testes
- empacotamento
- variáveis de ambiente
- configuração por ambiente

## Linguagens úteis

As mais comuns para DevOps são:

- **Python**: automação, scripts, APIs, integrações
- **Bash**: automações rápidas e administração
- **Go**: muito comum em ferramentas cloud-native
- **YAML**: não é linguagem de programação, mas é central em pipelines, Kubernetes e IaC
- **PowerShell**: importante em ambientes Microsoft

Python costuma ser a melhor linguagem para começar.

## O que um DevOps deve conseguir fazer

- ler código sem medo
- entender logs e stack traces
- subir uma aplicação localmente
- ajustar variáveis e configuração
- testar endpoints
- automatizar tarefas com script
- conversar com devs no mesmo idioma técnico

---

# 5. Git e controle de versão

Git é obrigatório.

Precisa dominar:

- clone
- branch
- commit
- merge
- rebase
- pull request
- tags
- resolução de conflitos
- rollback
- cherry-pick
- estratégias de branching

## Por que Git é tão importante em DevOps?

Porque hoje quase tudo é versionado:

- código
- infraestrutura
- pipelines
- manifests Kubernetes
- scripts
- políticas
- documentação

Isso leva ao conceito central de DevOps moderno:

## GitOps

Em muitos cenários, o estado desejado da infraestrutura e das aplicações fica definido no Git. O Git deixa de ser só repositório de código e vira fonte de verdade operacional.

---

# 6. CI/CD

Esse é um dos pilares mais visíveis de DevOps.

## O que é CI

**Continuous Integration** significa integrar mudanças com frequência, rodando validações automáticas.

Inclui:

- build
- testes unitários
- análise estática
- lint
- validações de segurança
- empacotamento

## O que é CD

Pode significar:

- **Continuous Delivery**: software sempre pronto para produção
- **Continuous Deployment**: software vai automaticamente para produção após passar nas validações

## O que aprender em CI/CD

Um DevOps deve saber montar pipelines que façam:

- checkout do código
- instalação de dependências
- build
- execução de testes
- geração de artefatos
- publicação em repositório
- deploy por ambiente
- aprovações quando necessário
- rollback
- notificações
- rastreabilidade

## Ferramentas comuns

- GitHub Actions
- GitLab CI
- Jenkins
- Azure DevOps
- CircleCI
- Bitbucket Pipelines

Mais importante que decorar ferramenta é entender o desenho do pipeline.

## O que diferencia um pipeline bom de um ruim

Um pipeline bom é:

- rápido
- reprodutível
- versionado
- previsível
- seguro
- observável
- fácil de manter

Um pipeline ruim:

- depende de passos manuais
- quebra sem clareza
- mistura build com deploy sem controle
- tem segredo exposto
- não tem rollback
- é lento e opaco

---

# 7. Containers

Docker e containers são essenciais no DevOps moderno.

## O que aprender

- o que é container
- diferença entre container e máquina virtual
- imagem
- camada
- volume
- rede
- registry
- processo principal
- entrypoint
- Dockerfile
- build otimizado
- debug de container

## Docker na prática

Precisa saber:

- criar imagem
- rodar container
- inspecionar logs
- acessar container
- mapear portas
- persistir dados
- usar variáveis de ambiente
- reduzir tamanho de imagem
- trabalhar com multi-stage build

## Conceitos importantes

- imutabilidade
- portabilidade
- isolamento
- empacotamento consistente
- “funciona na minha máquina” deixa de ser desculpa

## Erros comuns que um DevOps precisa evitar

- imagem gigante
- rodar tudo como root
- segredo embutido na imagem
- health checks ausentes
- logs mal direcionados
- dependência de estado local
- container fazendo funções demais

---

# 8. Orquestração de containers

Aqui entra principalmente **Kubernetes**.

Nem todo ambiente usa Kubernetes, mas ele domina muitos cenários modernos. Um DevOps precisa pelo menos compreender bem.

## O que aprender em Kubernetes

- cluster
- node
- pod
- deployment
- replica set
- service
- ingress
- configmap
- secret
- namespace
- volume
- persistent volume
- persistent volume claim
- autoscaling
- probes
- jobs e cronjobs
- RBAC
- network policy

## Entendimento real que importa

Não basta decorar objetos. É preciso saber:

- como uma aplicação entra no cluster
- como ela recebe tráfego
- como escala
- como consome configuração
- como persiste dados
- como se recupera de falhas
- como limitar recursos
- como isolar acesso

## Troubleshooting em Kubernetes

Isso é uma habilidade forte de DevOps. Saber investigar:

- pod crashando
- readiness/liveness incorreta
- imagem errada
- secret ausente
- problema de DNS interno
- limitação de CPU/memória
- scheduling falhando
- volume não montando
- ingress não roteando
- permissão negada por RBAC

---

# 9. Infraestrutura como Código

Isso é central. Um DevOps maduro não “clica para criar”; ele descreve infraestrutura em código.

## O que é IaC

Definir e provisionar infraestrutura por arquivos versionados, reproduzíveis e auditáveis.

## Ferramentas principais

- Terraform
- OpenTofu
- Pulumi
- CloudFormation
- Bicep

Terraform/OpenTofu são os mais clássicos para começar.

## O que aprender

- providers
- resources
- variables
- outputs
- modules
- state
- backend remoto
- workspaces
- dependências
- plano e aplicação
- drift
- importação de recurso

## Habilidades importantes

- modularizar infraestrutura
- separar ambientes
- evitar duplicação
- proteger state
- revisar mudanças antes de aplicar
- criar padrões reutilizáveis

## Perigo clássico

A pessoa aprende sintaxe de Terraform, mas não aprende modelagem de infraestrutura. O mais importante é saber desenhar bem:

- redes
- sub-redes
- segurança
- dependências
- naming padrão
- segregação por ambiente
- governança

---

# 10. Cloud

Hoje, DevOps quase sempre envolve nuvem.

As grandes são:

- AWS
- Azure
- Google Cloud

Não precisa dominar as três para começar. É melhor aprender **uma muito bem** do que três superficialmente.

## O que estudar em qualquer cloud

### Computação

- máquinas virtuais
- autoscaling
- images
- serverless
- containers gerenciados

### Rede

- VPC/VNet
- subnets
- internet gateway
- route tables
- NAT
- security groups / NSG
- load balancers
- DNS

### Armazenamento

- object storage
- block storage
- file storage

### Banco e dados

- bancos gerenciados
- cache
- filas
- streaming

### Identidade

- IAM
- roles
- policies
- service accounts
- federation

### Observabilidade

- métricas
- logs
- tracing
- alertas

### Segurança

- KMS
- secrets
- criptografia
- auditoria

## Competência real em cloud

Um DevOps deve saber responder:

- Como hospedo uma aplicação?
- Como isolo ambientes?
- Como exponho a aplicação com segurança?
- Como permito comunicação entre serviços?
- Como armazeno segredos?
- Como escalo?
- Como monitoro?
- Como reduzo custo?
- Como recupero desastre?

---

# 11. Observabilidade

Sem observabilidade, operar sistema é adivinhar.

Um DevOps forte precisa dominar os três pilares:

- **logs**
- **métricas**
- **traces**

## Logs

Aprender:

- logs estruturados
- correlação por request ID
- centralização
- retenção
- busca eficiente
- diferença entre log útil e ruído

## Métricas

Entender:

- throughput
- latência
- taxa de erro
- uso de CPU, memória, disco, rede
- métricas de aplicação
- métricas de negócio
- dashboards
- SLI/SLO

## Tracing

Aprender rastreamento distribuído para entender a jornada de uma requisição entre múltiplos serviços.

## Ferramentas comuns

- Prometheus
- Grafana
- ELK / OpenSearch
- Loki
- Jaeger
- Tempo
- Datadog
- New Relic
- Dynatrace
- Cloud-native tools de cada nuvem

## O que separa iniciantes de maduros

Iniciante monitora servidor. Profissional maduro monitora:

- experiência do usuário
- saúde da aplicação
- dependências
- fila
- banco
- saturação
- erro por rota
- tempo de resposta por serviço
- orçamento de erro

---

# 12. SRE, confiabilidade e operação

DevOps e SRE se sobrepõem bastante. Um DevOps deve aprender conceitos de confiabilidade.

## Conceitos-chave

- disponibilidade
- latência
- throughput
- resiliência
- tolerância a falhas
- redundância
- degradação graciosa
- MTTR
- MTBF
- SLA
- SLI
- SLO
- error budget

## Incident response

Precisa aprender:

- triagem
- impacto
- contenção
- comunicação
- mitigação
- rollback
- postmortem

## Postmortem

Um DevOps maduro não procura culpado; procura causa sistêmica.

Perguntas corretas:

- O que falhou?
- Como detectamos?
- Quanto tempo levamos?
- O que dificultou?
- O que automatizamos para evitar repetição?
- Onde faltou observabilidade?
- Qual o fator humano e qual o fator sistêmico?

---

# 13. Segurança no ciclo DevOps

Aqui entra DevSecOps.

Segurança não pode ser etapa final. Um DevOps deve incorporar segurança ao fluxo.

## O que aprender

- gestão de segredos
- princípio do menor privilégio
- IAM
- hardening básico
- vulnerabilidades em imagens
- scan de dependências
- SAST e DAST
- políticas de segurança
- rotação de credenciais
- criptografia em trânsito e em repouso
- auditoria
- conformidade básica

## Segredos

Precisa saber **não** fazer:

- senha no repositório
- token em pipeline exposto
- segredo em imagem Docker
- segredo em arquivo versionado

Precisa saber fazer:

- secret managers
- injeção segura de variáveis
- segregação por ambiente
- rotação
- controle de acesso

## Segurança de containers e Kubernetes

- não rodar como root sem necessidade
- imagens mínimas
- scanners de vulnerabilidade
- políticas de admissão
- network policies
- RBAC correto
- isolamento por namespace

---

# 14. Bancos de dados e persistência

DevOps não precisa ser DBA, mas precisa saber operar o suficiente.

## O que aprender

- diferença entre SQL e NoSQL
- conexão e pool
- backup e restore
- replicação
- alta disponibilidade
- migrações
- latência
- locks
- índices
- impacto de carga
- monitoramento de banco

## Por que isso importa?

Porque vários incidentes surgem de:

- conexão demais
- query ruim
- migration mal executada
- storage saturado
- backup inexistente
- restore nunca testado

Um DevOps precisa ao menos conversar bem com times de dados e antecipar riscos operacionais.

---

# 15. Servidores web, proxy e balanceamento

Essencial para deploy e exposição de aplicações.

## Aprender

- Nginx
- Apache em menor grau, dependendo do ambiente
- HAProxy
- conceitos de reverse proxy
- TLS termination
- load balancing
- sticky session
- cache
- rate limiting
- compressão
- headers
- timeout

## Casos práticos

- publicar frontend e backend
- rotear por domínio/path
- configurar certificado
- proteger endpoints
- servir aplicação atrás de balanceador
- ajustar timeout de APIs lentas

---

# 16. Automação

A mentalidade de DevOps é: se uma tarefa se repete, ela deve ser automatizada.

## O que automatizar

- criação de ambiente
- deploy
- rollback
- provisionamento
- backup
- restore
- rotação de certificados
- criação de usuários
- lint e testes
- atualização de dependências
- respostas a alertas simples

## Ferramentas úteis

- Bash
- Python
- Ansible
- Terraform
- pipelines CI/CD
- scripts de manutenção
- automações em cloud

## O que aprender em automação além da execução

- idempotência
- tratamento de erro
- logging
- retries
- validação pós-execução
- segurança
- rastreabilidade

---

# 17. Gerenciamento de configuração

Antes de cloud-native, isso era o coração de Ops. Ainda continua importante.

## Ferramentas

- Ansible
- Puppet
- Chef
- Salt

Hoje, **Ansible** costuma ser o mais acessível e útil.

## O que aprender

- inventário
- playbooks
- roles
- templates
- variáveis
- handlers
- idempotência
- execução remota

É muito útil para:

- configurar servidores
- instalar dependências
- padronizar ambientes
- aplicar hardening
- automatizar tarefas administrativas

---

# 18. Arquitetura de software e infraestrutura

Um DevOps forte entende o desenho do sistema.

Precisa estudar:

- monólito
- microsserviços
- event-driven
- filas
- cache
- APIs síncronas e assíncronas
- jobs agendados
- processamento batch
- webhooks
- escalabilidade horizontal e vertical
- pontos únicos de falha

## Por que isso é essencial?

Porque operar bem depende de entender:

- onde pode dar gargalo
- onde pode haver retry em cascata
- como serviço depende de outro
- o que deve escalar junto
- onde existe risco de indisponibilidade

---

# 19. Mensageria e integração

Muitos ambientes modernos dependem de comunicação assíncrona.

## O que aprender

- filas
- tópicos
- pub/sub
- consumer groups
- retry
- dead-letter queue
- idempotência
- ordenação
- consistência eventual

## Ferramentas comuns

- RabbitMQ
- Kafka
- SQS/SNS
- Pub/Sub
- Service Bus

## Problemas clássicos que um DevOps precisa entender

- consumidor lento
- backlog crescendo
- mensagem duplicada
- reprocessamento incorreto
- partições desbalanceadas
- retenção inadequada

---

# 20. Performance e capacidade

DevOps também precisa aprender a pensar em escala e desempenho.

## O que estudar

- CPU bound vs I/O bound
- latência
- throughput
- concorrência
- pooling
- caching
- compressão
- limites de conexão
- uso de memória
- garbage collection em certos runtimes
- testes de carga

## Ferramentas úteis

- k6
- JMeter
- Locust

## Perguntas operacionais importantes

- Quantos usuários isso suporta?
- O gargalo está em app, banco ou rede?
- O autoscaling reage cedo ou tarde?
- Há fila interna crescendo?
- O cache está bem configurado?

---

# 21. Custos e eficiência

Em cloud, DevOps sem noção de custo vira risco financeiro.

## O que aprender

- dimensionamento correto
- autoscaling
- recursos ociosos
- storage caro
- tráfego entre zonas/regiões
- logs excessivos
- snapshots esquecidos
- ambientes que ficam ligados sem uso
- observabilidade cara sem governança

## FinOps básico para DevOps

Não precisa ser especialista em finanças, mas precisa saber:

- identificar desperdício
- etiquetar recursos
- separar custo por ambiente/time/produto
- criar alertas
- otimizar consumo sem prejudicar confiabilidade

---

# 22. Ambientes e estratégia de deploy

Um DevOps deve entender como mudanças chegam em produção com segurança.

## Ambientes

- local
- desenvolvimento
- homologação
- staging
- produção

## Estratégias de deploy

- recreate
- rolling update
- blue/green
- canary
- feature flags
- deploy progressivo
- rollback automatizado

## O que aprender além da técnica

- qual estratégia usar em cada contexto
- como reduzir risco
- como validar saúde após deploy
- como reverter rápido
- como evitar downtime

---

# 23. Documentação e padronização

DevOps que não documenta cria dependência pessoal.

## O que documentar

- arquitetura
- fluxos de deploy
- runbooks
- procedimentos de incidente
- onboarding técnico
- padrões de naming
- convenções de pipeline
- procedimentos de backup e restore
- catálogos de serviços

## Runbooks

São fundamentais. Um runbook deve responder:

- o que é o serviço
- onde está
- como monitorar
- alertas comuns
- comandos úteis
- como diagnosticar
- como mitigar
- como escalar o problema

---

# 24. Soft skills

Isso é muito subestimado.

DevOps atua entre times. Sem habilidades interpessoais, o conhecimento técnico perde impacto.

## Precisa desenvolver

- comunicação clara
- capacidade de investigação
- escrita técnica
- colaboração com dev, QA, segurança e produto
- pensamento sistêmico
- calma em incidentes
- priorização
- negociação
- didática

## Por que isso pesa tanto?

Porque o DevOps frequentemente:

- traduz problema técnico para impacto de negócio
- conduz incidentes
- explica riscos
- define padrões
- ajuda times a adotar boas práticas
- precisa convencer sem impor

---

# 25. Mentalidade de produto e negócio

DevOps maduro não pensa só em servidor. Pensa em impacto.

Precisa entender:

- qual sistema é crítico
- quais horários são sensíveis
- qual downtime é aceitável
- quais métricas importam para o negócio
- onde o cliente sente dor
- qual deploy pode afetar receita, fraude, atendimento ou operação

Isso faz diferença enorme. Dois profissionais podem saber Kubernetes. O melhor será o que entende **qual mudança realmente oferece risco para o negócio**.

---

# 26. Ferramentas que costumam aparecer no caminho

Não precisa aprender tudo de uma vez, mas é bom reconhecer o ecossistema.

## CI/CD

- Jenkins
- GitHub Actions
- GitLab CI
- Azure DevOps

## Containers e orquestração

- Docker
- Kubernetes
- Helm
- Argo CD
- Flux

## IaC

- Terraform
- OpenTofu
- Pulumi
- Bicep
- CloudFormation

## Configuração

- Ansible

## Observabilidade

- Prometheus
- Grafana
- Loki
- ELK/OpenSearch
- Jaeger
- Datadog
- New Relic

## Cloud

- AWS
- Azure
- GCP

## Segurança

- Vault
- Trivy
- Snyk
- SonarQube
- Checkov

## Servidores e edge

- Nginx
- HAProxy
- Traefik

## Artefatos

- Nexus
- Artifactory
- ECR/GAR/ACR/Docker Hub

---

# 27. O que estudar primeiro, depois e por último

Uma ordem boa para aprender sem se perder:

## Fase 1: Base forte

- Linux
- terminal
- redes
- Git
- Bash
- noções de programação
- HTTP/APIs

## Fase 2: Entrega e automação

- CI/CD
- Docker
- Python
- Nginx
- observabilidade básica

## Fase 3: Infraestrutura moderna

- cloud
- Terraform
- Kubernetes
- secrets
- IAM
- monitoramento avançado

## Fase 4: Maturidade operacional

- SRE
- incidentes
- SLO/SLI
- segurança integrada
- otimização de custo
- arquitetura distribuída
- GitOps

---

# 28. O que um DevOps júnior, pleno e sênior normalmente sabe

## Júnior

- Linux básico a intermediário
- Git
- Bash básico
- Docker básico
- CI/CD básico
- cloud básica
- troubleshooting inicial
- suporte a scripts e pipelines

## Pleno

- IaC consistente
- cloud com segurança
- pipelines mais robustos
- observabilidade boa
- troubleshooting de produção
- Kubernetes intermediário
- automações confiáveis
- deploys mais seguros

## Sênior

- desenha plataforma
- define padrões
- melhora confiabilidade
- reduz custo e risco
- lidera incidentes complexos
- domina segurança operacional
- estrutura observabilidade madura
- cria fundações para vários times
- pensa em escala organizacional

---

# 29. Erros comuns de quem está aprendendo DevOps

## Focar demais em ferramenta

A pessoa aprende “como clicar” no Kubernetes, Terraform ou Jenkins, mas não entende os conceitos.

## Pular fundamentos

Sem Linux, redes e processos, tudo fica decorado e frágil.

## Achar que DevOps é só deploy

Não. Também é observabilidade, segurança, confiabilidade, governança e automação.

## Ignorar desenvolvimento

Sem entender como a aplicação funciona, o DevOps vira só operador de infra.

## Ignorar negócio

Você pode fazer uma arquitetura linda e ainda assim não atender a necessidade real.

## Automatizar bagunça

Automação de processo ruim vira bagunça automática. Primeiro simplifique, depois automatize.

---

# 30. Uma visão prática do que um DevOps realmente precisa saber fazer

No dia a dia, um DevOps bom deve conseguir:

- subir e diagnosticar serviços em Linux
- criar e manter pipelines
- containerizar aplicações
- provisionar infraestrutura com código
- configurar deploy seguro
- operar workloads em cloud
- monitorar logs, métricas e traces
- responder incidentes
- proteger segredos e acessos
- conversar com desenvolvedores sobre build, runtime e deploy
- conversar com segurança sobre risco e conformidade
- conversar com negócio sobre impacto operacional
- documentar padrões e runbooks
- melhorar continuamente o fluxo de entrega

---

# 31. Roteiro de estudo realmente sólido

Se você quer uma trilha robusta, eu seguiria assim:

## Etapa 1

Aprenda muito bem:

- Linux
- terminal
- rede
- Git
- HTTP
- APIs
- Bash

## Etapa 2

Depois:

- Python
- Docker
- CI/CD
- Nginx
- logs e métricas

## Etapa 3

Depois:

- uma cloud principal
- IAM
- VPC/rede da cloud
- load balancer
- compute
- storage
- banco gerenciado

## Etapa 4

Depois:

- Terraform
- módulos
- remote state
- ambientes
- padrões de infra

## Etapa 5

Depois:

- Kubernetes
- Helm
- ingress
- scaling
- configmap/secret
- troubleshooting

## Etapa 6

Depois:

- segurança
- scanning
- secrets
- políticas
- RBAC
- hardening

## Etapa 7

Depois:

- SRE
- SLO
- incidentes
- postmortem
- custo
- arquitetura distribuída
- GitOps

---

# 32. O que diferencia um DevOps excelente

Não é saber mais comandos. É juntar as peças.

Um DevOps excelente:

- entende fundações e não só ferramentas
- automatiza com responsabilidade
- pensa em confiabilidade e não só em velocidade
- enxerga segurança desde o começo
- reduz complexidade
- documenta
- ensina o time
- cria padrões reutilizáveis
- melhora o sistema como um todo, não só o servidor

Ele não é apenas “o cara que faz deploy”. Ele é alguém que ajuda a organização a entregar software de forma **rápida, segura, estável e escalável**.

---

# 33. Resposta mais honesta possível em uma frase

Se eu tivesse que resumir tudo:

**um DevOps deve aprender fundamentos fortes de sistemas, redes, desenvolvimento, automação, cloud, containers, infraestrutura como código, observabilidade, segurança e confiabilidade, sempre com foco em entregar software melhor com menos risco.**

---

# 34. O que eu recomendaria como stack inicial de estudo

Uma combinação muito boa para começar seria:

- Linux
- Git
- Bash
- Python
- Docker
- GitHub Actions ou GitLab CI
- AWS ou Azure
- Terraform
- Kubernetes
- Prometheus + Grafana
- Nginx
- Vault ou secret manager da cloud

Essa trilha já cobre boa parte do mundo real.

---

# 35. Fechamento direto

Então, o que um DevOps deve aprender?

Ele deve aprender:

- **base técnica**
- **automação**
- **infraestrutura**
- **cloud**
- **containers**
- **deploy**
- **observabilidade**
- **segurança**
- **resiliência**
- **colaboração**
- **pensamento de negócio**

Sem a base, ele vira apertador de ferramenta.
Sem automação, vira operador manual.
Sem observabilidade, vira adivinho.
Sem segurança, vira risco.
Sem visão de negócio, vira técnico desconectado da realidade.

Com tudo isso junto, ele vira um profissional extremamente valioso.
