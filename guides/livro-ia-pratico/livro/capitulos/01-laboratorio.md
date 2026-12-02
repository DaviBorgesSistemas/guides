# Capítulo 1: O laboratório

## O que vamos fazer

Deixar tudo instalado e funcionando: terminal, pasta do projeto com git, Ollama com um modelo Qwen e o Obsidian com um vault de teste. Ao final você conversa com o modelo local e sabe quanta memória e velocidade a sua máquina entrega.

## Faça: o terminal em cinco comandos

Se você já usa terminal, pule. Abra o terminal (Linux e macOS: Terminal; Windows: PowerShell ou, melhor, WSL).

```bash
pwd              # onde estou?
ls               # o que tem aqui?
mkdir meu-lab    # cria uma pasta
cd meu-lab       # entra nela
cat arquivo.md   # mostra o conteúdo de um arquivo
```

## Faça: a pasta do projeto

Copie a pasta `lab/` que acompanha este livro para o seu computador (ou crie a sua e vá copiando os arquivos de cada capítulo). Depois:

```bash
cd lab
git init
git add -A
git commit -m "ponto de partida"
python3 --version    # precisa ser 3.10 ou mais novo
```

Fazer commit a cada capítulo é um hábito barato que salva você quando um experimento quebrar tudo.

Não crie ambiente virtual nem instale pacotes: o código usa só a biblioteca padrão do Python.

## Faça: instalar o Ollama

O Ollama é o programa que roda o modelo e oferece uma API local.

- macOS e Windows: baixe o instalador em `ollama.com/download`.
- Linux: siga o comando oficial da mesma página.

Confirme que está de pé:

```bash
ollama --version
curl http://localhost:11434/api/tags
```

O segundo comando deve devolver um JSON (provavelmente com a lista vazia de modelos). Se der erro de conexão, inicie o serviço com `ollama serve` em outro terminal.

## Faça: baixar um modelo

```bash
ollama pull qwen3:8b
ollama run qwen3:8b --verbose
```

Digite uma pergunta, espere a resposta e depois `/bye`. Com `--verbose`, ao fim de cada resposta o Ollama imprime estatísticas, incluindo `eval rate`: tokens gerados por segundo. **Anote esse número.** Ele é a sua régua de velocidade para o resto do livro.

Comandos úteis:

```bash
ollama list     # modelos baixados
ollama ps       # modelos carregados agora, quanto de memória usam
ollama rm NOME  # apaga um modelo para liberar disco
```

### Qual modelo escolher com 16 GB de RAM

Regra prática: o modelo e o contexto precisam caber na RAM junto com o seu sistema e o navegador.

| Situação | Tente |
|----------|-------|
| 16 GB, sem GPU (o caso deste livro) | `qwen3:8b` (se estiver lento demais, `qwen3:4b`) |
| 8 GB | `qwen3:4b` ou menor |
| 32 GB ou GPU com 8 GB+ de VRAM | `qwen3:14b` |

Sem GPU, a geração roda no processador e é lenta: espere poucos tokens por segundo no modelo de 8B. É suficiente para aprender, só exige paciência. Se a sua régua der menos que 2 a 3 tokens por segundo, desça um tamanho.

Os nomes e tamanhos mudam com o tempo. Antes de baixar, olhe `ollama.com/library/qwen3` e confirme que a versão tem o selo **tools** (suporte a ferramentas), que usaremos a partir do Capítulo 4.

Para trocar de modelo sem editar código, use a variável de ambiente:

```bash
export MODEL=qwen3:4b      # Linux e macOS
# Windows PowerShell:  $env:MODEL = "qwen3:4b"
```

## Faça: instalar o Obsidian

Baixe em `obsidian.md` (gratuito para uso pessoal). Abra e escolha **Abrir pasta como vault**, apontando para `lab/vault-exemplo`. Explore as quatro notas. Clique em um `[[link]]`. Abra o painel de **Backlinks**. É isso que o nosso agente vai enxergar.

Um vault do Obsidian é só uma pasta com arquivos `.md`. Não há banco de dados nem formato fechado. Por isso um programa em Python consegue ler e escrever nele sem nenhuma integração especial.

## Por que funciona

Três processos conversam na sua máquina:

```text
 seu script Python ──HTTP──▶ Ollama (porta 11434) ──▶ modelo Qwen na RAM
        │
        └──── lê e escreve arquivos .md ────▶ vault (pasta)
```

O Ollama expõe uma API HTTP local. O seu código não "chama o modelo": ele envia texto por HTTP e recebe texto de volta. Tudo o que um agente faz, no fundo, é isso mais arquivos.

### O contexto é memória, e memória é limitada

O modelo só enxerga o que cabe na **janela de contexto**, medida em tokens (pedaços de palavra). O tamanho padrão do Ollama é pequeno e varia conforme a versão. Por isso o nosso cliente define `num_ctx` explicitamente (8192 por padrão, via `NUM_CTX`). Contexto maior consome mais RAM e deixa tudo mais lento. Veja o impacto:

```bash
ollama run qwen3:8b
# em outro terminal, enquanto ele está carregado:
ollama ps
```

## Quebre de propósito

1. Pare o Ollama (`Ctrl+C` no `ollama serve`, ou feche o app) e rode `curl http://localhost:11434/api/tags`. Veja a mensagem de erro. No Capítulo 2 vamos transformá-la em algo legível.
2. Peça um modelo que não existe: `ollama run qwen3:999b`. Leia o erro.
3. Abra muitos programas pesados e rode o modelo de novo. Compare o `eval rate`.

## Desafios

1. Descubra, sem ajuda, como mudar a pasta onde o Ollama guarda os modelos (dica: documentação oficial, variável de ambiente).
2. Meça `eval rate` com `qwen3:4b` e `qwen3:8b` para a mesma pergunta. Faça uma tabelinha: tamanho em disco, memória em `ollama ps`, tokens por segundo, qualidade percebida da resposta.
3. Crie no Obsidian três notas suas, com frontmatter (`tags: [...]`) e pelo menos dois `[[links]]` entre elas. Vamos usar no Capítulo 6.

## Checklist

- [ ] `ollama list` mostra um modelo Qwen.
- [ ] Você sabe o seu `eval rate` em tokens por segundo.
- [ ] O Obsidian abre `vault-exemplo` e mostra backlinks.
- [ ] A pasta `lab/` é um repositório git com o primeiro commit.
- [ ] Você sabe explicar por que contexto grande custa RAM.
