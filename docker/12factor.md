# The Twelve-Factor App

Metodologia para construir aplicações **software-as-a-service** (SaaS) modernas, escaláveis e portáteis. Criada por engenheiros da Heroku com base em experiências práticas com centenas de aplicações em produção.

Os 12 fatores buscam:
- Minimizar o tempo de onboarding de novos desenvolvedores
- Garantir portabilidade entre ambientes de execução
- Facilitar o deploy em plataformas cloud
- Reduzir a diferença entre desenvolvimento e produção
- Escalar sem grandes mudanças arquiteturais

---

## I. Codebase — Uma base de código, múltiplos deploys

Uma aplicação twelve-factor tem **um único repositório** rastreado em controle de versão (Git). A partir desse único codebase, podem existir múltiplos deploys simultâneos — produção, staging, máquinas de desenvolvedores — cada um rodando commits diferentes, mas todos originados da mesma base.

Se múltiplos serviços compartilham código, isso é um sistema distribuído — cada componente deve ter seu próprio repositório e ser tratado como uma app separada.

```
Codebase (Git)
    ├── deploy: produção   (commit abc123)
    ├── deploy: staging    (commit def456)
    └── deploy: dev local  (commit ghi789)
```

---

## II. Dependencies — Declare e isole dependências explicitamente

Nunca assuma que uma biblioteca ou ferramenta estará disponível no sistema operacional do host. Todas as dependências devem ser **declaradas explicitamente** em um manifesto e **isoladas** para não vazar do ambiente externo para dentro da aplicação.

| Linguagem | Declaração | Isolamento |
|---|---|---|
| Python | `requirements.txt` / `pyproject.toml` | `virtualenv` |
| Node.js | `package.json` | `node_modules` local |
| Ruby | `Gemfile` | `bundle exec` |
| Go | `go.mod` | módulos locais |

Ferramentas do sistema como `curl`, `convert` (ImageMagick) ou `ffmpeg` também não devem ser assumidas — se necessárias, devem ser empacotadas junto com a aplicação ou incluídas na imagem Docker.

---

## III. Config — Armazene configuração no ambiente

Tudo que varia entre deploys (dev, staging, produção) é **configuração** e não deve estar no código:

- Credenciais de banco de dados, APIs externas
- Hostnames, portas, endpoints
- Flags de comportamento por ambiente

A configuração deve vir de **variáveis de ambiente** — agnósticas à linguagem e ao OS, e que nunca são commitadas acidentalmente no repositório.

**Teste prático:** o codebase poderia ser publicado como open source agora mesmo sem expor nenhuma credencial? Se não, há configuração misturada com código.

```bash
# Errado — config no código
DATABASE_URL = "postgres://user:senha@localhost/mydb"

# Correto — config no ambiente
DATABASE_URL = os.environ["DATABASE_URL"]
```

---

## IV. Backing Services — Trate serviços externos como recursos anexados

Bancos de dados, filas de mensagem, serviços de cache, SMTP, APIs de terceiros — todos são **backing services** e devem ser tratados como recursos intercambiáveis, acessados via URL ou credencial definida na configuração.

A aplicação não deve distinguir entre um serviço local e um serviço de terceiro. Trocar um MySQL local por um Amazon RDS deve ser uma mudança apenas de configuração, sem alterar código.

```
App
 ├── PostgreSQL (local)      →  pode trocar por  →  Amazon RDS
 ├── Redis (local)           →  pode trocar por  →  Redis Cloud
 └── SMTP (Postfix local)    →  pode trocar por  →  SendGrid
```

---

## V. Build, Release, Run — Separe rigorosamente as etapas

O ciclo de vida de um deploy é dividido em três etapas distintas e não reversíveis:

| Etapa | O que acontece |
|---|---|
| **Build** | Converte o código em um artefato executável — instala dependências, compila assets |
| **Release** | Combina o artefato do build com a configuração do ambiente — gera uma release imutável com ID único |
| **Run** | Executa processos a partir de uma release específica |

Código nunca pode ser alterado em runtime — qualquer mudança exige um novo build. Releases são imutáveis e append-only, permitindo rollback rápido para versões anteriores.

```
[código] → BUILD → [artefato]
                        ↓
              [artefato] + [config] → RELEASE → [release v42]
                                                      ↓
                                                    RUN → processos
```

---

## VI. Processes — Execute a aplicação como processos stateless

Processos da aplicação devem ser **stateless** (sem estado) e **share-nothing** — eles não podem depender de dados armazenados em memória ou disco local para servir requisições futuras.

Qualquer dado que precisa persistir deve estar em um **backing service** externo (banco de dados, cache distribuído). Sessões de usuário não devem ficar em memória do processo — use Redis ou Memcached.

```
# Errado
sessao_usuario = {}  # armazenado em memória do processo

# Correto
redis.set(f"session:{user_id}", dados_sessao)
```

Isso garante que qualquer instância do processo possa atender qualquer requisição, viabilizando escalonamento horizontal sem problemas de afinidade.

---

## VII. Port Binding — Exporte serviços via binding de porta

A aplicação é **auto-contida** — ela não depende de um servidor web externo (Apache, Nginx, Tomcat) para funcionar. O servidor HTTP é uma dependência declarada que roda dentro do próprio processo da aplicação, que escuta em uma porta específica.

```python
# Python com Gunicorn — a app vincula diretamente à porta
gunicorn app:application --bind 0.0.0.0:5000
```

Em desenvolvimento: `http://localhost:5000`. Em produção, um roteador ou proxy recebe as requisições e as encaminha para a porta correta. Isso torna a aplicação portável e permite que ela também atue como backing service de outra aplicação.

---

## VIII. Concurrency — Escale horizontalmente via modelo de processos

Em vez de escalar verticalmente (máquina maior), twelve-factor apps escalam **horizontalmente** adicionando mais processos. Diferentes tipos de trabalho devem ser atribuídos a tipos de processo especializados:

```
web:    gunicorn app:app          # atende requisições HTTP
worker: celery worker -A tasks    # processa jobs em background
clock:  python scheduler.py       # executa tarefas agendadas
```

Processos não devem se auto-daemonizar nem gerenciar arquivos PID. O gerenciamento de ciclo de vida (restart, logs, shutdown) deve ser delegado ao sistema operacional ou orquestradores como **systemd**, **Kubernetes**, ou **Docker Compose**.

---

## IX. Disposability — Inicialização rápida e shutdown gracioso

Processos devem ser **descartáveis** — podem ser iniciados ou encerrados a qualquer momento sem impacto na integridade do sistema.

**Startup rápido:** o processo deve estar pronto para atender requisições em segundos, não minutos. Isso agiliza deploys e scaling.

**Shutdown gracioso ao receber `SIGTERM`:**
- Processos web param de aceitar novas requisições e aguardam as em andamento finalizarem
- Workers devolvem jobs incompletos para a fila (NACK no RabbitMQ, return no Beanstalkd)
- Locks devem ser liberados antes de encerrar

**Resiliência a falhas abruptas:** a aplicação deve ser projetada para tolerar terminações inesperadas — jobs devem ser idempotentes ou usar transações para garantir consistência.

---

## X. Dev/Prod Parity — Mantenha os ambientes o mais similares possível

Historicamente três gaps existiam entre desenvolvimento e produção:

| Gap | Problema | Solução |
|---|---|---|
| **Tempo** | Semanas entre código e produção | Deploy contínuo |
| **Pessoas** | Dev escreve, ops faz deploy | DevOps — mesmo time |
| **Ferramentas** | SQLite local, PostgreSQL em prod | Mesmos serviços em todos os ambientes |

Adapters como SQLAlchemy ou ActiveRecord não eliminam o risco — comportamentos sutis diferem entre SGBDs e causam bugs que só aparecem em produção. Use **os mesmos serviços, nas mesmas versões**, em todos os ambientes.

Docker facilita isso — a mesma imagem roda em dev, staging e produção.

---

## XI. Logs — Trate logs como streams de eventos

A aplicação não deve se preocupar com roteamento, armazenamento ou rotação de logs. Ela simplesmente escreve tudo em **`stdout`** sem buffer — o ambiente de execução captura e roteia.

```python
# A aplicação apenas imprime
print("usuário 42 fez login")

# O ambiente decide para onde vai:
# → terminal do dev
# → arquivo em staging
# → Datadog / Elastic em produção
```

Ferramentas como **Fluentd**, **Logplex** e **CloudWatch** agregam os streams de todos os processos e permitem:
- Buscar eventos históricos
- Monitorar tendências
- Configurar alertas automáticos

---

## XII. Admin Processes — Execute tarefas administrativas como processos pontuais

Tarefas de manutenção — migrações de banco, scripts de limpeza, REPLs para inspecionar dados em produção — devem rodar no **mesmo ambiente** que os processos regulares da aplicação: mesmo codebase, mesma release, mesma configuração.

```bash
# Migração de banco — roda como processo one-off na mesma release
docker exec app python manage.py migrate

# REPL interativo em produção
docker exec -it app python

# Script administrativo
docker exec app python scripts/recalcular_relatorios.py
```

O código administrativo deve estar **dentro do repositório da aplicação** — nunca em scripts externos desatualizados ou procedures manuais.

---

## Relação com Docker

O Docker facilita a adoção de praticamente todos os 12 fatores:

| Fator | Como o Docker ajuda |
|---|---|
| Codebase | Imagem construída a partir de um commit específico |
| Dependencies | `Dockerfile` declara e isola todas as dependências |
| Config | Variáveis de ambiente via `-e` ou `--env-file` |
| Backing Services | Serviços como containers separados no Compose |
| Build/Release/Run | `docker build` → tag da imagem → `docker run` |
| Processes | Cada container roda um processo principal |
| Port Binding | `-p host:container` expõe o serviço pela porta |
| Concurrency | Múltiplos containers do mesmo serviço |
| Disposability | Containers iniciam em segundos, SIGTERM nativo |
| Dev/Prod Parity | Mesma imagem em todos os ambientes |
| Logs | Containers escrevem em stdout — `docker logs` captura |
| Admin Processes | `docker exec` para tarefas one-off |
