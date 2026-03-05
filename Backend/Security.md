## Índice

- [1. Autenticação e Autorização em API REST com PHP + MySQL](#-1-autenticação-e-autorização-em-api-rest-com-php--mysql)
- [2. Validação de Entrada e Sanitização](#-2-validação-de-entrada-e-sanitização)
- [3. Uso de HTTPS em APIs REST com PHP + MySQL](#-3-uso-de-https-em-apis-rest-com-php--mysql)
- [4. Controle de Erros e Logs Seguros em PHP + MySQL](#-4-controle-de-erros-e-logs-seguros-em-php--mysql)
- [5. Proteção Contra Ataques Comuns em PHP](#-5-proteção-contra-ataques-comuns-em-php)
- [6. Criptografia e Armazenamento Seguro](#-6-criptografia-e-armazenamento-seguro)
- [7. Versionamento e Controle de Recursos em APIs REST com PHP](#-7-versionamento-e-controle-de-recursos-em-apis-rest-com-php)
- [8. Headers de Segurança em APIs REST com PHP](#-8-headers-de-segurança-em-apis-rest-com-php)
- [9. Testes e Monitoramento de Segurança em APIs REST com PHP](#-9-testes-e-monitoramento-de-segurança-em-apis-rest-com-php)
- [10. Documentação e Segurança da Documentação](#-10-documentação-e-segurança-da-documentação)

---


## **🔐 1. Autenticação e Autorização em API REST com PHP + MySQL**

## **🧠 Conceitos fundamentais**

**Autenticação** é o processo de verificar **quem é o usuário** — geralmente via e-mail e senha. Ao ser autenticado, o sistema confirma que aquela identidade é válida.

**Autorização** é o processo de verificar **o que aquele usuário pode fazer** — quais recursos e ações ele tem permissão de acessar. Um usuário pode estar autenticado e mesmo assim não ter permissão para uma determinada ação.

### **🔑 Mecanismos comuns de autenticação em APIs REST**

| **Mecanismo**   | **Como funciona**                                                          | **Quando usar**                          |
| --------------- | -------------------------------------------------------------------------- | ---------------------------------------- |
| JWT             | Token assinado e autocontido, enviado no header `Authorization: Bearer`    | APIs stateless, mobile, SPAs             |
| API Keys        | Chave fixa gerada por usuário/app, enviada via header ou query string      | Integrações machine-to-machine           |
| OAuth2          | Protocolo de delegação de autorização via tokens de acesso e refresh       | Login social (Google, GitHub), multi-app |
| Basic Auth      | Credenciais em base64 no header — só seguro com HTTPS                     | Ambientes internos simples               |
| Session/Cookies | Sessão no servidor, cookie no cliente — comum em apps tradicionais         | Apps web monolíticos                     |

### **🎫 O que é JWT (JSON Web Token)?**

JWT é um **token compacto e autocontido** que carrega informações (claims) sobre o usuário, assinadas digitalmente. Sua estrutura é:

```
header.payload.assinatura
```

- **Header**: algoritmo de assinatura (ex: HS256)
- **Payload**: dados do usuário (id, email, papel, expiração)
- **Assinatura**: garante que o token não foi alterado

Por ser **stateless**, o servidor não precisa armazenar a sessão — basta verificar a assinatura e a expiração.

### **🏷️ Autorização por papel (RBAC)**

Role-Based Access Control (RBAC) é o modelo mais comum: cada usuário tem um **papel** (role) como `admin`, `usuario`, `moderador`, e cada papel define quais ações são permitidas. Isso é armazenado no banco e, para conveniência, embutido no token JWT.

---

## **📌 Objetivo**

- Implementar autenticação via **e-mail e senha**.

- Gerar e verificar **tokens JWT assinados**.

- **Autorizar acesso** com base no token.

- Validar permissões do usuário (autorização por papel).

## **🧱 Estrutura geral do projeto**

```kotlin
/api

├── db.php → conexão com MySQL

├── login.php → autenticação e geração do token JWT

├── protected.php → rota protegida, só acessível com token válido

├── auth.php → middleware de validação do token

└── utils.php → funções auxiliares (JWT, base64url, etc)
```

## **🧩 Tabela de exemplo no MySQL**

```sql
CREATE TABLE usuarios (

id INT AUTO_INCREMENT PRIMARY KEY,

email VARCHAR(255) NOT NULL UNIQUE,

senha_hash VARCHAR(255) NOT NULL,

papel ENUM('admin', 'usuario') DEFAULT 'usuario'

);
```

## **🔌 db.php – Conexão segura com o MySQL**

```php
<?php

function conectarBD() {

return new PDO('mysql:host=localhost;dbname=api_seguranca;charset=utf8mb4', 'seu_usuario', 'sua_senha', [

PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,

PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC

]);

}
```

## **🛠️ utils.php – Funções JWT**

```php
<?php

// Nunca deixe a chave hardcoded em produção. Use variável de ambiente:
// $chaveSecreta = getenv('JWT_SECRET');
$chaveSecreta = 'sua-chave-secreta-segura'; // EXEMPLO APENAS — substitua por getenv()

// Base64 URL Safe

function base64url_encode($data) {

return rtrim(strtr(base64_encode($data), '+/', '-_'), '=');

}

function base64url_decode($data) {

return base64_decode(strtr($data, '-_', '+/'));

}

// Geração do token

function gerarJWT($payload, $chave) {

$header = base64url_encode(json_encode(['alg' => 'HS256', 'typ' => 'JWT']));

$payload = base64url_encode(json_encode($payload));

$assinatura = hash_hmac('sha256', "$header.$payload", $chave, true);

$assinatura = base64url_encode($assinatura);

return "$header.$payload.$assinatura";

}

// Validação do token

function verificarJWT($token, $chave) {

if (substr_count($token, '.') !== 2) return false;

list($headerB64, $payloadB64, $sigB64) = explode('.', $token);

$verifAss = base64url_encode(hash_hmac('sha256', "$headerB64.$payloadB64", $chave, true));

if (!hash_equals($verifAss, $sigB64)) return false;

$payload = json_decode(base64url_decode($payloadB64), true);

if (!$payload \|\| time() > $payload['exp']) return false;

return $payload;

}
```

## **🔑 login.php – Autenticação e geração do JWT**

```php
<?php

require 'db.php';

require 'utils.php';

$dados = json_decode(file_get_contents('php://input'), true);

$email = $dados['email'] ?? '';

$senha = $dados['senha'] ?? '';

if (!$email \|\| !$senha) {

http_response_code(400);

exit(json_encode(['erro' => 'Email e senha obrigatórios']));

}

$pdo = conectarBD();

$stmt = $pdo->prepare("SELECT \* FROM usuarios WHERE email = ?");

$stmt->execute([$email]);

$usuario = $stmt->fetch();

if (!$usuario \|\| !password_verify($senha, $usuario['senha_hash'])) {

http_response_code(401);

exit(json_encode(['erro' => 'Credenciais inválidas']));

}

$payload = [

'sub' => $usuario['id'],

'email' => $usuario['email'],

'papel' => $usuario['papel'],

'iat' => time(),

'exp' => time() + 3600

];

$token = gerarJWT($payload, $chaveSecreta);

echo json_encode(['token' => $token]);
```

> **Atenção:** O `papel` é embutido no token no momento do login. Se o papel do usuário for alterado no banco (ex: admin rebaixado), o token antigo **continuará válido até expirar**. Para cenários críticos, valide o papel consultando o banco a cada requisição, ou use tokens com expiração curta.

## **🔒 auth.php – Middleware de autorização via token**

```php
<?php

require 'utils.php';

// getallheaders() funciona nativamente no Apache/mod_php.
// No Nginx + PHP-FPM pode não estar disponível — use o fallback abaixo:
$headers = function_exists('getallheaders') ? getallheaders() : [];
if (empty($headers['Authorization'])) {
    // Fallback para Nginx/PHP-FPM
    $headers['Authorization'] = $_SERVER['HTTP_AUTHORIZATION'] ?? '';
}

$authHeader = $headers['Authorization'] ?? '';

$token = str_replace('Bearer ', '', $authHeader);

$usuario = verificarJWT($token, $chaveSecreta);

if (!$usuario) {

http_response_code(401);

exit(json_encode(['erro' => 'Token inválido ou expirado']));

}

// Você agora tem: $usuario['sub'], $usuario['email'], $usuario['papel']
```

## **🔐 protected.php – Endpoint protegido com verificação de papel**

```php
<?php

require 'auth.php';

// Exemplo: permitir apenas admins

if ($usuario['papel'] !== 'admin') {

http_response_code(403);

exit(json_encode(['erro' => 'Acesso não autorizado']));

}

echo json_encode([

'mensagem' => 'Bem-vindo, administrador!',

'usuario_id' => $usuario['sub']

]);
```

## **✅ Resumo do que você tem até aqui**

- Login com e-mail/senha via MySQL.

- Hash seguro com password_hash() / password_verify().

- Geração de JWT manual, com verificação de expiração e assinatura.

- Proteção de endpoints via auth.php.

- Autorização por papel (admin, usuario, etc.).

## **🧱 2. Validação de Entrada e Sanitização**

> Objetivo: garantir que **nenhum dado malicioso ou inválido** entre no seu sistema ou banco de dados.

## **🧨 Por que isso é crítico?**

Sem validação, sua API pode sofrer:

- **SQL Injection**

- **XSS (Cross-Site Scripting)**

- **Armazenamento de dados inconsistentes**

- **Quebras inesperadas na aplicação**

## **✅ Etapas principais**

1.  **Validação** → confirmar se o dado tem o formato esperado.

2.  **Sanitização** → limpar/remover elementos perigosos ou desnecessários.

## **🔒 Exemplos de ataques comuns**

### **🔥 SQL Injection**

```sql
email=admin@teste.com' OR 1=1 --
```

### **🔥 XSS**

```html
<script>alert('roubo de sessão')</script>
```

## **📌 Contexto de exemplo**

Suponha um endpoint para **cadastro de usuários** com os campos:

- email

- senha

- nome

## **🛠️ Exemplo com validação e sanitização**

```php
<?php

require 'db.php';

// Recebe JSON da requisição

$dados = json_decode(file_get_contents('php://input'), true);

// 1. Validação (campos obrigatórios e formato)

if (

empty($dados['email']) \|\|

empty($dados['senha']) \|\|

empty($dados['nome']) \|\|

!filter_var($dados['email'], FILTER_VALIDATE_EMAIL)

) {

http_response_code(400);

exit(json_encode(['erro' => 'Campos obrigatórios inválidos']));

}

// 2. Sanitização (limpar caracteres maliciosos)

// Atenção: FILTER_SANITIZE_EMAIL remove chars inválidos mas não garante e-mail válido após.
// Por isso a validação com FILTER_VALIDATE_EMAIL deve ser feita DEPOIS da sanitização.
$email = filter_var(trim($dados['email']), FILTER_SANITIZE_EMAIL);
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(400);
    exit(json_encode(['erro' => 'E-mail inválido']));
}

$nome = htmlspecialchars(trim($dados['nome']), ENT_QUOTES, 'UTF-8');

$senha = trim($dados['senha']);

// 3. Regras de negócios

if (strlen($senha) < 6) {

http_response_code(400);

exit(json_encode(['erro' => 'A senha deve ter no mínimo 6 caracteres']));

}

// 4. Inserção segura no banco (uso de prepared statements)

$pdo = conectarBD();

$stmt = $pdo->prepare("INSERT INTO usuarios (email, senha_hash, papel) VALUES (?, ?, ?)");

try {

$stmt->execute([

$email,

password_hash($senha, PASSWORD_DEFAULT),

'usuario'

]);

echo json_encode(['mensagem' => 'Usuário cadastrado com sucesso']);

} catch (PDOException $e) {

http_response_code(400);

echo json_encode(['erro' => 'Erro ao inserir: ' . $e->getMessage()]);

}
```

## **✅ Explicações das proteções**

| **Etapa**                              | **Proteção**                                      |
| -------------------------------------- | ------------------------------------------------- |
| FILTER_SANITIZE_EMAIL + FILTER_VALIDATE_EMAIL | Sanitiza e depois valida o e-mail (ordem importa) |
| htmlspecialchars()                     | Protege contra XSS                                |
| trim()                                 | Remove espaços escondidos (evita entradas falsas) |
| password_hash()                        | Hash seguro da senha                              |
| PDO::prepare + execute                 | Previne SQL Injection                             |
| try/catch                              | Controla exceções seguras                         |

## **⚠️ O que não fazer**

- ❌ Concatenar strings em SQL ("... WHERE email = '$email'")

- ❌ Aceitar HTML sem sanitização

- ❌ Confiar nos dados do frontend

- ❌ Ignorar campos inesperados no JSON

## **🔁 Extras (opcional)**

**Valide tamanho máximo dos campos**:

```php
if (strlen($nome) > 100) {
    exit(json_encode(['erro' => 'Nome muito longo']));
}
```

**Valide tipo de dados esperados (inteiros, datas, booleans)**:

```php
if (!is_numeric($idade)) { ... }
```

## **✅ Resumo**

- Validar é **confirmar que o dado é aceitável**.

- Sanitizar é **limpar o que não deveria estar ali**.

- Sempre use filter_var(), htmlspecialchars() e **prepared statements** com PDO.

- **Nunca confie no cliente**. Toda validação é feita **no backend**.

## **🔒 3. Uso de HTTPS em APIs REST com PHP + MySQL**

## **📌 O que é HTTPS?**

- HTTPS = HTTP + **SSL/TLS**

- Garante que a comunicação entre cliente e servidor seja:
  - **Criptografada**

  - **Íntegra**

  - **Autenticada**

## **🧭 Por que é obrigatório?**

### **Sem HTTPS:**

- Qualquer pessoa na rede pode ver:
  - Tokens JWT

  - E-mails, senhas

  - Dados sensíveis

- Vulnerável a ataques como:
  - **MITM (Man-in-the-Middle)**

  - **Sniffing de pacotes**

  - **Session hijacking**

### **Com HTTPS:**

- Os dados viajam **protegidos contra espionagem e alteração**.

- Segurança básica para qualquer API real.

## **✅ Como aplicar HTTPS em ambiente PHP**

Você deve **configurar o HTTPS no servidor web**, e o PHP só deve **exigir** e **verificar** essa conexão.

## **🛠️ Etapa 1: Configurar HTTPS no Apache ou Nginx**

### **🔐 A. Obtenha um certificado SSL**

- **Gratuito**: Let's Encrypt

- **Pago**: Com empresas como GoDaddy, Sectigo etc.

### **🔧 B. Configuração básica (exemplo com Apache)**

```apache
<VirtualHost \*:443>

ServerName api.exemplo.com

DocumentRoot /var/www/api

SSLEngine on

SSLCertificateFile /etc/letsencrypt/live/api.exemplo.com/fullchain.pem

SSLCertificateKeyFile /etc/letsencrypt/live/api.exemplo.com/privkey.pem

<Directory /var/www/api>

Options -Indexes

AllowOverride All

Require all granted

</Directory>

</VirtualHost>

\# Redirecionar HTTP para HTTPS

<VirtualHost \*:80>

ServerName api.exemplo.com

Redirect permanent / https://api.exemplo.com/

</VirtualHost>
```

## **🛡️ Etapa 2: Forçar HTTPS no PHP (proteção extra)**

### **🚫 Bloqueia requisições sem HTTPS**

```php
<?php

if (empty($_SERVER['HTTPS']) \|\| $_SERVER['HTTPS'] === 'off') {

http_response_code(403);

exit(json_encode(['erro' => 'Conexão insegura. Use HTTPS.']));

}
```

> **Coloque esse trecho no início de endpoints sensíveis**, como login, cadastro, troca de senha, etc.

## **🧪 Etapa 3: Testar HTTPS corretamente**

- Acesse sua API via https:// e não http://

- Teste redirecionamento automático

- Use ferramentas como:
  - SSL Labs Test

  - Postman com https://...

## **🔐 Etapa 4: HSTS (HTTP Strict Transport Security)**

> Evita que o navegador volte a usar HTTP.

### **Apache:**

```apache
Header always set Strict-Transport-Security "max-age=31536000; includeSubDomains"
```

## **⚠️ Atenção com desenvolvimento local**

Durante o desenvolvimento:

- Use localhost sem HTTPS apenas em ambiente controlado.

- Pode usar **certificados autoassinados** para simular HTTPS.

## **✅ Resumo**

| **Ação**                              | **Motivo**                                |
| ------------------------------------- | ----------------------------------------- |
| Ativar HTTPS                          | Criptografia do tráfego                   |
| Redirecionar HTTP → HTTPS             | Evita conexões inseguras                  |
| Verificar $\_SERVER\['HTTPS'\] no PHP | Bloqueia requisições inseguras            |
| Usar HSTS                             | Garante que navegadores sempre usem HTTPS |
| Nunca aceite tokens por HTTP          | Evita roubo de autenticação               |

## **🧾 4. Controle de Erros e Logs Seguros em PHP + MySQL**

## **🎯 Objetivo**

- **Proteger informações internas** da aplicação.

- **Evitar vazamentos de exceções, SQLs ou estruturas internas.**

- **Manter rastreabilidade** segura dos eventos importantes no sistema.

## **⚠️ Por que isso é importante?**

Se um erro não for tratado corretamente, o PHP pode exibir:

- Stack traces

- Nomes de arquivos e classes

- Queries SQL internas

- Variáveis de ambiente

> Um atacante pode usar isso para **mapear o sistema e preparar invasões.**

## **💣 Exemplo de risco (sem proteção)**

```php
<?php

$pdo = new PDO('mysql:host=localhost;dbname=api', 'user', 'senha');

$stmt = $pdo->query("SELECT \* FROM usuarios WHERE id = " . $_GET['id']);
```

### **Erro exposto:**

```nginx
Fatal error: Uncaught PDOException: SQLSTATE[42000]: Syntax error
```

## **✅ Boas práticas em PHP**

### **🔧 1. Desative exibição de erros em produção**

No php.ini:

```ini
display_errors = Off

log_errors = On

error_log = /var/log/php_errors.log

Ou diretamente no seu código:
```

```php
ini_set('display_errors', 0);

ini_set('log_errors', 1);

ini_set('error_log', __DIR__ . '/logs/php_errors.log');
```

> Em ambiente de produção, **nunca mostre mensagens de erro para o cliente.**

### **🧾 2. Retorne erros genéricos para a API**

#### **✅ Exemplo correto:**

```php
<?php

try {

$pdo = conectarBD();

// código seguro...

} catch (PDOException $e) {

http_response_code(500);

echo json_encode(['erro' => 'Erro interno no servidor']);

error_log("[DB ERROR] " . $e->getMessage());

}
```

- O cliente recebe:

```json
{"erro": "Erro interno no servidor"}
```

- O log armazena a exceção com mais detalhes **somente no servidor**.

### **🔐 3. Nunca logar dados sensíveis**

Evite logar:

- Senhas

- Tokens de autenticação

- Dados bancários, CPF, etc.

#### **❌ Errado:**

```php
error_log("Login falhou para {$email} com senha {$senha}");
```

#### **✅ Certo:**

```php
error_log("Login falhou para o e-mail {$email}");
```

### **📥 4. Logs seguros e organizados**

- Use arquivos dedicados, como auth.log, api.log, etc.

- Inclua:
  - IP do usuário ($\_SERVER\['REMOTE_ADDR'\])

  - Data e hora

  - Endpoint acessado ($\_SERVER\['REQUEST_URI'\])

  - ID do usuário autenticado (se disponível)

#### **Exemplo:**

```php
$usuarioId = $payload['sub'] ?? 'não autenticado';

$ip = $_SERVER['REMOTE_ADDR'] ?? 'ip desconhecido';

$rota = $_SERVER['REQUEST_URI'];

$data = date('Y-m-d H:i:s');

error_log("[$data] [$ip] [$rota] usuário {$usuarioId} tentou acesso sem permissão", 3, __DIR__ . '/logs/acesso.log');
```

### **📊 5. Categorize os erros por tipo**

| **Tipo de erro**              | **Código HTTP** |
| ----------------------------- | --------------- |
| Requisição malformada         | 400             |
| Não autenticado               | 401             |
| Acesso negado (sem permissão) | 403             |
| Recurso não encontrado        | 404             |
| Erro interno do servidor      | 500             |

#### **Exemplo:**

```php
http_response_code(403);

echo json_encode(['erro' => 'Acesso negado']);
```

## **🚫 Evite**

- Stack traces no frontend.

- Print de exceções sem try/catch.

- Uso de var_dump() ou die() em produção.

- Logs em arquivos públicos acessíveis por URL (como /logs/erros.log).

## **✅ Checklist final**

| **Item**                                  | **Status** |
| ----------------------------------------- | ---------- |
| Exibir erros desativado em produção       | ✅         |
| Logs ativados com log_errors = On         | ✅         |
| Mensagens genéricas no json_encode()      | ✅         |
| Detalhes dos erros salvos só em log local | ✅         |
| Dados sensíveis **nunca logados**         | ✅         |

## **🕵️ 5. Proteção Contra Ataques Comuns em PHP**

## **🧠 Visão geral**

APIs REST expostas à internet estão continuamente sob tentativas de exploração. Os ataques mais comuns exploram **entradas não validadas**, **configurações permissivas** e **comportamentos previsíveis**. Conhecer cada tipo é o primeiro passo para se defender.

| **Ataque** | **Vetor principal**              | **Impacto**                          |
| ---------- | -------------------------------- | ------------------------------------ |
| SQL Injection | Parâmetros de query/formulário | Leitura, alteração ou exclusão de dados |
| XSS           | Campos de texto armazenados    | Roubo de sessão, phishing            |
| CSRF          | Cookies de sessão              | Ações não autorizadas pelo usuário   |
| Brute Force   | Endpoint de login              | Acesso indevido a contas             |
| CORS aberto   | Header HTTP_ORIGIN             | Consumo da API por qualquer domínio  |
| Upload malicioso | Campo de upload             | Execução de código no servidor       |

---

## **🔥 1. SQL Injection**

### **❗O que é**

Manipulação de queries SQL via campos como id, email, etc.

### **❌ Exemplo inseguro:**

```php
$id = $_GET['id'];

$resultado = $pdo->query("SELECT \* FROM usuarios WHERE id = $id");
```

### **✅ Solução: Use prepared statements**

```php
$stmt = $pdo->prepare("SELECT \* FROM usuarios WHERE id = ?");

$stmt->execute([$id]);
```

> Nunca **concatene strings** em queries SQL — **sempre use prepare() com placeholders**.

## **💉 2. XSS (Cross-Site Scripting)**

### **❗O que é**

Entrada maliciosa armazenada no banco ou enviada na resposta, que executa **scripts no navegador da vítima**.

### **Exemplo de entrada:**

```html
<script>alert('pwned')</script>
```

### **✅ Solução: Escape/limpe saída com htmlspecialchars()**

#### **Ao armazenar ou exibir dados em HTML:**

```php
$nomeSeguro = htmlspecialchars($usuario['nome'], ENT_QUOTES, 'UTF-8');

echo "<h1>$nomeSeguro</h1>";
```

> Mesmo que sua API seja apenas backend, **proteja os dados** antes de entregar para UIs (React, Vue, etc.).

## **🔁 3. CSRF (Cross-Site Request Forgery)**

### **❗O que é**

Ataques via navegação automática que exploram **cookies persistentes** para enganar o usuário e forçar ações (ex: deletar conta).

### **Situação: mais comum em apps que usam cookies**

### **✅ Proteção em APIs REST:**

- Se usar **JWT no header**, **não precisa** de CSRF token.

- Se usar **cookies**, use:
  - SameSite=Strict ou Lax

  - HttpOnly e Secure

#### **Exemplo de configuração em setcookie:**

```php
setcookie('token', $jwt, [

'expires' => time() + 3600,

'path' => '/',

'secure' => true,

'httponly' => true,

'samesite' => 'Strict'

]);
```

> Para APIs REST, **evite autenticação via cookies** sempre que possível — prefira `Authorization: Bearer`.

## **🚫 4. Brute Force (força bruta)**

### **❗O que é**

Tentativas repetidas de login com várias senhas até acertar.

### **✅ Soluções:**

#### **A. Limite tentativas por IP/usuário**

```php
$tentativas = contarTentativasRecentes($email, $ip);

if ($tentativas >= 5) {

http_response_code(429);

exit(json_encode(['erro' => 'Muitas tentativas. Tente mais tarde.']));

}
```

#### **B. Atraso progressivo**

```php
sleep(pow(2, $tentativas)); // Exponencial: 2, 4, 8, etc
```

#### **C. Log de falhas**

```php
logarTentativaFalha($email, $_SERVER['REMOTE_ADDR']);
```

## **🌐 5. CORS mal configurado**

### **❗Risco**

Permitir que qualquer site consuma sua API:

```http
Access-Control-Allow-Origin: \*
```

### **✅ Solução: defina origens específicas**

```php
$origem = $_SERVER['HTTP_ORIGIN'] ?? '';

if (in_array($origem, ['https://app.empresa.com', 'https://admin.empresa.com'])) {

header("Access-Control-Allow-Origin: $origem");

header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE");

header("Access-Control-Allow-Headers: Authorization, Content-Type");

}
```

## **📦 6. Upload de arquivos maliciosos**

### **❗Risco**

Upload de .php, .js, .exe disfarçado de imagem.

### **✅ Soluções:**

#### **A. Verifique tipo MIME real**

```php
$finfo = finfo_open(FILEINFO_MIME_TYPE);

$tipo = finfo_file($finfo, $_FILES['arquivo']['tmp_name']);

if (!in_array($tipo, ['image/jpeg', 'image/png', 'application/pdf'])) {

exit(json_encode(['erro' => 'Tipo de arquivo não permitido']));

}
```

#### **B. Renomeie arquivos e remova extensão original**

```php
$novoNome = uniqid() . '.jpg'; // mesmo que tenha vindo como .php
```

#### **C. Armazene fora da pasta pública**

```php
move_uploaded_file($_FILES['arquivo']['tmp_name'], '/uploads_privados/' . $novoNome);
```

## **🛑 Resumo dos principais ataques e defesas**

| **Ataque**       | **Solução em PHP**                   |
| ---------------- | ------------------------------------ |
| SQL Injection    | prepare() e execute() com PDO        |
| XSS              | htmlspecialchars() na saída          |
| CSRF             | Headers seguros (SameSite, HttpOnly) |
| Brute Force      | Limite de tentativas + delay         |
| CORS             | Verificar HTTP_ORIGIN                |
| Upload malicioso | Verificação MIME + pasta segura      |

## **🧮 6. Criptografia e Armazenamento Seguro**

> Implementado em PHP + MySQL, com **exemplos práticos** para proteger senhas, dados sensíveis e arquivos.

## **🧠 Conceitos fundamentais**

Existem duas abordagens distintas para proteger dados — e confundi-las é um erro grave:

**Hash (resumo unidirecional):**
Transforma o dado em uma sequência irreversível. Não tem como "descriptografar" — só é possível verificar se uma entrada produz o mesmo hash. Ideal para **senhas**.
Exemplos: bcrypt, Argon2, SHA-256 *(este último não deve ser usado para senhas — muito rápido demais)*.

**Criptografia simétrica (reversível):**
Transforma o dado de forma que ele possa ser **recuperado com a chave correta**. Necessário quando você precisa ler o dado original (ex: CPF, número de cartão). A segurança depende de **proteger a chave**.
Exemplo: AES-256-CBC.

> **Nunca use hash onde precisa de criptografia e vice-versa.** Senha deve ir para hash — nunca criptografada com AES, porque descriptografá-la seria um risco. CPF deve ir para criptografia — não hash, porque você precisa exibi-lo depois.

## **🎯 Objetivo**

- **Proteger dados em repouso**: tudo que está salvo no banco ou no sistema de arquivos.

- Garantir que **mesmo que haja vazamento**, os dados sejam **inúteis sem a chave**.

## **📦 Tipos de proteção**

| **Tipo de dado** | **Proteção recomendada**                    |
| ---------------- | ------------------------------------------- |
| Senhas           | Hash com salt (bcrypt, Argon2)              |
| Dados pessoais   | Criptografia simétrica (AES)                |
| Tokens / chaves  | Criptografia com tempo de expiração         |
| Arquivos         | Restrição de acesso + criptografia opcional |

## **🔐 1. Armazenamento seguro de senhas (com hash)**

### **❗Nunca armazene senha como texto puro ou criptografada de forma reversível.**

### **✅ Use password_hash() e password_verify()**

```php
$senha = $_POST['senha'];

$hash = password_hash($senha, PASSWORD_DEFAULT);

// Armazene $hash no banco
```

#### **Para verificar:**

```php
$senha = $_POST['senha'];

$hashDoBanco = $usuario['senha_hash'];

if (password_verify($senha, $hashDoBanco)) {

echo 'Login OK';

}
```

> **Seguro, salgado e lento de propósito** → protege contra ataques de força bruta.

## **🔐 2. Criptografia de dados sensíveis (ex: CPF, chave PIX)**

### **✅ Use AES-256-CBC com openssl_encrypt()**

#### **Exemplo de criptografia:**

```php
$chave = 'minha-chave-256bits-super-segura'; // 32 caracteres

$iv = openssl_random_pseudo_bytes(16); // 128 bits

$cpf = '123.456.789-00';

$cifrado = openssl_encrypt($cpf, 'AES-256-CBC', $chave, 0, $iv);

// Armazene $cifrado e base64_encode($iv) no banco
```

#### **Descriptografar:**

```php
$iv = base64_decode($registro['iv']);

$cpf = openssl_decrypt($registro['cpf_criptografado'], 'AES-256-CBC', $chave, 0, $iv);
```

### **🛑 Atenção**

- Armazene o **IV separado**, em base64, para cada campo criptografado.

- Nunca reutilize o mesmo IV.

- **Nunca armazene a chave de criptografia no código-fonte**.
  - Use variáveis de ambiente (getenv('CHAVE_CRIPTO')) ou arquivos fora do webroot.

## **🔑 3. Proteção de tokens, UUIDs e identificadores**

Geração:

```php
$token = bin2hex(random_bytes(32)); // 64 chars
```

- Para tokens JWT:
  - Assine com HMAC SHA256 (como já vimos).
  - Armazene apenas se forem revogáveis (refresh tokens, blacklist, etc).

## **🧾 4. Proteção de arquivos enviados**

- Armazene **fora do /public ou /htdocs**.

Gere nomes únicos (evita acesso direto):

```php
$nomeSeg = hash('sha256', uniqid('', true)) . '.pdf';

move_uploaded_file($_FILES['doc']['tmp_name'], __DIR__ . '/uploads_privados/' . $nomeSeg);
```

Se for necessário armazenar criptografado:

```php
file_put_contents('/uploads_privados/' . $nomeSeg, openssl_encrypt(file_get_contents($_FILES['doc']['tmp_name']), 'AES-256-CBC', $chave, 0, $iv));
```

## **🔍 5. Proteção no banco de dados (MySQL)**

- Use tipos adequados:
  - VARCHAR(255) para hashes

  - TEXT para dados criptografados

- Não use colunas de texto puro para senhas, chaves, CPF, etc.

- Configure o MySQL para usar disco criptografado se possível (InnoDB Encryption).

## **✅ Checklist de criptografia segura**

| **Item**                        | **Está certo?** |
| ------------------------------- | --------------- |
| Senhas com password_hash()      | ✅              |
| Nada de MD5 ou SHA1 para senhas | ✅              |
| AES-256 para dados sensíveis    | ✅              |
| IV aleatório para cada operação | ✅              |
| Chave fora do repositório       | ✅              |
| Arquivos fora do webroot        | ✅              |

## **🧨 O que não fazer**

- ❌ md5($senha)

- ❌ base64_encode() como se fosse criptografia

- ❌ Guardar tokens em arquivos públicos

- ❌ Armazenar senhas criptografadas de forma reversível

## **🗂️ 7. Versionamento e Controle de Recursos em APIs REST com PHP**

## **🎯 Objetivo**

- **Evitar quebra de clientes existentes** quando a API evolui.

- **Organizar recursos REST** de forma clara, previsível e segura.

- Controlar exatamente o que é exposto — e como.

## **📦 1. Versionamento da API**

### **❗Por que é necessário?**

Imagine que sua API POST /usuarios muda de comportamento ou estrutura de resposta.  
Clientes antigos que consomem a versão anterior **quebram** se não houver controle de versão.

### **✅ Prática recomendada: versão na URL**

```http
GET /api/v1/usuarios

POST /api/v1/autenticacao

GET /api/v2/relatorios

- Fácil de entender, documentar e manter.

- Permite manter **múltiplas versões ativas**.
```

### **📁 Estrutura de diretórios com PHP**

```bash
/api

├── v1

│ ├── usuarios.php

│ └── login.php

└── v2

└── relatorios.php
```

### **✨ Roteador exemplo:**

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

### **🔁 Quando criar nova versão?**

- Mudanças **quebram compatibilidade**:
  - Campos renomeados ou removidos.

  - Semântica da resposta alterada.

  - Regras de negócios diferentes.

> Se só **adicionar campos** ou **melhorar performance**, não é necessário mudar a versão.

## **🧾 2. Controle de Recursos RESTful**

### **✅ Estruture seus endpoints de forma previsível e segura:**

```http
GET /api/v1/usuarios → lista usuários

GET /api/v1/usuarios/10 → dados do usuário 10

POST /api/v1/usuarios → criar usuário

PUT /api/v1/usuarios/10 → atualizar usuário 10

DELETE /api/v1/usuarios/10 → deletar usuário 10
```

## **🔐 3. Limite o que sua API retorna**

### **❗Risco: retornar dados sensíveis por engano**

```php
// NÃO FAÇA

echo json_encode($usuario); // contém senha_hash, etc.
```

### **✅ Faça manualmente ou com DTOs:**

```php
echo json_encode([

'id' => $usuario['id'],

'nome' => $usuario['nome'],

'email' => $usuario['email']

]);
```

## **📑 4. Paginação e filtros**

- **Nunca retorne todos os dados de uma vez**, especialmente listas grandes.

```http
GET /api/v1/usuarios?page=2&limit=10
```

### **Exemplo:**

```php
$page = max(1, (int)($_GET['page'] ?? 1));

$limit = min(100, (int)($_GET['limit'] ?? 10));

$offset = ($page - 1) \* $limit;

$stmt = $pdo->prepare("SELECT \* FROM usuarios LIMIT ? OFFSET ?");

$stmt->execute([$limit, $offset]);
```

## **🧼 5. Evite recursos ambíguos ou perigosos**

### **❌ Não use:**

```http
/api/runComando?sql=SELECT+\*+FROM+usuarios

/api/processarTudo
```

Esses endpoints são **inseguros, imprevisíveis e difíceis de manter**.

## **📋 6. Checklist de boas práticas**

| **Prática**                            | **Status** |
| -------------------------------------- | ---------- |
| Versionamento por URL (/api/v1/...)    | ✅         |
| Recursos RESTful (GET/POST/PUT/DELETE) | ✅         |
| Campos sensíveis ocultos               | ✅         |
| Paginação, filtros e ordenação         | ✅         |
| Documentação separada por versão       | ✅         |
| Nenhum endpoint genérico (ex: /exec)   | ✅         |

## **✅ Resumo**

- Mantenha **versões claras e separadas** de sua API.

- Estruture seus endpoints de forma **RESTful e previsível**.

- **Controle o que retorna** — evite vazar senhas, tokens, ou campos internos.

- Implemente **paginação e filtros** para não sobrecarregar o sistema.

## **🧰 8. Headers de Segurança em APIs REST com PHP**

## **🎯 Objetivo**

Aplicar cabeçalhos HTTP que:

- **Impedem execução de código malicioso**

- **Evitam que a API seja embutida em iframes**

- **Bloqueiam adivinhação de tipo de conteúdo**

- **Limitam compartilhamento entre domínios**

Esses headers **não substituem outras camadas de segurança**, mas são **defesas adicionais fundamentais**.

## **🔐 Como aplicar os headers em PHP**

Você pode aplicar headers:

- Diretamente nos arquivos .php com header()

- Centralmente via .htaccess (Apache) ou nginx.conf

## **✅ 1. X-Content-Type-Options: nosniff**

### **🔒 O que faz:**

Evita que navegadores **tentem adivinhar o tipo de conteúdo** (sniffing).

### **📦 PHP:**

```php
header("X-Content-Type-Options: nosniff");
```

## **✅ 2. X-Frame-Options: DENY**

### **🔒 O que faz:**

Impede que sua API (ou painel) seja **embutido em iframes**, protegendo contra **clickjacking**.

### **📦 PHP:**

```php
header("X-Frame-Options: DENY"); // ou SAMEORIGIN
```

## **✅ 3. Strict-Transport-Security**

### **🔒 O que faz:**

Informa ao navegador que o site **só pode ser acessado por HTTPS**.

### **📦 PHP:**

```php
header("Strict-Transport-Security: max-age=31536000; includeSubDomains");
```

> Só use se **HTTPS já estiver 100% ativado**, ou usuários ficarão sem acesso.

## **✅ 4. Content-Security-Policy (opcional para APIs REST)**

### **🔒 O que faz:**

Limita quais recursos (scripts, imagens, etc.) podem ser carregados.

### **Em APIs REST, o uso é mínimo, mas essencial se você expõe dashboards, Swagger UI, etc.**

### **📦 PHP:**

```php
header("Content-Security-Policy: default-src 'none'; frame-ancestors 'none';");
```

## **✅ 5. Referrer-Policy**

### **🔒 O que faz:**

Controla o que o navegador envia no cabeçalho Referer.

### **📦 PHP:**

```php
header("Referrer-Policy: no-referrer");
```

## **✅ 6. Access-Control-Allow-Origin (CORS)**

### **🔒 O que faz:**

Controla **quais domínios podem acessar sua API** via browser (cross-origin).

### **📦 Exemplo seguro:**

```php
$origensPermitidas = ['https://app.meusistema.com'];

$origem = $_SERVER['HTTP_ORIGIN'] ?? '';

if (in_array($origem, $origensPermitidas)) {

header("Access-Control-Allow-Origin: $origem");

header("Access-Control-Allow-Headers: Authorization, Content-Type");

header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");

header("Access-Control-Allow-Credentials: true");

}
```

## **📁 Exemplo completo de headers em PHP**

```php
<?php

header("Content-Type: application/json");

header("X-Content-Type-Options: nosniff");

header("X-Frame-Options: DENY");

header("Strict-Transport-Security: max-age=31536000; includeSubDomains");

header("Referrer-Policy: no-referrer");

header("Access-Control-Allow-Origin: https://app.meusistema.com");

header("Access-Control-Allow-Headers: Authorization, Content-Type");

header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE");
```

## **🌐 Como aplicar via .htaccess (Apache)**

```apache
Header always set X-Content-Type-Options "nosniff"

Header always set X-Frame-Options "DENY"

Header always set Referrer-Policy "no-referrer"

Header always set Strict-Transport-Security "max-age=31536000; includeSubDomains"
```

## **✅ Checklist dos headers essenciais**

| **Header**                  | **Proteção**                               | **Aplicar?** |
| --------------------------- | ------------------------------------------ | ------------ |
| X-Content-Type-Options      | Bloqueia sniffing de conteúdo              | ✅           |
| X-Frame-Options             | Impede clickjacking                        | ✅           |
| Strict-Transport-Security   | Força uso de HTTPS                         | ✅           |
| Referrer-Policy             | Evita vazamento de URLs                    | ✅           |
| Content-Security-Policy     | Bloqueia carregamento de recursos externos | ⚠️ se UI     |
| Access-Control-Allow-Origin | Controla consumo da API                    | ✅           |

## **🧪 9. Testes e Monitoramento de Segurança em APIs REST com PHP**

## **🎯 Objetivo**

- **Identificar vulnerabilidades** antes que sejam exploradas.

- **Rastrear atividades suspeitas** em tempo real.

- Garantir que a API continue segura **após atualizações, integrações ou mudanças de comportamento.**

## **🔍 1. Testes de Segurança**

### **✅ A. Testes Automatizados (SAST e DAST)**

#### **SAST – Static Application Security Testing (Código-fonte)**

Ferramentas que analisam seu código PHP e apontam falhas como:

- SQL injection por mysqli_query

- Uso inseguro de eval(), $\_GET, $\_POST, etc.

**Ferramentas recomendadas:**

| **Ferramenta** | **Tipo** | **Descrição**                                |
| -------------- | -------- | -------------------------------------------- |
| **Psalm**      | SAST     | Análise estática para PHP                    |
| **PHPStan**    | SAST     | Detecta bugs e problemas de segurança        |
| **SonarQube**  | SAST     | Auditoria de segurança e qualidade de código |
| **Semgrep**    | SAST     | Detecta padrões de código perigosos          |

#### **DAST – Dynamic Application Security Testing (Aplicação rodando)**

**Simula ataques reais** contra sua API (sem ver o código):

| **Ferramenta**               | **Tipo** | **Descrição**                              |
| ---------------------------- | -------- | ------------------------------------------ |
| **OWASP ZAP**                | DAST     | Teste automático contra XSS, SQLi, etc.    |
| **Burp Suite**               | DAST     | Intercepta requisições para testes manuais |
| **Postman Security Scanner** | DAST     | Testes básicos de segurança                |

### **✅ B. Testes manuais (Pentest)**

- Simula um invasor real.

- Usa ataques como:
  - Injeção de comandos SQL

  - Escalada de privilégios

  - Bypass de autenticação

  - Descoberta de endpoints ocultos

> Pode ser feito internamente ou por **consultores de segurança especializados**.

## **📈 2. Monitoramento e Logs Seguros**

### **✅ A. Logging de eventos de segurança**

**Eventos que devem ser logados:**

- Tentativas de login (falhas e sucessos)

- Acesso negado a endpoints

- Mudança de senha

- Criação ou exclusão de dados sensíveis

- Requisições com erros 4xx/5xx

- Atividades fora do padrão (ex: muitos acessos em segundos)

#### **Exemplo em PHP:**

```php
function logEvento($mensagem, $arquivo = 'logs/seguranca.log') {

$ip = $_SERVER['REMOTE_ADDR'] ?? 'IP-desconhecido';

$rota = $_SERVER['REQUEST_URI'];

$data = date('Y-m-d H:i:s');

file_put_contents($arquivo, "[$data] [$ip] [$rota] $mensagem\\n", FILE_APPEND);

}
```

### **✅ B. Rastreamento por usuário**

Sempre que possível, registre o ID do usuário autenticado:

```php
logEvento("Usuário {$usuario['id']} tentou acessar recurso não autorizado");
```

## **🚨 3. Alertas e Limites**

### **✅ A. Bloqueio automático por tentativas**

```php
$falhas = contarFalhasRecentes($email, $ip);

if ($falhas >= 5) {

http_response_code(429);

exit(json_encode(['erro' => 'Acesso bloqueado temporariamente']));

}
```

### **✅ B. Notificações e monitoramento**

Ferramentas para isso:

| **Ferramenta**        | **Função**                      |
| --------------------- | ------------------------------- |
| Grafana + Loki        | Visualização e alerta de logs   |
| ELK Stack (Elastic)   | Centralização de logs           |
| Sentry                | Erros e exceções em tempo real  |
| UptimeRobot, Cronitor | Verifica disponibilidade da API |

## **🔁 4. Auditoria e Retenção**

- **Guarde logs por no mínimo 6 meses**

- Aplique criptografia ou proteção de permissões (chmod)

- Evite armazenar:
  - Senhas

  - Tokens

  - Dados bancários

## **✅ Checklist de Testes e Monitoramento**

| **Item**                                   | **Status** |
| ------------------------------------------ | ---------- |
| Verificação automática de código (SAST)    | ✅         |
| Testes dinâmicos com OWASP ZAP ou Burp     | ✅         |
| Logs de login, erros, acessos negados      | ✅         |
| Identificação de usuário e IP nos logs     | ✅         |
| Limite de tentativas e bloqueio automático | ✅         |
| Armazenamento seguro e auditável de logs   | ✅         |
| Alertas visuais/sonoros (Grafana, Sentry)  | ✅         |

## **📜 10. Documentação e Segurança da Documentação**

## **🎯 Objetivo**

- Fornecer **documentação útil e acessível** para desenvolvedores legítimos.

- **Evitar exposição acidental** de informações internas ou sensíveis.

- **Proteger sua API** contra engenharia reversa e ataques automatizados.

## **⚠️ Por que isso é um risco?**

Uma documentação mal gerenciada pode:

- Expôr endpoints ocultos ou perigosos.

- Revelar dados sensíveis ou tokens de exemplo reais.

- Descrever estruturas internas (banco, queries, lógica).

- Ajudar um invasor a planejar um ataque mais eficaz.

## **🧾 1. Ferramentas comuns de documentação**

| **Ferramenta**      | **Utilidade**                     |
| ------------------- | --------------------------------- |
| Swagger/OpenAPI     | Interface interativa de endpoints |
| Postman Collections | Requisições prontas com exemplos  |
| Markdown + Git      | Documentação técnica versionada   |

## **🧰 2. Riscos mais comuns**

| **Risco**                          | **Consequência**                 |
| ---------------------------------- | -------------------------------- |
| Tokens reais nos exemplos          | Vazamento de credenciais         |
| Endpoints internos documentados    | Acesso a funções restritas       |
| Documentação pública sem controle  | Qualquer pessoa consome a API    |
| Stack traces ou erros nos exemplos | Exposição de detalhes do backend |

## **✅ 3. Boas práticas para segurança da documentação**

### **🔐 A. Proteja o acesso à documentação interativa (Swagger, Redoc, etc.)**

```php
// Em um index de Swagger

session_start();

if (!isset($_SESSION['usuario_autenticado']) \|\| $_SESSION['papel'] !== 'admin') {

http_response_code(403);

exit('Acesso restrito');

}
```

> Ou proteja com **autenticação HTTP básica**, se for ambiente controlado.

### **🧼 B. Nunca use dados reais nos exemplos**

#### **❌ Errado:**

```json
{

"email": "admin@empresa.com",

"token": "eyJhbGciOiJIUzI1NiJ9..."

}
```

#### **✅ Certo:**

```json
{

"email": "usuario@example.com",

"token": "Bearer {seu_token_aqui}"

}
```

### **📁 C. Separe documentação por ambiente e versão**

- Documente /api/v1, /api/v2 separadamente.

- Não exponha:
  - Endpoints internos (ex: /admin/exec)

  - Estruturas do banco de dados

  - Diretórios ou rotas de debug

### **🔏 D. Documente permissões e escopos**

Para cada endpoint, informe claramente:

| **Endpoint** | **Método** | **Requer token?** | **Papel necessário** |
| ------------ | ---------- | ----------------- | -------------------- |
| /usuarios    | GET        | Sim               | admin                |
| /relatorios  | POST       | Sim               | usuario              |
| /login       | POST       | Não               | N/A                  |

### **🛑 E. Nunca expor documentação com ambiente ativo sem autenticação**

Se você está usando Swagger em produção:

- Proteja com token.

- Ou desative em produção:

```php
if ($ambiente === 'producao') {

exit('Documentação desabilitada.');

}
```

## **🧰 4. Postman – boas práticas**

- Use **variáveis de ambiente** ({{url}}, {{token}}).

- Evite salvar tokens de produção em coleções.

- Compartilhe apenas coleções **filtradas**, com os endpoints públicos e controlados.

## **📋 5. Checklist de segurança da documentação**

| **Item**                                         | **Status** |
| ------------------------------------------------ | ---------- |
| Sem tokens reais                                 | ✅         |
| Sem exposição de endpoints internos              | ✅         |
| Swagger / Redoc protegido com login ou bloqueado | ✅         |
| Versão da API documentada                        | ✅         |
| Campos e permissões bem definidos                | ✅         |
| Documentação não pública (se for API privada)    | ✅         |

## **✅ Resumo**

- Documentar é essencial, mas deve ser feito com **cuidado extremo**.

- **Proteger a documentação** é tão importante quanto proteger a API.

- O que estiver documentado está **potencialmente visível para um atacante**.
