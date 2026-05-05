# Cláusula de Guarda e Premature Return – Guia de Referência em Programação

> **Contexto:** programação, boas práticas de código, controle de fluxo, validações e legibilidade.

---

## Índice

- [1. Cláusula de Guarda](#1-cláusula-de-guarda)
  - [1.1 O que é](#11-o-que-é)
  - [1.2 Objetivo](#12-objetivo)
  - [1.3 Exemplo sem Cláusula de Guarda](#13-exemplo-sem-cláusula-de-guarda)
  - [1.4 Exemplo com Cláusula de Guarda](#14-exemplo-com-cláusula-de-guarda)
  - [1.5 Quando usar](#15-quando-usar)
- [2. Premature Return](#2-premature-return)
  - [2.1 O que é](#21-o-que-é)
  - [2.2 Diferença entre Early Return e Premature Return](#22-diferença-entre-early-return-e-premature-return)
  - [2.3 Exemplo de Premature Return como problema](#23-exemplo-de-premature-return-como-problema)
  - [2.4 Como evitar](#24-como-evitar)
- [3. Relação entre Cláusula de Guarda e Premature Return](#3-relação-entre-cláusula-de-guarda-e-premature-return)
- [4. Resumo](#4-resumo)
- [5. Boa prática](#5-boa-prática)

---

## 1. Cláusula de Guarda

### 1.1 O que é

Em programação, uma **Cláusula de Guarda** é uma validação feita no início de uma função, método ou bloco de código para interromper a execução quando uma condição inválida, inesperada ou indesejada é encontrada.

Ela normalmente utiliza comandos como:

- `return`
- `throw`
- `continue`
- `break`

O objetivo é evitar que o código principal fique muito aninhado com vários `if`, deixando a leitura mais simples.

> **Cláusula de Guarda** = validação antecipada para proteger o fluxo principal do código.

---

### 1.2 Objetivo

A Cláusula de Guarda serve para:

- Evitar execução desnecessária;
- Tratar erros ou entradas inválidas logo no início;
- Reduzir blocos `if/else` aninhados;
- Melhorar a legibilidade;
- Deixar claro quais condições impedem a continuidade da função.

---

### 1.3 Exemplo sem Cláusula de Guarda

```javascript
function calcularDesconto(cliente) {
  if (cliente) {
    if (cliente.ativo) {
      if (cliente.totalCompras > 1000) {
        return cliente.totalCompras * 0.1;
      } else {
        return 0;
      }
    } else {
      return 0;
    }
  } else {
    return 0;
  }
}
```

Nesse exemplo, o código fica muito aninhado e mais difícil de ler.

---

### 1.4 Exemplo com Cláusula de Guarda

```javascript
function calcularDesconto(cliente) {
  if (!cliente) return 0;
  if (!cliente.ativo) return 0;
  if (cliente.totalCompras <= 1000) return 0;

  return cliente.totalCompras * 0.1;
}
```

Nesse formato, as condições impeditivas são tratadas no início.

O fluxo principal fica mais direto:

```javascript
return cliente.totalCompras * 0.1;
```

---

### 1.5 Quando usar

Use Cláusulas de Guarda quando houver:

- Parâmetros obrigatórios ausentes;
- Usuário sem permissão;
- Estado inválido;
- Lista vazia;
- Objeto nulo;
- Condição que impede a continuidade da função;
- Validações simples no início do método.

Exemplo:

```javascript
function processarPagamento(pedido) {
  if (!pedido) return;
  if (!pedido.itens.length) return;
  if (pedido.status !== "ABERTO") return;

  executarPagamento(pedido);
}
```

---

## 2. Premature Return

### 2.1 O que é

Em programação, **Premature Return** pode ser entendido como um retorno antecipado feito no momento errado.

Enquanto o **Early Return** costuma ser uma boa prática quando usado para validações claras, o **Premature Return** pode ser um problema quando a função retorna antes de concluir etapas necessárias.

> **Early Return** bem usado melhora o código.  
> **Premature Return** mal usado pode gerar bugs.

---

### 2.2 Diferença entre Early Return e Premature Return

| Conceito             | Significado                                      | Resultado                          |
| -------------------- | ------------------------------------------------ | ---------------------------------- |
| **Early Return**     | Retorno antecipado intencional e correto         | Melhora a legibilidade             |
| **Guard Clause**     | Tipo de Early Return usado para proteger o fluxo | Evita execução inválida            |
| **Premature Return** | Retorno antecipado indevido                      | Pode interromper lógica necessária |

---

### 2.3 Exemplo de Premature Return como problema

```javascript
function finalizarPedido(pedido) {
  if (!pedido) return;

  pedido.status = "FINALIZADO";

  return pedido;

  enviarEmailConfirmacao(pedido);
  atualizarEstoque(pedido);
}
```

Nesse exemplo, o `return pedido` ocorre antes de ações importantes:

```javascript
enviarEmailConfirmacao(pedido);
atualizarEstoque(pedido);
```

Essas funções nunca serão executadas.

Esse é um caso de **Premature Return**, pois o retorno interrompe a função antes da conclusão do fluxo esperado.

---

### 2.4 Como evitar

Para evitar **Premature Return**:

- Garanta que o `return` esteja no local correto;
- Verifique se existem instruções importantes depois do retorno;
- Use Cláusulas de Guarda apenas para bloquear fluxos inválidos;
- Evite retornar no meio de uma regra complexa sem clareza;
- Separe validação, processamento e resposta final.

Exemplo corrigido:

```javascript
function finalizarPedido(pedido) {
  if (!pedido) return;

  pedido.status = "FINALIZADO";

  enviarEmailConfirmacao(pedido);
  atualizarEstoque(pedido);

  return pedido;
}
```

---

## 3. Relação entre Cláusula de Guarda e Premature Return

A **Cláusula de Guarda** utiliza retorno antecipado, mas de forma controlada e intencional.

Ela geralmente aparece no início da função para impedir que o código continue em situações inválidas.

Exemplo:

```javascript
function atualizarUsuario(usuario) {
  if (!usuario) return;
  if (!usuario.id) return;
  if (!usuario.nome) return;

  salvarUsuario(usuario);
}
```

Nesse caso, os retornos antecipados são corretos, pois impedem que a função tente salvar um usuário inválido.

Já um **Premature Return** acontece quando o retorno interrompe a execução antes da hora.

Exemplo:

```javascript
function atualizarUsuario(usuario) {
  if (!usuario) return;

  return usuario;

  salvarUsuario(usuario);
}
```

Nesse caso, `salvarUsuario(usuario)` nunca será executado.

---

## 4. Resumo

| Termo                  | Uso correto                                       | Risco                                       |
| ---------------------- | ------------------------------------------------- | ------------------------------------------- |
| **Cláusula de Guarda** | Validar e interromper fluxos inválidos no início  | Usar retornos demais sem clareza            |
| **Early Return**       | Retornar cedo quando a condição já está resolvida | Espalhar retornos sem controle              |
| **Premature Return**   | Não é desejável; indica retorno antes da hora     | Pode impedir execução de regras importantes |

---

## 5. Boa prática

Uma boa função costuma seguir esta ordem:

1. Validar entradas com Cláusulas de Guarda;
2. Executar a regra principal;
3. Retornar o resultado final.

Exemplo:

```javascript
function calcularFrete(endereco, carrinho) {
  if (!endereco) return 0;
  if (!carrinho || carrinho.itens.length === 0) return 0;

  const pesoTotal = calcularPesoTotal(carrinho);
  const distancia = calcularDistancia(endereco);

  return pesoTotal * distancia * 0.05;
}
```

Nesse exemplo:

- As entradas inválidas são tratadas no início;
- O fluxo principal fica limpo;
- O retorno final acontece no momento correto.
