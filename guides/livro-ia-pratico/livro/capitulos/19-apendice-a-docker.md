# Apêndice A: O laboratório em Docker

## O que vamos fazer

Rodar os testes, o assistente e o app web dentro de **contêineres isolados**, em vez de direto no seu computador. Isso põe em prática o que o Capítulo 12 chamou de "isolamento do processo": se algo der errado no agente, o estrago fica limitado ao que você deixou o contêiner enxergar.

## O que fica dentro, o que fica fora

```text
 SEU COMPUTADOR
 ├── Ollama + modelos (Qwen, Dolphin3)     ← fora do contêiner, de propósito
 ├── seu vault do Obsidian                 ← montado no contêiner, só leitura
 └── CONTÊINER (agente, testes ou app)
       ├── Python + código do livro        ← sistema de arquivos somente leitura
       └── /work (memória temporária)      ← único lugar gravável
```

Por que o Ollama não vai para dentro? Porque modelos precisam de acesso direto à memória (e à placa de vídeo, quando existe). Em alguns sistemas, o Ollama dentro do Docker perde aceleração ou fica bem mais lento. Os contêineres falam com o Ollama do seu computador por `host.docker.internal`, o mesmo truque do n8n no Capítulo 16.

## Pré-requisitos

- Docker (Docker Desktop no Windows e macOS; Docker Engine com o plugin Compose no Linux).
- Ollama rodando no computador, com o modelo baixado (`ollama pull qwen3:8b`).

**Linux:** o Ollama costuma escutar só em `127.0.0.1`, e um contêiner não o alcança. A saída é iniciar o Ollama escutando em todas as interfaces (`OLLAMA_HOST=0.0.0.0`), o que o expõe à sua rede local: use o firewall para liberar a porta 11434 apenas para o Docker. Alternativa: `network_mode: host` no serviço, que remove o isolamento de rede e por isso não é a nossa escolha.

## Faça

Os arquivos ficam na pasta `lab/`:

```dockerfile
# Dockerfile
# Imagem do laboratório: só Python e o código do livro. O Ollama NÃO fica aqui:
# ele roda no seu computador, onde tem acesso direto à memória (e à GPU, se houver).
FROM python:3.12-slim

ENV PYTHONUNBUFFERED=1 PYTHONDONTWRITEBYTECODE=1

# usuário comum, sem privilégios (o agente não deve rodar como root)
RUN useradd --create-home --uid 1000 app
WORKDIR /app
COPY --chown=app:app . /app
USER app

# diretório de trabalho gravável para trace.jsonl, .indice.db e uso.jsonl
WORKDIR /work

CMD ["python3", "/app/assistente.py", "/vault"]
```

Três decisões: imagem pequena com só Python, usuário comum (`USER app`, UID 1000) e **nenhuma dependência instalada**. O Ollama não está na imagem.

```yaml
# docker-compose.yml
# O laboratório em contêiner, com isolamento (Apêndice A).
#
#   docker compose --profile testes run --rm testes        # roda a suíte de testes
#   docker compose --profile agente run --rm agente        # assistente no terminal
#   docker compose --profile app up                        # app web em http://127.0.0.1:8000
#
# O Ollama continua no SEU computador. Os contêineres o acessam por host.docker.internal.
# No Linux, o Ollama precisa escutar além de 127.0.0.1 (veja o Apêndice A).

x-base: &base
  build: .
  environment:
    OLLAMA_HOST: http://host.docker.internal:11434
    MODEL: ${MODEL:-qwen3:8b}
    EMBED_MODEL: ${EMBED_MODEL:-qwen3-embedding:0.6b}
  extra_hosts:
    - "host.docker.internal:host-gateway"
  user: "1000:1000"
  read_only: true                 # o sistema de arquivos da imagem fica somente leitura
  cap_drop: [ALL]                 # sem capacidades especiais do Linux
  security_opt:
    - no-new-privileges:true
  tmpfs:
    - /tmp
    - /work:uid=1000,gid=1000     # único lugar gravável: trace, índice, logs (some ao parar)

services:
  testes:
    <<: *base
    profiles: ["testes"]
    working_dir: /app
    command: ["python3", "-m", "unittest"]

  agente:
    <<: *base
    profiles: ["agente"]
    stdin_open: true
    tty: true
    volumes:
      # o agente enxerga o vault em SOMENTE LEITURA. Para liberar escrita, troque :ro por :rw
      # (e só então; o diff com confirmação do Capítulo 7 continua valendo).
      - ${VAULT:-./vault-exemplo}:/vault:ro

  app:
    <<: *base
    profiles: ["app"]
    environment:
      OLLAMA_HOST: http://host.docker.internal:11434
      APP_HOST: 0.0.0.0             # dentro do contêiner; a publicação abaixo limita ao seu computador
      APP_PASTA: /historias
      APP_LOG: /work/uso.jsonl
      PROVEDORES: ${PROVEDORES:-ollama}
      GROQ_API_KEY: ${GROQ_API_KEY:-}
      GROQ_MODEL: ${GROQ_MODEL:-}
    ports:
      - "127.0.0.1:8000:8000"       # só o seu computador acessa; nunca "8000:8000" sem pensar
    volumes:
      - ./historias-app:/historias   # as histórias salvas pelo app
    command: ["python3", "/app/app.py"]
```

Cada opção de segurança tem um motivo:

| Opção | O que faz | Por que importa |
|-------|-----------|-----------------|
| `user: "1000:1000"` | Roda sem ser root | Um erro no agente não vira poder de administrador |
| `read_only: true` | Sistema de arquivos da imagem só leitura | O código não pode se alterar nem plantar arquivos |
| `cap_drop: [ALL]` | Remove capacidades especiais do Linux | Menos o que um processo comprometido consegue fazer |
| `no-new-privileges` | Impede ganhar privilégios depois | Fecha uma classe de escalonamento |
| `tmpfs: /work` | Pasta gravável que some ao parar | Trace, índice e logs sem tocar no disco do computador |
| `:ro` no vault | Vault somente leitura | O agente **não consegue** escrever, mesmo que o modelo peça |
| `127.0.0.1:8000:8000` | Porta publicada só para você | O app não fica visível para a sua rede |

### Rodar os testes

```bash
cd lab
docker compose --profile testes run --rm testes
```

A primeira vez constrói a imagem. A suíte deve terminar em `OK`. Os testes que dependem de Node (os do n8n) ou de PyYAML (a validação do compose) aparecem como pulados (*skipped*), porque a imagem não os tem: é esperado.

### Rodar o assistente

```bash
export VAULT=~/meu-vault        # opcional; o padrão é ./vault-exemplo
docker compose --profile agente run --rm agente
```

Converse normalmente. O trace e o índice vão para `/work`, que **desaparece** quando você sai. Se quiser guardar, mude `/work` para um volume nomeado (desafio 2).

Para liberar escrita no vault, troque `:ro` por `:rw` no arquivo e reinicie. A confirmação com diff do Capítulo 7 continua valendo: o isolamento é uma camada **a mais**, não um substituto.

### Rodar o app web

```bash
mkdir -p historias-app          # no Linux, a pasta precisa ser gravável pelo UID 1000: sudo chown 1000:1000 historias-app
PROVEDORES=ollama docker compose --profile app up --build
```

Abra `http://127.0.0.1:8000`. Os detalhes do app estão no Apêndice B. Para usar o Groq, passe a chave **por variável de ambiente ou por um arquivo `.env`**, nunca escrita dentro do `docker-compose.yml`:

```bash
# .env  (na pasta lab/, listado no .gitignore!)
PROVEDORES=groq,ollama
GROQ_API_KEY=cole_sua_chave_aqui
GROQ_MODEL=nome-do-modelo
```

### E o n8n?

Ele tem o próprio `docker-compose.yml` em `lab/n8n/` (Capítulo 16). Pode rodar ao lado: são dois projetos Compose independentes, cada um com a sua rede e as suas pastas. Para o n8n chamar o app web em vez do Ollama direto, publique o app na rede do Docker (desafio 4).

## Por que funciona, e o que NÃO protege

Contêiner é isolamento de **processo**, não uma muralha. Seja claro sobre os limites:

- **Rede.** O contêiner pode abrir conexões para a internet e para o seu computador. Um agente comprometido ainda conseguiria enviar dados para fora se tivesse o que enviar. Reduza o que ele enxerga (vault só leitura, sem segredos) e, se precisar, restrinja a rede.
- **O que você monta é o que ele alcança.** Montar a sua pasta pessoal, ou `/var/run/docker.sock`, desfaz todo o isolamento: o segundo equivale a dar controle total da máquina. Monte apenas o necessário.
- **Segredos em variáveis de ambiente** aparecem em `docker inspect`. Use `.env` fora do git; não são cofre.
- **O Ollama exposto** (no Linux) é uma porta aberta na sua rede. Proteja com firewall.
- **Imagens e dependências.** Aqui não há dependências, o que ajuda. Num projeto futuro, cada pacote adicionado é código de terceiros rodando com as permissões do contêiner.

## Quebre de propósito (e veja o isolamento funcionar)

1. Entre no contêiner do agente e tente escrever no vault: `docker compose --profile agente run --rm --entrypoint sh agente -c "touch /vault/x.md"`. Leia o erro (`Read-only file system`).
2. Tente alterar o código: `... -c "echo oi >> /app/agent.py"`. Idem.
3. Confira quem você é: `... -c "id"`. Deve ser UID 1000, não root.
4. Tire `read_only: true`, rode de novo a tentativa 2 e veja a diferença.
5. Pare o Ollama no computador e rode o app: a mensagem de erro chega legível ao navegador?
6. Coloque `:rw` no vault, peça ao agente para gravar uma nota e negue na confirmação. Em seguida aprove outra. Confira o backup em `.agent-backups/`.

## Desafios

1. Adicione um serviço `avaliar` que roda `python3 avaliar.py /vault evals/perguntas.json` e grava o resultado em `/work`.
2. Crie um volume nomeado `dados` e monte em `/work`, para o índice e o trace sobreviverem. O que você perde em isolamento ao fazer isso?
3. Restrinja a rede do agente: use uma rede interna do Compose onde só o Ollama (via um proxy simples) é alcançável. Quanto isso complica a configuração?
4. Faça o n8n chamar o app web: coloque os dois na mesma rede do Compose e troque a URL do nó HTTP Request para `http://app:8000/api/historia`.
5. Escreva um `Makefile` (ou `justfile`) com atalhos `testes`, `agente`, `app`.

## Checklist

- [ ] Os testes passam dentro do contêiner.
- [ ] O assistente roda em contêiner, com o vault em somente leitura.
- [ ] Você demonstrou que não dá para escrever no vault nem no código a partir do contêiner.
- [ ] Você sabe explicar o que cada opção de segurança do Compose faz.
- [ ] Você sabe pelo menos três coisas que o contêiner **não** protege.

> **Nota de validação.** Os arquivos `Dockerfile` e `docker-compose.yml` foram validados com `docker compose config` e conferidos por testes automáticos (usuário comum, sistema de arquivos somente leitura, porta restrita ao computador, vault em `:ro`). A construção da imagem e a execução dos contêineres **não** foram feitas no ambiente em que este livro foi escrito, que não tinha o serviço do Docker em execução. Se algo falhar no `build` ou no `run`, copie a mensagem de erro e trate-a como um item de depuração, como nos capítulos anteriores.
