# Fundamentos de Node.js – Do JavaScript ao Primeiro Pacote

## Índice

1. [JavaScript moderno essencial para backend](#1-javascript-moderno-essencial-para-backend)
2. [Closures, hoisting e prototypes](#2-closures-hoisting-e-prototypes)
3. [Promises e async/await](#3-promises-e-asyncawait)
4. [Event loop](#4-event-loop)
5. [O que é o Node.js](#5-o-que-é-o-nodejs)
6. [Core modules](#6-core-modules)
7. [CommonJS vs ESM](#7-commonjs-vs-esm)
8. [package.json e scripts](#8-packagejson-e-scripts)
9. [Versionamento semântico](#9-versionamento-semântico)
10. [npm, pnpm e yarn](#10-npm-pnpm-e-yarn)
11. [Criar e publicar um pacote](#11-criar-e-publicar-um-pacote)
12. [Projetos sugeridos da Fase 1](#12-projetos-sugeridos-da-fase-1)
13. [Ordem de estudo](#13-ordem-de-estudo)

---

## 1. JavaScript moderno essencial para backend

Antes do Node, o essencial da linguagem. Tudo abaixo aparece em qualquer código de produção.

### 1.1 `const`, `let` e tipos

- Use `const` por padrão; `let` só quando reatribui; nunca `var`.
- `const` impede reatribuição, não mutação do objeto.
- Primitivos: `string`, `number`, `bigint`, `boolean`, `undefined`, `null`, `symbol`. O resto é objeto.

```js
const user = { name: 'Ana' };
user.name = 'Bia';   // ok, mutação
// user = {};        // TypeError
```

### 1.5 Métodos de array que você usa todo dia

```js
const pedidos = [
  { id: 1, total: 50, status: 'pago' },
  { id: 2, total: 80, status: 'pendente' },
  { id: 3, total: 20, status: 'pago' },
];

pedidos.filter((p) => p.status === 'pago');            // subconjunto
pedidos.map((p) => p.id);                              // transforma
pedidos.find((p) => p.id === 2);                       // primeiro match ou undefined
pedidos.some((p) => p.total > 70);                     // boolean
pedidos.every((p) => p.total > 10);                    // boolean
pedidos.reduce((acc, p) => acc + p.total, 0);          // 150
Object.groupBy(pedidos, (p) => p.status);              // { pago: [...], pendente: [...] }
pedidos.toSorted((a, b) => b.total - a.total);         // não muta o original (Node 20+)
```

`Object.entries`, `Object.fromEntries`, `Map` e `Set` completam o kit:

```js
const unicos = [...new Set([1, 1, 2, 3])];
const porId = new Map(pedidos.map((p) => [p.id, p]));
```

### 1.6 Classes

Classes são açúcar sintático sobre prototypes (seção 2.3). Aparecem em erros customizados, services e `EventEmitter`.

```js
class Conta {
  #saldo = 0;                       // campo privado de verdade (#)
  static MINIMO = 0;

  constructor(titular) {
    this.titular = titular;
  }

  get saldo() {
    return this.#saldo;
  }

  depositar(valor) {
    if (valor <= 0) throw new RangeError('valor deve ser positivo');
    this.#saldo += valor;
    return this;
  }

  static criar(titular) {
    return new Conta(titular);
  }
}

class ContaPoupanca extends Conta {
  constructor(titular, taxa) {
    super(titular);                 // obrigatório antes de usar this
    this.taxa = taxa;
  }

  depositar(valor) {
    return super.depositar(valor * (1 + this.taxa));
  }
}

const c = Conta.criar('Ana').depositar(100);
c.saldo;       // 100
// c.#saldo    // SyntaxError: campo privado
```

- `#campo` é privado de verdade; `_campo` é só convenção.
- Métodos de classe vivem no prototype e são compartilhados; arrow functions como campo (`handler = () => {}`) criam uma cópia por instância, mas preservam o `this`.
- Prefira composição a hierarquias profundas de herança.

### 1.7 Tratamento de erros

```js
class NotFoundError extends Error {
  constructor(recurso) {
    super(`${recurso} não encontrado`, { cause: recurso });
    this.name = 'NotFoundError';
  }
}

try {
  JSON.parse('{ inválido');
} catch (err) {
  if (err instanceof SyntaxError) console.error('JSON ruim:', err.message);
  else throw err; // não engula o que você não sabe tratar
} finally {
  console.log('sempre executa');
}
```

- Lance sempre `Error` (ou subclasse), nunca string.
- Use `cause` para encadear o erro original.

---

## 2. Closures, hoisting e prototypes

### 2.1 Closures

Uma closure é uma função que continua enxergando as variáveis do escopo onde nasceu, mesmo depois que esse escopo terminou.

```js
function criarContador() {
  let n = 0;
  return () => ++n;
}

const a = criarContador();
a(); // 1
a(); // 2
const b = criarContador();
b(); // 1 – estado independente
```

Usos reais no backend: fábricas de middleware, memoização, cache em memória, dados privados.

```js
const rateLimit = (max) => {
  const hits = new Map();
  return (req, res, next) => {
    const n = (hits.get(req.ip) ?? 0) + 1;
    hits.set(req.ip, n);
    if (n > max) return res.writeHead(429).end();
    next();
  };
};
```

Armadilha clássica: `var` em loop compartilha uma única variável; `let` cria uma por iteração.

```js
for (var i = 0; i < 3; i++) setTimeout(() => console.log(i)); // 3 3 3
for (let j = 0; j < 3; j++) setTimeout(() => console.log(j)); // 0 1 2
```

### 2.2 Hoisting

O motor registra as declarações antes de executar o código. O efeito prático depende de como você declarou.

```js
saudar();                       // funciona: function declaration é içada inteira
function saudar() { console.log('oi'); }

console.log(a);                 // undefined: `var` é içado, mas sem valor
var a = 1;

// console.log(b);              // ReferenceError: `let`/`const` ficam na "temporal dead zone"
let b = 2;

// util();                      // TypeError: util is not a function (var içado como undefined)
var util = () => {};
```

| Declaração | Içada? | Usável antes da linha? |
|---|---|---|
| `function nome() {}` | Sim, com o corpo | Sim |
| `var` | Sim, valor `undefined` | Sim, mas vale `undefined` |
| `let` / `const` | Sim, mas em TDZ | Não (`ReferenceError`) |
| `class` | Sim, mas em TDZ | Não (`ReferenceError`) |
| Arrow / function expression | Segue a variável | Não |

Na prática: declare antes de usar e use `const`/`let`; o hoisting só importa para entender erros estranhos.

### 2.3 Prototypes

Todo objeto tem um link interno (`[[Prototype]]`) para outro objeto. Ao ler uma propriedade que o objeto não tem, o JS sobe essa cadeia até `null`.

```js
const animal = { respirar() { return 'ar'; } };
const cachorro = Object.create(animal);
cachorro.latir = () => 'au';

cachorro.latir();               // própria
cachorro.respirar();            // vem do prototype `animal`
Object.getPrototypeOf(cachorro) === animal; // true
Object.hasOwn(cachorro, 'respirar');        // false
```

Funções construtoras e classes usam `prototype` para compartilhar métodos:

```js
function Pessoa(nome) { this.nome = nome; }
Pessoa.prototype.falar = function () { return `Sou ${this.nome}`; };

const p = new Pessoa('Ana');
p.falar();                                   // Sou Ana
p.__proto__ === Pessoa.prototype;            // true
[].__proto__.__proto__ === Object.prototype; // true: array -> Array.prototype -> Object.prototype
```

- `class` produz exatamente essa estrutura; `extends` apenas encadeia os prototypes.
- Nunca altere prototypes nativos (`Array.prototype.x = ...`): quebra bibliotecas.
- Prototype pollution (`__proto__` em JSON vindo do cliente) é vulnerabilidade real: use `Object.create(null)` ou `Map` para dicionários e valide a entrada.

## 3. Promises e async/await

Uma `Promise` representa um valor futuro: `pending`, `fulfilled` ou `rejected`.

```js
const esperar = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

esperar(100)
  .then(() => 'ok')
  .catch((err) => console.error(err))
  .finally(() => console.log('fim'));
```

### 3.1 async/await

`async` sempre devolve uma Promise; `await` pausa a função (não a thread) até resolver.

```js
async function buscarUsuario(id) {
  const res = await fetch(`https://api.exemplo.com/users/${id}`); // fetch é nativo no Node 18+
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

try {
  const user = await buscarUsuario(1); // top-level await em ESM
} catch (err) {
  console.error(err);
}
```

### 3.2 Sequencial vs paralelo

O erro de performance mais comum em Node: `await` em sequência quando as chamadas são independentes.

```js
// Lento: soma os tempos
const a = await buscarA();
const b = await buscarB();

// Rápido: dispara juntas
const [a2, b2] = await Promise.all([buscarA(), buscarB()]);
```

| Função | Comportamento |
|---|---|
| `Promise.all` | Resolve com todos; rejeita no primeiro erro |
| `Promise.allSettled` | Espera todos; devolve `{status, value/reason}` |
| `Promise.race` | O primeiro a terminar (sucesso ou erro) |
| `Promise.any` | O primeiro a ter sucesso |

### 3.3 Armadilhas

```js
// await dentro de forEach NÃO espera
ids.forEach(async (id) => { await salvar(id); });

// Correto, em série
for (const id of ids) await salvar(id);

// Correto, em paralelo com limite natural
await Promise.all(ids.map((id) => salvar(id)));
```

- Promise rejeitada sem `catch` derruba o processo no Node 15+ (`unhandledRejection`).
- Sempre `return` ou `await` a promise; senão o erro escapa do `try/catch`.

## 4. Event loop

O Node roda seu código JavaScript em **uma única thread**. O event loop decide o que executa a seguir.

### 4.1 Fases do loop (libuv)

1. **timers**: callbacks de `setTimeout` e `setInterval` vencidos.
2. **pending callbacks**: alguns callbacks de sistema.
3. **poll**: busca e executa eventos de I/O (rede, disco).
4. **check**: callbacks de `setImmediate`.
5. **close callbacks**: `socket.on('close')` etc.

Entre cada callback, o Node esvazia as filas de microtasks: primeiro `process.nextTick`, depois promises (`.then`, `await`).

### 4.2 Ordem de execução

```js
console.log('1 sync');
setTimeout(() => console.log('5 timeout'), 0);
setImmediate(() => console.log('6 immediate'));
Promise.resolve().then(() => console.log('4 promise'));
process.nextTick(() => console.log('3 nextTick'));
console.log('2 sync');
```

Saída: `1 sync`, `2 sync`, `3 nextTick`, `4 promise`, `5 timeout`, `6 immediate`. (A ordem entre timeout e immediate no escopo principal não é garantida; dentro de um callback de I/O, `immediate` vem primeiro.)

## 5. O que é o Node.js

Node.js é um **runtime** JavaScript fora do navegador, construído sobre:

- **V8**: engine do Chrome; compila JS para código de máquina (JIT).
- **libuv**: biblioteca em C que implementa event loop, I/O assíncrono e um thread pool (padrão: 4 threads) para operações que o SO não faz de forma assíncrona (fs, dns.lookup, crypto, zlib).
- **APIs nativas** (`fs`, `http`, `net`...) ligadas ao C++ via bindings.

### 5.1 Single thread, non-blocking I/O

- Seu JS roda em uma thread; o I/O é delegado ao SO ou ao thread pool.
- Quando o I/O termina, o callback entra na fila do event loop.
- Resultado: milhares de conexões simultâneas com pouca memória, desde que o JS de cada request seja curto.
- Bom para: APIs, proxies, tempo real, I/O intenso.
- Ruim para: processamento de CPU contínuo (a menos que use workers).

### 5.2 Node vs navegador

Mesma linguagem, ambientes diferentes.

| | Navegador | Node.js |
|---|---|---|
| Objeto global | `window` / `globalThis` | `globalThis` (`global`) |
| DOM (`document`, `localStorage`) | Sim | Não |
| Sistema de arquivos | Não (sandbox) | Sim (`fs`) |
| Servidor de rede (`http`, `net`) | Não | Sim |
| `fetch`, `URL`, `AbortController`, `crypto.subtle` | Sim | Sim (Node 18+) |
| Variáveis de ambiente | Não | `process.env` |
| Módulos | ESM | ESM e CommonJS |
| Segurança | Sandbox do navegador | Acesso total ao SO com as permissões do processo |
| Foco | UI e interação | Servidores, CLIs, automação |

## 6. Core modules

Importe sempre com o prefixo `node:` para deixar claro que é módulo nativo.

### 6.1 `path`

Nunca concatene caminhos com `+` ou `/`: o separador muda entre Windows e Linux.

```js
import path from 'node:path';

path.join('uploads', 'img', 'a.png');      // uploads/img/a.png
path.resolve('uploads');                   // caminho absoluto a partir do cwd
path.basename('/tmp/foto.png', '.png');    // foto
path.extname('foto.png');                  // .png
path.dirname('/tmp/foto.png');             // /tmp
```

Em ESM não existem `__dirname` e `__filename`:

```js
const __dirname = import.meta.dirname;     // Node 20.11+
const arquivo = import.meta.filename;
```

### 6.2 `fs`

Use a API de promises; evite callbacks e `*Sync`.

```js
import { readFile, writeFile, mkdir, readdir, stat, rm } from 'node:fs/promises';

await mkdir('data/logs', { recursive: true });
await writeFile('data/config.json', JSON.stringify({ a: 1 }, null, 2));
const config = JSON.parse(await readFile('data/config.json', 'utf8'));

for (const nome of await readdir('data')) {
  const info = await stat(`data/${nome}`);
  console.log(nome, info.isDirectory() ? 'dir' : `${info.size} bytes`);
}

await rm('data/logs', { recursive: true, force: true });
```

Para arquivos grandes, use streams (seção 6.6), não `readFile`.

### 6.3 `os`

Informações do sistema operacional e da máquina.

```js
import os from 'node:os';

os.platform();            // 'linux' | 'win32' | 'darwin'
os.arch();                // 'x64' | 'arm64'
os.cpus().length;         // núcleos lógicos (use os.availableParallelism() para dimensionar workers)
os.totalmem();            // bytes
os.freemem();
os.homedir();             // ~
os.tmpdir();              // diretório temporário
os.hostname();
os.EOL;                   // '\n' ou '\r\n'
```

Usos comuns: caminho de config do usuário (`path.join(os.homedir(), '.todo.json')`), número de workers do cluster e diagnóstico em `/health`.

### 6.4 `http`

O servidor mais simples possível. Tudo que frameworks fazem é construído sobre isso.

```js
import http from 'node:http';

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);

  if (req.method === 'GET' && url.pathname === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ status: 'ok' }));
  }

  if (req.method === 'POST' && url.pathname === '/echo') {
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    const body = JSON.parse(Buffer.concat(chunks).toString());
    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify(body));
  }

  res.writeHead(404).end();
});

server.listen(3000, () => console.log('http://localhost:3000'));
```

`req` é uma stream legível; `res` é uma stream gravável. Em código real, limite o tamanho do body e trate `JSON.parse` com `try/catch` (veja o guia de segurança).

### 6.5 `events`

Base de quase toda API do Node (`http`, `stream`, `net`).

```js
import { EventEmitter, once } from 'node:events';

class Pedidos extends EventEmitter {
  criar(pedido) {
    this.emit('criado', pedido);
  }
}

const pedidos = new Pedidos();
pedidos.on('criado', (p) => console.log('enviar e-mail', p.id));
pedidos.once('criado', () => console.log('só na primeira vez'));
pedidos.criar({ id: 1 });

// Esperar um evento como promise
setTimeout(() => pedidos.criar({ id: 2 }), 100);
const [pedido] = await once(pedidos, 'criado');
```

- Emitir `'error'` sem listener derruba o processo.
- `emit` é **síncrono**: os listeners rodam antes de `emit` retornar.
- Remova listeners (`off`) em objetos de longa vida para evitar vazamento.

### 6.6 `stream`

Streams processam dados em pedaços, mantendo a memória constante.

```js
import { createReadStream, createWriteStream } from 'node:fs';
import { pipeline } from 'node:stream/promises';
import { createGzip } from 'node:zlib';

await pipeline(
  createReadStream('grande.log'),
  createGzip(),
  createWriteStream('grande.log.gz'),
);
```

Tipos: `Readable`, `Writable`, `Duplex`, `Transform`.

```js
import { Transform } from 'node:stream';

const maiusculas = new Transform({
  transform(chunk, _enc, cb) {
    cb(null, chunk.toString().toUpperCase());
  },
});
```

- Use `pipeline` (não `.pipe`): propaga erros e destrói todas as streams.
- Servir arquivo grande: `createReadStream(caminho).pipe(res)` dentro de `pipeline`.

### 6.7 `crypto`

```js
import { randomBytes, randomUUID, createHash, createHmac, timingSafeEqual } from 'node:crypto';

randomUUID();                                         // id único v4
randomBytes(32).toString('hex');                      // token aleatório seguro
createHash('sha256').update('texto').digest('hex');   // hash (checksum, NÃO para senha)

const assinatura = createHmac('sha256', process.env.WEBHOOK_SECRET)
  .update(payload)
  .digest();
const valido = timingSafeEqual(assinatura, Buffer.from(recebida, 'hex')); // comparação em tempo constante
```

Hash de senha, AES e JWT estão no guia de segurança. Nunca use `Math.random()` para tokens.

### 6.8 `process`

```js
process.env.NODE_ENV;              // variáveis de ambiente (sempre string)
process.argv.slice(2);             // argumentos da CLI
process.cwd();                     // diretório atual
process.exitCode = 1;              // sinaliza falha sem cortar o fluxo
process.memoryUsage().heapUsed;
process.uptime();

process.on('SIGTERM', async () => {
  await server.close();            // graceful shutdown
  process.exit(0);
});

process.on('unhandledRejection', (reason) => {
  console.error(reason);
  process.exit(1);
});
```

Para CLIs, `node:util` traz um parser de argumentos nativo:

```js
import { parseArgs } from 'node:util';

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { verbose: { type: 'boolean', short: 'v' }, file: { type: 'string' } },
});
```

---

## 7. CommonJS vs ESM

| | CommonJS (CJS) | ES Modules (ESM) |
|---|---|---|
| Sintaxe | `require` / `module.exports` | `import` / `export` |
| Carregamento | Síncrono | Assíncrono, análise estática |
| `__dirname` | Existe | `import.meta.dirname` |
| Top-level await | Não | Sim |
| Extensão no import | Opcional | Obrigatória em caminhos relativos (`./a.js`) |
| Padrão | Legado | Padrão atual |

```js
// CommonJS
const fs = require('node:fs');
module.exports = { soma };

// ESM
import fs from 'node:fs';
export const soma = (a, b) => a + b;
export default function main() {}
```

### 7.1 Como o Node decide qual usar

- `.mjs` é sempre ESM; `.cjs` é sempre CJS.
- `.js` segue o campo `"type"` do `package.json` mais próximo: `"module"` ou `"commonjs"` (padrão).

```json
{ "type": "module" }
```

### 7.2 Interoperabilidade

- ESM importa CJS sem problemas (`import pkg from 'pkg-cjs'`).
- CJS importar ESM: `require(esm)` funciona no Node 22.12+ para módulos sem top-level await; antes disso era necessário `await import()`.
- Import dinâmico funciona nos dois mundos:

```js
const { default: chalk } = await import('chalk');
```

Recomendação: projetos novos em ESM. Com TypeScript, veja `module: "NodeNext"` no guia de TypeScript.

## 8. package.json e scripts

`npm init -y` cria o arquivo. Os campos que importam:

```json
{
  "name": "meu-servico",
  "version": "1.0.0",
  "private": true,
  "type": "module",
  "engines": { "node": ">=22" },
  "main": "src/index.js",
  "scripts": {
    "dev": "node --watch --env-file=.env src/index.js",
    "start": "node src/index.js",
    "test": "node --test",
    "lint": "eslint .",
    "prepare": "husky"
  },
  "dependencies": { "fastify": "^5.0.0" },
  "devDependencies": { "eslint": "^9.0.0" }
}
```

### 8.1 Campos principais

- `name` / `version`: identidade do pacote (obrigatórios para publicar).
- `private: true`: impede publicação acidental.
- `engines`: versão de Node exigida (npm avisa; pnpm pode bloquear com `engine-strict`).
- `dependencies`: necessárias em produção.
- `devDependencies`: só desenvolvimento (testes, linter, compilador).
- `peerDependencies`: o consumidor deve fornecer (plugins de framework).
- `optionalDependencies`: instalação pode falhar sem quebrar.
- `bin`: expõe comando de CLI.
- `exports`: define a API pública (seção 11).

### 8.2 Scripts

```bash
npm run dev          # qualquer script
npm start            # atalhos: start, test, stop
npm test
npm run build -- --minify   # argumentos extras após --
```

- Hooks automáticos: `pre<nome>` e `post<nome>` rodam antes e depois (`prebuild`, `postinstall`).
- `prepare` roda após `npm install` local e antes de `publish`.
- `node_modules/.bin` entra no PATH, então scripts chamam `eslint`, `tsc` etc. sem caminho.
- Evite `postinstall` em pacotes que você publica: é vetor de ataque e irrita consumidores.
- Para tarefas em paralelo: `npm-run-all2` ou `pnpm -r --parallel`.

## 9. Versionamento semântico

Formato `MAJOR.MINOR.PATCH`:

| Parte | Quando incrementar | Exemplo |
|---|---|---|
| MAJOR | Mudança que quebra compatibilidade | `1.4.2` → `2.0.0` |
| MINOR | Funcionalidade nova compatível | `1.4.2` → `1.5.0` |
| PATCH | Correção de bug compatível | `1.4.2` → `1.4.3` |

### 9.1 Ranges no package.json

| Range | Aceita |
|---|---|
| `1.4.2` | Exatamente essa |
| `^1.4.2` | `>=1.4.2 <2.0.0` (padrão do npm) |
| `~1.4.2` | `>=1.4.2 <1.5.0` |
| `>=1.4.2` | Qualquer maior |
| `*` | Qualquer (evite) |

Regra especial em `0.x`: `^0.3.1` aceita só `0.3.x`, porque pré-1.0 qualquer minor pode quebrar.

### 9.2 Pré-releases

Sufixo após o hífen marca uma versão ainda não estável: `2.0.0-alpha.1`, `2.0.0-beta.3`, `2.0.0-rc.1`.

- A precedência é menor que a versão final: `2.0.0-rc.1 < 2.0.0`.
- Ranges comuns (`^1.4.2`, `latest`) **não** selecionam pré-releases; o consumidor precisa pedir explicitamente (`npm i pkg@next` ou `pkg@2.0.0-rc.1`).
- Publique em uma dist-tag para não virar o `latest`:

```bash
npm version prerelease --preid=beta   # 1.4.2 -> 1.4.3-beta.0
npm publish --tag beta
npm i meu-pacote@beta
```

- Quando estabilizar, publique a versão final (`2.0.0`) sem o sufixo.

## 10. npm, pnpm e yarn

Os três leem o `package.json` e resolvem do registry npm; mudam instalação, cache e velocidade.

| | npm | pnpm | yarn (Berry) |
|---|---|---|---|
| Vem com Node | Sim | Não (`corepack enable`) | Não (`corepack enable`) |
| `node_modules` | Plano (hoisted) | Links simbólicos para store global | Plano, ou Plug'n'Play |
| Espaço em disco | Alto | Baixo (store compartilhado) | Médio |
| Dependências "fantasma" | Possíveis | Bloqueadas por padrão | Bloqueadas no PnP |
| Workspaces (monorepo) | Sim | Sim (muito bom) | Sim |
| Lockfile | `package-lock.json` | `pnpm-lock.yaml` | `yarn.lock` |

```bash
# instalar
npm install fastify          pnpm add fastify          yarn add fastify
npm install -D eslint        pnpm add -D eslint        yarn add -D eslint
npm ci                       pnpm install --frozen-lockfile   yarn install --immutable
```

Escolha um por projeto e não misture: o campo `packageManager` do `package.json` (ex.: `"pnpm@9.12.0"`) fixa a versão via Corepack.

### 10.1 Lockfile

O `package.json` guarda **ranges** (`^5.0.0`); o lockfile guarda a **árvore exata** resolvida, com versões e hashes de integridade de cada dependência, inclusive as transitivas.

- **Sempre commite** o lockfile em aplicações e serviços: garante o mesmo build em dev, CI e produção e protege contra versão maliciosa publicada depois.
- Em bibliotecas publicadas, o lockfile não vai no pacote (consumidores resolvem as próprias versões), mas ainda vale commitá-lo para o CI do próprio repositório.
- Nunca edite à mão; ele muda com `install`, `add`, `remove` e `update`.
- Em conflito de merge, resolva o `package.json` e regenere o lockfile (`npm install` / `pnpm install`) em vez de mesclar linhas.
- Um único lockfile por projeto: não mantenha `package-lock.json` e `pnpm-lock.yaml` juntos.

`npm install` pode atualizar o lockfile; `npm ci` **não**: apaga `node_modules`, instala exatamente o que o lockfile diz e falha se ele divergir do `package.json`. Use `npm ci` (ou `pnpm install --frozen-lockfile`) no CI e no Docker.

```bash
npm ci --omit=dev       # imagem de produção, sem devDependencies
npm outdated            # o que tem versão nova
npm audit               # vulnerabilidades conhecidas
```

### 10.2 Monorepo com pnpm workspaces

Vários pacotes (apps, libs) num só repositório, com instalação única e links locais entre eles.

```
meu-monorepo/
├── pnpm-workspace.yaml
├── package.json
├── pnpm-lock.yaml
├── apps/
│   └── api/
│       └── package.json
└── packages/
    └── utils/
        └── package.json
```

```yaml
# pnpm-workspace.yaml
packages:
  - 'apps/*'
  - 'packages/*'
```

```json
// apps/api/package.json
{
  "name": "@meu/api",
  "dependencies": { "@meu/utils": "workspace:*" }
}
```

```bash
pnpm install                          # instala tudo, um lockfile na raiz
pnpm --filter @meu/api dev            # roda script em um pacote
pnpm -r build                         # em todos, respeitando a ordem de dependência
pnpm -r --parallel test               # em paralelo
pnpm add zod --filter @meu/api        # dependência só no api
pnpm add -D typescript -w             # dependência na raiz (workspace root)
```

- `workspace:*` linka o pacote local; no `publish`, vira a versão real.
- Coloque tsconfig, ESLint e Prettier base na raiz e estenda nos pacotes.
- Para cache de builds e execução só do que mudou, considere Turborepo ou Nx quando o monorepo crescer; para poucos pacotes, o `pnpm -r` basta.

## 11. Criar e publicar um pacote

Exemplo: uma biblioteca utilitária ESM com tipos.

### 11.1 Estrutura

```
meu-utils/
├── src/
│   └── index.ts
├── test/
│   └── index.test.ts
├── package.json
├── tsconfig.json
├── README.md
└── LICENSE
```

### 11.2 package.json de biblioteca

```json
{
  "name": "@seu-usuario/meu-utils",
  "version": "0.1.0",
  "description": "Utilitários para strings e datas",
  "license": "MIT",
  "type": "module",
  "exports": {
    ".": {
      "types": "./dist/index.d.ts",
      "import": "./dist/index.js"
    }
  },
  "files": ["dist"],
  "engines": { "node": ">=20" },
  "scripts": {
    "build": "tsc",
    "test": "node --test",
    "prepublishOnly": "npm run build && npm test"
  },
  "keywords": ["utils"],
  "repository": { "type": "git", "url": "git+https://github.com/seu-usuario/meu-utils.git" },
  "devDependencies": { "typescript": "^5.6.0" }
}
```

- `exports` fecha a API: consumidores não conseguem importar arquivos internos.
- `files` é lista de permissão do que vai no tarball; sem ela vai quase tudo.
- Pacotes com escopo (`@usuario/nome`) precisam de `--access public` na primeira publicação.

### 11.3 Código

```ts
// src/index.ts
export const slugify = (texto: string): string =>
  texto
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
```

### 11.4 Fluxo de publicação

```bash
npm login
npm pack --dry-run          # lista exatamente o que será publicado
npm version patch           # ou minor/major
npm publish --access public
```

- `npm pack` gera o `.tgz` local; instale-o em outro projeto para testar antes (`npm i ../meu-utils-0.1.0.tgz`).
- Publicação é **imutável**: não dá para republicar a mesma versão. Erros viram nova versão; `npm deprecate` avisa os usuários.
- Habilite 2FA na conta e prefira publicar pelo CI com *provenance*: `npm publish --provenance` (GitHub Actions com OIDC).
- Nunca inclua `.env`, chaves ou testes sensíveis: confira o `npm pack --dry-run`.

### 11.5 Criar sua própria CLI

Uma CLI é um pacote com o campo `bin` apontando para um arquivo executável.

```
minha-cli/
├── bin/
│   └── cli.js
└── package.json
```

```js
#!/usr/bin/env node
// bin/cli.js
import { parseArgs } from 'node:util';

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { help: { type: 'boolean', short: 'h' }, upper: { type: 'boolean' } },
});

if (values.help || positionals.length === 0) {
  console.log('uso: minha-cli [--upper] <nome>');
  process.exit(values.help ? 0 : 1);
}

const msg = `Olá, ${positionals[0]}!`;
console.log(values.upper ? msg.toUpperCase() : msg);
```

```json
{
  "name": "minha-cli",
  "version": "0.1.0",
  "type": "module",
  "bin": { "minha-cli": "./bin/cli.js" },
  "files": ["bin"]
}
```

- A **shebang** (`#!/usr/bin/env node`) na primeira linha diz ao SO qual interpretador usar; sem ela o arquivo não executa como comando em Linux/macOS (no Windows o npm gera um `.cmd` que chama o node).
- No Linux/macOS o arquivo precisa de permissão de execução (`chmod +x bin/cli.js`); o npm ajusta ao instalar.
- Erros vão para `stderr` (`console.error`) e o código de saída indica sucesso (`0`) ou falha (diferente de `0`), para funcionar em scripts e CI.

Testar localmente sem publicar:

```bash
npm link                 # cria o comando global apontando para a pasta atual
minha-cli --upper Ana    # OLÁ, ANA!
npm unlink -g minha-cli  # remove o link

npx .                    # alternativa: roda o bin do diretório atual
```

Depois de publicar, qualquer pessoa usa com `npx minha-cli` ou `npm i -g minha-cli`.

## 12. Projetos sugeridos da Fase 1

Cada projeto usa um conjunto específico de conceitos. Faça sem framework.

### 12.1 Calculadora CLI

- Conceitos: `process.argv`, `parseArgs`, funções puras, `node --test`.
- Entrega: `calc 2 + 3`, tratamento de divisão por zero, testes dos operadores.

### 12.2 To-do CLI

- Conceitos: `fs/promises`, JSON como persistência, `path`, `os.homedir()`.
- Entrega: `todo add "x"`, `list`, `done 1`, `rm 1`, arquivo em `~/.todo.json`, escrita atômica (grava em `.tmp` e renomeia).

### 12.3 Conversor de moedas

- Conceitos: `fetch`, async/await, `AbortSignal.timeout`, cache em arquivo com TTL, tratamento de erro de rede.
- Entrega: `conv 100 USD BRL` usando uma API pública, com fallback para cache.

### 12.4 Gerador de senhas

- Conceitos: `crypto.randomInt`, flags da CLI, validação de entrada.
- Entrega: `--length 20 --symbols --no-ambiguous`; garantir ao menos um caractere de cada classe.

```js
import { randomInt } from 'node:crypto';

const gerar = (tamanho, alfabeto) =>
  Array.from({ length: tamanho }, () => alfabeto[randomInt(alfabeto.length)]).join('');
```

### 12.5 Mini servidor HTTP puro

- Conceitos: `http`, roteamento manual, leitura de body, streams, status codes, `events`, graceful shutdown.
- Entrega: CRUD em memória de `/tasks`, servir arquivos estáticos com stream, 404/405/400/500 corretos, logs por request.

### 12.6 Biblioteca utilitária própria

- Conceitos: ESM, `exports`, TypeScript, testes, semver, `npm pack`, publicação.
- Entrega: pacote com 5 a 10 funções (`slugify`, `chunk`, `retry`, `sleep`, `pLimit`), README e versão `0.1.0` publicada (ou instalada via `.tgz`).

### 12.7 Critério de conclusão da Fase 1

Você terminou a Fase 1 quando consegue, sem copiar e colar:

- Explicar a ordem de saída de um trecho com `setTimeout`, `setImmediate`, `Promise` e `process.nextTick`.
- Escolher entre `await` sequencial e `Promise.all`, e evitar `await` dentro de `forEach`.
- Ler e escrever arquivos com `fs/promises`, e processar arquivos grandes com `pipeline`.
- Subir um servidor `http` puro com roteamento, leitura de body, status corretos e graceful shutdown.
- Usar `EventEmitter` e explicar por que `emit` é síncrono.
- Distinguir CJS de ESM e configurar `"type"` e `exports` corretamente.
- Ler um `package.json`, explicar ranges de semver e o papel do lockfile (`npm ci` no CI).
- Criar uma CLI com `bin` e `npm link`, e publicar (ou empacotar com `npm pack`) uma biblioteca própria.
- Ter os projetos 12.1 a 12.6 funcionando, com testes via `node --test`.

## 13. Ordem de estudo

1. **JavaScript**: seções 1 a 3, praticando em exercícios curtos (arrays, closures, promises).
2. **Event loop**: seção 4; rode os exemplos e preveja a saída antes de executar.
3. **Node por dentro**: seção 5 e `process`, `path`, `os`.
4. **I/O**: `fs`, depois `events`, depois `stream` e `http`.
5. **Módulos e pacotes**: CJS vs ESM, `package.json`, semver, gerenciadores.
6. **Projetos**: 12.1 a 12.6, nessa ordem.
7. **Próximos passos**: `03-arquitetura-backend.md` para estruturar APIs, `02-typescript-nodejs.md` para tipagem profunda e `06-seguranca-nodejs.md` antes de expor qualquer coisa à internet.

---

## Referências

- Documentação oficial: https://nodejs.org/docs/latest/api/
- Guia do event loop: https://nodejs.org/en/learn/asynchronous-work/event-loop-timers-and-nexttick
- MDN JavaScript: https://developer.mozilla.org/docs/Web/JavaScript
- Semver: https://semver.org/lang/pt-BR/
- pnpm: https://pnpm.io
