# Guia de Segurança para PHP Backend

## Índice

1. [Gerenciamento de dependências com Composer](#1-gerenciamento-de-dependências-com-composer)
2. [Autenticação e gerenciamento de sessão](#2-autenticação-e-gerenciamento-de-sessão)
3. [Validação e sanitização de entrada](#3-validação-e-sanitização-de-entrada)
4. [Configuração segura do ambiente](#4-configuração-segura-do-ambiente)
5. [Proteção contra ataques específicos](#5-proteção-contra-ataques-específicos)
6. [Criptografia e proteção de dados](#6-criptografia-e-proteção-de-dados)
7. [Práticas de codificação segura](#7-práticas-de-codificação-segura)
8. [Autenticação e autorização em APIs REST com JWT](#8-autenticação-e-autorização-em-apis-rest-com-jwt)
9. [HTTPS em APIs REST](#9-https-em-apis-rest)
10. [Controle de erros e logs seguros](#10-controle-de-erros-e-logs-seguros)
11. [Proteção contra ataques comuns em APIs](#11-proteção-contra-ataques-comuns-em-apis)
12. [Versionamento e controle de recursos REST](#12-versionamento-e-controle-de-recursos-rest)
13. [Headers de segurança](#13-headers-de-segurança)
14. [Testes e monitoramento de segurança](#14-testes-e-monitoramento-de-segurança)
15. [Segurança da documentação](#15-segurança-da-documentação)
16. [Ferramentas e checklist final](#16-ferramentas-e-checklist-final)

---

## 1. Gerenciamento de dependências com Composer

### Auditoria de vulnerabilidades

```bash
composer audit
```

### Integração com GitHub Actions

```yaml
name: Security Audit
on: [push]

jobs:
  security:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: shivammathur/setup-php@v2
      - run: composer audit --format=json --no-interaction
```

### Lock files

❌ ERRADO:

```bash
echo "composer.lock" >> .gitignore
```

✅ CORRETO:

```bash
git add composer.lock
git commit -m "Lock dependencies versions"
```

### Ferramentas avançadas

```bash
composer require --dev roave/security-advisories:dev-latest
composer require --dev psalm/plugin-psalm

vendor/bin/psalm --taint-analysis

composer outdated --direct
composer update symfony/*
composer update --dry-run

composer verify
```

---

## 2. Autenticação e gerenciamento de sessão

### Hash de senhas (Argon2id)

```php
$options = [
    'memory_cost' => 1 << 17,
    'time_cost'   => 4,
    'threads'     => 3
];

$hash = password_hash($password, PASSWORD_ARGON2ID, $options);

if (password_verify($input, $hash)) {
    if (password_needs_rehash($hash, PASSWORD_ARGON2ID, $options)) {
        $newHash = password_hash($input, PASSWORD_ARGON2ID, $options);
    }
}
```

### Configuração segura de sessão (php.ini)

```ini
session.cookie_httponly = On
session.cookie_secure = On
session.cookie_samesite = Strict
session.use_strict_mode = On
session.use_only_cookies = On
session.cookie_lifetime = 3600
session.gc_maxlifetime = 3600
```

### Uso em código

```php
session_start(['cookie_lifetime' => 3600]);
session_regenerate_id(true);

$_SESSION = [];
$_SESSION['user_id'] = $userId;
$_SESSION['ip'] = $_SERVER['REMOTE_ADDR'];
$_SESSION['user_agent'] = $_SERVER['HTTP_USER_AGENT'];
$_SESSION['last_activity'] = time();
```

---

## 3. Validação e sanitização de entrada

### SQL Injection

❌ ERRADO:

```php
$result = $mysqli->query("SELECT * FROM users WHERE id = $id");
```

✅ CORRETO:

```php
$stmt = $pdo->prepare("SELECT * FROM users WHERE id = :id");
$stmt->execute(['id' => $_GET['id']]);
```

### XSS

```php
echo htmlspecialchars($_GET['name'], ENT_QUOTES | ENT_HTML5, 'UTF-8');
```

### Command Injection

```php
system("ls -la " . escapeshellarg($_GET['file']));
```

### Path Traversal

```php
$baseDir = realpath('/var/www/uploads');
$requested = realpath($baseDir . '/' . $_GET['file']);

if ($requested === false || strpos($requested, $baseDir) !== 0) {
    die('Arquivo inválido');
}
```

### Upload seguro

```php
$finfo = finfo_open(FILEINFO_MIME_TYPE);
$mimeType = finfo_file($finfo, $_FILES['file']['tmp_name']);

if (!in_array($mimeType, ['image/jpeg','image/png','image/webp'], true)) {
    die('Tipo inválido');
}
```

---

## 4. Configuração segura do ambiente

### php.ini

```ini
display_errors = Off
log_errors = On
expose_php = Off

allow_url_fopen = Off
allow_url_include = Off

disable_functions = exec,passthru,shell_exec,system
```

### Permissões

```bash
find /var/www/html -type d -exec chmod 755 {} \;
find /var/www/html -type f -exec chmod 644 {} \;

chmod 600 .env
```

---

## 5. Proteção contra ataques específicos

### CSRF

```php
$_SESSION['csrf_token'] = bin2hex(random_bytes(32));

if (!hash_equals($_SESSION['csrf_token'], $_POST['csrf_token'])) {
    die('CSRF inválido');
}
```

### Clickjacking

```php
header('X-Frame-Options: DENY');
```

### IDOR

```php
$stmt = $db->prepare("SELECT * FROM invoices WHERE id = ? AND user_id = ?");
```

---

## 6. Criptografia e proteção de dados

### AES-256-GCM

```php
openssl_encrypt($plaintext, 'aes-256-gcm', $key, OPENSSL_RAW_DATA, $iv, $tag);
```

### HMAC

```php
$hmac = hash_hmac('sha256', $data, $secretKey);
```

### Tokens seguros

```php
$token = bin2hex(random_bytes(32));
```

---

## 7. Práticas de codificação segura

### Tratamento de erros

```php
catch (PDOException $e) {
    error_log($e->getMessage());
    http_response_code(500);
}
```

### Validação

```php
$email = filter_input(INPUT_POST, 'email', FILTER_VALIDATE_EMAIL);
```

### Logging

```php
error_log(json_encode($logEntry));
```

---

## 8. Autenticação e autorização em APIs REST com JWT

### Conceitos fundamentais

| **Mecanismo** | **Como funciona** | **Quando usar** |
| --- | --- | --- |
| JWT | Token assinado e autocontido, enviado no header `Authorization: Bearer` | APIs stateless, mobile, SPAs |
| API Keys | Chave fixa gerada por usuário/app, enviada via header ou query string | Integrações machine-to-machine |
| OAuth2 | Protocolo de delegação de autorização via tokens de acesso e refresh | Login social, multi-app |
| Basic Auth | Credenciais em base64 no header — só seguro com HTTPS | Ambientes internos simples |
| Session/Cookies | Sessão no servidor, cookie no cliente | Apps web monolíticos |

JWT é um **token compacto e autocontido** com estrutura `header.payload.assinatura`. Por ser **stateless**, o servidor não precisa armazenar a sessão — basta verificar a assinatura e a expiração.

### Estrutura do projeto

```
/api
├── db.php        → conexão com MySQL
├── login.php     → autenticação e geração do token JWT
├── protected.php → rota protegida
├── auth.php      → middleware de validação do token
└── utils.php     → funções auxiliares (JWT, base64url, etc)
```

### Tabela de usuários

```sql
CREATE TABLE usuarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    senha_hash VARCHAR(255) NOT NULL,
    papel ENUM('admin', 'usuario') DEFAULT 'usuario'
);
```

### db.php — Conexão segura

```php
<?php
function conectarBD() {
    return new PDO('mysql:host=localhost;dbname=api_seguranca;charset=utf8mb4', 'seu_usuario', 'sua_senha', [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC
    ]);
}
```

### utils.php — Funções JWT

```php
<?php
// Nunca deixe a chave hardcoded em produção. Use: getenv('JWT_SECRET')
$chaveSecreta = getenv('JWT_SECRET');

function base64url_encode($data) {
    return rtrim(strtr(base64_encode($data), '+/', '-_'), '=');
}

function base64url_decode($data) {
    return base64_decode(strtr($data, '-_', '+/'));
}

function gerarJWT($payload, $chave) {
    $header = base64url_encode(json_encode(['alg' => 'HS256', 'typ' => 'JWT']));
    $payload = base64url_encode(json_encode($payload));
    $assinatura = base64url_encode(hash_hmac('sha256', "$header.$payload", $chave, true));
    return "$header.$payload.$assinatura";
}

function verificarJWT($token, $chave) {
    if (substr_count($token, '.') !== 2) return false;
    list($headerB64, $payloadB64, $sigB64) = explode('.', $token);
    $verifAss = base64url_encode(hash_hmac('sha256', "$headerB64.$payloadB64", $chave, true));
    if (!hash_equals($verifAss, $sigB64)) return false;
    $payload = json_decode(base64url_decode($payloadB64), true);
    if (!$payload || time() > $payload['exp']) return false;
    return $payload;
}
```

### login.php — Autenticação e geração do JWT

```php
<?php
require 'db.php';
require 'utils.php';

$dados = json_decode(file_get_contents('php://input'), true);
$email = $dados['email'] ?? '';
$senha = $dados['senha'] ?? '';

if (!$email || !$senha) {
    http_response_code(400);
    exit(json_encode(['erro' => 'Email e senha obrigatórios']));
}

$pdo = conectarBD();
$stmt = $pdo->prepare("SELECT * FROM usuarios WHERE email = ?");
$stmt->execute([$email]);
$usuario = $stmt->fetch();

if (!$usuario || !password_verify($senha, $usuario['senha_hash'])) {
    http_response_code(401);
    exit(json_encode(['erro' => 'Credenciais inválidas']));
}

$payload = [
    'sub'   => $usuario['id'],
    'email' => $usuario['email'],
    'papel' => $usuario['papel'],
    'iat'   => time(),
    'exp'   => time() + 3600
];

echo json_encode(['token' => gerarJWT($payload, $chaveSecreta)]);
```

> O `papel` é embutido no token no momento do login. Se o papel for alterado no banco, o token antigo **continuará válido até expirar**. Para cenários críticos, valide o papel consultando o banco a cada requisição, ou use tokens com expiração curta.

### auth.php — Middleware de autorização

```php
<?php
require 'utils.php';

$headers = function_exists('getallheaders') ? getallheaders() : [];
if (empty($headers['Authorization'])) {
    $headers['Authorization'] = $_SERVER['HTTP_AUTHORIZATION'] ?? '';
}

$token = str_replace('Bearer ', '', $headers['Authorization'] ?? '');
$usuario = verificarJWT($token, $chaveSecreta);

if (!$usuario) {
    http_response_code(401);
    exit(json_encode(['erro' => 'Token inválido ou expirado']));
}
```

### protected.php — Endpoint protegido com RBAC

```php
<?php
require 'auth.php';

if ($usuario['papel'] !== 'admin') {
    http_response_code(403);
    exit(json_encode(['erro' => 'Acesso não autorizado']));
}

echo json_encode([
    'mensagem'   => 'Bem-vindo, administrador!',
    'usuario_id' => $usuario['sub']
]);
```

---

## 9. HTTPS em APIs REST

HTTPS = HTTP + **SSL/TLS** — garante criptografia, integridade e autenticação do tráfego. Sem ele, tokens JWT, senhas e dados sensíveis trafegam em texto puro, vulneráveis a MITM e sniffing.

### Configuração básica no Apache

```apache
<VirtualHost *:443>
    ServerName api.exemplo.com
    DocumentRoot /var/www/api
    SSLEngine on
    SSLCertificateFile /etc/letsencrypt/live/api.exemplo.com/fullchain.pem
    SSLCertificateKeyFile /etc/letsencrypt/live/api.exemplo.com/privkey.pem
</VirtualHost>

# Redirecionar HTTP para HTTPS
<VirtualHost *:80>
    ServerName api.exemplo.com
    Redirect permanent / https://api.exemplo.com/
</VirtualHost>
```

### Forçar HTTPS no PHP

```php
if (empty($_SERVER['HTTPS']) || $_SERVER['HTTPS'] === 'off') {
    http_response_code(403);
    exit(json_encode(['erro' => 'Conexão insegura. Use HTTPS.']));
}
```

### HSTS

```apache
Header always set Strict-Transport-Security "max-age=31536000; includeSubDomains"
```

---

## 10. Controle de erros e logs seguros

### Desativar exibição de erros em produção

```ini
display_errors = Off
log_errors = On
error_log = /var/log/php_errors.log
```

### Retornar erros genéricos para a API

```php
try {
    $pdo = conectarBD();
    // ...
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['erro' => 'Erro interno no servidor']);
    error_log("[DB ERROR] " . $e->getMessage());
}
```

### Logs seguros e organizados

```php
$data = date('Y-m-d H:i:s');
$ip   = $_SERVER['REMOTE_ADDR'] ?? 'ip desconhecido';
$rota = $_SERVER['REQUEST_URI'];
$uid  = $payload['sub'] ?? 'não autenticado';

error_log("[$data] [$ip] [$rota] usuário $uid tentou acesso sem permissão", 3, __DIR__ . '/logs/acesso.log');
```

Nunca logar: senhas, tokens, dados bancários, CPF.

| **Tipo de erro** | **Código HTTP** |
| --- | --- |
| Requisição malformada | 400 |
| Não autenticado | 401 |
| Acesso negado | 403 |
| Recurso não encontrado | 404 |
| Erro interno | 500 |

---

## 11. Proteção contra ataques comuns em APIs

| **Ataque** | **Vetor** | **Solução em PHP** |
| --- | --- | --- |
| SQL Injection | Parâmetros de query | `prepare()` + `execute()` com PDO |
| XSS | Campos de texto | `htmlspecialchars()` na saída |
| CSRF | Cookies de sessão | `SameSite=Strict`, `HttpOnly` |
| Brute Force | Endpoint de login | Limite de tentativas + delay |
| CORS aberto | `HTTP_ORIGIN` | Verificar origem antes de emitir header |
| Upload malicioso | Campo de upload | Verificação MIME + pasta fora do webroot |

### CORS seguro

```php
$origensPermitidas = ['https://app.empresa.com'];
$origem = $_SERVER['HTTP_ORIGIN'] ?? '';

if (in_array($origem, $origensPermitidas)) {
    header("Access-Control-Allow-Origin: $origem");
    header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE");
    header("Access-Control-Allow-Headers: Authorization, Content-Type");
}
```

### Brute Force — limite de tentativas

```php
$tentativas = contarTentativasRecentes($email, $ip);

if ($tentativas >= 5) {
    http_response_code(429);
    exit(json_encode(['erro' => 'Muitas tentativas. Tente mais tarde.']));
}

sleep(pow(2, $tentativas)); // atraso exponencial
```

### Upload seguro

```php
$finfo = finfo_open(FILEINFO_MIME_TYPE);
$tipo  = finfo_file($finfo, $_FILES['arquivo']['tmp_name']);

if (!in_array($tipo, ['image/jpeg', 'image/png', 'application/pdf'])) {
    exit(json_encode(['erro' => 'Tipo de arquivo não permitido']));
}

$novoNome = uniqid() . '.jpg';
move_uploaded_file($_FILES['arquivo']['tmp_name'], '/uploads_privados/' . $novoNome);
```

---

## 12. Versionamento e controle de recursos REST

### Versão na URL

```http
GET /api/v1/usuarios
POST /api/v1/autenticacao
GET /api/v2/relatorios
```

### Estrutura de diretórios

```
/api
├── v1/
│   ├── usuarios.php
│   └── login.php
└── v2/
    └── relatorios.php
```

### Roteador simples

```php
$uri = $_SERVER['REQUEST_URI'];

if (strpos($uri, '/api/v1/') === 0) {
    require __DIR__ . '/v1' . str_replace('/api/v1', '', $uri);
} elseif (strpos($uri, '/api/v2/') === 0) {
    require __DIR__ . '/v2' . str_replace('/api/v2', '', $uri);
} else {
    http_response_code(404);
    echo json_encode(['erro' => 'Endpoint não encontrado']);
}
```

### Nunca retorne dados sensíveis diretamente

```php
// ❌
echo json_encode($usuario); // contém senha_hash, etc.

// ✅
echo json_encode([
    'id'    => $usuario['id'],
    'nome'  => $usuario['nome'],
    'email' => $usuario['email']
]);
```

### Paginação

```php
$page   = max(1, (int)($_GET['page'] ?? 1));
$limit  = min(100, (int)($_GET['limit'] ?? 10));
$offset = ($page - 1) * $limit;

$stmt = $pdo->prepare("SELECT * FROM usuarios LIMIT ? OFFSET ?");
$stmt->execute([$limit, $offset]);
```

---

## 13. Headers de segurança

### Aplicar em PHP

```php
header("Content-Type: application/json");
header("X-Content-Type-Options: nosniff");
header("X-Frame-Options: DENY");
header("Strict-Transport-Security: max-age=31536000; includeSubDomains");
header("Referrer-Policy: no-referrer");
header("Content-Security-Policy: default-src 'none'; frame-ancestors 'none';");
```

### Via .htaccess

```apache
Header always set X-Content-Type-Options "nosniff"
Header always set X-Frame-Options "DENY"
Header always set Referrer-Policy "no-referrer"
Header always set Strict-Transport-Security "max-age=31536000; includeSubDomains"
```

| **Header** | **Proteção** |
| --- | --- |
| X-Content-Type-Options | Bloqueia sniffing de conteúdo |
| X-Frame-Options | Impede clickjacking |
| Strict-Transport-Security | Força uso de HTTPS |
| Referrer-Policy | Evita vazamento de URLs |
| Content-Security-Policy | Bloqueia recursos externos |
| Access-Control-Allow-Origin | Controla consumo da API |

---

## 14. Testes e monitoramento de segurança

### SAST (código-fonte)

| **Ferramenta** | **Descrição** |
| --- | --- |
| Psalm | Análise estática com taint analysis |
| PHPStan | Detecta bugs e problemas de segurança |
| SonarQube | Auditoria de segurança e qualidade |
| Semgrep | Detecta padrões de código perigosos |

### DAST (aplicação rodando)

| **Ferramenta** | **Descrição** |
| --- | --- |
| OWASP ZAP | Teste automático contra XSS, SQLi, etc. |
| Burp Suite | Intercepta requisições para testes manuais |

### Logging de eventos de segurança

```php
function logEvento($mensagem, $arquivo = 'logs/seguranca.log') {
    $ip   = $_SERVER['REMOTE_ADDR'] ?? 'IP-desconhecido';
    $rota = $_SERVER['REQUEST_URI'];
    $data = date('Y-m-d H:i:s');
    file_put_contents($arquivo, "[$data] [$ip] [$rota] $mensagem\n", FILE_APPEND);
}
```

### Ferramentas de monitoramento

| **Ferramenta** | **Função** |
| --- | --- |
| Grafana + Loki | Visualização e alerta de logs |
| ELK Stack | Centralização de logs |
| Sentry | Erros e exceções em tempo real |
| UptimeRobot | Verifica disponibilidade da API |

---

## 15. Segurança da documentação

- Proteja Swagger/Redoc com autenticação em produção.
- Nunca use tokens ou dados reais nos exemplos — use `Bearer {seu_token_aqui}`.
- Não documente endpoints internos (`/admin/exec`, rotas de debug).
- Documente permissões por endpoint:

| **Endpoint** | **Método** | **Requer token?** | **Papel** |
| --- | --- | --- | --- |
| /usuarios | GET | Sim | admin |
| /relatorios | POST | Sim | usuario |
| /login | POST | Não | N/A |

---

## 16. Ferramentas e checklist final

### Instalação

```bash
composer require --dev phpstan/phpstan
composer require --dev vimeo/psalm
composer require --dev rector/rector
```

### Execução

```bash
composer audit
vendor/bin/phpstan analyse
vendor/bin/psalm --taint-analysis
```

### Script de verificação

```bash
#!/bin/bash
echo "=== Security Audit ==="
composer audit

echo "=== PHPStan ==="
vendor/bin/phpstan analyse

echo "=== Psalm ==="
vendor/bin/psalm --taint-analysis
```

### Checklist OWASP

**Dependências**
- [ ] Usar composer.lock
- [ ] Instalar security-advisories
- [ ] Configurar análise estática

**Autenticação**
- [ ] password_hash (Argon2id)
- [ ] Regenerar sessão após login
- [ ] Rate limiting no endpoint de login

**Entrada de dados**
- [ ] Prepared statements em todas as queries
- [ ] htmlspecialchars na saída
- [ ] CSP configurado

**Sessões**
- [ ] HttpOnly + Secure
- [ ] SameSite=Strict

**Segurança geral**
- [ ] CSRF token (se usar cookies)
- [ ] X-Frame-Options: DENY
- [ ] Nunca usar unserialize com dados externos
- [ ] Uploads fora do webroot com verificação MIME
- [ ] Logs sem dados sensíveis

---

## Recursos

- OWASP PHP Security Cheat Sheet
- PHP Secure Configuration Guide
- Sans Top 25 Programming Errors
