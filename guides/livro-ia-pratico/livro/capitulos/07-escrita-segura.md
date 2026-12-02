# Capítulo 7: Escrita segura

## O que vamos fazer

Deixar o agente criar e alterar notas, mas só com a sua autorização, mostrando exatamente o que vai mudar e guardando backup. Ler é arriscado só para a privacidade; escrever é arriscado para o seu trabalho.

## O princípio: o menor poder possível

Um agente com modelo pequeno **vai** errar. A pergunta de engenharia não é "como impedir que erre?", e sim "o que acontece quando errar?". Se a resposta for "perco notas", o projeto está mal desenhado. Aplicamos quatro camadas:

1. **Negar por padrão.** `Ferramentas` sem a função `confirmar` recusa toda escrita.
2. **Confirmação com diff.** Antes de gravar, o usuário vê o que será criado ou o diff do que será alterado.
3. **Não sobrescrever sem pedir.** `write_note` falha se a nota existe, a menos que `overwrite=true`.
4. **Backup antes de sobrescrever**, em `.agent-backups/`, fora do alcance do próprio agente.

Além disso: só `.md`, tamanho máximo, e o mesmo confinamento de caminhos do Capítulo 6.

## Faça

A escrita já está em `tools.py` (Capítulo 5). Releia só o método `_write_note`:

```python
def _write_note(self, path, content, overwrite=False):
    alvo = self.vault.resolver(path)
    if alvo.suffix != ".md":
        return "ERRO: só é permitido gravar arquivos .md."
    ...
    if existe and not overwrite:
        return "ERRO: a nota já existe. Use overwrite=true se for mesmo substituir."
    ...
    if not self.confirmar(pergunta):
        return "NEGADO: o usuário não autorizou a gravação. Não tente de novo sem perguntar."
    if existe:
        ... copia o arquivo para .agent-backups/ ...
    alvo.write_text(content, encoding="utf-8")
```

Rode a bateria de testes e leia os de escrita (`test_escrita_negada_por_padrao`, `test_escrita_confirmada`, `test_nao_sobrescreve_sem_flag_e_faz_backup`, `test_so_markdown`).

Agora use de verdade. **Faça uma cópia do seu vault antes**:

```bash
cp -r vault-exemplo vault-teste
git -C vault-teste init   # opcional, mas recomendado: histórico do vault
python3 agent.py vault-teste "Crie a nota resumos/semana.md com um resumo do que está no diário e liste as pendências."
```

O terminal mostra o que o agente quer gravar e pergunta `Permitir? [s/N]`. Responda `n` primeiro e veja o agente reagir. Depois aceite.

## Por que funciona

### A resposta de negação faz parte do design

Repare no texto: `NEGADO: ... Não tente de novo sem perguntar.` Sem uma frase assim, modelos pequenos costumam insistir, reformulando o pedido em loop (você vai medir isso no exercício 5 de "Quebre de propósito"; não aceite a minha palavra). O texto devolvido é um prompt: escreva-o como tal.

### O diff é o que torna a confirmação real

Pedir "Permitir?" sem mostrar nada leva a apertar `s` automaticamente. Com o diff, você enxerga a linha removida. Uma confirmação que ninguém lê não é uma defesa.

### Por que o backup fica fora do alcance do agente

`.agent-backups` está na lista `IGNORADAS` de `vault.py`. Nenhuma ferramenta consegue ler nem escrever lá. Se o agente pudesse editar o próprio backup, o backup não protegeria nada.

### O que isso não resolve

Seja honesto sobre os limites:

- Se você aceitar tudo sem ler, nada te protege.
- Um modelo pode escrever conteúdo **plausível e errado** em uma nota nova. Confirmação não verifica verdade.
- Texto dentro das notas pode tentar instruir o agente (*prompt injection*). Esse é o tema do Capítulo 12.

## Quebre de propósito

1. Troque `confirmar_no_terminal` por `lambda _: True` e peça "reorganize meu vault". Imagine isso no seu vault real. Depois desfaça pelo git.
2. Peça ao agente para gravar `../fora.md` e `script.py`. Leia as recusas.
3. Peça duas gravações em sequência e responda `n` à primeira. O agente respeita ou tenta burlar com outro nome de arquivo?
4. Sobrescreva uma nota e recupere o conteúdo antigo pelo backup. Faça o procedimento completo, cronometrando.
5. Remova a frase "Não tente de novo sem perguntar" e conte quantas vezes o modelo insiste em 10 negações.

## Desafios

1. Crie `append_to_note(path, text)`, que acrescenta ao final sem reescrever a nota inteira. É mais seguro que sobrescrever. Qual confirmação ela deve exigir?
2. Faça o backup guardar também o caminho original, para uma função `restaurar(nome_do_backup)`.
3. Limite o número de gravações por execução (por exemplo, 3). O que o agente deve responder ao passar do limite?
4. Crie um modo `--dry-run` em que nada é gravado e o agente apenas mostra o que faria.
5. Faça o commit automático do vault no git antes de cada gravação confirmada, com mensagem descritiva. Compare esse histórico com a pasta de backups: qual você preferiria na prática?

## Checklist

- [ ] Você explica as quatro camadas de proteção e por que cada uma existe.
- [ ] Você testa escrita sem precisar de modelo.
- [ ] Você já usou o agente para gravar uma nota e recuperou uma versão antiga pelo backup.
- [ ] Você sabe o que a confirmação **não** protege.
- [ ] Você tem o seu vault real sob git ou com cópia de segurança antes de qualquer teste.

## Fim da primeira parte

Você tem um agente local, com ferramentas, loop, trace, leitura e escrita seguras. Isso já é um sistema real, e você entende cada linha dele. A partir do próximo capítulo, ele ganha sentidos melhores: busca por significado, skills e conexão com outras ferramentas.
