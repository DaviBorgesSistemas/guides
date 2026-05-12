# 🔒 Guia Exaustivo de Segurança para PHP Backend

## 📑 Índice

1. [Gerenciamento de dependências com Composer](#1-gerenciamento-de-dependências-com-composer)
2. [Autenticação e gerenciamento de sessão](#2-autenticação-e-gerenciamento-de-sessão)
3. [Validação e sanitização de entrada](#3-validação-e-sanitização-de-entrada)
4. [Configuração segura do ambiente](#4-configuração-segura-do-ambiente)
5. [Proteção contra ataques específicos](#5-proteção-contra-ataques-específicos)
6. [Criptografia e proteção de dados](#6-criptografia-e-proteção-de-dados)
7. [Práticas de codificação segura](#7-práticas-de-codificação-segura)
8. [Ferramentas e checklist final](#8-ferramentas-e-checklist-final)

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

---

### XSS

```php
echo htmlspecialchars($_GET['name'], ENT_QUOTES | ENT_HTML5, 'UTF-8');
```

---

### Command Injection

```php
system("ls -la " . escapeshellarg($_GET['file']));
```

---

### Path Traversal

```php
$baseDir = realpath('/var/www/uploads');
$requested = realpath($baseDir . '/' . $_GET['file']);

if ($requested === false || strpos($requested, $baseDir) !== 0) {
    die('Arquivo inválido');
}
```

---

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

---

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

---

### Clickjacking

```php
header('X-Frame-Options: DENY');
```

---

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

---

### HMAC

```php
$hmac = hash_hmac('sha256', $data, $secretKey);
```

---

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

---

### Validação

```php
$email = filter_input(INPUT_POST, 'email', FILTER_VALIDATE_EMAIL);
```

---

### Logging

```php
error_log(json_encode($logEntry));
```

---

## 8. Ferramentas e checklist final

### Ferramentas

```bash
composer require --dev phpstan/phpstan
composer require --dev vimeo/psalm
composer require --dev rector/rector
```

---

### Execução

```bash
composer audit
vendor/bin/phpstan analyse
vendor/bin/psalm --taint-analysis
```

---

## ✅ Checklist OWASP

### Antes de desenvolver

* Usar composer.lock
* Instalar security advisories
* Configurar análise estática

### Autenticação

* password_hash (Argon2id)
* Regenerar sessão
* Rate limiting

### Entrada de dados

* Prepared statements
* htmlspecialchars
* CSP

### Sessões

* HttpOnly + Secure
* SameSite=Strict

### Segurança geral

* CSRF token
* X-Frame-Options
* Nunca usar unserialize

---

## 🔚 Script final de verificação

```bash
#!/bin/bash
echo "=== Security Audit ==="
composer audit

echo "=== PHPStan ==="
vendor/bin/phpstan analyse

echo "=== Psalm ==="
vendor/bin/psalm --taint-analysis
```

---

## 📚 Recursos

* OWASP PHP Security Cheat Sheet
* PHP Secure Configuration Guide
* Sans Top 25 Programming Errors
