# Autenticação Avançada e Uploads em Node.js

## Índice

1. [Cookies x Tokens](#1-cookies-x-tokens)
2. [Sessions com Redis](#2-sessions-com-redis)
3. [Refresh Token com Rotação e Revogação](#3-refresh-token-com-rotação-e-revogação)
4. [OAuth2 e Login Social](#4-oauth2-e-login-social)
5. [RBAC e Permissões por Middleware](#5-rbac-e-permissões-por-middleware)
6. [Uploads com Multer](#6-uploads-com-multer)
7. [Validação de Tipo e Tamanho](#7-validação-de-tipo-e-tamanho)
8. [Streams para Upload e Download Grande](#8-streams-para-upload-e-download-grande)
9. [Compressão](#9-compressão)
10. [Armazenamento Local x S3](#10-armazenamento-local-x-s3)
11. [Presigned URL](#11-presigned-url)
12. [CDN](#12-cdn)
13. [Antivírus e Limpeza](#13-antivírus-e-limpeza)
14. [Checklist](#14-checklist)

JWT básico, hash de senha e rate limit estão em `06-seguranca-nodejs.md` e `03-arquitetura-backend.md`. Aqui o foco é o que vem depois.

---

## 1. Cookies x Tokens

A pergunta real é **onde o cliente guarda a credencial** e **se o servidor guarda estado**.

### Onde guardar

| | Cookie `HttpOnly` | `localStorage` + header `Authorization` |
|---|---|---|
| Roubo via XSS | JS não lê o cookie | Qualquer script lê o token |
| CSRF | Vulnerável, exige mitigação | Imune (header não é enviado sozinho) |
| Envio | Automático pelo navegador | Manual em cada request |
| Mobile / API de terceiros | Incômodo | Natural |

Regra prática:

- **Web (SPA ou SSR) do mesmo domínio**: cookie `HttpOnly; Secure; SameSite=Lax`.
- **Mobile, CLI, API consumida por terceiros**: `Authorization: Bearer`.
- Evite `localStorage` para tokens de longa duração.

### Cookie seguro

```ts
res.cookie("access_token", token, {
  httpOnly: true,          // inacessível ao JS
  secure: true,            // só HTTPS
  sameSite: "lax",         // mitiga CSRF na maioria dos casos
  path: "/",
  maxAge: 15 * 60 * 1000,
});
```

Com `SameSite=Lax`, requisições `POST` entre sites não enviam o cookie. Se precisar de `SameSite=None` (front em outro domínio), adicione token CSRF.

Leitura do cookie:

```ts
import cookieParser from "cookie-parser";
app.use(cookieParser());
// req.cookies.access_token
```

## 2. Sessions com Redis

Sessão em memória (padrão do `express-session`) some a cada restart e não funciona com várias instâncias. Use Redis.

```bash
npm i express-session connect-redis redis
npm i -D @types/express-session
```

```ts
// src/infra/session.ts
import session from "express-session";
import { RedisStore } from "connect-redis";
import { createClient } from "redis";

const redis = createClient({ url: process.env.REDIS_URL });
await redis.connect();

export const sessionMiddleware = session({
  store: new RedisStore({ client: redis, prefix: "sess:" }),
  secret: process.env.SESSION_SECRET!,
  name: "sid",
  resave: false,
  saveUninitialized: false,   // não cria sessão para visitante anônimo
  rolling: true,              // renova o TTL a cada request
  cookie: {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 1000 * 60 * 60 * 8,
  },
});
```

Tipando a sessão:

```ts
declare module "express-session" {
  interface SessionData {
    userId: string;
  }
}
```

### Login e logout

```ts
app.post("/auth/login", async (req, res) => {
  const user = await authService.validateCredentials(req.body.email, req.body.password);

  // Gera novo ID de sessão no login: previne session fixation
  req.session.regenerate((err) => {
    if (err) throw err;
    req.session.userId = user.id;
    res.json({ id: user.id, name: user.name });
  });
});

app.post("/auth/logout", (req, res) => {
  req.session.destroy(() => {
    res.clearCookie("sid");
    res.status(204).end();
  });
});
```

Com `app.set("trust proxy", 1)` atrás de proxy/load balancer, senão o cookie `secure` não é emitido.

## 3. Refresh Token com Rotação e Revogação

Fluxo:

1. Login devolve **access token** (JWT, 15 min) e **refresh token** (opaco, 7 a 30 dias).
2. Quando o access expira, o cliente chama `/auth/refresh` com o refresh.
3. O servidor **troca**: invalida o refresh usado e emite um novo par (rotação).
4. Se um refresh **já usado** aparecer de novo, é sinal de roubo: revoga a família inteira.

### Modelo

O refresh token é uma string aleatória. No banco guarda-se só o **hash** (SHA-256 basta, pois a entropia já é alta; bcrypt é desnecessário aqui).

```prisma
model RefreshToken {
  id        String    @id @default(uuid())
  userId    String
  familyId  String                      // identifica a cadeia de rotações de um login
  tokenHash String    @unique
  expiresAt DateTime
  usedAt    DateTime?
  revokedAt DateTime?
  createdAt DateTime  @default(now())
  user      User      @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId])
  @@index([familyId])
}
```

### Emissão

```ts
// src/modules/auth/tokens.ts
import { randomBytes, createHash, randomUUID } from "node:crypto";
import jwt from "jsonwebtoken";
import { prisma } from "../../infra/prisma";

const REFRESH_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const sha256 = (v: string) => createHash("sha256").update(v).digest("hex");

export function signAccessToken(userId: string, role: string) {
  return jwt.sign({ sub: userId, role }, process.env.JWT_SECRET!, { expiresIn: "15m" });
}

export async function issueRefreshToken(userId: string, familyId = randomUUID()) {
  const token = randomBytes(48).toString("base64url");
  await prisma.refreshToken.create({
    data: {
      userId,
      familyId,
      tokenHash: sha256(token),
      expiresAt: new Date(Date.now() + REFRESH_TTL_MS),
    },
  });
  return token;
}
```

### Rotação com detecção de reuso

```ts
export async function rotateRefreshToken(token: string) {
  const record = await prisma.refreshToken.findUnique({
    where: { tokenHash: sha256(token) },
    include: { user: true },
  });
  if (!record) throw new AppError("Refresh token inválido", 401);

  // Reuso: token já trocado ou revogado => derruba a família toda
  if (record.usedAt || record.revokedAt) {
    await prisma.refreshToken.updateMany({
      where: { familyId: record.familyId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
    throw new AppError("Sessão inválida, faça login novamente", 401);
  }
  if (record.expiresAt < new Date()) throw new AppError("Refresh token expirado", 401);

  // updateMany com condição garante atomicidade se duas requisições chegarem juntas
  const { count } = await prisma.refreshToken.updateMany({
    where: { id: record.id, usedAt: null },
    data: { usedAt: new Date() },
  });
  if (count === 0) throw new AppError("Refresh token já utilizado", 401);

  return {
    accessToken: signAccessToken(record.userId, record.user.role),
    refreshToken: await issueRefreshToken(record.userId, record.familyId),
  };
}
```

### Revogação

- **Logout**: revoga a família do dispositivo.
- **Trocar senha / "sair de todos os dispositivos"**: `updateMany({ where: { userId }, data: { revokedAt: new Date() } })`.
- **Access token já emitido** continua válido até expirar (por isso 15 min). Para corte imediato, mantenha uma denylist no Redis do `jti` com TTL igual ao tempo restante do token.
- Limpeza periódica: apague tokens expirados com um job (`DELETE FROM "RefreshToken" WHERE "expiresAt" < now() - interval '7 days'`).

## 4. OAuth2 e Login Social

### Authorization Code Flow (com PKCE)

1. Seu backend redireciona o usuário para o provedor (Google, GitHub) com `client_id`, `redirect_uri`, `scope`, `state` e `code_challenge`.
2. O usuário autoriza; o provedor redireciona de volta com `code` e `state`.
3. Seu backend troca o `code` (+ `code_verifier`) por tokens, **servidor a servidor**.
4. Você obtém o perfil, cria ou vincula o usuário local e emite **sua** sessão/JWT.

- `state`: valor aleatório guardado em cookie; previne CSRF no callback.
- PKCE: `code_verifier` aleatório + `code_challenge = SHA256(verifier)`; protege o `code` contra interceptação. Use sempre, mesmo em backend.
- O OAuth2 apenas autoriza; a identidade vem do **OpenID Connect** (`id_token`, scope `openid email profile`).

### Implementação com `openid-client`

```bash
npm i openid-client
```

```ts
// src/modules/auth/google.ts
import * as client from "openid-client";

const config = await client.discovery(
  new URL("https://accounts.google.com"),
  process.env.GOOGLE_CLIENT_ID!,
  process.env.GOOGLE_CLIENT_SECRET!,
);
const redirectUri = `${process.env.APP_URL}/auth/google/callback`;
const oauthCookie = { httpOnly: true, secure: true, sameSite: "lax", maxAge: 10 * 60 * 1000 } as const;

router.get("/google", async (_req, res) => {
  const codeVerifier = client.randomPKCECodeVerifier();
  const state = client.randomState();

  const url = client.buildAuthorizationUrl(config, {
    redirect_uri: redirectUri,
    scope: "openid email profile",
    code_challenge: await client.calculatePKCECodeChallenge(codeVerifier),
    code_challenge_method: "S256",
    state,
  });

  res.cookie("oauth_verifier", codeVerifier, oauthCookie);
  res.cookie("oauth_state", state, oauthCookie);
  res.redirect(url.href);
});

router.get("/google/callback", async (req, res) => {
  const currentUrl = new URL(`${process.env.APP_URL}${req.originalUrl}`);

  // valida state e troca o code por tokens
  const tokens = await client.authorizationCodeGrant(config, currentUrl, {
    pkceCodeVerifier: req.cookies.oauth_verifier,
    expectedState: req.cookies.oauth_state,
  });
  res.clearCookie("oauth_verifier");
  res.clearCookie("oauth_state");

  const claims = tokens.claims()!;
  if (!claims.email_verified) throw new AppError("E-mail não verificado", 403);

  const user = await findOrCreateSocialUser({
    provider: "google",
    providerId: claims.sub,
    email: claims.email as string,
    name: claims.name as string,
  });

  // emite o mesmo par de tokens do login normal (seção 3)
  res.cookie("refresh_token", await issueRefreshToken(user.id), refreshCookieOptions);
  res.redirect(`${process.env.FRONT_URL}/app`);
});
```

### Cuidados

- Identifique o usuário pelo `sub` do provedor, não pelo e-mail (e-mail muda).
- Só vincule por e-mail se `email_verified` for verdadeiro; caso contrário permite sequestro de conta.
- `redirect_uri` exata e registrada no console do provedor.
- Guarde `client_secret` em variável de ambiente.
- Prefira bibliotecas mantidas (`openid-client`, `arctic`, `passport`) a implementar o protocolo na mão.
- Usuários só-social não têm senha: a coluna de hash precisa ser nullable.

---

## 5. RBAC e Permissões por Middleware

RBAC (Role-Based Access Control): o usuário tem papéis; papéis têm permissões; a rota exige uma permissão.

### Princípio

- Verifique **permissão** (`post:delete`), não papel (`isAdmin`) nas rotas. O papel pode mudar de significado, a permissão não.
- A decisão vem do servidor, a partir do usuário autenticado. Nunca de campo enviado pelo cliente.
- Role no JWT é cache: serve para decisões baratas, mas fica desatualizada até o access token expirar. Para ações sensíveis, consulte o banco.

### Mapa de permissões

Para poucos papéis, um mapa em código é suficiente e versionado:

```ts
// src/shared/permissions.ts
export const ROLE_PERMISSIONS = {
  user:   ["post:read", "post:create", "post:update:own", "post:delete:own"],
  editor: ["post:read", "post:create", "post:update", "post:delete:own"],
  admin:  ["post:read", "post:create", "post:update", "post:delete", "user:manage"],
} as const;

export type Role = keyof typeof ROLE_PERMISSIONS;
export type Permission = (typeof ROLE_PERMISSIONS)[Role][number];

export const can = (role: Role, permission: Permission) =>
  (ROLE_PERMISSIONS[role] as readonly string[]).includes(permission);
```

Se papéis precisarem ser editados em runtime pela interface, passe para tabelas `roles`, `permissions` e `role_permissions` (N:N), com cache em Redis.

### Middlewares

```ts
// src/shared/middlewares/auth.ts
import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

declare global {
  namespace Express {
    interface Request {
      user?: { id: string; role: Role };
    }
  }
}

export function authenticate(req: Request, _res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  const token = header?.startsWith("Bearer ") ? header.slice(7) : req.cookies?.access_token;
  if (!token) throw new AppError("Não autenticado", 401);

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET!) as jwt.JwtPayload;
    req.user = { id: payload.sub as string, role: payload.role };
    next();
  } catch {
    throw new AppError("Token inválido ou expirado", 401);
  }
}

export const authorize =
  (...permissions: Permission[]) =>
  (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) throw new AppError("Não autenticado", 401);
    if (!permissions.every((p) => can(req.user!.role, p))) {
      throw new AppError("Sem permissão", 403);
    }
    next();
  };
```

`401` = não sabemos quem você é. `403` = sabemos, mas você não pode.

Em Express 5, handlers `async` e middlewares que lançam erro são capturados pelo handler global automaticamente.

### Uso nas rotas

```ts
router.get("/", authenticate, authorize("post:read"), controller.list);
router.post("/", authenticate, authorize("post:create"), controller.create);
router.delete("/:id", authenticate, authorize("post:delete"), controller.remove);
```

## 6. Uploads com Multer

Multer processa `multipart/form-data` (o `express.json()` não faz isso).

```bash
npm i multer
npm i -D @types/multer
```

### Armazenamento em disco

```ts
// src/shared/upload.ts
import multer from "multer";
import { randomUUID } from "node:crypto";
import path from "node:path";

const UPLOAD_DIR = path.resolve("uploads");

export const uploadToDisk = multer({
  storage: multer.diskStorage({
    destination: UPLOAD_DIR,
    // Nome gerado pelo servidor: nunca confie no originalname
    filename: (_req, file, cb) => cb(null, `${randomUUID()}${path.extname(file.originalname).toLowerCase()}`),
  }),
  limits: { fileSize: 5 * 1024 * 1024, files: 5 },
});
```

## 7. Validação de Tipo e Tamanho

### Camadas

1. **Tamanho**: `limits.fileSize` no Multer, que interrompe o stream ao estourar. Complemente com `client_max_body_size` no Nginx.
2. **Extensão e MIME declarado**: filtro rápido, mas **o cliente controla ambos**. Serve só para rejeitar cedo.
3. **Conteúdo real (magic bytes)**: a validação que importa.

### fileFilter (primeira barreira)

```ts
const ALLOWED = new Set(["image/jpeg", "image/png", "image/webp"]);

export const imageUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED.has(file.mimetype)) return cb(new AppError("Tipo de arquivo não permitido", 415));
    cb(null, true);
  },
});
```

### Magic bytes

```bash
npm i file-type
```

```ts
import { fileTypeFromBuffer } from "file-type";

export async function assertRealType(buffer: Buffer, allowed: string[]) {
  const type = await fileTypeFromBuffer(buffer);
  if (!type || !allowed.includes(type.mime)) {
    throw new AppError("Conteúdo do arquivo não corresponde a um tipo permitido", 415);
  }
  return type; // { ext, mime } confiáveis para usar no nome e Content-Type
}

// uso
const type = await assertRealType(req.file!.buffer, ["image/jpeg", "image/png", "image/webp"]);
```

Para arquivo em disco, use `fileTypeFromFile(path)` e apague o arquivo se for rejeitado.

## 8. Streams para Upload e Download Grande

Ler o arquivo inteiro com `readFile` carrega tudo na RAM. Com stream, o consumo é constante (alguns KB), qualquer que seja o tamanho.

### Download com stream

```ts
import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { pipeline } from "node:stream/promises";

router.get("/files/:id/download", authenticate, async (req, res) => {
  const file = await filesService.getOwned(req.user!.id, req.params.id); // { path, name, mime }
  const { size } = await stat(file.path);

  res.setHeader("Content-Type", file.mime);
  res.setHeader("Content-Length", size);
  res.setHeader("Content-Disposition", `attachment; filename*=UTF-8''${encodeURIComponent(file.name)}`);

  await pipeline(createReadStream(file.path), res);
});
```

`pipeline` propaga erros e destrói os streams se o cliente desconectar (`.pipe()` não faz isso e vaza descritores).

## 9. Compressão

### Respostas HTTP

```ts
import compression from "compression";

app.use(compression({ threshold: 1024 })); // gzip/deflate acima de 1 KB
```

- Comprime JSON, HTML, CSS, JS e texto.
- Não comprime imagem, vídeo, zip, pdf (já comprimidos): gasto de CPU sem ganho.
- Em produção, prefira comprimir no Nginx/CDN (com Brotli) e liberar o Node.

## 10. Armazenamento Local x S3

### Disco local

- Prós: simples, sem custo extra, sem latência de rede.
- Contras: não funciona com várias instâncias (cada uma vê um disco diferente), some em container efêmero, sem replicação nem backup embutidos, escala limitada.
- Serve para: desenvolvimento, aplicação single-server com volume persistente, arquivos temporários.

### Object storage (S3, R2, MinIO, GCS)

- Prós: durabilidade, escala ilimitada, funciona com N instâncias e containers efêmeros, integra com CDN, URLs assinadas, lifecycle (expiração automática).
- Contras: latência de rede, custo de saída de dados (egress), dependência do provedor.
- Serve para: praticamente todo upload de produção.

### Cliente S3 (compatível com MinIO e R2)

```bash
npm i @aws-sdk/client-s3 @aws-sdk/s3-request-presigner @aws-sdk/lib-storage
```

```ts
// src/infra/s3.ts
import { S3Client, PutObjectCommand, DeleteObjectCommand } from "@aws-sdk/client-s3";

export const s3 = new S3Client({
  region: process.env.S3_REGION,
  endpoint: process.env.S3_ENDPOINT,        // omita na AWS; use para MinIO/R2
  forcePathStyle: !!process.env.S3_ENDPOINT, // MinIO exige
  credentials: process.env.S3_ACCESS_KEY
    ? { accessKeyId: process.env.S3_ACCESS_KEY, secretAccessKey: process.env.S3_SECRET_KEY! }
    : undefined,                             // em produção AWS prefira IAM Role
});
export const BUCKET = process.env.S3_BUCKET!;
```

## 11. Presigned URL

URL temporária e assinada que dá permissão a **uma** operação em **um** objeto. O arquivo trafega direto entre cliente e S3, sem passar pelo seu servidor.

### Upload direto do navegador

Fluxo:

1. Cliente pede permissão: `POST /files/upload-url` com `{ filename, mime, size }`.
2. API valida (usuário, tipo, tamanho), gera a `key` e devolve a URL assinada.
3. Cliente envia com `PUT` direto para o S3.
4. Cliente avisa a API (`POST /files/:id/confirm`) ou o S3 notifica por evento; a API verifica o objeto (`HeadObject`) e só então marca como ativo.

```ts
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { PutObjectCommand, GetObjectCommand, HeadObjectCommand } from "@aws-sdk/client-s3";
import { z } from "zod";

const ALLOWED_MIME = ["image/jpeg", "image/png", "application/pdf"] as const;
const MAX_SIZE = 10 * 1024 * 1024;

const uploadUrlSchema = z.object({
  filename: z.string().min(1).max(255),
  mime: z.enum(ALLOWED_MIME),
  size: z.number().int().positive().max(MAX_SIZE),
});

router.post("/upload-url", authenticate, async (req, res) => {
  const { filename, mime, size } = uploadUrlSchema.parse(req.body);
  const key = `users/${req.user!.id}/uploads/${randomUUID()}`;

  const file = await prisma.file.create({
    data: { ownerId: req.user!.id, key, mime, size, originalName: filename, status: "PENDING" },
  });

  const url = await getSignedUrl(
    s3,
    new PutObjectCommand({ Bucket: BUCKET, Key: key, ContentType: mime, ContentLength: size }),
    { expiresIn: 300 }, // 5 minutos
  );

  res.status(201).json({ id: file.id, url, headers: { "Content-Type": mime } });
});

router.post("/:id/confirm", authenticate, async (req, res) => {
  const file = await prisma.file.findFirstOrThrow({
    where: { id: req.params.id, ownerId: req.user!.id, status: "PENDING" },
  });

  // Confere o que realmente foi enviado: o cliente pode ter mentido
  const head = await s3.send(new HeadObjectCommand({ Bucket: BUCKET, Key: file.key }));
  if (head.ContentLength !== file.size || head.ContentType !== file.mime) {
    throw new AppError("Arquivo enviado não confere", 400);
  }

  await prisma.file.update({ where: { id: file.id }, data: { status: "UPLOADED" } });
  res.json({ ok: true });
});
```

Cliente:

```ts
const { url, headers } = await api.post("/files/upload-url", { filename: f.name, mime: f.type, size: f.size });
await fetch(url, { method: "PUT", headers, body: f });
await api.post(`/files/${id}/confirm`);
```

`ContentLength` e `ContentType` assinados fazem o S3 rejeitar o upload se não baterem. Para limite flexível de tamanho, use `createPresignedPost` com a condição `content-length-range`.

Requer CORS configurado no bucket (origem do front, método `PUT`).

## 12. CDN

A CDN (CloudFront, Cloudflare, Bunny) mantém cópias dos arquivos em servidores próximos do usuário, reduzindo latência, banda de saída da origem e custo.

### Arquitetura típica

```
Cliente  ->  CDN (cache de borda)  ->  S3 privado (origem)
```

- Bucket privado, acessível apenas pela CDN (CloudFront Origin Access Control).
- Domínio próprio: `cdn.meusite.com`.

## 13. Antivírus e Limpeza

### Antivírus com ClamAV

Todo arquivo enviado por usuário e depois baixado por outros (ou processado por documentos Office/PDF) deve ser escaneado.

```yaml
# docker-compose.yml
  clamav:
    image: clamav/clamav:stable
    ports: ["3310:3310"]
```

```bash
npm i clamscan
```

```ts
import NodeClam from "clamscan";

const clam = await new NodeClam().init({
  clamdscan: { host: process.env.CLAMAV_HOST, port: 3310, timeout: 60_000 },
  preference: "clamdscan",
});

export async function assertClean(stream: Readable) {
  const { isInfected, viruses } = await clam.scanStream(stream);
  if (isInfected) throw new AppError(`Arquivo infectado: ${viruses.join(", ")}`, 422);
}
```

## 14. Checklist

### Autenticação

- [ ] Web: cookie `HttpOnly; Secure; SameSite`. Mobile/API: Bearer.
- [ ] Access token curto (5 a 15 min); refresh opaco, hash no banco, rotação a cada uso.
- [ ] Reuso de refresh derruba a família; refresh trocado a cada login.
- [ ] Trocar senha revoga todas as sessões e refresh tokens.
- [ ] Sessões em Redis, `regenerate()` no login, `destroy()` no logout.
- [ ] OAuth2 com `state` + PKCE; vínculo por `sub`, e por e-mail só se verificado.
- [ ] Permissões por middleware (`authorize("perm")`); propriedade do recurso no service.
- [ ] Tenant e usuário vêm do token, nunca do body.

### Uploads

- [ ] Limite de tamanho e de quantidade no Multer/proxy.
- [ ] Tipo validado por magic bytes, não por extensão/MIME declarado.
- [ ] Nome do arquivo gerado pelo servidor; `originalname` só como metadado.
- [ ] Arquivos grandes por stream (`pipeline`), nunca `readFile`/buffer em memória.
- [ ] Produção em S3 privado, upload por presigned URL com expiração curta.
- [ ] CDN na frente, nomes imutáveis, `Cache-Control` longo.
- [ ] Antivírus em arquivos de terceiros; quarentena até a verificação.
- [ ] Arquivos temporários e órfãos limpos por job e lifecycle rules.

## Referências

- OWASP Session Management Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html
- OWASP File Upload Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html
- RFC 9700 (OAuth 2.0 Security Best Current Practice): https://www.rfc-editor.org/rfc/rfc9700
- openid-client: https://github.com/panva/openid-client
- Multer: https://github.com/expressjs/multer
- AWS SDK v3 para S3: https://docs.aws.amazon.com/AWSJavaScriptSDK/v3/latest/client/s3/
- Node.js Streams: https://nodejs.org/api/stream.html
