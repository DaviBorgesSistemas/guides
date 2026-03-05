# Segurança em Apps Mobile – Guia de Referência

## Índice

- [1. Autenticação e Autorização](#1-autenticação-e-autorização)
- [2. Segurança do Código-Fonte](#2-segurança-do-código-fonte)
- [3. Criptografia de Dados](#3-criptografia-de-dados)
- [4. Comunicação com Servidores](#4-comunicação-com-servidores)
- [5. Validação de Entrada](#5-validação-de-entrada)
- [6. Segurança na API Backend](#6-segurança-na-api-backend)
- [7. Proteção contra Engenharia Reversa](#7-proteção-contra-engenharia-reversa)
- [8. Conformidade: LGPD e GDPR](#8-conformidade-lgpd-e-gdpr)
- [9. Testes e Monitoramento](#9-testes-e-monitoramento)

---

## 1. Autenticação e Autorização

**Autenticação** verifica quem é o usuário. **Autorização** define o que ele pode fazer após autenticado.

### 1.1 Login e tokens de acesso

- Senhas nunca devem ser armazenadas em texto plano — use **bcrypt** com salt no servidor.
- Após autenticação, o servidor emite um **token de acesso** (JWT) que acompanha cada requisição.
- Tokens JWT devem ser assinados com HS256 ou RS256 e ter **expiração curta** (ex.: 15 minutos).
- O payload do JWT deve conter apenas o necessário: `sub` (ID do usuário), `exp`, `iat`, roles/scopes.

### 1.2 Refresh token

- Token de vida longa usado para obter novos tokens de acesso sem exigir novo login.
- Deve ser armazenado em **Android Keystore** ou **iOS Keychain** (nunca em SharedPreferences ou UserDefaults).
- Deve ser revogável no servidor (endpoint de logout).

### 1.3 OAuth 2.0 e OpenID Connect

- Permitem login via provedores externos (Google, Apple, Facebook).
- Implemente corretamente: valide redirecionamentos, use `state` e `nonce` para prevenir CSRF e ataques de replay.

### 1.4 Autenticação Multifator (MFA)

- SMS/e-mail com código temporário, apps autenticadores (TOTP), ou biometria nativa.
- Reduz drasticamente o risco de comprometimento por credenciais vazadas.

### 1.5 Biometria

- Face ID / Touch ID não substituem autenticação no backend — são usados para desbloquear o app ou acessar o token armazenado localmente.
- Armazene o token no Keychain/Keystore e exija verificação biométrica para recuperá-lo.

### 1.6 Armazenamento seguro de sessão

| Local | Seguro? |
|---|---|
| SharedPreferences (Android) | Não |
| UserDefaults (iOS) | Não |
| SQLite sem criptografia | Não |
| Android Keystore | Sim |
| iOS Keychain | Sim |
| `flutter_secure_storage` | Sim (usa Keystore/Keychain internamente) |

### 1.7 Controle de acesso no backend

- O backend **sempre** verifica o token, independentemente do que o cliente afirma.
- Use roles e scopes para controlar acesso por rota.
- Retorne `401 Unauthorized` para token inválido ou ausente, e `403 Forbidden` para token válido sem permissão.

### 1.8 Proteção contra ataques de autenticação

| Ataque | Proteção |
|---|---|
| Brute-force no login | Rate limiting + bloqueio após N tentativas |
| Phishing | HTTPS obrigatório + SSL Pinning |
| Roubo de token | Expiração curta + armazenamento seguro |
| Sessões paralelas suspeitas | Detecção de múltiplos dispositivos + invalidação |

---

## 2. Segurança do Código-Fonte

Apps mobile são distribuídos como binários (APK/IPA) que podem ser descompilados. Proteger o código dificulta extração de chaves, lógica de negócio e vulnerabilidades.

### 2.1 Ofuscação de código

Torna o código descompilado difícil de entender sem alterar o funcionamento.

| Plataforma | Ferramenta |
|---|---|
| Android (Java/Kotlin) | ProGuard, R8 (embutido no Gradle) |
| Flutter | `flutter build apk --obfuscate --split-debug-info=/<caminho>` |
| iOS (Swift) | SwiftShield (limitado nativamente) |

Configuração mínima no `build.gradle` (Android):

```groovy
buildTypes {
    release {
        minifyEnabled true
        proguardFiles getDefaultProguardFile('proguard-android-optimize.txt'), 'proguard-rules.pro'
    }
}
```

### 2.2 Remoção de informações sensíveis

- **Nunca** hardcode chaves de API, tokens, URLs de produção ou credenciais no código-fonte.
- Use variáveis de ambiente injetadas no build (`--dart-define`) ou serviços intermediários no backend.
- Inspecione o repositório regularmente com ferramentas como `git-secrets` ou `truffleHog`.

### 2.3 Controle de permissões

- Solicite apenas as permissões necessárias para o funcionamento do app.
- Explique o motivo antes de solicitar.
- Implemente fallback para quando a permissão for negada.
- Android: permissões perigosas (`ACCESS_FINE_LOCATION`, `READ_CONTACTS`) devem ser solicitadas em tempo de execução.
- iOS: justificativas obrigatórias no `Info.plist` para câmera, localização, microfone etc.

### 2.4 Logs em produção

- Remova ou desabilite `print()`, `debugPrint()`, `console.log()` e `NSLog()` em builds de produção.
- Nunca inclua tokens, senhas ou dados pessoais em logs.
- Configure o nível de log por ambiente (ex.: `kDebugMode` no Flutter).

### 2.5 Checklist de segurança do código

| Item | Descrição |
|---|---|
| Ofuscação ativa | Build de release com minificação e ofuscação |
| Sem credenciais no código | Sem chaves, tokens ou URLs sensíveis hardcoded |
| Permissões mínimas | Apenas as necessárias, com justificativas |
| Logs limpos | Nenhuma informação crítica em produção |

---

## 3. Criptografia de Dados

### 3.1 Dados em repouso

Dados armazenados no dispositivo devem ser criptografados, pois dispositivos podem ser perdidos, roubados ou rooteados.

| Dado | Onde armazenar |
|---|---|
| Token de sessão | Keychain / Keystore via `flutter_secure_storage` |
| Dados pessoais (nome, CPF) | Banco criptografado (SQLCipher, Hive com chave) |
| Preferências simples | SharedPreferences (sem dados sensíveis) |
| Logs | Sem dados sensíveis; descartados após uso |

**Bibliotecas Flutter:**
- `flutter_secure_storage` — armazenamento seguro baseado em Keystore/Keychain
- `encrypt` / `cryptography` — criptografia AES-256 para dados locais
- Hive com `HiveCipher` — banco local criptografado

```dart
final storage = FlutterSecureStorage();
await storage.write(key: 'access_token', value: token);
final token = await storage.read(key: 'access_token');
```

### 3.2 Dados em trânsito

- **Use HTTPS com TLS 1.2 ou superior** em todas as comunicações.
- Nunca use HTTP, nem em ambientes de desenvolvimento internos.
- Verifique se as bibliotecas de rede (Dio, http) estão configuradas para rejeitar certificados inválidos.

### 3.3 SSL Pinning

Fixa o certificado do servidor no app. Mesmo que o dispositivo tenha uma CA comprometida, o app rejeita a conexão.

- **Flutter**: `http_certificate_pinning`, configuração manual via `HttpClient`
- **Android**: `network_security_config.xml`
- **iOS**: `URLSessionDelegate`

### 3.4 Tipos de criptografia

| Tipo | Algoritmo | Uso típico |
|---|---|---|
| Simétrica | AES-256 | Criptografia de dados locais |
| Assimétrica | RSA, ECC | Troca de chaves, autenticação |
| Hash | SHA-256, bcrypt | Senhas, verificação de integridade |

> Nunca use MD5 ou SHA-1 para fins criptográficos — são considerados quebrados.

### 3.5 Gestão de chaves

- Gere e armazene chaves no **Keystore (Android)** ou **Keychain (iOS)**.
- Nunca escreva a chave no código-fonte ou em arquivos desprotegidos.
- Proteja o acesso à chave com biometria quando possível.
- Rotacione chaves periodicamente, especialmente após suspeita de vazamento.

---

## 4. Comunicação com Servidores

### 4.1 HTTPS obrigatório

- Toda comunicação deve usar **HTTPS com TLS 1.2+**.
- HTTPS garante confidencialidade, autenticidade do servidor e integridade dos dados.
- Nunca aceite certificados inválidos ou autoassinados em produção.

### 4.2 SSL Pinning

Ver seção 3.3.

### 4.3 Prevenção de replay attacks

Para operações sensíveis, inclua na requisição:
- **Timestamp** da requisição
- **Nonce** (ID único por requisição)
- **Assinatura HMAC** do payload

O servidor valida a assinatura e rejeita requisições com timestamp fora de uma janela de tempo.

### 4.4 Gestão de sessão

- Tokens de acesso com vida curta (15–60 minutos).
- Refresh tokens com vida longa armazenados com segurança.
- Logout deve revogar o refresh token no servidor.

### 4.5 Headers de segurança (resposta do servidor)

| Header | Proteção |
|---|---|
| `Strict-Transport-Security` | Força uso de HTTPS |
| `Content-Security-Policy` | Define fontes confiáveis de conteúdo |
| `X-Content-Type-Options: nosniff` | Impede execução de scripts com tipo incorreto |
| `X-Frame-Options: DENY` | Impede clickjacking |

Remova headers que revelam detalhes do servidor: `X-Powered-By`, `Server`.

### 4.6 Resumo de proteções de comunicação

| Risco | Proteção |
|---|---|
| Interceptação de dados | HTTPS + TLS |
| Man-in-the-Middle | SSL Pinning |
| Requisições forjadas | Autenticação + assinatura de payload |
| Replay attack | Nonce + timestamp |
| Tokens roubados | Expiração curta + revogação + armazenamento seguro |

---

## 5. Validação de Entrada

### 5.1 Princípio fundamental

**Nunca confie em dados do cliente.** Um atacante pode ignorar a interface e enviar requisições diretamente para a API usando ferramentas como Postman, Burp Suite ou cURL. A validação no app melhora a UX, mas **não substitui a validação no backend**.

### 5.2 Validação no app (Flutter)

- Verificar formato de e-mail, CPF, número de telefone com regex.
- Validar campos obrigatórios antes de enviar ao servidor.
- Exibir mensagens de erro claras e específicas.

### 5.3 Validação no backend

Valide **tipo**, **formato**, **tamanho** e **conteúdo permitido** (whitelist de campos esperados).

Bibliotecas recomendadas:

| Linguagem | Biblioteca |
|---|---|
| Node.js | Joi, Zod, express-validator |
| Python | pydantic, marshmallow |
| PHP | Laravel Validator, Respect\Validation |

```js
// Node.js com Joi
const schema = Joi.object({
  name: Joi.string().min(3).max(50).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(8).required(),
});

const { error } = schema.validate(req.body);
if (error) return res.status(400).json({ message: 'Dados inválidos.' });
```

### 5.4 Prevenção de injeções

| Ataque | Prevenção |
|---|---|
| SQL Injection | Prepared statements, ORMs (Prisma, Sequelize) |
| XSS em WebViews | Escape de HTML, sanitização de conteúdo |
| Command Injection | Nunca executar comandos com dados do usuário |
| JSON/XML Injection | Validar estrutura, rejeitar campos extras |

### 5.5 Feedback seguro para o usuário

- Evite mensagens que revelem detalhes de implementação.
  - ❌ `"O campo X falhou na consulta ao banco de dados"`
  - ✅ `"Dados inválidos. Verifique o campo X."`
- Use os status HTTP corretos: `400 Bad Request` para entrada inválida, `422 Unprocessable Entity` para erros de validação semântica.

---

## 6. Segurança na API Backend

### 6.1 Autenticação de acesso

- JWT com `exp`, `iat`, `sub` e roles/scopes.
- Verifique a assinatura do token em cada requisição.
- Refresh tokens devem ser revogáveis e armazenados com segurança no servidor.

### 6.2 Autorização

- Use middleware para verificar roles e scopes antes de executar a lógica da rota.
- O backend nunca deve confiar em dados enviados pelo cliente para determinar permissões.

### 6.3 Rate Limiting

Protege contra brute-force, DoS e abuso de API.

```js
// Node.js com express-rate-limit
const rateLimit = require('express-rate-limit');
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 100,                  // máximo 100 requisições por IP
});
app.use('/api/', limiter);
```

### 6.4 CORS

Configure para aceitar requisições apenas de origens confiáveis:

```
Access-Control-Allow-Origin: https://meuapp.com
```

### 6.5 CSRF

Apps mobile que usam tokens Bearer (JWT no header `Authorization`) não são vulneráveis a CSRF. Se usar cookies para autenticação, inclua tokens CSRF em cada requisição sensível.

### 6.6 Hardening

- Mantenha dependências atualizadas (`npm audit`, `snyk`, OWASP Dependency Check).
- Remova endpoints não utilizados e bloqueie acesso a rotas de debug e admin em produção.
- Segregue responsabilidades: servidor de API separado do servidor de arquivos estáticos.

### 6.7 Resumo de proteções no backend

| Item | Proteção |
|---|---|
| Autenticação | JWT com escopos e expiração curta |
| Autorização | Verificação de roles por rota via middleware |
| Requisições em massa | Rate limiting por IP e por usuário |
| Injeções | Prepared statements + ORMs + validação rigorosa |
| Headers | CSP, HSTS, X-Frame-Options, no-sniff |
| CORS | Origens confiáveis explicitamente configuradas |
| Dependências | Auditoria periódica + atualizações frequentes |

---

## 7. Proteção contra Engenharia Reversa

### 7.1 O risco

Apps distribuídos como binários podem ser descompilados. Um atacante pode:
- Extrair chaves de API, tokens e credenciais embutidas
- Descobrir endpoints e lógica de negócio
- Modificar o app para desbloquear funcionalidades pagas ou inserir malware

### 7.2 Ferramentas de engenharia reversa comuns

| Ferramenta | Uso |
|---|---|
| JADX / APKTool | Descompilar APKs para código Java/Kotlin |
| Ghidra / IDA Pro | Análise binária (Android nativo, iOS) |
| Frida / Objection | Manipulação do app em tempo de execução |
| Cycript / Hopper | Inspeção e modificação de apps iOS |

### 7.3 Estratégias de proteção

**Ofuscação:** ver seção 2.1.

**Detecção de root/jailbreak:**

| Plataforma | Como detectar | Biblioteca |
|---|---|---|
| Android | Verificar `/system/bin/su`, Magisk, Xposed | `RootBeer`, `flutter_root_jailbreak` |
| iOS | Verificar `/Applications/Cydia.app`, `/bin/bash` | `DTTJailbreakDetection`, `flutter_jailbreak_detection` |

**Detecção de debugger:**

```dart
// Flutter — detectar modo debug
bool isDebugMode = false;
assert(() {
  isDebugMode = true;
  return true;
}());

if (isDebugMode) {
  // encerrar app ou bloquear funcionalidade em produção
}
```

**Verificação de integridade:**
- Validar a assinatura digital do APK/IPA em runtime.
- Android: `PackageManager.getPackageInfo().signingInfo`
- iOS: verificar assinatura do bundle via `MachO`

**Detecção de ambiente virtual (emulador):**
- Verificar propriedades do dispositivo (`ro.product.model`, interfaces de rede).
- Usar **Firebase App Check** ou **SafetyNet** (Android) / **DeviceCheck** (iOS).

**Anti-Frida:**
- Detectar processos com nome `frida-server`.
- Verificar integridade de bibliotecas nativas em runtime.

### 7.4 Ferramentas externas de proteção

| Ferramenta | Plataforma | Uso |
|---|---|---|
| DexGuard | Android | Ofuscação + anti-debug (comercial) |
| Appdome | Android/iOS | Proteção no-code pós-build |
| Firebase App Check | Android/iOS | Verifica se o app é legítimo |
| ProGuard/R8 | Android | Ofuscação gratuita (nativo) |

> Nenhuma proteção é 100% infalível. O objetivo é aumentar o custo e esforço de um ataque. Combine múltiplas técnicas.

---

## 8. Conformidade: LGPD e GDPR

### 8.1 Conceitos fundamentais

| Conceito | Definição |
|---|---|
| **Dado pessoal** | Informação que identifica uma pessoa (nome, CPF, e-mail, localização) |
| **Dado sensível** | Saúde, biometria, religião, orientação sexual, ideologia |
| **Titular dos dados** | O usuário — dono dos dados |
| **Controlador** | Quem decide sobre o tratamento (empresa dona do app) |
| **Operador** | Quem processa os dados em nome do controlador (ex.: serviço de analytics) |

### 8.2 Princípios da LGPD/GDPR

1. **Finalidade:** deixar claro para quê os dados serão usados.
2. **Necessidade:** coletar apenas o mínimo necessário.
3. **Transparência:** informar com clareza o uso de dados.
4. **Segurança:** proteger dados contra acessos não autorizados.
5. **Consentimento:** necessário para quase todo tratamento, com exceções previstas em lei.

### 8.3 Direitos do usuário (titular dos dados)

| Direito | Como implementar no app |
|---|---|
| Acessar seus dados | Visualizar ou exportar dados do perfil |
| Corrigir dados | Editar informações no perfil |
| Revogar consentimento | Botão para desabilitar coleta ou excluir conta |
| Apagar dados | "Excluir minha conta" com remoção completa |
| Portabilidade | Exportar dados em JSON ou CSV |

### 8.4 Práticas obrigatórias

- **Tela de consentimento** com permissões granulares antes de coletar dados.
- **Política de privacidade** visível e acessível, explicando coleta, uso e compartilhamento.
- **Consentimento explícito** antes de inicializar SDKs de terceiros (Firebase Analytics, Facebook SDK etc.).
- **Logs de consentimento** armazenados como evidência.

### 8.5 Penalidades

| Lei | Penalidade máxima |
|---|---|
| LGPD | 2% do faturamento anual, até R$ 50 milhões por infração |
| GDPR | 20 milhões de euros ou 4% da receita global anual |

### 8.6 Checklist de conformidade

- [ ] Política de privacidade visível no app
- [ ] Tela de consentimento antes de coletar dados
- [ ] Permissões granulares (por tipo de dado)
- [ ] Canal para revogação e exclusão de conta
- [ ] Exportação de dados pessoais disponível
- [ ] Dados em repouso criptografados
- [ ] SDKs de terceiros com opt-out disponível
- [ ] Documentação de tratamento de dados mantida

---

## 9. Testes e Monitoramento

### 9.1 Tipos de testes de segurança

| Tipo | Descrição |
|---|---|
| **SAST** (Static Analysis Security Testing) | Análise do código-fonte sem executá-lo |
| **DAST** (Dynamic Analysis Security Testing) | Testes com o app em execução, simulando ataques |
| **PenTest** | Exploração manual e criativa de vulnerabilidades |
| **Fuzzing** | Envio de dados aleatórios para detectar falhas inesperadas |

### 9.2 Ferramentas recomendadas

**App mobile:**
- **MobSF (Mobile Security Framework):** SAST e DAST em APKs e IPAs.
- **QARK:** detecta vulnerabilidades em apps Android.
- **OWASP MASVS/MSTG:** padrões de referência para testes de segurança mobile.

**Backend/API:**
- **OWASP ZAP:** testes automatizados contra APIs e apps web.
- **Burp Suite:** interceptação e manipulação manual de tráfego.
- **Postman/Newman:** automação de testes com dados malformados.

### 9.3 Segurança no pipeline de CI/CD

- Execute `npm audit`, `snyk` ou OWASP Dependency Check em cada build.
- Integre análise estática (MobSF, SonarQube) no pipeline.
- Crie testes de segurança regressivos para vulnerabilidades conhecidas.

### 9.4 Monitoramento de anomalias

O que monitorar em produção:
- Tentativas de login excessivas ou falhas repetidas
- Respostas `401`/`403` em endpoints críticos
- Picos incomuns de tráfego (possível DDoS)
- Requisições com padrão de bot ou IPs suspeitos
- Detecção de SSL Pinning bypassado

**Ferramentas:**
- **Firebase Crashlytics:** crashes e erros em tempo real
- **Sentry:** exceções com contexto de stack trace
- **Datadog / ELK Stack:** centralização e análise de logs
- **Prometheus + Grafana:** métricas e alertas de saúde do backend

### 9.5 Logs de auditoria

O que registrar:
- Ações administrativas (login, alteração de permissões)
- Mudanças críticas (senha, e-mail, exclusão de conta)
- Tentativas de acesso negado
- Transações sensíveis (pagamentos, exportação de dados)

O que **não** registrar:
- Senhas, tokens ou dados pessoais identificáveis
- Detalhes internos de erros expostos ao usuário

### 9.6 Periodicidade de revisão

| Frequência | Atividade |
|---|---|
| Contínuo (CI/CD) | Scan automático de dependências e SAST |
| Mensal | Scan com MobSF e OWASP ZAP |
| Trimestral | PenTest interno ou externo |
| Anual | Revisão de políticas de segurança e LGPD/GDPR |

### 9.7 Checklist de testes e monitoramento

- [ ] Análise estática do código integrada ao CI/CD
- [ ] Testes dinâmicos e fuzzing periódicos
- [ ] Logs de auditoria sem dados sensíveis
- [ ] Alertas em tempo real para tentativas de autenticação suspeitas
- [ ] PenTest realizado ao menos trimestralmente
- [ ] Política de resposta a incidentes documentada
