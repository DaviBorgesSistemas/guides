# Segurança Avançada e Cloud em Node.js

> Complementa o guia `06-seguranca-nodejs.md` (dependências, senhas, validação, headers, CSRF/SSRF, DoS). Aqui entram protocolos de identidade, criptografia aplicada, OWASP API Top 10, noções de pentest e a infraestrutura onde o Node roda.

## Índice

1. [OAuth2 completo](#1-oauth2-completo)
2. [OpenID Connect](#2-openid-connect)
3. [Criptografia aplicada: envelope encryption e KMS](#3-criptografia-aplicada-envelope-encryption-e-kms)
4. [OWASP API Security Top 10 aplicado a Node](#4-owasp-api-security-top-10-aplicado-a-node)
5. [Noções de pentest](#5-noções-de-pentest)
6. [AWS essencial](#6-aws-essencial)
7. [IAM: permissões corretas](#7-iam-permissões-corretas)
8. [Kubernetes](#8-kubernetes)
9. [Docker Swarm](#9-docker-swarm)
10. [Serverless com Node](#10-serverless-com-node)
11. [Checklist final](#11-checklist-final)

---

## 1. OAuth2 completo

OAuth2 é um protocolo de **autorização delegada**: um cliente obtém acesso limitado a recursos de um usuário sem receber a senha dele. Ele **não** diz quem é o usuário (isso é OpenID Connect).

### Tokens

- **Access token**: curto (5 a 15 min), enviado em `Authorization: Bearer`. Pode ser JWT ou opaco.
- **Refresh token**: longo, usado só contra o AS para obter novos access tokens. Use **rotação** (cada uso emite um novo e invalida o anterior) e detecte reuso.
- **Scopes**: permissões pedidas (`orders:read`). O RS valida scope por endpoint.

### Fluxos (grants)

| Fluxo | Quando usar |
| --- | --- |
| **Authorization Code + PKCE** | Padrão para web, SPA e mobile (usuário envolvido) |
| **Client Credentials** | Máquina a máquina, sem usuário (serviço → serviço) |
| **Device Code** | TVs, CLIs, dispositivos sem teclado |
| **Refresh Token** | Renovar sessão sem pedir login |
| ~~Implicit~~ | Obsoleto, não use |
| ~~Password (ROPC)~~ | Obsoleto, não use |

OAuth 2.1 consolida isso: Authorization Code exige PKCE; Implicit e Password foram removidos.

### 1.1 Authorization Code com PKCE

PKCE (Proof Key for Code Exchange) impede que um código de autorização interceptado seja trocado por token por outro cliente.

Sequência:

1. Cliente gera `code_verifier` (aleatório, 43 a 128 chars) e `code_challenge = BASE64URL(SHA256(verifier))`.
2. Redireciona o usuário ao AS com `code_challenge`, `state` e `scope`.
3. Usuário autentica e consente; AS redireciona de volta com `code` e `state`.
4. Cliente confere `state` e troca `code` + `code_verifier` por tokens.
5. AS recalcula o hash do verifier e compara com o challenge.

```ts
import { randomBytes, createHash } from 'node:crypto';

const b64url = (b: Buffer) => b.toString('base64url');

export function createPkce() {
  const verifier = b64url(randomBytes(32));
  const challenge = b64url(createHash('sha256').update(verifier).digest());
  return { verifier, challenge };
}

// 1) iniciar login (rota /auth/login)
app.get('/auth/login', async (req, reply) => {
  const { verifier, challenge } = createPkce();
  const state = b64url(randomBytes(16));

  // guarda no servidor (sessão) ou cookie httpOnly assinado
  req.session.set('oauth', { verifier, state });

  const url = new URL(`${process.env.ISSUER}/authorize`);
  url.search = new URLSearchParams({
    response_type: 'code',
    client_id: process.env.CLIENT_ID!,
    redirect_uri: process.env.REDIRECT_URI!,
    scope: 'openid profile email offline_access',
    state,
    code_challenge: challenge,
    code_challenge_method: 'S256',
  }).toString();

  return reply.redirect(url.toString());
});

// 2) callback
app.get('/auth/callback', async (req, reply) => {
  const { code, state } = req.query as { code: string; state: string };
  const saved = req.session.get('oauth');
  if (!saved || saved.state !== state) return reply.code(400).send({ message: 'Invalid state' });

  const res = await fetch(`${process.env.ISSUER}/token`, {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'authorization_code',
      code,
      redirect_uri: process.env.REDIRECT_URI!,
      client_id: process.env.CLIENT_ID!,
      client_secret: process.env.CLIENT_SECRET!, // só para clients confidenciais (backend)
      code_verifier: saved.verifier,
    }),
  });
  if (!res.ok) return reply.code(401).send({ message: 'Token exchange failed' });

  const tokens = await res.json(); // { access_token, id_token, refresh_token, expires_in }
  // valide o id_token (seção 2), crie sessão local e guarde tokens no servidor
  return reply.redirect('/');
});
```

Pontos críticos:

- **`redirect_uri` com correspondência exata** registrada no AS; nada de wildcard.
- **`state`** protege contra CSRF no login; sempre confira.
- Em SPA/mobile (client público) não existe `client_secret`; PKCE é a proteção.
- Prefira o padrão **BFF**: o backend faz o fluxo e guarda tokens no servidor, entregando ao navegador só um cookie de sessão httpOnly. Tokens em `localStorage` são roubáveis por XSS.

### 1.3 Validando access tokens no Resource Server

Valide **assinatura (via JWKS), `iss`, `aud`, `exp`** e scopes. Use `jose`, que busca e cacheia as chaves públicas do AS.

```ts
import { createRemoteJWKSet, jwtVerify } from 'jose';

const jwks = createRemoteJWKSet(new URL(`${process.env.ISSUER}/.well-known/jwks.json`));

export async function authenticate(req: FastifyRequest, reply: FastifyReply) {
  const token = req.headers.authorization?.match(/^Bearer (.+)$/)?.[1];
  if (!token) return reply.code(401).send({ message: 'Missing token' });

  try {
    const { payload } = await jwtVerify(token, jwks, {
      issuer: process.env.ISSUER!,
      audience: process.env.API_AUDIENCE!,
      algorithms: ['RS256'], // nunca aceite "none" nem permita o cliente escolher o alg
    });
    req.auth = { sub: payload.sub!, scopes: String(payload.scope ?? '').split(' ') };
  } catch {
    return reply.code(401).send({ message: 'Invalid token' });
  }
}

export const requireScope = (scope: string) => async (req: FastifyRequest, reply: FastifyReply) => {
  if (!req.auth.scopes.includes(scope)) return reply.code(403).send({ message: 'Insufficient scope' });
};

app.get('/orders', { preHandler: [authenticate, requireScope('orders:read')] }, listOrders);
```

Para tokens opacos, use **introspection** (RFC 7662) no AS, com cache curto.

---

## 2. OpenID Connect

OIDC é uma camada de **identidade** sobre o OAuth2. Adiciona:

- **ID Token**: JWT assinado com claims sobre a autenticação (`sub`, `iss`, `aud`, `exp`, `iat`, `nonce`, `email`, `name`).
- **Scope `openid`** obrigatório (mais `profile`, `email`).
- **UserInfo endpoint**: claims adicionais com o access token.
- **Discovery**: `/.well-known/openid-configuration` lista endpoints e `jwks_uri`.

### Usando `openid-client`

A biblioteca cuida de discovery, PKCE, state, nonce e validação.

```ts
import * as client from 'openid-client';

const config = await client.discovery(
  new URL(process.env.ISSUER!),
  process.env.CLIENT_ID!,
  process.env.CLIENT_SECRET!,
);

// iniciar
app.get('/auth/login', async (req, reply) => {
  const verifier = client.randomPKCECodeVerifier();
  const challenge = await client.calculatePKCECodeChallenge(verifier);
  const state = client.randomState();
  const nonce = client.randomNonce();
  req.session.set('oidc', { verifier, state, nonce });

  const url = client.buildAuthorizationUrl(config, {
    redirect_uri: process.env.REDIRECT_URI!,
    scope: 'openid profile email',
    code_challenge: challenge,
    code_challenge_method: 'S256',
    state,
    nonce,
  });
  return reply.redirect(url.href);
});

// callback
app.get('/auth/callback', async (req, reply) => {
  const saved = req.session.get('oidc')!;
  const currentUrl = new URL(req.url, process.env.APP_URL);

  const tokens = await client.authorizationCodeGrant(config, currentUrl, {
    pkceCodeVerifier: saved.verifier,
    expectedState: saved.state,
    expectedNonce: saved.nonce,
  });

  const claims = tokens.claims()!; // ID token já validado
  const user = await users.upsertByExternalId(claims.sub, { email: claims.email as string });
  req.session.set('userId', user.id);
  return reply.redirect('/');
});
```

---

## 3. Criptografia aplicada: envelope encryption e KMS

O guia de segurança básico cobre regras gerais (hash de senha, TLS, AES). Aqui o foco é **como proteger dados em escala sem expor a chave mestra**.

### 3.2 Envelope encryption

Duas camadas de chave:

- **DEK** (Data Encryption Key): chave simétrica gerada por registro/arquivo/tenant, criptografa os dados localmente (AES-256-GCM).
- **KEK** (Key Encryption Key): chave mestra que **nunca sai do KMS**; só criptografa/descriptografa DEKs.

Armazena-se: `dados criptografados com DEK` + `DEK criptografada com KEK`.

Vantagens: a chave mestra nunca sai do KMS, rotação da KEK reencripta só as DEKs, auditoria completa (CloudTrail) e a criptografia pesada é local.

### 3.3 Implementação com AWS KMS

```ts
import { KMSClient, GenerateDataKeyCommand, DecryptCommand } from '@aws-sdk/client-kms';
import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto';

const kms = new KMSClient({});
const KEY_ID = process.env.KMS_KEY_ID!;

export interface Envelope {
  encryptedDek: string; // base64
  iv: string;
  tag: string;
  ciphertext: string;
}

export async function encrypt(plaintext: string, context: Record<string, string>): Promise<Envelope> {
  const { Plaintext, CiphertextBlob } = await kms.send(
    new GenerateDataKeyCommand({ KeyId: KEY_ID, KeySpec: 'AES_256', EncryptionContext: context }),
  );
  const dek = Buffer.from(Plaintext!);

  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', dek, iv);
  const ciphertext = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();

  dek.fill(0); // limpa a DEK da memória assim que possível

  return {
    encryptedDek: Buffer.from(CiphertextBlob!).toString('base64'),
    iv: iv.toString('base64'),
    tag: tag.toString('base64'),
    ciphertext: ciphertext.toString('base64'),
  };
}

export async function decrypt(env: Envelope, context: Record<string, string>): Promise<string> {
  const { Plaintext } = await kms.send(
    new DecryptCommand({
      CiphertextBlob: Buffer.from(env.encryptedDek, 'base64'),
      EncryptionContext: context,
    }),
  );
  const dek = Buffer.from(Plaintext!);

  const decipher = createDecipheriv('aes-256-gcm', dek, Buffer.from(env.iv, 'base64'));
  decipher.setAuthTag(Buffer.from(env.tag, 'base64'));
  const out = Buffer.concat([
    decipher.update(Buffer.from(env.ciphertext, 'base64')),
    decipher.final(),
  ]).toString('utf8');

  dek.fill(0);
  return out;
}

// uso: o contexto amarra o dado ao dono (um envelope de outro usuário falha ao decriptar)
const env = await encrypt(cpf, { tenantId, field: 'cpf' });
```

---

## 4. OWASP API Security Top 10 aplicado a Node

Referência: OWASP API Security Top 10 (edição 2023). O que cada item significa em código Node.

### API1 - Broken Object Level Authorization (BOLA)

O mais comum e mais grave: o usuário muda o ID na URL e acessa dado alheio.

```ts
// ERRADO: busca só pelo id
const order = await prisma.order.findUnique({ where: { id } });

// CERTO: o dono vem do token, parte da consulta
const order = await prisma.order.findFirst({ where: { id, userId: req.auth.sub } });
if (!order) return reply.code(404).send(); // 404, não 403, para não confirmar existência
```

Faça o filtro de tenant/dono **na query**, em toda leitura e escrita. IDs não sequenciais (UUID) ajudam, mas não substituem autorização.

### API2 - Broken Authentication

Validação completa de JWT (seção 1.3), rate limit em login e reset, MFA, tokens curtos, sem credenciais em query string.

### API3 - Broken Object Property Level Authorization

Mistura de excesso de exposição e mass assignment: retornar campos demais ou aceitar campos que o usuário não deveria alterar.

```ts
// resposta: DTO explícito (allowlist), nunca o objeto do banco
const toPublic = (u: User) => ({ id: u.id, name: u.name });

// entrada: schema estrito rejeita campos extras (role, isAdmin)
const UpdateProfile = z.object({ name: z.string().min(1) }).strict();
```

### API4 - Unrestricted Resource Consumption

Rate limit por usuário/IP/chave, limites de payload e paginação (`limit` máximo), timeouts, limite de upload, custo por operação (GraphQL), proteção contra operações caras (exports, buscas) via fila.

### API5 - Broken Function Level Authorization

Endpoints administrativos acessíveis a usuários comuns. Aplique RBAC/ABAC no servidor, com **negação por padrão**:

```ts
const requireRole = (...roles: string[]) => async (req: FastifyRequest, reply: FastifyReply) => {
  if (!roles.some((r) => req.auth.roles.includes(r))) return reply.code(403).send();
};
app.delete('/admin/users/:id', { preHandler: [authenticate, requireRole('admin')] }, deleteUser);
```

Não esconda funções só no frontend; trate verbos (`PUT`/`DELETE`) e rotas internas com a mesma rigidez.

### API6 - Unrestricted Access to Sensitive Business Flows

Fluxos abusáveis por automação: compra de ingressos, cadastro em massa, cupons. Mitigue com limites por fluxo, CAPTCHA/proof-of-work, detecção de comportamento, limites por conta e dispositivo, e idempotência.

### API7 - Server Side Request Forgery

Cobertura básica no guia de segurança. Em cloud, o alvo clássico é o **metadata service** (`169.254.169.254`): exija **IMDSv2** nas EC2, bloqueie IPs privados/link-local na resolução DNS (validar o IP *após* resolver, para evitar DNS rebinding) e use allowlist de domínios.

### API8 - Security Misconfiguration

CORS permissivo (`origin: '*'` com credenciais), stack traces em produção, headers ausentes, portas abertas, buckets públicos, contêineres como root, debug ligado, defaults de fábrica. Automatize verificações no CI (IaC scanning com Checkov/tfsec, `trivy` em imagens).

### API9 - Improper Inventory Management

Versões antigas (`/v1`) esquecidas, endpoints de debug, ambientes de homologação expostos. Mantenha OpenAPI atualizado como inventário, desative versões antigas com data de sunset e use API gateway como ponto único de exposição.

### API10 - Unsafe Consumption of APIs

Confiar cegamente em APIs de terceiros. Valide a resposta externa com schema (Zod) como se fosse entrada do usuário, use timeouts, limite o tamanho da resposta, não siga redirects para hosts internos e use TLS.

---

## 5. Noções de pentest

Pentest é testar a própria aplicação como um atacante, **com autorização formal e escopo definido**. Nunca teste sistemas de terceiros sem permissão por escrito.

### Fases

1. **Reconhecimento**: mapear endpoints, tecnologias, subdomínios, documentação pública.
2. **Enumeração**: parâmetros, métodos aceitos, versões, mensagens de erro.
3. **Exploração**: tentar as falhas do OWASP (BOLA, injeção, auth quebrada).
4. **Pós-exploração**: avaliar o impacto (escalar privilégio, mover lateralmente).
5. **Relatório**: evidência, severidade (CVSS), correção recomendada.

---

## 6. AWS essencial

Os serviços do roadmap e o papel de cada um para uma aplicação Node.

### 6.1 EC2

Máquinas virtuais. Use quando precisa de controle total do SO ou cargas contínuas específicas.

- Escolha a família pelo perfil (`t` burst, `m` uso geral, `c` CPU, `r` memória).
- Coloque atrás de **ALB** com **Auto Scaling Group** em múltiplas AZs.
- Rode a app como serviço (`systemd`) ou contêiner; **PM2/cluster** para usar todos os núcleos quando não há orquestrador.
- Acesso por **SSM Session Manager**, sem SSH aberto; IMDSv2 obrigatório; IAM Role na instância em vez de chaves.

### 6.2 S3

Armazenamento de objetos.

- Mantenha **Block Public Access** ligado; entregue arquivos por **URLs pré-assinadas** ou CloudFront.
- Criptografia SSE-KMS, versionamento, lifecycle (mover/expirar objetos).
- Upload direto do cliente para o S3, sem passar pelo seu servidor:

```ts
import { S3Client, PutObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

const s3 = new S3Client({});

export async function createUploadUrl(userId: string, contentType: string) {
  if (!['image/png', 'image/jpeg'].includes(contentType)) throw new Error('Invalid type');
  const key = `uploads/${userId}/${crypto.randomUUID()}`;
  const url = await getSignedUrl(
    s3,
    new PutObjectCommand({ Bucket: process.env.BUCKET!, Key: key, ContentType: contentType }),
    { expiresIn: 300 },
  );
  return { url, key };
}
```

Valide tamanho e tipo depois do upload (trigger Lambda/event) em vez de confiar no cliente.

### 6.4 RDS

Banco relacional gerenciado (PostgreSQL, MySQL). Aurora é a variante com melhor escala e failover.

- **Multi-AZ** para alta disponibilidade; **read replicas** para escalar leitura.
- Em subnet privada, security group liberando apenas a app.
- Backups automáticos e point-in-time recovery; teste restauração.
- **RDS Proxy** na frente quando há Lambda ou muitas instâncias (evita esgotar conexões).
- Credenciais via Secrets Manager com rotação; autenticação IAM quando possível.

### 6.5 CloudFront

CDN com cache global.

- Origem: S3 (com Origin Access Control), ALB ou API.
- Cache de estáticos com `Cache-Control` longo e arquivos com hash no nome.
- WAF acoplado para bloquear ataques e limitar taxa na borda.
- HTTPS gerenciado com ACM; invalidação só quando necessário.

---

## 7. IAM: permissões corretas

IAM define **quem** pode fazer **o quê** em **qual recurso**. Princípio central: **menor privilégio**.

### Policy mínima para uma Lambda que lê um bucket e uma fila

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": ["s3:GetObject"],
      "Resource": "arn:aws:s3:::meu-bucket/uploads/*"
    },
    {
      "Effect": "Allow",
      "Action": ["sqs:SendMessage"],
      "Resource": "arn:aws:sqs:us-east-1:123456789012:orders-queue"
    }
  ]
}
```

---

## 8. Kubernetes

Orquestrador de contêineres: agenda, escala, reinicia e expõe aplicações de forma declarativa.

### 8.1 Conceitos

- **Pod**: menor unidade; um ou mais contêineres.
- **Deployment**: mantém N réplicas e faz rolling updates.
- **Service**: endereço estável e balanceamento para os pods.
- **Ingress**: roteamento HTTP externo (host/path, TLS).
- **ConfigMap / Secret**: configuração e dados sensíveis.
- **HPA**: escala réplicas conforme métricas.
- **Namespace**: isolamento lógico.

### 8.2 Deployment

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: orders-api
spec:
  replicas: 3
  strategy:
    type: RollingUpdate
    rollingUpdate: { maxSurge: 1, maxUnavailable: 0 }
  selector:
    matchLabels: { app: orders-api }
  template:
    metadata:
      labels: { app: orders-api }
    spec:
      containers:
        - name: api
          image: registry.example.com/orders-api:1.4.2   # tag imutável, nunca :latest
          ports:
            - containerPort: 3000
          envFrom:
            - configMapRef: { name: orders-config }
            - secretRef: { name: orders-secrets }
          resources:
            requests: { cpu: 250m, memory: 256Mi }
            limits: { memory: 512Mi }
          startupProbe:
            httpGet: { path: /health/live, port: 3000 }
            failureThreshold: 30
            periodSeconds: 2
          readinessProbe:
            httpGet: { path: /health/ready, port: 3000 }
            periodSeconds: 5
          livenessProbe:
            httpGet: { path: /health/live, port: 3000 }
            periodSeconds: 10
            failureThreshold: 3
      terminationGracePeriodSeconds: 30
```

### 8.3 Service

Dá um nome DNS estável (`orders-api.default.svc.cluster.local`) e balanceia entre os pods que casam com o `selector`. Só entram no balanceamento pods com a readiness probe passando.

```yaml
apiVersion: v1
kind: Service
metadata:
  name: orders-api
spec:
  type: ClusterIP            # interno; a exposição externa fica com o Ingress
  selector: { app: orders-api }
  ports:
    - name: http
      port: 80
      targetPort: 3000
```

Tipos: `ClusterIP` (padrão, interno), `NodePort` (porta em cada nó, raro), `LoadBalancer` (cria um balanceador do provedor, um por Service) e `ExternalName` (alias DNS).

### 8.4 Ingress

Roteia HTTP externo por host e path para vários Services com um único balanceador, e termina TLS. Precisa de um Ingress Controller instalado (NGINX Ingress, Traefik ou AWS Load Balancer Controller).

```yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: orders-api
  annotations:
    cert-manager.io/cluster-issuer: letsencrypt-prod   # cert-manager emite e renova o certificado
    nginx.ingress.kubernetes.io/proxy-body-size: 5m
    nginx.ingress.kubernetes.io/limit-rps: "20"
spec:
  ingressClassName: nginx
  tls:
    - hosts: [api.example.com]
      secretName: api-example-tls
  rules:
    - host: api.example.com
      http:
        paths:
          - path: /orders
            pathType: Prefix
            backend:
              service: { name: orders-api, port: { number: 80 } }
```

Com NGINX na frente do Node, ajuste os timeouts do proxy e, para SSE/WebSocket, desative o buffering (`proxy-buffering: "off"`) e aumente `proxy-read-timeout`.

### 8.5 ConfigMap e Secret

Configuração não sensível vai em ConfigMap; dados sensíveis, em Secret. Ambos são consumidos por `envFrom` (variáveis de ambiente) ou montados como arquivos.

```yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: orders-config
data:
  NODE_ENV: production
  LOG_LEVEL: info
  REDIS_URL: redis://redis.default.svc.cluster.local:6379
---
apiVersion: v1
kind: Secret
metadata:
  name: orders-secrets
type: Opaque
stringData:                    # o Kubernetes converte para base64 ao gravar
  DATABASE_URL: postgres://orders:CHANGE_ME@db:5432/orders
  JWT_SECRET: CHANGE_ME
```

Montar como arquivo evita expor o valor em `env` (aparece em `describe`, dumps e processos filhos) e permite rotação sem reiniciar, pois o arquivo é atualizado em até ~1 minuto:

```yaml
          volumeMounts:
            - { name: secrets, mountPath: /etc/secrets, readOnly: true }
      volumes:
        - name: secrets
          secret: { secretName: orders-secrets }
```

```ts
import { readFileSync } from 'node:fs';
const jwtSecret = readFileSync('/etc/secrets/JWT_SECRET', 'utf8').trim();
```

Cuidados:

- Secret é apenas base64, **não** criptografia: habilite encryption at rest no etcd, restrinja leitura com RBAC e nunca versione Secret com valores reais (use **External Secrets Operator** com AWS Secrets Manager/Vault, ou Sealed Secrets).
- Variáveis de ambiente só são lidas na criação do pod: mudar ConfigMap/Secret consumido por `envFrom` exige `kubectl rollout restart deployment/orders-api`.
- Para impedir alterações acidentais, use `immutable: true` e nomes versionados (`orders-config-v3`).

### 8.6 Probes

| Probe | Pergunta | Falha causa |
| --- | --- | --- |
| **startup** | Já terminou de iniciar? | Aguarda; se esgotar, reinicia |
| **readiness** | Pode receber tráfego? | Tira o pod do Service (sem reiniciar) |
| **liveness** | Está travado? | Reinicia o contêiner |

Em Node:

- `live` só responde 200 se o processo/event loop está respondendo; **não** verifique banco aqui (uma queda do banco reiniciaria todos os pods em cascata).
- `ready` verifica dependências essenciais e devolve 503 durante o shutdown.

```ts
let shuttingDown = false;

app.get('/health/live', async () => ({ status: 'ok' }));
app.get('/health/ready', async (_, reply) => {
  if (shuttingDown) return reply.code(503).send({ status: 'draining' });
  try {
    await prisma.$queryRaw`SELECT 1`;
    return { status: 'ready' };
  } catch {
    return reply.code(503).send({ status: 'db_unavailable' });
  }
});
```

### 8.7 HPA (Horizontal Pod Autoscaler)

```yaml
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: orders-api
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: orders-api
  minReplicas: 3
  maxReplicas: 20
  metrics:
    - type: Resource
      resource:
        name: cpu
        target: { type: Utilization, averageUtilization: 65 }
  behavior:
    scaleDown:
      stabilizationWindowSeconds: 300
```

Requer `resources.requests` definidos e metrics-server: a utilização é calculada sobre o `request`, não sobre o `limit`. Para filas, use **KEDA** para escalar por tamanho da fila. Escalar pods não resolve gargalo de banco: dimensione conexões.

Para subir rápido e descer devagar, acrescente em `behavior`:

```yaml
    scaleUp:
      stabilizationWindowSeconds: 0
      policies:
        - { type: Percent, value: 100, periodSeconds: 30 }   # pode dobrar a cada 30 s
```

Acompanhe com `kubectl get hpa orders-api -w`.

### 8.8 Segurança e operação

Endureça o pod no `spec.template.spec` do Deployment:

```yaml
      serviceAccountName: orders-api        # ServiceAccount própria (IRSA no EKS)
      automountServiceAccountToken: false   # só habilite se a app usa a API do cluster
      securityContext:
        runAsNonRoot: true
        runAsUser: 10001
        seccompProfile: { type: RuntimeDefault }
      containers:
        - name: api
          securityContext:
            allowPrivilegeEscalation: false
            readOnlyRootFilesystem: true     # monte emptyDir em /tmp se a app precisar escrever
            capabilities: { drop: ["ALL"] }
```

NetworkPolicy negando tudo por padrão, liberando só o necessário, e PodDisruptionBudget para manter réplicas durante manutenção do cluster:

```yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata: { name: default-deny }
spec:
  podSelector: {}
  policyTypes: [Ingress, Egress]
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata: { name: orders-api-allow }
spec:
  podSelector: { matchLabels: { app: orders-api } }
  policyTypes: [Ingress, Egress]
  ingress:
    - from:
        - namespaceSelector: { matchLabels: { kubernetes.io/metadata.name: ingress-nginx } }
      ports: [{ port: 3000 }]
  egress:
    - to: [{ podSelector: { matchLabels: { app: postgres } } }]
      ports: [{ port: 5432 }]
    - to:
        - namespaceSelector: { matchLabels: { kubernetes.io/metadata.name: kube-system } }
          podSelector: { matchLabels: { k8s-app: kube-dns } }   # DNS
      ports: [{ port: 53, protocol: UDP }]
---
apiVersion: policy/v1
kind: PodDisruptionBudget
metadata: { name: orders-api }
spec:
  minAvailable: 2
  selector: { matchLabels: { app: orders-api } }
```

Para o shutdown sem perda de requisições, o Node deve tratar `SIGTERM`: marcar `shuttingDown = true` (a readiness passa a 503), esperar alguns segundos para o Service retirar o pod, chamar `app.close()` e sair. Um `lifecycle.preStop` com `exec: { command: ["sleep", "5"] }` cobre a janela de propagação do endpoint.

Comandos úteis:

```bash
kubectl apply -f k8s/ && kubectl rollout status deployment/orders-api
kubectl logs -f deployment/orders-api --tail=100
kubectl describe pod <pod>              # eventos: OOMKilled, probe falhando, imagem não encontrada
kubectl rollout undo deployment/orders-api
kubectl top pods
kubectl exec -it <pod> -- sh
```

---

## 9. Docker Swarm

Orquestrador nativo do Docker. Muito mais simples que o Kubernetes, adequado a clusters pequenos e times enxutos; ecossistema bem menor e menos evolução. Sem HPA nativo: escala-se manualmente ou por script.

Conceitos: **node** (manager ou worker), **service** (estado desejado: imagem, réplicas), **task** (um contêiner de um serviço), **stack** (conjunto de serviços de um arquivo compose), **overlay network** (rede entre nós) e **secret/config** (dados distribuídos só aos nós que precisam).

### 9.1 Cluster

```bash
docker swarm init --advertise-addr 10.0.0.1       # no primeiro manager; imprime o token de join
docker swarm join --token <worker-token> 10.0.0.1:2377
docker swarm join-token manager                   # token para novos managers
docker node ls
docker node update --availability drain node-3    # esvazia um nó para manutenção
```

O número de managers deve ser **ímpar** (3 ou 5) para o quórum Raft; managers não devem rodar carga pesada. Libere as portas 2377/tcp (gestão), 7946/tcp+udp (descoberta) e 4789/udp (overlay) apenas entre os nós.

### 9.2 Secrets e configs

```bash
echo "senha-forte" | docker secret create db_password -
docker config create app_conf ./config.json
```

Secrets são criptografados no Raft e montados em memória (`/run/secrets/<nome>`) só nos contêineres que os declaram. São imutáveis: para rotacionar, crie `db_password_v2` e atualize o serviço (`docker service update --secret-rm db_password --secret-add db_password_v2 orders_api`). Leia no Node como arquivo:

```ts
import { readFileSync } from 'node:fs';
const dbPassword = readFileSync('/run/secrets/db_password', 'utf8').trim();
```

### 9.3 Stack

```yaml
# stack.yml
services:
  api:
    image: registry.example.com/orders-api:1.4.2     # tag imutável
    ports:
      - { target: 3000, published: 80, mode: ingress }   # routing mesh
    environment:
      NODE_ENV: production
      DB_PASSWORD_FILE: /run/secrets/db_password
    secrets: [db_password]
    configs:
      - { source: app_conf, target: /app/config.json }
    healthcheck:
      test: ["CMD", "wget", "-qO-", "http://localhost:3000/health/live"]
      interval: 10s
      timeout: 3s
      retries: 3
      start_period: 20s
    stop_grace_period: 30s
    deploy:
      replicas: 3
      update_config:
        parallelism: 1
        delay: 10s
        order: start-first             # sobe a nova antes de derrubar a antiga
        failure_action: rollback
        monitor: 30s
      rollback_config: { parallelism: 1, order: start-first }
      restart_policy: { condition: on-failure, delay: 5s, max_attempts: 3 }
      resources:
        reservations: { cpus: "0.25", memory: 256M }
        limits: { cpus: "0.50", memory: 512M }
      placement:
        constraints: [node.role == worker]
        max_replicas_per_node: 1
    networks: [backend]

  worker:
    image: registry.example.com/orders-worker:1.4.2
    secrets: [db_password]
    deploy: { replicas: 2 }
    networks: [backend]

  db:
    image: postgres:16
    environment: { POSTGRES_PASSWORD_FILE: /run/secrets/db_password }
    secrets: [db_password]
    volumes: [pgdata:/var/lib/postgresql/data]
    deploy:
      replicas: 1
      placement: { constraints: [node.labels.db == true] }   # fixa no nó que tem o volume
    networks: [backend]

secrets:
  db_password: { external: true }
configs:
  app_conf: { file: ./config.json }
volumes:
  pgdata:
networks:
  backend: { driver: overlay }
```

### 9.4 Operação

```bash
docker stack deploy -c stack.yml --with-registry-auth orders   # cria ou atualiza
docker stack services orders
docker service ps orders_api --no-trunc                        # histórico e motivo das falhas
docker service logs -f orders_api
docker service scale orders_api=5
docker service update --image registry.example.com/orders-api:1.4.3 orders_api   # rolling update
docker service rollback orders_api
docker stack rm orders
```

- O **routing mesh** aceita tráfego em qualquer nó e o encaminha a uma réplica saudável; coloque na frente um balanceador externo apontando para todos os nós.
- O DNS interno resolve o nome do serviço (`http://api:3000`) com balanceamento entre as tasks (VIP).
- O Node deve tratar `SIGTERM` no shutdown; `stop_grace_period` define a espera antes do `SIGKILL`.
- Volumes locais ficam presos a um nó: para estado, fixe com `placement` ou use volume de rede/banco gerenciado.
- Escolha: Swarm serve para poucos serviços e equipes pequenas; sem HPA, Ingress nativo ou CRDs. Para crescimento e ecossistema, Kubernetes ou ECS.

---

## 10. Serverless com Node

Funções executadas sob demanda, cobradas por invocação e duração, sem gerenciar servidor.

### 10.1 Handler

Crie clientes (SDK, banco) **fora** do handler: o código de módulo roda uma vez por ambiente e é reaproveitado nas invocações seguintes (warm). O handler recebe `APIGatewayProxyEventV2` e devolve `{ statusCode, headers, body }`.

### 10.2 Cold start

Primeira invocação (ou escala) cria um ambiente novo: baixa o código, inicia o runtime e executa o código de inicialização. Adiciona de dezenas a centenas de milissegundos (mais com VPC/pacotes grandes).

Como reduzir:

- **Bundle pequeno**: empacote com `esbuild` (tree-shaking, minify, `external` para o SDK v3 já presente no runtime).
- **Evite imports pesados** no topo; carregue sob demanda quando raro (`await import(...)`).
- **Mais memória** = mais CPU proporcional; teste (muitas vezes fica mais barato e rápido).
- **Provisioned Concurrency** mantém ambientes aquecidos para rotas sensíveis a latência.
- **Lambda SnapStart** ou arm64 (Graviton) melhoram início e custo, quando suportado para o runtime.
- Inicialize clientes (SDK, banco) fora do handler.

### 10.3 Limites importantes

- Duração máxima: **15 minutos** por invocação.
- Memória: 128 MB a 10 GB.
- Payload síncrono: 6 MB (request/response); evento assíncrono: 256 KB.
- Pacote: 50 MB zip / 250 MB descompactado (imagens de contêiner até 10 GB).
- `/tmp`: 512 MB por padrão (configurável até 10 GB).
- Concorrência: limite por conta e região (padrão 1000); configure **reserved concurrency** para proteger o banco.
- Sem estado entre invocações: nada de sessão em memória.
- WebSocket de longa duração e processos contínuos não se encaixam (use API Gateway WebSocket ou contêineres).

### 10.4 Boas práticas

- **Idempotência**: gatilhos assíncronos (SQS, S3, EventBridge) podem entregar a mesma mensagem mais de uma vez.
- **DLQ** em fila/destino para falhas; `batchItemFailures` no SQS para reprocessar só os itens com erro.
- **Observabilidade**: logs estruturados, X-Ray/OpenTelemetry, métricas de duração e erros.
- **Powertools for AWS Lambda (TypeScript)** para logger, tracer, métricas e idempotência prontos.
- **Infra como código**: AWS SAM, CDK, Serverless Framework ou SST.
- Cuidado com o custo em alto volume constante: a partir de certo tráfego sustentado, contêineres (Fargate/EKS) saem mais baratos.
- Em alto volume constante, contêineres (Fargate/EKS) costumam sair mais baratos; use serverless para tráfego irregular, eventos, cron e webhooks. Evite-o para latência previsível sem cold start e para conexões longas.
- Conexões com banco: cada ambiente abre a sua; use RDS Proxy ou PgBouncer, pool com `max: 1` ou bancos HTTP/serverless.

---

## 11. Checklist final

- [ ] Authorization Code + PKCE, `state` e `nonce` verificados; tokens validados com JWKS, `iss`, `aud`, `exp` e scopes.
- [ ] Refresh token com rotação; usuário identificado por `iss` + `sub`.
- [ ] Envelope encryption com KMS, AES-256-GCM e IV único; segredos em Secrets Manager/Vault.
- [ ] Filtro de dono/tenant em toda query (BOLA) com teste automatizado; DTO de saída e schema de entrada estrito.
- [ ] Rate limit, limites de payload e paginação; SAST, SCA e DAST no CI; pentest periódico com escopo autorizado.
- [ ] IAM com menor privilégio e sem chaves de longa duração; banco em subnet privada; S3 sem acesso público.
- [ ] Imagem multi-stage, não-root, tag imutável; probes, graceful shutdown, HPA com `requests` definidos.
- [ ] Serverless: clientes fora do handler, bundle enxuto, DLQ, idempotência e concorrência controlada.
- [ ] Toda a infraestrutura descrita como código.
