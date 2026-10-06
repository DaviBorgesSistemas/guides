# Segurança em Node.js – Guia Exaustivo para Estudo

## Índice

1. [Gerenciamento de Dependências](#1-gerenciamento-de-dependências)
2. [Autenticação e Sessão](#2-autenticação-e-sessão)
3. [Validação e Sanitização de Entrada](#3-validação-e-sanitização-de-entrada)
4. [Configuração e Headers HTTP](#4-configuração-e-headers-http)
5. [Proteção contra Ataques Específicos](#5-proteção-contra-ataques-específicos)
6. [Criptografia e Proteção de Dados](#6-criptografia-e-proteção-de-dados)
7. [Práticas de Codificação Segura](#7-práticas-de-codificação-segura)
8. [Ferramentas e Checklist Final](#8-ferramentas-e-checklist-final)

---

## 1. Gerenciamento de Dependências

### Por que é crítico?

* O ecossistema npm é um dos maiores vetores de ataque.
* Vulnerabilidade em uma dependência transitiva compromete toda a aplicação.
* Exemplo real: `event-stream` (2018) – pacote modificado para roubar bitcoins.

### Boas práticas

```bash
# Auditar vulnerabilidades conhecidas
npm audit
npm audit fix
npm audit fix --force

# Ver pacotes desatualizados
npm outdated
```

### Ferramentas avançadas

| Ferramenta             | Finalidade                                      |
| ---------------------- | ----------------------------------------------- |
| Snyk                   | Scan + monitoramento contínuo + PRs automáticos |
| Socket.dev             | Detecta riscos de comportamento                 |
| OWASP Dependency-Check | Scanner offline                                 |
| Dependabot / Renovate  | Atualizações automáticas                        |

### Integridade

* Use `package-lock.json` ou `yarn.lock`
* Em produção use `npm ci`
* Evite dependências desnecessárias

---

## 2. Autenticação e Sessão

### Armazenamento de senhas

Nunca use MD5, SHA1 ou SHA256 sem salt.

```javascript
const bcrypt = require('bcrypt');

const saltRounds = 12;
const hash = await bcrypt.hash(password, saltRounds);
const match = await bcrypt.compare(password, hash);
```

Alternativas: `scrypt`, `argon2`

### Tokens e sessões

* Prefira tokens opacos

* Se usar JWT:

  * Use RS256 ou ES256
  * Expiração curta
  * Use refresh token

* Nunca use `localStorage`

* Prefira cookie HTTP-only + Secure + SameSite

### Rate limit

```javascript
const rateLimit = require('express-rate-limit');

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  skipSuccessfulRequests: true,
});

app.use('/login', limiter);
```

---

## 3. Validação e Sanitização de Entrada

### Princípio

Nunca confie no usuário.

### Injeções

| Ataque            | Mitigação           |
| ----------------- | ------------------- |
| SQL Injection     | Prepared statements |
| NoSQL Injection   | Validar `$` e `.`   |
| Command Injection | Evitar `exec()`     |
| Path Traversal    | Validar paths       |

### Validação com Zod

```javascript
const userSchema = z.object({
  email: z.string().email(),
  age: z.number().positive().max(120),
  role: z.enum(['user', 'admin']).default('user')
});

const safeData = userSchema.parse(req.body);
```

### XSS

* Use `helmet`
* Use CSP
* Escape de HTML

### Mass Assignment

```javascript
const { username, email, password } = req.body;
User.create({ username, email, password });
```

---

## 4. Configuração e Headers HTTP

### Helmet

```javascript
const helmet = require('helmet');
app.use(helmet());
```

### Headers importantes

| Header                 | Proteção        |
| ---------------------- | --------------- |
| CSP                    | XSS             |
| X-Frame-Options        | Clickjacking    |
| HSTS                   | HTTPS downgrade |
| X-Content-Type-Options | MIME sniffing   |

### Configurações extras

```javascript
app.disable('x-powered-by');

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

const server = app.listen(3000);
server.timeout = 120000;
server.keepAliveTimeout = 65000;
```

---

## 5. Proteção contra Ataques Específicos

### CSRF

```javascript
res.cookie('session', token, {
  httpOnly: true,
  sameSite: 'strict'
});
```

### SSRF

* Whitelist de domínios
* Bloquear IPs privados

### Prototype Pollution

* Evitar `__proto__`
* Evitar merges profundos inseguros

### DoS

* Evitar regex vulnerável
* Limitar payload

### Command Injection

```javascript
// PERIGOSO
exec(`ping ${userInput}`);

// SEGURO
execFile('ping', [userInput]);
```

---

## 6. Criptografia e Proteção de Dados

### Regras

* Nunca crie sua própria criptografia
* Use `crypto`

### Exemplo

```javascript
const crypto = require('crypto');
const token = crypto.randomBytes(32).toString('hex');
```

### Boas práticas

* AES-256-GCM
* TLS 1.3
* HSTS

---

## 7. Práticas de Codificação Segura

### Tratamento de erros

```javascript
app.use((err, req, res, next) => {
  logger.error(err);
  res.status(500).json({ error: 'Erro interno do servidor' });
});
```

### Upload seguro

* Validar MIME
* Limitar tamanho
* Renomear arquivos
* Armazenar fora da web root

### Produção

* Não usar root
* Usar containers
* Desativar debug

---

## 8. Ferramentas e Checklist Final

### Ferramentas

| Ferramenta         | Uso              |
| ------------------ | ---------------- |
| npm audit          | Vulnerabilidades |
| Helmet             | Headers          |
| Zod                | Validação        |
| bcrypt             | Senhas           |
| express-rate-limit | Rate limit       |
| Winston            | Logs             |

### Checklist

* [ ] Dependências auditadas
* [ ] Validação de entrada
* [ ] Senhas seguras
* [ ] Cookies seguros
* [ ] Headers configurados
* [ ] Proteção CSRF
* [ ] Rate limiting
* [ ] Logs ativos
* [ ] HTTPS obrigatório

---

## Referências

* OWASP Node.js Security Cheat Sheet
* Node.js Security Best Practices
* Node.js Official Security Releases
