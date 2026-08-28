# 🔐 watermark.js — Ferramenta de Direitos Autorais

Aplica múltiplas camadas de marcas d'água de autoria em projetos com suporte a **Node.js, Flutter, Go, PHP e HTML/CSS/SCSS**.

---

## Instalação

Coloque `watermark.js` na **raiz do seu projeto**. Nenhuma dependência externa — usa apenas Node.js puro.

---

## Configuração

Edite a seção `CONFIG` no topo do arquivo:

```js
const CONFIG = {
  author:      "Seu Nome",
  email:       "email@exemplo.com",
  year:        new Date().getFullYear(),
  website:     "https://seusite.com",
  projectName: "MeuProjeto",

  backendPath:  "./backend",    // Node.js
  frontendPath: "./frontend",   // Flutter (contém lib/)
  goPath:       "./go-service", // Go  — deixe "" para ignorar
  phpPath:      "./php-app",    // PHP — deixe "" para ignorar
  webPath:      "./web",        // HTML/CSS/SCSS — deixe "" para ignorar
};
```

Caminhos com valor `""` ou `null` são silenciosamente ignorados.

---

## Uso

```bash
# Aplicar todas as marcas d'água
node watermark.js

# Verificar quais arquivos estão marcados
node watermark.js --verify

# Remover marcas (útil para testes)
node watermark.js --remove
```

---

## O que é aplicado por linguagem

### Node.js — `.js` `.ts` `.mjs` `.cjs`
```js
/**
 * @copyright © 2026 Seu Nome <email@exemplo.com>
 * @token     A3F9C2D1E5B7F890
 * @wm:A3F9C2D1E5B7F890
 * Todos os direitos reservados.
 */
```
Módulo gerado: `backend/_copyright.js` com objeto `_COPYRIGHT` e método `verify()`.

---

### Flutter — `.dart`
```dart
// © 2026 Seu Nome <email@exemplo.com>
// Token   : A3F9C2D1E5B7F890
// @wm:A3F9C2D1E5B7F890
// Todos os direitos reservados.
```
Módulo gerado: `frontend/lib/_copyright.dart` com classe `AppCopyright` e getter `isAuthentic`.

---

### Go — `.go`
```go
// © 2026 Seu Nome <email@exemplo.com>
// Token   : A3F9C2D1E5B7F890
// @wm:A3F9C2D1E5B7F890
// Todos os direitos reservados.

package main
```
O cabeçalho fica **antes** do `package` (convenção Go).
Arquivo gerado: `go-service/copyright.go` com `var Copyright` struct embutida no binário.
O nome do pacote é detectado automaticamente lendo o `main.go`.

---

### PHP — `.php`
```php
<?php
/**
 * @copyright © 2026 Seu Nome <email@exemplo.com>
 * @token     A3F9C2D1E5B7F890
 * @wm:A3F9C2D1E5B7F890
 * Todos os direitos reservados.
 */
```
O bloco é inserido **após** `<?php` (posição correta para não quebrar o parser).
Arquivo gerado: `php-app/_copyright.php` com classe `AppCopyright` e método `isAuthentic()` via `hash('sha256', ...)`.

---

### HTML — `.html` `.htm`
```html
<!DOCTYPE html>
<!--
  © 2026 Seu Nome <email@exemplo.com>
  Token   : A3F9C2D1E5B7F890
  @wm:A3F9C2D1E5B7F890
  Todos os direitos reservados.
-->
```
Inserido após `<!DOCTYPE html>` quando presente, ou no topo do arquivo.

---

### CSS / SCSS / SASS — `.css` `.scss` `.sass`
```css
/**
 * © 2026 Seu Nome <email@exemplo.com>
 * Token   : A3F9C2D1E5B7F890
 * @wm:A3F9C2D1E5B7F890
 * Todos os direitos reservados.
 */
```

---

### PNGs — esteganografia via chunk `tEXt`
Imagens nos diretórios de assets recebem um chunk `tEXt` invisível ao olho humano:
```
© 2026 Seu Nome | email@exemplo.com | token:A3F9C2D1...
```
Diretórios verificados automaticamente: `assets/`, `images/`, `public/` dentro de cada path configurado.

---

### Arquivo `.copyright`
JSON gerado na raiz com todos os dados de autoria e prova criptográfica:
```json
{
  "author":      "Seu Nome",
  "token":       "A3F9C2D1E5B7F890",
  "fingerprint": "sha256-completo-64-chars...",
  "proof":       "hash-de-verificacao...",
  "createdAt":   "2026-01-15T..."
}
```

---

## Estrutura de pastas esperada

```
meu-projeto/
├── watermark.js              ← este script
├── .copyright                ← gerado automaticamente
│
├── backend/                  ← Node.js
│   ├── _copyright.js         ← gerado automaticamente
│   └── src/**/*.{js,ts}
│
├── frontend/                 ← Flutter
│   └── lib/
│       ├── _copyright.dart   ← gerado automaticamente
│       └── **/*.dart
│
├── go-service/               ← Go (opcional)
│   ├── copyright.go          ← gerado automaticamente
│   └── **/*.go
│
├── php-app/                  ← PHP (opcional)
│   ├── _copyright.php        ← gerado automaticamente
│   └── **/*.php
│
└── web/                      ← HTML/CSS/SCSS (opcional)
    ├── **/*.html
    ├── **/*.css
    └── **/*.scss
```

---

## Camadas de proteção

| # | Técnica                          | Linguagens               | Dificuldade de remover |
|---|----------------------------------|--------------------------|------------------------|
| 1 | Cabeçalho em comentário          | Todas                    | Fácil                  |
| 2 | Token único `@wm:...`            | Todos os arquivos fonte  | Média                  |
| 3 | Módulo/classe de assinatura      | JS, Dart, Go, PHP        | Difícil                |
| 4 | Fingerprint SHA-256 verificável  | Módulos + `.copyright`   | Difícil                |
| 5 | Chunk `tEXt` oculto em PNGs      | Assets de qualquer stack | Muito difícil          |
| 6 | `.copyright` com proof hash      | Raiz do projeto          | Verificável            |

---

## Verificando a assinatura de um PNG

```js
// verify-png.js
const { readFileSync } = require("fs");

function readPNGText(file) {
  const buf = readFileSync(file);
  let offset = 8;
  while (offset < buf.length - 4) {
    const len  = buf.readUInt32BE(offset);
    const type = buf.slice(offset + 4, offset + 8).toString();
    if (type === "tEXt") {
      const data = buf.slice(offset + 8, offset + 8 + len);
      const ni   = data.indexOf(0);
      console.log("Keyword:", data.slice(0, ni).toString());
      console.log("Value  :", data.slice(ni + 1).toString());
    }
    if (type === "IEND") break;
    offset += 12 + len;
  }
}

readPNGText(process.argv[2]);
```

```bash
node verify-png.js web/assets/logo.png
# Keyword: Copyright
# Value  : © 2026 Seu Nome | email@exemplo.com | token:A3F9C2D1...
```

---

## Combinando com Git (recomendado)

```bash
# Assine seus commits com GPG — prova irrefutável de autoria
gpg --gen-key
git config --global user.signingkey SUA_CHAVE
git config --global commit.gpgsign true
git commit -S -m "initial commit"
```

O histórico de commits assinados + `.copyright` cria uma linha do tempo criptograficamente verificável da sua autoria, independente de qual linguagem ou stack você usa.
