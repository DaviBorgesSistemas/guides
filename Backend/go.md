# Guia Completo de Fundamentos em Go

> Documentação baseada nos arquivos de estudo organizados por pasta. Cada seção corresponde a uma pasta do projeto.

---

## Índice

1. [Entendendo a Primeira Linha](#1-entendendo-a-primeira-linha)
2. [Declaração e Atribuição](#2-declaração-e-atribuição)
3. [Criação de Tipos](#3-criação-de-tipos)
4. [Importando fmt e Tipagem](#4-importando-fmt-e-tipagem)
5. [Percorrendo Arrays](#5-percorrendo-arrays)
6. [Slices](#6-slices)
7. [Maps](#7-maps)
8. [Funções](#8-funções)
9. [Funções Variádicas](#9-funções-variádicas)
10. [Closures](#10-closures)
11. [Iniciando com Structs](#11-iniciando-com-structs)
12. [Composição de Structs](#12-composição-de-structs)
13. [Métodos em Structs](#13-métodos-em-structs)
14. [Interfaces](#14-interfaces)
15. [Ponteiros](#15-ponteiros)
16. [Quando Usar Ponteiros](#16-quando-usar-ponteiros)
17. [Resumo Geral da Progressão](#resumo-geral-da-progressão)
18. [Próximos Passos Sugeridos](#próximos-passos-sugeridos)

---

## 1. Entendendo a Primeira Linha

**Pasta:** `1-Entendendo a primeira linha`

```go
package main

func main() {
    println("Hello, World!")
}
```

Esta é a estrutura mínima de qualquer programa Go executável. Cada elemento tem um papel obrigatório e específico.

---

### `package main`

Todo arquivo Go começa com uma declaração de pacote. O pacote define a qual módulo o arquivo pertence.

- O pacote `main` é especial: ele diz ao compilador Go que este arquivo deve gerar um **binário executável**.
- Qualquer outro nome de pacote (ex: `package utils`) indicaria uma biblioteca — não executável diretamente.
- Todos os arquivos dentro de uma mesma pasta devem pertencer ao mesmo pacote.

---

### `func main()`

É o **ponto de entrada** do programa. O runtime do Go procura e chama `main()` automaticamente ao executar o binário.

- Sem `func main()`, o programa não compila (no pacote `main`).
- Não recebe parâmetros e não retorna valores.
- Tudo o que o programa deve fazer começa aqui.

---

### `println("Hello, World!")`

`println` é uma **função embutida** (*builtin*) do Go — não precisa de `import`.

- Imprime o valor no terminal seguido de quebra de linha.
- É uma função de baixo nível, usada principalmente para debug simples.
- Para uso em produção, o pacote `fmt` (visto mais à frente) é o recomendado.

---

## 2. Declaração e Atribuição

**Pasta:** `2-Declaração e atribuição`

```go
package main

const a = "Hello World!"

var (
    b bool    = true
    c int     = 10
    d string  = "Davi"
    e float64 = 1.2
)

func main() {
    // var a string = "X"
    a := "X"
    println(a)
}

func x() {

}
```

---

### Constantes com `const`

```go
const a = "Hello World!"
```

- Constantes são valores **imutáveis**, definidos em tempo de compilação.
- O tipo é **inferido automaticamente** (no exemplo, `string`).
- Tentar reatribuir uma constante é um erro de compilação.
- São declaradas no escopo de pacote (fora de funções), mas podem ser declaradas dentro de funções também.

---

### Variáveis com `var`

```go
var (
    b bool    = true
    c int     = 10
    d string  = "Davi"
    e float64 = 1.2
)
```

- O bloco `var (...)` permite declarar múltiplas variáveis de forma organizada.
- A sintaxe é: `var nomeDaVariavel Tipo = valor`
- Variáveis declaradas no escopo de pacote (fora de funções) existem durante toda a execução do programa.

#### Tipos primitivos do Go

| Tipo | Descrição | Zero Value | Exemplo |
|---|---|---|---|
| `bool` | Booleano | `false` | `true`, `false` |
| `int` | Inteiro (tamanho depende da plataforma: 32 ou 64 bits) | `0` | `10`, `-3` |
| `int8` | Inteiro de 8 bits (-128 a 127) | `0` | `127` |
| `int16` | Inteiro de 16 bits | `0` | `32767` |
| `int32` | Inteiro de 32 bits | `0` | `2147483647` |
| `int64` | Inteiro de 64 bits | `0` | `9223372036854775807` |
| `uint` | Inteiro sem sinal | `0` | `42` |
| `float32` | Ponto flutuante 32 bits | `0` | `1.2` |
| `float64` | Ponto flutuante 64 bits (mais preciso) | `0` | `1.2345678` |
| `string` | Cadeia de caracteres UTF-8 | `""` | `"Davi"` |
| `byte` | Alias para `uint8` | `0` | `'A'` |
| `rune` | Alias para `int32` (representa um caractere Unicode) | `0` | `'ã'` |

> **Zero Value:** Em Go, toda variável declarada sem valor inicial recebe automaticamente o "zero value" do seu tipo. Não existe variável sem valor.

---

### Declaração curta com `:=`

```go
a := "X"
```

- Declara e inicializa uma variável ao mesmo tempo.
- O tipo é **inferido** pelo compilador a partir do valor atribuído.
- Só pode ser usada **dentro de funções**.
- Equivale a `var a string = "X"`, porém mais concisa.

---

### Sombreamento de variáveis (Shadowing)

```go
const a = "Hello World!"  // escopo de pacote

func main() {
    a := "X"      // escopo local — sombrea a constante acima
    println(a)    // imprime "X", não "Hello World!"
}
```

Quando uma variável local tem o mesmo nome de uma variável/constante de escopo externo, a variável mais interna **sombrea** (oculta) a externa dentro daquele bloco. O valor externo não é alterado.

---

### Comentários

```go
// var a string = "X"   ← comentário de linha
/* bloco comentado */   ← comentário de bloco
```

- `//` comenta o restante da linha.
- `/* ... */` comenta um bloco (pode abranger múltiplas linhas).
- Go usa comentários de linha (`//`) como convenção padrão.

---

### Declaração de funções

```go
func x() {

}
```

- Funções são declaradas com a palavra-chave `func`.
- Uma função pode existir sem parâmetros e sem retorno.
- **Go não compila** se uma variável for declarada e não utilizada — mas funções vazias são permitidas.

---

## 3. Criação de Tipos

**Pasta:** `3-Criação de tipos`

```go
package main

const a = "Hello World!"

type ID int

var (
    b bool    = true
    c int     = 10
    d string  = "Davi"
    e float64 = 1.2
    f ID      = 1
)

func main() {
    println(f)
}
```

---

### Tipos customizados com `type`

```go
type ID int
```

A palavra-chave `type` cria um **novo tipo nomeado** baseado em um tipo existente. A sintaxe é:

```
type NomeDoTipo TipoBase
```

`ID` e `int` têm a mesma representação em memória, mas o compilador os trata como tipos **distintos e incompatíveis** entre si.

---

### Por que criar tipos customizados?

**1. Semântica e legibilidade**

```go
// Sem tipo customizado — qual int é qual?
func criarUsuario(idade int, id int) { ... }

// Com tipo customizado — fica claro
type ID int
type Idade int
func criarUsuario(idade Idade, id ID) { ... }
```

**2. Segurança de tipos**

O compilador impede confusões acidentais:

```go
type ID int

var meuID ID = 1
var numero int = 5

meuID = numero  // ERRO de compilação: cannot use numero (type int) as type ID
```

**3. Base para métodos**

Tipos customizados podem ter métodos associados — algo não possível diretamente em tipos primitivos:

```go
type ID int

func (id ID) String() string {
    return fmt.Sprintf("ID-%d", id)
}
```

---

## 4. Importando fmt e Tipagem

**Pasta:** `4-Importando fmt e tipagem`

```go
package main

import "fmt"
```

---

### O sistema de imports do Go

Go usa `import` para incluir pacotes externos ou da biblioteca padrão:

```go
import "fmt"           // um único pacote
import (               // múltiplos pacotes
    "fmt"
    "math"
    "strings"
)
```

> **Regra rígida do Go:** Todo pacote importado **deve ser utilizado**. Se importar e não usar, o código **não compila**. Isso é uma decisão de design para evitar dependências desnecessárias.

---

### O pacote `fmt`

`fmt` (de *format*) é o pacote padrão do Go para entrada e saída formatada.

#### Funções principais

| Função | Comportamento |
|---|---|
| `fmt.Print(...)` | Imprime sem quebra de linha |
| `fmt.Println(...)` | Imprime com quebra de linha automática |
| `fmt.Printf(formato, ...)` | Imprime com formatação usando verbos |
| `fmt.Sprintf(formato, ...)` | Retorna uma string formatada (sem imprimir) |
| `fmt.Errorf(formato, ...)` | Cria um `error` formatado |
| `fmt.Scan(...)` | Lê entrada do terminal |

#### Verbos de formatação do `fmt.Printf`

| Verbo | Tipo | Exemplo de saída |
|---|---|---|
| `%v` | Qualquer tipo (formato padrão) | `42`, `true`, `[1 2 3]` |
| `%T` | Tipo da variável | `int`, `string`, `[]int` |
| `%d` | Inteiro decimal | `42` |
| `%b` | Inteiro em binário | `101010` |
| `%x` | Inteiro em hexadecimal | `2a` |
| `%f` | Float decimal | `3.140000` |
| `%.2f` | Float com 2 casas decimais | `3.14` |
| `%s` | String | `"Davi"` |
| `%q` | String com aspas | `"Davi"` |
| `%t` | Booleano | `true` |
| `%p` | Ponteiro (endereço) | `0xc000014080` |
| `\n` | Quebra de linha | — |
| `\t` | Tabulação | — |

---

## 5. Percorrendo Arrays

**Pasta:** `5-Percorrendo Arrays`

```go
package main

import "fmt"

func main() {
    var meuArray [3]int
    meuArray[0] = 1
    meuArray[1] = 2
    meuArray[2] = 3

    // fmt.Println(meuArray[len(meuArray)-1])
    for i, v := range meuArray {
        fmt.Printf("O valor do índice %d é %d\n", i, v)
    }
}
```

---

### Arrays

Um array é uma **coleção de tamanho fixo** de elementos do mesmo tipo.

```go
var meuArray [3]int   // array de 3 inteiros — todos inicializados com 0
```

- O tamanho (`3`) faz parte do **tipo** — `[3]int` e `[5]int` são tipos diferentes e incompatíveis.
- O tamanho deve ser conhecido em tempo de compilação.
- Os índices começam em `0` e vão até `tamanho - 1`.

#### Formas de declarar arrays

```go
var a [3]int                    // zero value: [0, 0, 0]
b := [3]int{1, 2, 3}           // literal com valores
c := [...]int{1, 2, 3}         // tamanho inferido pelo compilador (3)
d := [5]int{0: 10, 4: 50}      // índices específicos: [10, 0, 0, 0, 50]
```

#### Acesso por índice

```go
meuArray[0] = 1        // atribuição
valor := meuArray[1]   // leitura
```

Acessar um índice fora do intervalo causa **panic** em tempo de execução.

---

### `len()` — tamanho

```go
len(meuArray)              // retorna 3
meuArray[len(meuArray)-1]  // acessa o último elemento com segurança
```

`len` é uma função embutida que retorna o número de elementos de um array, slice, string, map ou channel.

---

### Loop `for` com `range`

`range` é usado para iterar sobre arrays, slices, strings, maps e channels.

```go
for i, v := range meuArray {
    fmt.Printf("O valor do índice %d é %d\n", i, v)
}
```

- `i` é o **índice** (começa em 0).
- `v` é uma **cópia** do valor naquele índice.
- Para ignorar o índice: `for _, v := range meuArray`.
- Para ignorar o valor: `for i := range meuArray`.

#### As três formas do `for` em Go

Go tem apenas a palavra-chave `for` — ela substitui `while` e outros loops de outras linguagens:

```go
// 1. Loop clássico (equivalente ao for do C)
for i := 0; i < 3; i++ {
    fmt.Println(i)
}

// 2. Loop while (apenas condição)
i := 0
for i < 3 {
    fmt.Println(i)
    i++
}

// 3. Loop infinito
for {
    // use break para sair
}
```

---

## 6. Slices

**Pasta:** `6-Slices`

```go
package main

import "fmt"

func main() {
    s := []int{10, 20, 30, 40, 50, 60, 70, 80, 90, 100}
    fmt.Println("len=%d cap=%d slice=%v\n", len(s), cap(s), s)

    fmt.Println("len=%d cap=%d slice=%v\n", len(s[:0]), cap(s[:0]), s[:0])
    fmt.Println("len=%d cap=%d slice=%v\n", len(s[:4]), cap(s[:4]), s[:4])
    fmt.Println("len=%d cap=%d slice=%v\n", len(s[2:]), cap(s[2:]), s[2:])

    s = append(s, 110)
    fmt.Println("len=%d cap=%d slice=%v\n", len(s), cap(s), s)
}
```

---

### O que é um Slice?

Um slice é uma **visão dinâmica** sobre um array subjacente. É a estrutura de lista mais usada no Go.

| | Array | Slice |
|---|---|---|
| Tamanho | Fixo, parte do tipo | Dinâmico, pode crescer |
| Declaração | `[3]int` | `[]int` |
| Redimensionável | Não | Sim (com `append`) |
| Passagem para funções | Copia o array inteiro | Passa referência (leve) |

---

### Criando slices

```go
// 1. Literal de slice
s := []int{10, 20, 30, 40, 50}

// 2. Com make (tamanho e capacidade)
s := make([]int, 3)        // len=3, cap=3, valores = [0 0 0]
s := make([]int, 3, 10)    // len=3, cap=10

// 3. Fatiando um array ou slice existente
arr := [5]int{1, 2, 3, 4, 5}
s := arr[1:4]              // slice referenciando arr: [2 3 4]
```

---

### `len` e `cap`

```go
s := []int{10, 20, 30, 40, 50, 60, 70, 80, 90, 100}
len(s)  // 10 — quantos elementos existem no slice
cap(s)  // 10 — quantos elementos cabem no array subjacente
```

- **`len`**: número de elementos **visíveis** no slice.
- **`cap`**: capacidade total do array subjacente a partir do início do slice.

Quando um slice cresce além da capacidade, o Go **aloca um novo array** (geralmente dobrando a capacidade) e copia os elementos.

---

### Fatiamento (Slicing)

A sintaxe `s[inicio:fim]` cria um novo slice que **compartilha a memória** do original:

```go
s := []int{10, 20, 30, 40, 50, 60, 70, 80, 90, 100}

s[:0]   // []                              — vazio, mas cap=10
s[:4]   // [10 20 30 40]                   — primeiros 4 elementos
s[2:]   // [30 40 50 60 70 80 90 100]      — do índice 2 até o fim
s[2:5]  // [30 40 50]                      — índices 2, 3 e 4
```

> **Regra:** `s[inicio:fim]` — `inicio` é **inclusivo**, `fim` é **exclusivo**.

#### Impacto na capacidade após fatiamento

```go
s := []int{10, 20, 30, 40, 50, 60, 70, 80, 90, 100}
// len=10, cap=10

sub := s[2:]
// len=8, cap=8  (capacidade começa no índice 2 do original)

sub2 := s[:4]
// len=4, cap=10 (capacidade mantém o restante do array original)
```

---

### `append` — adicionando elementos

```go
s = append(s, 110)           // adiciona um elemento
s = append(s, 110, 120, 130) // adiciona múltiplos
s = append(s, outraSlice...) // expande outro slice (operador ...)
```

- `append` sempre retorna um novo slice — **é necessário reatribuir** (`s = append(s, ...)`).
- Se `len < cap`, o elemento é adicionado no array existente.
- Se `len == cap`, um **novo array maior** é alocado (geralmente `cap * 2`), os dados são copiados, e o novo slice aponta para ele.

#### Exemplo da progressão de capacidade

```go
s := []int{10, 20, 30, 40, 50, 60, 70, 80, 90, 100}
// len=10, cap=10

s = append(s, 110)
// len=11, cap=20  ← Go dobrou a capacidade ao reallocar
```

---

### Cuidado: slices compartilham memória

```go
original := []int{1, 2, 3, 4, 5}
sub := original[1:3]   // [2 3] — aponta para o mesmo array

sub[0] = 99
fmt.Println(original)  // [1 99 3 4 5] ← original foi modificado!
```

Para evitar isso, use `copy`:

```go
dest := make([]int, len(sub))
copy(dest, sub)   // copia os valores — memória independente
```

---

## 7. Maps

**Pasta:** `7-Maps`

```go
package main

import "fmt"

func main() {
    salarios := map[string]int{
        "João":  1000,
        "Maria": 2000,
        "Pedro": 1500,
    }
    fmt.Println(salarios["João"])
    delete(salarios, "João")
    salarios["Ana"] = 5000
    fmt.Println(salarios["Ana"])

    for nome, salario := range salarios {
        fmt.Printf("O salário de %s é %d\n", nome, salario)
    }

    for _, salario := range salarios {
        fmt.Printf("O salário é %d\n", salario)
    }
}
```

---

### O que é um Map?

Um map é uma **coleção chave-valor** — também chamado de dicionário, hash map ou tabela hash em outras linguagens. Cada chave é única e mapeia para um valor.

A sintaxe do tipo é: `map[TipoChave]TipoValor`

```go
map[string]int      // chave string, valor inteiro
map[string]string   // chave string, valor string
map[int]bool        // chave inteiro, valor booleano
```

---

### Criando Maps

```go
// 1. Literal — com valores iniciais
salarios := map[string]int{
    "João":  1000,
    "Maria": 2000,
}

// 2. Com make — vazio, pronto para uso
sal := make(map[string]int)

// 3. Literal vazio
sal1 := map[string]int{}
```

> Maps criados com `var m map[string]int` resultam em um map `nil`. Tentar escrever em um map `nil` causa **panic**. Use sempre `make` ou literal para inicializar.

---

### Leitura e escrita

```go
// Leitura
fmt.Println(salarios["João"])   // 1000

// Escrita (adiciona ou sobrescreve)
salarios["Ana"] = 5000
```

#### Verificando se uma chave existe

Ao ler uma chave inexistente, o Go retorna o **zero value** do tipo do valor — sem erro nem panic:

```go
v := salarios["Chave Inexistente"]   // retorna 0 (zero value de int)
```

Para distinguir "chave não existe" de "chave existe com valor zero", use a forma de dois retornos:

```go
v, ok := salarios["João"]
if ok {
    fmt.Println("Existe:", v)
} else {
    fmt.Println("Chave não encontrada")
}
```

- `v` — o valor (ou zero value se não existir).
- `ok` — `true` se a chave existe, `false` caso contrário.

---

### `delete` — removendo entradas

```go
delete(salarios, "João")
```

- Remove a chave `"João"` e seu valor do map.
- Se a chave não existir, `delete` não faz nada (sem erro).

---

### Iterando com `for range`

```go
// Iterando chave e valor
for nome, salario := range salarios {
    fmt.Printf("O salário de %s é %d\n", nome, salario)
}

// Ignorando a chave com _
for _, salario := range salarios {
    fmt.Printf("O salário é %d\n", salario)
}
```

> **Ordem não garantida:** Maps em Go não têm ordem de iteração definida. A cada execução do `range`, a ordem pode ser diferente. Se precisar de ordem, ordene as chaves em um slice antes de iterar.

---

### Características importantes

| Característica | Detalhe |
|---|---|
| Chaves únicas | Não podem existir duas entradas com a mesma chave |
| Tipos de chave | Qualquer tipo **comparável**: `string`, `int`, `bool`, structs simples. **Não** pode ser slice, map ou função |
| Zero value | `nil` — não pode ser escrito sem inicialização |
| Tamanho dinâmico | Cresce automaticamente conforme entradas são adicionadas |
| Thread-safe | **Não** — acessos concorrentes requerem sincronização (`sync.RWMutex` ou `sync.Map`) |

---

## 8. Funções

**Pasta:** `8-Funcoes`

```go
package main

import (
    "errors"
    "fmt"
)

func main() {
    valor, err := sum(50, 10)
    if err != nil {
        fmt.Println("Erro:", err)
    }
    fmt.Println(valor)
}

// func sum(a int, b int) int {
// 	return a + b
// }

func sum(a int, b int) (int, error) {
    if a+b >= 50 {
        return 0, errors.New("A soma é maior que 50")
    }
    return a + b, nil
}
```

---

### Anatomia de uma função

```
func nomeDaFuncao(parametro1 Tipo1, parametro2 Tipo2) TipoRetorno {
    // corpo
    return valor
}
```

```go
// Versão simples — um retorno
func sum(a int, b int) int {
    return a + b
}

// Versão com múltiplos retornos
func sum(a int, b int) (int, error) {
    return a + b, nil
}
```

---

### Múltiplos retornos

Go permite que uma função retorne **mais de um valor** — recurso central da linguagem, especialmente para tratamento de erros:

```go
func sum(a int, b int) (int, error) {
    if a+b >= 50 {
        return 0, errors.New("A soma é maior que 50")
    }
    return a + b, nil
}
```

- O tipo de retorno com múltiplos valores usa parênteses: `(int, error)`.
- Cada `return` deve fornecer exatamente o número de valores declarado.
- Por convenção, o último retorno é o `error` quando a função pode falhar.

---

### O padrão de erros em Go

Go **não tem exceções**. O tratamento de erros é feito retornando um valor do tipo `error` junto com o resultado:

```go
valor, err := sum(50, 10)
if err != nil {
    fmt.Println("Erro:", err)
}
fmt.Println(valor)
```

- `err != nil` — a convenção para verificar se houve erro (`nil` significa "sem erro").
- O chamador é responsável por verificar e tratar o erro — o Go força isso explicitamente.
- Ignorar o erro é uma decisão consciente (usar `_`), não algo que acontece por acidente.

```go
valor, _ := sum(10, 5)   // ignora o erro explicitamente
```

---

### O pacote `errors`

```go
import "errors"

errors.New("A soma é maior que 50")
```

- `errors.New` cria um novo valor de `error` com a mensagem fornecida.
- Alternativa: `fmt.Errorf("valor %d inválido", x)` — cria um erro com formatação.

---

### `nil` em Go

`nil` é o zero value para ponteiros, slices, maps, channels, funções e **interfaces** (incluindo `error`):

```go
return a + b, nil    // nil = sem erro
```

Quando `err == nil`, a função completou com sucesso. Quando `err != nil`, algo deu errado e o primeiro retorno geralmente não deve ser usado.

---

### Outras formas de funções em Go

#### Parâmetros do mesmo tipo abreviados

```go
func sum(a, b int) (int, error) { ... }   // a e b são ambos int
```

#### Retornos nomeados

```go
func sum(a, b int) (resultado int, err error) {
    resultado = a + b
    return   // return "nu" — retorna resultado e err
}
```

#### Funções como valores (first-class functions)

```go
dobrar := func(x int) int {
    return x * 2
}
fmt.Println(dobrar(5))   // 10
```

#### Funções variádicas

```go
func soma(nums ...int) int {
    total := 0
    for _, n := range nums {
        total += n
    }
    return total
}
soma(1, 2, 3, 4, 5)   // 15
```

---

## 9. Funções Variádicas

**Pasta:** `9-Funcoes variadicas`

```go
package main

import "fmt"

func main() {
    fmt.Println(sum(1, 2, 3, 4, 5, 6, 7, 8, 9, 10))
}

func sum(numeros ...int) int {
    total := 0
    for _, numero := range numeros {
        total += numero
    }
    return total
}
```

---

### O que é uma função variádica?

Uma função variádica aceita um **número indefinido de argumentos** do mesmo tipo. O operador `...` antes do tipo transforma os argumentos em um slice dentro da função.

```go
func sum(numeros ...int) int { ... }
```

- `numeros` dentro da função é tratado como `[]int` — um slice normal.
- Pode ser chamada com zero ou quantos argumentos quiser.

```go
sum()                        // numeros = []
sum(1)                       // numeros = [1]
sum(1, 2, 3, 4, 5, 6, 7, 8, 9, 10)  // numeros = [1..10]
```

---

### Iterando sobre os argumentos

Como `numeros` é um slice, usa-se `for range` normalmente:

```go
func sum(numeros ...int) int {
    total := 0
    for _, numero := range numeros {
        total += numero
    }
    return total
}
```

---

### Passando um slice existente para uma função variádica

Use o operador `...` na chamada para "expandir" um slice como argumentos:

```go
nums := []int{1, 2, 3, 4, 5}
sum(nums...)   // equivale a sum(1, 2, 3, 4, 5)
```

---

### Regras importantes

- O parâmetro variádico deve ser sempre o **último** da lista.
- Só pode haver **um** parâmetro variádico por função.

```go
// Correto
func exemplo(prefixo string, numeros ...int) { ... }

// Inválido — variádico não é o último
func exemplo(numeros ...int, sufixo string) { ... }  // erro de compilação
```

---

## 10. Closures

**Pasta:** `10-Closures`

```go
package main

import "fmt"

func main() {
    total := func() int {
        return sum(1, 2, 3, 4, 5, 6, 7, 8, 9, 10) * 2
    }()

    fmt.Println(total)
}

func sum(numeros ...int) int {
    total := 0
    for _, numero := range numeros {
        total += numero
    }
    return total
}
```

---

### O que é uma Closure?

Uma closure é uma **função anônima** (sem nome) que pode ser atribuída a variáveis, passada como argumento ou **executada imediatamente**. Ela "fecha sobre" (captura) as variáveis do escopo onde foi criada.

---

### Função anônima atribuída a uma variável

```go
dobrar := func(x int) int {
    return x * 2
}

fmt.Println(dobrar(5))   // 10
```

A variável `dobrar` contém a função e pode ser chamada como qualquer outra.

---

### IIFE — Immediately Invoked Function Expression

No código do exemplo, a função anônima é **definida e chamada ao mesmo tempo**:

```go
total := func() int {
    return sum(1, 2, 3, 4, 5, 6, 7, 8, 9, 10) * 2
}()   // ← os () no final executam a função imediatamente
```

- Define a função anônima.
- O `()` final a invoca na hora.
- O resultado é atribuído diretamente a `total`.

Útil para inicializar variáveis com lógica mais complexa em um bloco isolado.

---

### Captura de variáveis do escopo externo

O poder real de closures está em capturar e manter o estado de variáveis do escopo onde foram criadas:

```go
func contador() func() int {
    count := 0
    return func() int {
        count++      // captura e modifica count do escopo externo
        return count
    }
}

c := contador()
fmt.Println(c())   // 1
fmt.Println(c())   // 2
fmt.Println(c())   // 3
```

- `count` não é destruída quando `contador()` retorna — a closure a mantém viva.
- Cada chamada a `c()` incrementa e retorna o mesmo `count`.
- Criar dois contadores com `c1 := contador(); c2 := contador()` resulta em estados **independentes**.

---

### Closures como parâmetros (funções de ordem superior)

```go
func aplicar(nums []int, fn func(int) int) []int {
    resultado := make([]int, len(nums))
    for i, v := range nums {
        resultado[i] = fn(v)
    }
    return resultado
}

dobrados := aplicar([]int{1, 2, 3}, func(x int) int {
    return x * 2
})
fmt.Println(dobrados)   // [2 4 6]
```

---

### Cuidado: captura por referência em loops

```go
// Problema comum
funcs := make([]func(), 3)
for i := 0; i < 3; i++ {
    funcs[i] = func() { fmt.Println(i) }
}
funcs[0]()   // imprime 3, não 0!
funcs[1]()   // imprime 3, não 1!

// Solução: criar uma cópia local do i
for i := 0; i < 3; i++ {
    i := i   // nova variável por iteração
    funcs[i] = func() { fmt.Println(i) }
}
```

Todas as closures do loop compartilham a **mesma variável** `i`, que ao final do loop vale `3`. A solução é criar uma cópia local a cada iteração.

---

## 11. Iniciando com Structs

**Pasta:** `11-Iniciando com Structs`

```go
package main

import "fmt"

type Cliente struct {
    Nome  string
    Idade int
    Ativo bool
}

func main() {
    davi := Cliente{
        Nome:  "Davi",
        Idade: 37,
        Ativo: true,
    }

    davi.Ativo = false

    fmt.Printf("Nome: %s, Idade: %d, Ativo: %t", davi.Nome, davi.Idade, davi.Ativo)
}
```

---

### O que é uma Struct?

Uma struct é um **tipo composto** que agrupa campos de tipos diferentes sob um único nome. É a forma principal de modelar dados e entidades em Go — equivale a classes de outras linguagens, mas sem herança.

```go
type Cliente struct {
    Nome  string
    Idade int
    Ativo bool
}
```

- `type` define um novo tipo.
- `Cliente` é o nome do tipo.
- Cada linha dentro das chaves é um **campo** com nome e tipo.

---

### Criando uma instância (struct literal)

```go
davi := Cliente{
    Nome:  "Davi",
    Idade: 37,
    Ativo: true,
}
```

- A sintaxe `Campo: valor` é chamada de **struct literal com campos nomeados** — preferida pois é clara e resistente a mudanças na ordem dos campos.
- Campos não especificados recebem o **zero value** do seu tipo (`""`, `0`, `false`).

Também é possível criar sem nomear os campos (menos recomendado):

```go
davi := Cliente{"Davi", 37, true}   // depende da ordem dos campos
```

---

### Acessando e modificando campos

```go
fmt.Println(davi.Nome)    // leitura — "Davi"
davi.Ativo = false        // modificação
```

O operador `.` acessa qualquer campo da struct.

---

### Zero value de uma struct

Declarar uma struct sem inicializar é válido — todos os campos recebem seus zero values:

```go
var c Cliente
// c.Nome  == ""
// c.Idade == 0
// c.Ativo == false
```

---

### Structs são tipos por valor

Em Go, structs são passadas **por cópia** para funções e atribuições:

```go
a := Cliente{Nome: "Ana", Idade: 25, Ativo: true}
b := a          // b é uma cópia independente de a
b.Nome = "Bob"
fmt.Println(a.Nome)   // "Ana" — a não foi afetada
```

Para modificar a struct original dentro de uma função, use ponteiro (`*Cliente`).

---

### Comparação entre structs

Structs podem ser comparadas com `==` e `!=` se todos os seus campos forem comparáveis:

```go
c1 := Cliente{Nome: "Ana", Idade: 25, Ativo: true}
c2 := Cliente{Nome: "Ana", Idade: 25, Ativo: true}
fmt.Println(c1 == c2)   // true
```

---

## 12. Composição de Structs

**Pasta:** `12-Composição de Structs`

```go
package main

import "fmt"

type Endereco struct {
    Logradouro string
    Numero     int
    Cidade     string
    Estado     string
}

type Cliente struct {
    Nome  string
    Idade int
    Ativo bool
    Endereco
}

func main() {
    davi := Cliente{
        Nome:  "Davi",
        Idade: 37,
        Ativo: true,
    }

    davi.Ativo = false
    davi.Endereco.Cidade = "São Paulo"

    fmt.Printf("Nome: %s, Idade: %d, Ativo: %t", davi.Nome, davi.Idade, davi.Ativo)
}
```

---

### Embedding — composição por incorporação

Go não tem herança, mas tem **embedding** (incorporação): incluir uma struct dentro de outra sem dar um nome ao campo.

```go
type Cliente struct {
    Nome  string
    Idade int
    Ativo bool
    Endereco        // ← embedding: sem nome de campo, só o tipo
}
```

`Endereco` é incorporado em `Cliente`. Isso significa que `Cliente` passa a ter todos os campos de `Endereco` como se fossem seus.

---

### Acesso aos campos incorporados

Há duas formas de acessar os campos da struct incorporada:

```go
// Acesso explícito — pelo nome do tipo incorporado
davi.Endereco.Cidade = "São Paulo"

// Acesso promovido — campo acessado diretamente (sem o nome intermediário)
davi.Cidade = "São Paulo"   // equivalente ao acesso acima
```

Os campos de `Endereco` são **promovidos** ao nível de `Cliente`, permitindo acesso direto. Ambas as formas são válidas.

---

### Composição vs. Herança

| | Herança (outras linguagens) | Composição em Go |
|---|---|---|
| Mecanismo | `extends`, `inherits` | embedding de struct |
| Relação | "é um" | "tem um" |
| Acoplamento | Alto | Baixo |
| Múltiplo | Raramente suportado | Múltiplos embeddings possíveis |

```go
// Múltiplos embeddings
type Funcionario struct {
    Cliente
    Endereco
    Cargo string
}
```

---

### Inicializando structs com embedding

```go
davi := Cliente{
    Nome:  "Davi",
    Idade: 37,
    Ativo: true,
    Endereco: Endereco{        // ← inicializa o campo incorporado pelo tipo
        Logradouro: "Rua das Flores",
        Numero:     42,
        Cidade:     "São Paulo",
        Estado:     "SP",
    },
}
```

---

### Conflito de nomes em embedding

Se a struct externa e a incorporada tiverem campos de mesmo nome, o campo da **struct externa tem prioridade**:

```go
type A struct{ Nome string }
type B struct {
    Nome string   // mesmo nome que A.Nome
    A
}

b := B{}
b.Nome    // acessa B.Nome
b.A.Nome  // acessa A.Nome explicitamente
```

---

## 13. Métodos em Structs

**Pasta:** `13-Metodo em Structs`

```go
package main

import "fmt"

type Endereco struct {
    Logradouro string
    Numero     int
    Cidade     string
    Estado     string
}

type Cliente struct {
    Nome  string
    Idade int
    Ativo bool
    Endereco
}

func (c Cliente) Desativar() {
    c.Ativo = false
    fmt.Printf("Cliente %s foi desativado", c.Nome)
}

func main() {
    davi := Cliente{
        Nome:  "Davi",
        Idade: 37,
        Ativo: true,
    }

    davi.Desativar()
}
```

---

### O que é um Método?

Um método é uma **função associada a um tipo**. A diferença para uma função comum é o **receiver** — um parâmetro especial que aparece entre `func` e o nome do método.

```go
func (c Cliente) Desativar() {
    // c é o receiver — uma cópia de Cliente
}
```

Sintaxe geral:

```
func (nomeReceiver TipoReceiver) NomeMetodo(params) retorno {
    // corpo
}
```

---

### Chamando um método

```go
davi.Desativar()
```

O Go passa `davi` automaticamente como o receiver `c` dentro do método. É equivalente a chamar uma função passando a struct como argumento — mas com sintaxe orientada a objetos.

---

### Receiver por valor vs. receiver por ponteiro

O código usa **receiver por valor** (`c Cliente`). Isso significa que `c` é uma **cópia** da struct — modificações dentro do método **não afetam** o original:

```go
func (c Cliente) Desativar() {
    c.Ativo = false   // modifica apenas a cópia local!
    fmt.Printf("Cliente %s foi desativado", c.Nome)
}

davi.Desativar()
fmt.Println(davi.Ativo)   // ainda true — o original não foi alterado
```

Para modificar a struct original, use **receiver por ponteiro** (`*Cliente`):

```go
func (c *Cliente) Desativar() {
    c.Ativo = false   // modifica o original
    fmt.Printf("Cliente %s foi desativado", c.Nome)
}

davi.Desativar()
fmt.Println(davi.Ativo)   // false — o original foi alterado
```

---

### Quando usar cada tipo de receiver

| Situação | Receiver |
|---|---|
| Apenas leitura, struct pequena | Por valor `(c Cliente)` |
| Precisa modificar a struct | Por ponteiro `(c *Cliente)` |
| Struct grande (evitar cópia cara) | Por ponteiro `(c *Cliente)` |
| Consistência — outros métodos já usam ponteiro | Por ponteiro `(c *Cliente)` |

> **Convenção:** se qualquer método do tipo usa ponteiro, todos devem usar ponteiro.

---

### Métodos em tipos customizados (não só structs)

Qualquer tipo definido no mesmo pacote pode ter métodos — não apenas structs:

```go
type Celsius float64

func (c Celsius) ParaFahrenheit() float64 {
    return float64(c)*9/5 + 32
}

temp := Celsius(100)
fmt.Println(temp.ParaFahrenheit())   // 212
```

---

### Métodos herdados por embedding

Como `Cliente` incorpora `Endereco`, os métodos de `Endereco` também ficam disponíveis em `Cliente`:

```go
func (e Endereco) EnderecoCompleto() string {
    return fmt.Sprintf("%s, %d - %s/%s", e.Logradouro, e.Numero, e.Cidade, e.Estado)
}

davi.EnderecoCompleto()          // funciona via promoção
davi.Endereco.EnderecoCompleto() // equivalente explícito
```

---

## 14. Interfaces

**Pasta:** `14-Interfaces`

```go
package main

import "fmt"

type Pessoa interface {
    Desativar()
}

type Empresa struct {
    Nome string
}

func (e Empresa) Desativar() {}

type Cliente struct {
    Nome  string
    Idade int
    Ativo bool
    Endereco
}

func (c Cliente) Desativar() {
    c.Ativo = false
    fmt.Printf("Cliente %s foi desativado", c.Nome)
}

func Desativacao(pessoa Pessoa) {
    pessoa.Desativar()
}

func main() {
    davi := Cliente{Nome: "Davi", Idade: 37, Ativo: true}
    minhaEmpresa := Empresa{}
    Desativacao(minhaEmpresa)
}
```

---

### O que é uma Interface?

Uma interface define um **contrato de comportamento** — ela descreve quais métodos um tipo deve ter, sem se importar com como são implementados.

```go
type Pessoa interface {
    Desativar()
}
```

Qualquer tipo que possua o método `Desativar()` satisfaz automaticamente a interface `Pessoa` — sem declarar explicitamente que a implementa.

---

### Implementação implícita

Esta é uma das características mais importantes do Go: **não existe `implements`**.

```go
// Cliente implementa Pessoa? Sim — tem o método Desativar()
func (c Cliente) Desativar() { ... }

// Empresa implementa Pessoa? Sim — também tem Desativar()
func (e Empresa) Desativar() {}
```

O compilador verifica automaticamente se o tipo satisfaz a interface. Se tiver todos os métodos exigidos, ele implementa — sem nenhuma declaração explícita.

---

### Usando a interface como parâmetro

O poder das interfaces está em escrever funções que aceitam **qualquer tipo** que satisfaça o contrato:

```go
func Desativacao(pessoa Pessoa) {
    pessoa.Desativar()   // não sabe se é Cliente ou Empresa — não importa
}
```

- `Cliente` e `Empresa` são tipos completamente diferentes.
- Ambos satisfazem `Pessoa` pois têm `Desativar()`.
- A função `Desativacao` aceita qualquer um dos dois — e qualquer outro tipo futuro que implemente o método.

```go
Desativacao(minhaEmpresa)   // funciona
Desativacao(davi)           // também funciona
```

---

### Interface com múltiplos métodos

Uma interface pode exigir vários métodos — o tipo precisa ter **todos** para satisfazê-la:

```go
type Animal interface {
    Falar() string
    Mover()
}

type Cachorro struct{}

func (c Cachorro) Falar() string { return "Au!" }
func (c Cachorro) Mover()        { fmt.Println("Correu") }

// Cachorro satisfaz Animal — tem os dois métodos
```

---

### Interface vazia — `interface{}`  ou `any`

A interface sem métodos é satisfeita por **qualquer tipo**:

```go
func imprimir(v interface{}) {
    fmt.Println(v)
}

imprimir(42)
imprimir("texto")
imprimir(true)
imprimir(Cliente{})
```

A partir do Go 1.18, `any` é um alias oficial para `interface{}`:

```go
func imprimir(v any) { fmt.Println(v) }
```

---

### Type assertion — recuperando o tipo concreto

Quando você tem um valor de interface e precisa acessar o tipo real por baixo:

```go
func Desativacao(pessoa Pessoa) {
    if c, ok := pessoa.(Cliente); ok {
        fmt.Println("É um cliente:", c.Nome)
    }
}
```

- `pessoa.(Cliente)` tenta converter para `Cliente`.
- `ok` é `true` se a conversão foi bem-sucedida, `false` caso contrário.
- Sem o `ok`, uma conversão falha causa **panic**.

---

### Type switch — verificando múltiplos tipos

```go
func identificar(pessoa Pessoa) {
    switch v := pessoa.(type) {
    case Cliente:
        fmt.Println("Cliente:", v.Nome)
    case Empresa:
        fmt.Println("Empresa:", v.Nome)
    default:
        fmt.Println("Tipo desconhecido")
    }
}
```

---

### Interfaces da biblioteca padrão do Go

Go tem interfaces amplamente usadas que qualquer tipo pode implementar:

| Interface | Pacote | Método exigido | Uso |
|---|---|---|---|
| `fmt.Stringer` | `fmt` | `String() string` | Controla como o tipo é impresso com `%v` |
| `error` | builtin | `Error() string` | Representa erros |
| `io.Reader` | `io` | `Read(p []byte) (n int, err error)` | Leitura de dados |
| `io.Writer` | `io` | `Write(p []byte) (n int, err error)` | Escrita de dados |
| `sort.Interface` | `sort` | `Len`, `Less`, `Swap` | Ordenação customizada |

Exemplo com `fmt.Stringer`:

```go
func (c Cliente) String() string {
    return fmt.Sprintf("Cliente{%s, %d anos}", c.Nome, c.Idade)
}

fmt.Println(davi)   // imprime: Cliente{Davi, 37 anos}
```

---

### Composição de interfaces

Assim como structs podem ser compostas, interfaces também:

```go
type Ativavel interface {
    Ativar()
}

type Desativavel interface {
    Desativar()
}

type Gerenciavel interface {
    Ativavel
    Desativavel
}
```

Um tipo que implemente `Gerenciavel` precisa ter os dois métodos: `Ativar()` e `Desativar()`.

---

## 15. Ponteiros

**Pasta:** `15-Ponteiros`

```go
package main

func main() {
	a := 10
	var ponteiro *int = &a
	*ponteiro = 20
	println(a)
	b := &a
	*b = 30
	println(a)
}
```

---

### O que é um Ponteiro?

Um ponteiro é uma variável que armazena o **endereço de memória** de outra variável — em vez de armazenar o valor diretamente, ele aponta para onde o valor está guardado.

```
a := 10
      ┌────────────┐
      │  a = 10    │  ← endereço: 0xc000014080
      └────────────┘
            ↑
      ponteiro = 0xc000014080
```

---

### Os dois operadores de ponteiro

| Operador | Nome | Significado |
|---|---|---|
| `&variavel` | "address of" | Retorna o endereço de memória da variável |
| `*ponteiro` | "dereference" | Acessa (ou modifica) o valor no endereço apontado |

---

### Declarando e usando um ponteiro

```go
a := 10
var ponteiro *int = &a   // ponteiro do tipo *int aponta para a
```

- `*int` é o **tipo ponteiro para int** — lê-se "ponteiro para int".
- `&a` obtém o endereço de memória onde `a` está armazenada.
- `ponteiro` agora contém esse endereço.

```go
*ponteiro = 20   // desreferencia: modifica o valor no endereço apontado
println(a)       // imprime 20 — a foi modificada indiretamente
```

`*ponteiro = 20` não altera o ponteiro em si — ele continua apontando para o mesmo lugar. O que muda é o **valor armazenado naquele endereço**.

---

### Forma curta com `:=`

```go
b := &a   // b é inferido como *int automaticamente
*b = 30
println(a)   // imprime 30
```

`b` e `ponteiro` fazem a mesma coisa — ambos apontam para `a`. Qualquer modificação via `*b` ou `*ponteiro` afeta o mesmo `a`.

---

### Ponteiros e zero value

O zero value de qualquer ponteiro é `nil` — um ponteiro que não aponta para nada:

```go
var p *int   // p == nil
*p = 10      // PANIC: nil pointer dereference
```

Sempre inicialize um ponteiro antes de desreferenciá-lo.

---

### Visualizando endereços

```go
a := 10
fmt.Printf("valor de a: %d\n", a)
fmt.Printf("endereço de a: %p\n", &a)
fmt.Printf("valor do ponteiro: %p\n", &a)
fmt.Printf("valor apontado: %d\n", *(&a))
```

---

## 16. Quando Usar Ponteiros

**Pasta:** `16-Quando usar ponteiros`

```go
package main

func soma(a, b *int) int {
	*a = 50
	return *a + *b
}

func main() {
	minhaVar1 := 10
	minhaVar2 := 20
	soma(&minhaVar1, &minhaVar2)
	println(minhaVar1)
}
```

---

### O problema que ponteiros resolvem em funções

Em Go, todos os argumentos são passados **por cópia**. Sem ponteiros, uma função trabalha com uma cópia local — o original nunca é alterado:

```go
func dobrar(x int) {
    x = x * 2   // modifica apenas a cópia local
}

n := 5
dobrar(n)
println(n)   // ainda 5 — o original não mudou
```

Com ponteiros, a função recebe o **endereço** da variável original e pode modificá-la diretamente:

```go
func dobrar(x *int) {
    *x = *x * 2   // modifica o valor no endereço original
}

n := 5
dobrar(&n)
println(n)   // 10 — o original foi modificado
```

---

### Analisando o código do exemplo

```go
func soma(a, b *int) int {
    *a = 50           // modifica minhaVar1 no endereço original
    return *a + *b    // lê os valores nos endereços apontados
}

func main() {
    minhaVar1 := 10
    minhaVar2 := 20
    soma(&minhaVar1, &minhaVar2)
    println(minhaVar1)   // imprime 50 — foi modificada pela função
}
```

- `&minhaVar1` passa o endereço de `minhaVar1` para o parâmetro `a`.
- Dentro de `soma`, `*a = 50` escreve `50` diretamente na memória de `minhaVar1`.
- Após o retorno da função, `minhaVar1` vale `50`.

---

### Quando usar ponteiros

**1. Modificar o argumento original**

```go
func zerar(n *int) {
    *n = 0
}

x := 42
zerar(&x)
println(x)   // 0
```

**2. Evitar cópias de structs grandes**

Passar uma struct grande por valor copia todos os seus campos a cada chamada. Um ponteiro passa apenas o endereço (8 bytes em arquiteturas 64-bit):

```go
type Relatorio struct {
    Dados [10000]int
    // ... muitos campos
}

// Ineficiente — copia todos os dados
func processar(r Relatorio) { ... }

// Eficiente — passa apenas o endereço
func processar(r *Relatorio) { ... }
```

**3. Receiver de método que precisa modificar a struct**

Como visto em [Métodos em Structs](#13-métodos-em-structs):

```go
func (c *Cliente) Desativar() {
    c.Ativo = false   // modifica o original
}
```

---

### Quando NÃO usar ponteiros

| Situação | Motivo |
|---|---|
| Tipos primitivos pequenos (`int`, `bool`, `float64`) | A cópia é barata; ponteiro adiciona complexidade sem ganho |
| Structs pequenas que não precisam ser modificadas | Valor é mais simples e seguro |
| Slices e maps | Já são internamente referências — passá-los não copia os dados |

> **Slices e maps já são ponteiros "disfarçados"**: ao passar um `[]int` ou `map[string]int` para uma função, você já está passando uma referência ao dado subjacente. Não é necessário usar `*[]int` ou `*map[string]int`.

---

### Resumo: valor vs. ponteiro

| | Por valor | Por ponteiro |
|---|---|---|
| O que é passado | Cópia do dado | Endereço do dado |
| Modificação no original | Não | Sim |
| Custo de cópia | Proporcional ao tamanho | Fixo (8 bytes) |
| Risco de `nil` | Não | Sim — verificar antes de usar |
| Quando usar | Tipos pequenos, leitura | Mutação, structs grandes |

---

## Resumo Geral da Progressão

| Pasta | Conceito Central | O que aprender |
|---|---|---|
| `1-Entendendo a primeira linha` | Estrutura mínima | `package main`, `func main()`, `println` |
| `2-Declaração e atribuição` | Variáveis e constantes | `const`, `var`, tipos primitivos, `:=`, shadowing, comentários |
| `3-Criação de tipos` | Tipos customizados | `type NomeDoTipo TipoBase`, segurança de tipos, semântica |
| `4-Importando fmt e tipagem` | Pacotes e formatação | `import`, `fmt.Printf`, verbos de formatação |
| `5-Percorrendo Arrays` | Arrays e iteração | Arrays fixos, `len`, `for range`, as três formas do `for` |
| `6-Slices` | Coleções dinâmicas | `len`/`cap`, fatiamento, `append`, memória compartilhada |
| `7-Maps` | Coleção chave-valor | Criação, leitura, escrita, `delete`, `ok idiom`, iteração |
| `8-Funcoes` | Funções e erros | Múltiplos retornos, padrão `error`, `errors.New`, `nil` |
| `9-Funcoes variadicas` | Argumentos variáveis | `...tipo`, expansão de slice com `...`, regras de uso |
| `10-Closures` | Funções anônimas | IIFE, captura de escopo, estado persistente, ordem superior |
| `11-Iniciando com Structs` | Tipos compostos | `type X struct`, campos, struct literal, zero value, cópia por valor |
| `12-Composição de Structs` | Embedding | Incorporação de structs, promoção de campos, composição vs herança |
| `13-Metodo em Structs` | Métodos | Receiver por valor vs ponteiro, quando modificar o original, métodos em qualquer tipo |
| `14-Interfaces` | Contratos de comportamento | Implementação implícita, `any`, type assertion, type switch, interfaces da stdlib |
| `15-Ponteiros` | Endereços de memória | `&`, `*`, ponteiro nil, visualizando endereços |
| `16-Quando usar ponteiros` | Ponteiros em funções | Mutação via ponteiro, structs grandes, quando não usar, valor vs ponteiro |

---

## Próximos Passos Sugeridos

- **Goroutines e Channels** — concorrência nativa: `go func()`, `chan`
- **Defer, Panic e Recover** — controle de fluxo em situações excepcionais
- **Recursão** — funções que chamam a si mesmas
