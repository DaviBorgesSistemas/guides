# 🔒 Guia Exaustivo de Segurança para Backend em Golang
**Versão 1.0 | Baseado em Go 1.22+ | OWASP Top 10 & Go Security Best Practices**

---

## 📚 Índice (TOC)

1. Gerenciamento de Dependências e Módulos  
2. Autenticação e Gerenciamento de Sessão  
3. Validação e Sanitização de Entrada  
4. Configuração Segura do Ambiente e do Servidor  
5. Proteção contra Ataques Específicos  
6. Criptografia e Proteção de Dados  
7. Práticas de Codificação Segura  
8. Ferramentas e Checklist Final  

---

# 1. Gerenciamento de Dependências e Módulos

## 1.1 Fundamentos do go.mod e go.sum

O sistema de módulos do Go é o pilar da segurança de dependências.

```bash
go mod init github.com/seuprojeto/secureapi
go get github.com/gorilla/mux@v1.8.1
```

- `go.mod` → define versão do Go e dependências  
- `go.sum` → hashes criptográficos das dependências  

⚠️ **ERRADO:** Ignorar `go.sum`  
✅ **CORRETO:** Versionar `go.sum` e nunca editar manualmente  

---

## 1.2 Verificação de Vulnerabilidades

| Ferramenta      | Finalidade                         | Comando                 |
|----------------|----------------------------------|--------------------------|
| govulncheck     | CVEs na stdlib e deps           | `govulncheck ./...`      |
| nancy           | Checagem de dependências        | `nancy go.sum`           |
| Snyk            | Scanner completo                | `snyk test`              |
| deps.dev        | Metadados de dependências       | API / CLI                |

```bash
go install golang.org/x/vuln/cmd/govulncheck@latest
govulncheck -json ./... > vuln-report.json
```

---

## 1.3 Evitando Dependências Maliciosas

- Evite **typosquatting**
- Use:

```bash
go mod verify
export GOPROXY=https://proxy.golang.org,direct
export GOSUMDB=sum.golang.org
```

---

## 1.4 Atualização Segura

```bash
go list -u -m all
go get -u=patch ./...
go get github.com/gorilla/mux@v1.8.1
```

---

# 2. Autenticação e Sessão

## 2.1 Hash de Senha

❌ Nunca use MD5/SHA1  
✅ Use bcrypt:

```go
import "golang.org/x/crypto/bcrypt"

func hashPassword(password string) (string, error) {
    bytes, err := bcrypt.GenerateFromPassword([]byte(password), bcrypt.DefaultCost)
    return string(bytes), err
}
```

---

## 2.2 JWT Seguro

```go
token := jwt.NewWithClaims(jwt.SigningMethodRS256, jwt.MapClaims{
    "sub": userID,
    "exp": time.Now().Add(15 * time.Minute).Unix(),
})
```

---

## 2.3 Sessões

```go
store.Options = &sessions.Options{
    HttpOnly: true,
    Secure:   true,
    SameSite: http.SameSiteStrictMode,
}
```

---

## 2.4 Rate Limiting

```go
var limiter = rate.NewLimiter(5, 10)
```

---

## 2.5 2FA (TOTP)

```go
valid := totp.Validate(code, secret)
```

---

# 3. Validação de Entrada

## 3.1 SQL Injection

❌ Errado:

```go
query := "SELECT * FROM users WHERE name = '" + userInput + "'"
```

✅ Correto:

```go
db.Query("SELECT * FROM users WHERE name = ?", userInput)
```

---

## 3.2 XSS

```go
sanitized := bluemonday.StrictPolicy().Sanitize(userInput)
```

---

## 3.3 Command Injection

```go
exec.Command("ls", filepath.Clean(userInput))
```

---

## 3.4 Path Traversal

```go
reqPath := filepath.Join(base, filepath.Clean(r.URL.Path))
```

---

## 3.5 Upload Seguro

- Limite tamanho  
- Valide MIME  
- Renomeie com UUID  

---

## 3.6 SSRF

- Bloqueie IPs privados  
- Defina timeout  
- Evite redirects  

---

## 3.7 Mass Assignment

Use DTOs:

```go
type CreateUserDTO struct {
    Name string
    Email string
}
```

---

# 4. Configuração Segura

## 4.1 Variáveis de Ambiente

```go
os.Getenv("DB_PASSWORD")
```

---

## 4.2 Headers de Segurança

```go
w.Header().Set("X-Frame-Options", "DENY")
```

---

## 4.3 Timeouts

```go
srv := &http.Server{
    ReadTimeout: 5 * time.Second,
}
```

---

## 4.4 Desativar Debug

Nunca exponha pprof em produção.

---

## 4.5 Slowloris

```go
ReadHeaderTimeout: 5 * time.Second
```

---

# 5. Ataques Específicos

## 5.1 CSRF

```go
csrf.Protect([]byte(os.Getenv("CSRF_AUTH_KEY")))
```

---

## 5.2 IDOR

Sempre valide ownership:

```sql
WHERE id = ? AND user_id = ?
```

---

## 5.3 Race Condition

```go
mu.Lock()
defer mu.Unlock()
```

---

## 5.4 Panic Recovery

```go
defer func() {
    if err := recover(); err != nil {
        http.Error(w, "Internal Error", 500)
    }
}()
```

---

# 6. Criptografia

## 6.1 AES-GCM

```go
gcm.Seal(nonce, nonce, plaintext, nil)
```

---

## 6.2 Token Seguro

```go
rand.Read(bytes)
```

---

## 6.3 HMAC

```go
hmac.New(sha256.New, key)
```

---

## 6.4 TLS 1.3

```go
MinVersion: tls.VersionTLS13
```

---

## 6.5 Vault

```go
client.Logical().Read("secret/data/db")
```

---

# 7. Codificação Segura

## 7.1 Erros

❌ Nunca retorne erro bruto  
✅ Log interno + resposta genérica  

---

## 7.2 Timeout com Context

```go
context.WithTimeout(ctx, 3*time.Second)
```

---

## 7.3 Validação

```go
validate.Struct(user)
```

---

## 7.4 Logging

```go
slog.Info("login_attempt")
```

---

## 7.5 Memory Leak

Sempre:

```go
defer resp.Body.Close()
```

---

# 8. Ferramentas e Checklist

## 8.1 Ferramentas

- gosec  
- staticcheck  
- golangci-lint  
- govulncheck  

---

## 8.2 Fuzzing

```go
f.Fuzz(func(t *testing.T, data []byte) {})
```

---

## 8.3 Checklist

### Dependências
- go mod verify no CI  
- sem CVEs críticos  

### Autenticação
- bcrypt / Argon2  
- JWT seguro  
- 2FA  

### Validação
- Prepared statements  
- Sanitização HTML  

### Configuração
- TLS 1.3  
- Headers ativos  

### Código
- Sem math/rand  
- Context com timeout  

### Testes
- gosec  
- fuzzing  

---

# 🧠 Considerações Finais

| Peculiaridade | Impacto | Recomendação |
|--------------|--------|-------------|
| Goroutines   | Race conditions | Use `-race` |
| Ponteiros    | Memory leaks | Evite unsafe |
| interface{}  | Perda de tipo | Use structs |
| net/http     | Timeout zero | Configure |

---

# ✅ Conclusão

Segurança em Go é um **processo contínuo**.  
Automatize com:

- gosec  
- govulncheck  
- golangci-lint  

---

## 🔗 Referências

- OWASP Go Cheat Sheet  
- Go Security Policy  
- Google Vulnerability Database  