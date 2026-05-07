# Sistema ERP/CRM - Diretrizes de Desenvolvimento

## Visão Geral do Sistema

Sistema ERP/CRM completo com:

- **Backend**: Node.js + TypeScript
- **Frontend**: Flutter (Portal Web + Aplicativo Mobile)
- **Arquitetura**: Clean Architecture
- **Paradigma**: Offline-First com Desenvolvimento Otimista

---

## ÍNDICE

1. [Backend (Node.js + TypeScript)](#1-backend-nodejs--typescript)
2. [Frontend (Flutter)](#2-frontend-flutter)
3. [Testes](#3-testes)
4. [Segurança](#4-segurança)
5. [Implantação](#5-implantação)
6. [Checklist de Implementação](#6-checklist-de-implementação)

---

## 1. BACKEND (Node.js + TypeScript)

### 1.1 Estrutura de Pastas - Clean Architecture

```
backend/
├── src/
│   ├── main.ts                  # Entry point
│   ├── domain/                  # Entities
│   │   ├── entities/
│   │   ├── value-objects/
│   │   └── errors/
│   ├── use-cases/               # Business Logic
│   │   ├── interfaces/
│   │   ├── user/
│   │   ├── customer/
│   │   ├── product/
│   │   └── order/
│   ├── adapters/                # Interface Adapters
│   │   ├── http/
│   │   │   ├── handlers/
│   │   │   ├── middleware/
│   │   │   ├── dto/
│   │   │   └── router.ts
│   │   └── websocket/
│   └── infrastructure/          # Frameworks & Drivers
│       ├── database/
│       ├── cache/
│       ├── security/
│       ├── logging/
│       └── storage/
├── tests/
│   ├── unit/
│   ├── integration/
│   └── e2e/
├── package.json
├── tsconfig.json
└── README.md
```

### 1.2 Princípios SOLID

#### 1.2.1 Single Responsibility Principle (SRP)

```typescript
// ✅ CORRETO: Cada classe tem uma responsabilidade

// domain/entities/user.ts
export class User {
  constructor(
    public readonly id: string,
    public readonly email: string,
    public readonly password: string,
    public readonly name: string,
    public readonly createdAt: Date,
  ) {}
}

// use-cases/user/create-user.use-case.ts
export class CreateUserUseCase {
  constructor(
    private readonly userRepo: UserRepository,
    private readonly encryptionSvc: EncryptionService,
  ) {}

  async execute(input: CreateUserInput): Promise<User> {
    // Apenas lógica de criação de usuário
  }
}
```

#### 1.2.2 Open/Closed Principle (OCP)

```typescript
// ✅ CORRETO: Aberto para extensão

// use-cases/interfaces/notification-service.interface.ts
export interface NotificationService {
  send(message: Message): Promise<void>;
}

// Novas implementações sem modificar código existente
export class EmailNotification implements NotificationService { ... }
export class SMSNotification implements NotificationService { ... }
export class PushNotification implements NotificationService { ... }
```

#### 1.2.3 Liskov Substitution Principle (LSP)

```typescript
// ✅ CORRETO: Implementações substituíveis

export interface Repository<T> {
  create(entity: T): Promise<void>;
  findById(id: string): Promise<T | null>;
}

export class PostgresRepository<T> implements Repository<T> { ... }
export class MongoRepository<T> implements Repository<T> { ... }
// Ambos implementam completamente a interface
```

#### 1.2.4 Interface Segregation Principle (ISP)

```typescript
// ✅ CORRETO: Interfaces segregadas

export interface UserReader {
  findById(id: string): Promise<User | null>;
}

export interface UserWriter {
  create(user: User): Promise<void>;
}

export interface UserDeleter {
  delete(id: string): Promise<void>;
}
```

#### 1.2.5 Dependency Inversion Principle (DIP)

```typescript
// ✅ CORRETO: Dependa de abstrações

export class CreateUserUseCase {
  constructor(
    // Interfaces (abstrações)
    private readonly userRepo: UserRepository,
    private readonly encryptionSvc: EncryptionService,
  ) {}
}

// main.ts - Injeção de dependências
async function main() {
  const db = await PostgresConnection.create();
  const encryptor = new AESEncryption(process.env.ENCRYPTION_KEY!);
  const userRepo = new PostgresUserRepository(db);
  const createUserUC = new CreateUserUseCase(userRepo, encryptor);
}
```

### 1.3 Segurança - Backend

#### 1.3.1 Criptografia

```typescript
// infrastructure/security/encryption/aes-encryption.ts
import crypto from 'crypto';

export class AESEncryption implements EncryptionService {
  private readonly algorithm = 'aes-256-gcm';

  constructor(private readonly key: Buffer) {}

  encrypt(plaintext: string): string {
    const iv = crypto.randomBytes(12);
    const cipher = crypto.createCipheriv(this.algorithm, this.key, iv);
    const encrypted = Buffer.concat([
      cipher.update(plaintext, 'utf8'),
      cipher.final(),
    ]);
    const authTag = cipher.getAuthTag();
    return Buffer.concat([iv, authTag, encrypted]).toString('base64');
  }

  decrypt(ciphertext: string): string {
    const data = Buffer.from(ciphertext, 'base64');
    const iv = data.subarray(0, 12);
    const authTag = data.subarray(12, 28);
    const encrypted = data.subarray(28);
    const decipher = crypto.createDecipheriv(this.algorithm, this.key, iv);
    decipher.setAuthTag(authTag);
    return decipher.update(encrypted) + decipher.final('utf8');
  }
}

// Hash de senhas com bcrypt
import bcrypt from 'bcryptjs';

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 14);
}

export async function comparePassword(
  password: string,
  hash: string,
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}
```

#### 1.3.2 Prevenção SQL Injection

```typescript
// ✅ CORRETO: Prepared statements com pg
import { Pool } from 'pg';

export class UserRepository implements UserRepositoryInterface {
  constructor(private readonly db: Pool) {}

  async findByEmail(email: string): Promise<User | null> {
    const query = `SELECT id, email, name FROM users WHERE email = $1`;
    const result = await this.db.query(query, [email]);
    if (result.rows.length === 0) return null;
    return this.mapToEntity(result.rows[0]);
  }

  // ✅ CORRETO: Whitelist de campos para ordenação
  async search(filters: SearchFilters): Promise<User[]> {
    const allowedSortFields: Record<string, boolean> = {
      name: true,
      email: true,
    };
    const sortField = allowedSortFields[filters.sortBy]
      ? filters.sortBy
      : 'created_at';
    const query = `SELECT * FROM users ORDER BY ${sortField} LIMIT $1`;
    const result = await this.db.query(query, [filters.limit]);
    return result.rows.map(this.mapToEntity);
  }
}
```

#### 1.3.3 Validação de Inputs

```typescript
// infrastructure/security/sanitization/input-validator.ts
import { z } from 'zod';

export class InputValidator {
  sanitizeString(input: string): string {
    return input
      .replace(/\x00/g, '')
      .replace(/[\x01-\x08\x0b\x0c\x0e-\x1f\x7f]/g, '')
      .trim();
  }

  validateEmail(email: string): boolean {
    return z.string().email().safeParse(email).success;
  }

  validateCPF(cpf: string): boolean {
    const digits = cpf.replace(/\D/g, '');
    if (digits.length !== 11) return false;
    return this.validateCPFDigits(digits);
  }

  private validateCPFDigits(cpf: string): boolean {
    // Validação completa dos dígitos verificadores
    const calcDigit = (slice: string, factor: number) =>
      slice
        .split('')
        .reduce((sum, d, i) => sum + Number(d) * (factor - i), 0);

    const rem1 = (calcDigit(cpf.slice(0, 9), 10) * 10) % 11;
    const rem2 = (calcDigit(cpf.slice(0, 10), 11) * 10) % 11;

    return (
      (rem1 < 2 ? 0 : 11 - rem1) === Number(cpf[9]) &&
      (rem2 < 2 ? 0 : 11 - rem2) === Number(cpf[10])
    );
  }
}

// Schemas de validação com Zod
export const createUserSchema = z.object({
  email: z.string().email('Email inválido'),
  password: z
    .string()
    .min(8, 'Mínimo 8 caracteres')
    .regex(/[A-Z]/, 'Deve conter letra maiúscula')
    .regex(/[0-9]/, 'Deve conter número')
    .regex(/[!@#$%^&*(),.?":{}|<>]/, 'Deve conter caractere especial'),
  name: z.string().min(2).max(100),
});
```

#### 1.3.4 LGPD - Gestão de Consentimento

```typescript
// infrastructure/security/lgpd/consent-manager.ts
export type ConsentType = 'data_processing' | 'marketing' | 'data_sharing';

export interface Consent {
  id: string;
  userId: string;
  type: ConsentType;
  granted: boolean;
  grantedAt?: Date;
  revokedAt?: Date;
  ipAddress: string;
  version: string;
}

export class ConsentManager {
  constructor(
    private readonly repo: ConsentRepository,
    private readonly audit: AuditLogger,
  ) {}

  async grantConsent(
    userId: string,
    consentType: ConsentType,
    ipAddress: string,
  ): Promise<void> {
    const consent: Omit<Consent, 'id'> = {
      userId,
      type: consentType,
      granted: true,
      grantedAt: new Date(),
      ipAddress,
      version: process.env.TERMS_VERSION ?? '1.0.0',
    };
    await this.repo.save(consent);
    await this.audit.log('consent_granted', userId);
  }

  async revokeConsent(
    userId: string,
    consentType: ConsentType,
  ): Promise<void> {
    await this.repo.revoke(userId, consentType);
    await this.audit.log('consent_revoked', userId);
  }
}
```

#### 1.3.5 Rate Limiting

```typescript
// adapters/http/middleware/rate-limiter.ts
import rateLimit from 'express-rate-limit';
import RedisStore from 'rate-limit-redis';
import { Redis } from 'ioredis';

export function createRateLimiter(redis: Redis) {
  return rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutos
    max: 100,
    standardHeaders: true,
    legacyHeaders: false,
    store: new RedisStore({
      sendCommand: (...args: string[]) => redis.call(...args),
    }),
    handler: (_req, res) => {
      res.status(429).json({ error: 'Rate limit exceeded' });
    },
  });
}
```

#### 1.3.6 Security Headers

```typescript
// adapters/http/middleware/security-headers.ts
import helmet from 'helmet';
import { RequestHandler } from 'express';

export const securityHeaders: RequestHandler = helmet({
  contentSecurityPolicy: {
    directives: { defaultSrc: ["'self'"] },
  },
  frameguard: { action: 'deny' },
  xssFilter: true,
  noSniff: true,
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true,
  },
});
```

#### 1.3.7 JWT Seguro

```typescript
// infrastructure/security/jwt/jwt-service.ts
import jwt from 'jsonwebtoken';

export interface JWTPayload {
  userId: string;
  roles: string[];
}

export class JWTService {
  constructor(
    private readonly accessSecret: string,
    private readonly refreshSecret: string,
    private readonly accessTTL: string = '15m',
    private readonly refreshTTL: string = '7d',
  ) {}

  generateAccessToken(userId: string, roles: string[]): string {
    return jwt.sign({ userId, roles } as JWTPayload, this.accessSecret, {
      expiresIn: this.accessTTL,
      algorithm: 'HS256',
    });
  }

  generateRefreshToken(userId: string): string {
    return jwt.sign({ userId }, this.refreshSecret, {
      expiresIn: this.refreshTTL,
    });
  }

  verifyAccessToken(token: string): JWTPayload {
    return jwt.verify(token, this.accessSecret) as JWTPayload;
  }

  verifyRefreshToken(token: string): { userId: string } {
    return jwt.verify(token, this.refreshSecret) as { userId: string };
  }
}
```

### 1.4 Testes - Backend

#### 1.4.1 Testes de Unidade

```typescript
// tests/unit/use-cases/user-usecase.test.ts
import { CreateUserUseCase } from '@/use-cases/user/create-user.use-case';
import { MockUserRepository } from '../mocks/user-repository.mock';
import { MockEncryptionService } from '../mocks/encryption-service.mock';

describe('CreateUserUseCase', () => {
  let useCase: CreateUserUseCase;
  let mockRepo: MockUserRepository;
  let mockEncryption: MockEncryptionService;

  beforeEach(() => {
    mockRepo = new MockUserRepository();
    mockEncryption = new MockEncryptionService();
    useCase = new CreateUserUseCase(mockRepo, mockEncryption);
  });

  it('deve criar um usuário com sucesso', async () => {
    // Arrange
    const input = {
      email: 'test@example.com',
      password: 'SecurePass123!',
      name: 'Test User',
    };
    mockRepo.findByEmail.mockResolvedValue(null);
    mockEncryption.hashPassword.mockResolvedValue('hashed_password');
    mockRepo.create.mockResolvedValue(undefined);

    // Act
    const result = await useCase.execute(input);

    // Assert
    expect(result).toBeDefined();
    expect(result.email).toBe(input.email);
    expect(mockRepo.create).toHaveBeenCalledTimes(1);
  });
});
```

#### 1.4.2 Testes de Integração

```typescript
// tests/integration/api/user-api.test.ts
import request from 'supertest';
import { app } from '@/main';
import { setupTestDatabase, teardownTestDatabase } from '../helpers/database';

describe('POST /api/v1/users', () => {
  beforeAll(async () => {
    await setupTestDatabase();
  });

  afterAll(async () => {
    await teardownTestDatabase();
  });

  it('deve criar um usuário via API', async () => {
    const payload = {
      email: 'api@example.com',
      password: 'SecurePass123!',
      name: 'API User',
    };

    const response = await request(app)
      .post('/api/v1/users')
      .send(payload)
      .expect(201);

    expect(response.body).toHaveProperty('id');
    expect(response.body.email).toBe(payload.email);
  });
});
```

---

## 2. FRONTEND (Flutter)

### 2.1 Estrutura de Pastas - Clean Architecture

```
frontend/
├── lib/
│   ├── main.dart
│   ├── app.dart
│   ├── core/
│   │   ├── constants/
│   │   ├── theme/
│   │   ├── errors/
│   │   ├── network/
│   │   ├── utils/
│   │   └── security/
│   ├── features/
│   │   ├── auth/
│   │   │   ├── domain/
│   │   │   │   ├── entities/
│   │   │   │   ├── repositories/
│   │   │   │   └── usecases/
│   │   │   ├── data/
│   │   │   │   ├── models/
│   │   │   │   ├── datasources/
│   │   │   │   └── repositories/
│   │   │   └── presentation/
│   │   │       ├── providers/
│   │   │       ├── pages/
│   │   │       └── widgets/
│   │   ├── customers/
│   │   ├── products/
│   │   └── orders/
│   └── shared/
│       ├── widgets/
│       └── providers/
├── test/
│   ├── unit/
│   ├── widget/
│   ├── integration/
│   └── golden/
└── pubspec.yaml
```

### 2.2 Provider para Estado (SEM Streams, SEM setState)

```dart
// presentation/providers/customer_list_provider.dart
class CustomerListProvider extends ChangeNotifier {
  final GetCustomersUseCase getCustomersUseCase;
  final CreateCustomerUseCase createCustomerUseCase;
  final DeleteCustomerUseCase deleteCustomerUseCase;

  CustomerListProvider({
    required this.getCustomersUseCase,
    required this.createCustomerUseCase,
    required this.deleteCustomerUseCase,
  });

  List<CustomerEntity> _customers = [];
  bool _isLoading = false;
  Failure? _failure;

  List<CustomerEntity> get customers => _customers;
  bool get isLoading => _isLoading;
  bool get hasError => _failure != null;

  Future<void> loadCustomers() async {
    _isLoading = true;
    notifyListeners(); // Ao invés de setState

    final result = await getCustomersUseCase();
    result.fold(
      (failure) {
        _failure = failure;
        _isLoading = false;
        notifyListeners();
      },
      (customers) {
        _customers = customers;
        _isLoading = false;
        notifyListeners();
      },
    );
  }

  // Desenvolvimento Otimista
  Future<void> deleteCustomer(String id) async {
    final index = _customers.indexWhere((c) => c.id == id);
    final deletedCustomer = _customers.removeAt(index);
    notifyListeners(); // Atualiza UI imediatamente

    final result = await deleteCustomerUseCase(id);
    result.fold(
      (failure) {
        // Rollback em caso de erro
        _customers.insert(index, deletedCustomer);
        _failure = failure;
        notifyListeners();
      },
      (_) {
        // Sucesso - já foi removido
      },
    );
  }
}

// presentation/pages/customer_list_page.dart
class CustomerListPage extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    return ChangeNotifierProvider(
      create: (_) => GetIt.I<CustomerListProvider>()..loadCustomers(),
      child: Scaffold(
        body: Consumer<CustomerListProvider>(
          builder: (context, provider, child) {
            if (provider.isLoading) {
              return CircularProgressIndicator();
            }
            return ListView.builder(
              itemCount: provider.customers.length,
              itemBuilder: (context, index) {
                return CustomerCard(customer: provider.customers[index]);
              },
            );
          },
        ),
      ),
    );
  }
}
```

### 2.3 Offline-First com Desenvolvimento Otimista

```dart
// data/repositories/customer_repository_impl.dart
class CustomerRepositoryImpl implements CustomerRepository {
  final CustomerRemoteDataSource remoteDataSource;
  final CustomerLocalDataSource localDataSource;
  final NetworkInfo networkInfo;
  final SyncQueue syncQueue;

  @override
  Future<Either<Failure, List<CustomerEntity>>> getCustomers() async {
    try {
      // SEMPRE retorna dados locais primeiro
      final cachedCustomers = await localDataSource.getCachedCustomers();
      final entities = cachedCustomers.map((m) => m.toEntity()).toList();

      // Sincroniza em background se online
      if (await networkInfo.isConnected) {
        _syncInBackground();
      }

      return Right(entities);
    } catch (e) {
      return Left(CacheFailure());
    }
  }

  @override
  Future<Either<Failure, CustomerEntity>> createCustomer(params) async {
    try {
      // 1. ID temporário
      final tempId = 'temp_${DateTime.now().millisecondsSinceEpoch}';
      final tempCustomer = CustomerModel.fromParams(params, tempId);

      // 2. Salva localmente IMEDIATAMENTE
      await localDataSource.cacheCustomer(tempCustomer);

      // 3. Adiciona à fila de sincronização
      await syncQueue.enqueue(SyncOperation(
        type: SyncOperationType.create,
        entity: 'customer',
        tempId: tempId,
        data: tempCustomer.toJson(),
      ));

      // 4. Retorna entity (usuário já vê)
      final entity = tempCustomer.toEntity();

      // 5. Sincroniza em background
      if (await networkInfo.isConnected) {
        _syncCreateInBackground(tempId, params);
      }

      return Right(entity);
    } catch (e) {
      return Left(CacheFailure());
    }
  }

  Future<void> _syncCreateInBackground(tempId, params) async {
    try {
      final created = await remoteDataSource.createCustomer(params);
      await localDataSource.replaceTempCustomer(tempId, created);
      await syncQueue.removeByTempId(tempId);
    } catch (e) {
      // Mantém na fila para retry
    }
  }
}

// core/sync/sync_queue.dart
class SyncQueue {
  final SyncQueueDataSource dataSource;

  Future<void> processPendingOperations() async {
    final operations = await dataSource.getAll();
    for (final operation in operations) {
      try {
        await _processOperation(operation);
        await dataSource.remove(operation.id);
      } catch (e) {
        await dataSource.incrementRetryCount(operation.id);
      }
    }
  }
}
```

### 2.4 Conceito de Módulos (sem modular)

```dart
// features/customers/customer_module.dart
class CustomerModule {
  static void register(GetIt getIt) {
    // Data sources
    getIt.registerLazySingleton<CustomerRemoteDataSource>(
      () => CustomerRemoteDataSourceImpl(getIt()),
    );
    getIt.registerLazySingleton<CustomerLocalDataSource>(
      () => CustomerLocalDataSourceImpl(getIt()),
    );
    // Repository
    getIt.registerLazySingleton<CustomerRepository>(
      () => CustomerRepositoryImpl(
        remoteDataSource: getIt(),
        localDataSource: getIt(),
        networkInfo: getIt(),
      ),
    );
    // Use cases
    getIt.registerLazySingleton(() => GetCustomersUseCase(getIt()));
    getIt.registerLazySingleton(() => CreateCustomerUseCase(getIt()));
    // Providers
    getIt.registerFactory(() => CustomerListProvider(
      getCustomersUseCase: getIt(),
      createCustomerUseCase: getIt(),
    ));
  }

  static Map<String, WidgetBuilder> routes() {
    return {
      '/customers': (context) => CustomerListPage(),
      '/customers/detail': (context) => CustomerDetailPage(),
    };
  }
}

// main.dart
void main() {
  final getIt = GetIt.instance;
  // Registrar módulos
  CoreModule.register(getIt);
  AuthModule.register(getIt);
  CustomerModule.register(getIt);
  ProductModule.register(getIt);
  runApp(MyApp());
}
```

### 2.5 Segurança - Frontend

#### 2.5.1 Armazenamento Seguro

```dart
// core/security/secure_storage.dart
class SecureStorage {
  final FlutterSecureStorage _storage;
  final EncryptionService _encryption;

  Future<void> write(String key, String value) async {
    final encrypted = await _encryption.encrypt(value);
    await _storage.write(key: key, value: encrypted);
  }

  Future<String?> read(String key) async {
    final encrypted = await _storage.read(key: key);
    if (encrypted == null) return null;
    return await _encryption.decrypt(encrypted);
  }

  Future<void> saveAccessToken(String token) async {
    await write(StorageKeys.accessToken, token);
  }

  Future<String?> getAccessToken() async {
    return await read(StorageKeys.accessToken);
  }
}

// core/security/encryption_service.dart
class EncryptionService {
  final encrypt.Key _key;
  final encrypt.Encrypter _encrypter;

  Future<String> encrypt(String plainText) async {
    final encrypted = _encrypter.encrypt(plainText, iv: _iv);
    return encrypted.base64;
  }

  Future<String> decrypt(String encryptedText) async {
    final decrypted = _encrypter.decrypt64(encryptedText, iv: _iv);
    return decrypted;
  }
}
```

#### 2.5.2 Validação de Inputs

```dart
// core/utils/validators.dart
class Validators {
  static String? email(String? value) {
    if (value == null || value.isEmpty) {
      return 'Email é obrigatório';
    }
    final regex = RegExp(r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$');
    if (!regex.hasMatch(value)) {
      return 'Email inválido';
    }
    return null;
  }

  static String? cpf(String? value) {
    if (value == null || value.isEmpty) {
      return 'CPF é obrigatório';
    }
    final cpfNumbers = value.replaceAll(RegExp(r'[^\d]'), '');
    if (cpfNumbers.length != 11) {
      return 'CPF deve ter 11 dígitos';
    }
    if (!_validateCPFDigits(cpfNumbers)) {
      return 'CPF inválido';
    }
    return null;
  }

  static String? password(String? value) {
    if (value == null || value.isEmpty) {
      return 'Senha é obrigatória';
    }
    if (value.length < 8) {
      return 'Senha deve ter no mínimo 8 caracteres';
    }
    if (!value.contains(RegExp(r'[A-Z]'))) {
      return 'Senha deve conter letra maiúscula';
    }
    if (!value.contains(RegExp(r'[0-9]'))) {
      return 'Senha deve conter número';
    }
    if (!value.contains(RegExp(r'[!@#$%^&*(),.?":{}|<>]'))) {
      return 'Senha deve conter caractere especial';
    }
    return null;
  }
}
```

#### 2.5.3 LGPD - Termo de Aceite

```dart
// features/auth/presentation/providers/terms_provider.dart
class TermsProvider extends ChangeNotifier {
  bool _dataProcessingConsent = false;
  bool _marketingConsent = false;
  bool _dataSharingConsent = false;

  bool get canAccept => _dataProcessingConsent;

  void setDataProcessingConsent(bool value) {
    _dataProcessingConsent = value;
    notifyListeners();
  }

  Future<void> acceptTerms() async {
    final consents = {
      ConsentType.dataProcessing: _dataProcessingConsent,
      ConsentType.marketing: _marketingConsent,
      ConsentType.dataSharing: _dataSharingConsent,
    };
    await consentManager.saveConsents(consents);
  }
}

// features/auth/presentation/pages/terms_page.dart
class TermsPage extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    return ChangeNotifierProvider(
      create: (_) => TermsProvider(),
      child: Scaffold(
        appBar: AppBar(title: Text('Termos e Condições')),
        body: Consumer<TermsProvider>(
          builder: (context, provider, child) {
            return Column(
              children: [
                Expanded(
                  child: SingleChildScrollView(
                    child: Column(
                      children: [
                        Text('Política de Privacidade...'),
                        ConsentCheckbox(
                          title: 'Processamento de Dados',
                          value: provider.dataProcessingConsent,
                          required: true,
                          onChanged: provider.setDataProcessingConsent,
                        ),
                        ConsentCheckbox(
                          title: 'Marketing',
                          value: provider.marketingConsent,
                          onChanged: provider.setMarketingConsent,
                        ),
                      ],
                    ),
                  ),
                ),
                ElevatedButton(
                  onPressed: provider.canAccept
                      ? () => provider.acceptTerms()
                      : null,
                  child: Text('Aceitar e Continuar'),
                ),
              ],
            );
          },
        ),
      ),
    );
  }
}
```

### 2.6 Testes - Frontend

#### 2.6.1 Testes de Unidade

```dart
// test/unit/domain/usecases/login_usecase_test.dart
void main() {
  late LoginUseCase useCase;
  late MockAuthRepository mockRepo;

  setUp(() {
    mockRepo = MockAuthRepository();
    useCase = LoginUseCase(mockRepo);
  });

  test('deve retornar User quando login for bem-sucedido', () async {
    // Arrange
    final params = LoginParams(email: 'test@test.com', password: 'pass123');
    final user = UserEntity(id: '1', email: 'test@test.com');
    when(() => mockRepo.login(params))
        .thenAnswer((_) async => Right(user));

    // Act
    final result = await useCase(params);

    // Assert
    expect(result, Right(user));
    verify(() => mockRepo.login(params)).called(1);
  });
}
```

#### 2.6.2 Testes de Widget

```dart
// test/widget/login_page_test.dart
void main() {
  testWidgets('deve exibir campos de email e senha', (tester) async {
    await tester.pumpWidget(
      MaterialApp(home: LoginPage()),
    );

    expect(find.byType(TextField), findsNWidgets(2));
    expect(find.text('Email'), findsOneWidget);
    expect(find.text('Senha'), findsOneWidget);
    expect(find.byType(ElevatedButton), findsOneWidget);
  });

  testWidgets('deve mostrar erro quando campos estão vazios', (tester) async {
    await tester.pumpWidget(
      MaterialApp(home: LoginPage()),
    );

    await tester.tap(find.byType(ElevatedButton));
    await tester.pump();

    expect(find.text('Email é obrigatório'), findsOneWidget);
    expect(find.text('Senha é obrigatória'), findsOneWidget);
  });
}
```

#### 2.6.3 Testes de Integração

```dart
// test/integration/auth_flow_test.dart
void main() {
  testWidgets('fluxo completo de autenticação', (tester) async {
    await tester.pumpWidget(MyApp());

    // Navega para login
    await tester.tap(find.text('Login'));
    await tester.pumpAndSettle();

    // Preenche formulário
    await tester.enterText(
      find.byKey(Key('emailField')),
      'test@example.com',
    );
    await tester.enterText(
      find.byKey(Key('passwordField')),
      'Password123!',
    );

    // Submete
    await tester.tap(find.text('Entrar'));
    await tester.pumpAndSettle();

    // Verifica navegação para home
    expect(find.text('Dashboard'), findsOneWidget);
  });
}
```

#### 2.6.4 Golden Tests

```dart
// test/golden/login_page_golden_test.dart
void main() {
  testWidgets('Login page golden test', (tester) async {
    await tester.pumpWidget(
      MaterialApp(home: LoginPage()),
    );

    await expectLater(
      find.byType(LoginPage),
      matchesGoldenFile('goldens/login_page.png'),
    );
  });
}
```

---

## 3. TESTES

### 3.1 Estrutura de Testes

**Backend:**

- `tests/unit/` - Testes de unidade (entidades, use cases)
- `tests/integration/` - Testes de integração (repositórios, API)
- `tests/e2e/` - Testes end-to-end (fluxos completos)

**Frontend:**

- `test/unit/` - Testes de unidade (use cases, models)
- `test/widget/` - Testes de widgets
- `test/integration/` - Testes de integração (fluxos)
- `test/golden/` - Golden tests (screenshots)

### 3.2 Cobertura de Testes

**Objetivo:** Mínimo 80% de cobertura

**Backend (Node.js + TypeScript):**

```bash
# Executar testes com cobertura
npx jest --coverage

# Ver cobertura no terminal
npx jest --coverage --coverageReporters=text

# Relatório HTML
npx jest --coverage --coverageReporters=html
```

**Frontend (Flutter):**

```bash
# Executar todos os testes
flutter test

# Com cobertura
flutter test --coverage
genhtml coverage/lcov.info -o coverage/html

# Golden tests
flutter test --update-goldens  # Atualizar goldens
flutter test                   # Rodar comparação
```

### 3.3 CI/CD - Testes Automatizados

```yaml
# .github/workflows/test.yml
name: Tests

on: [push, pull_request]

jobs:
  backend-tests:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
      - name: Install dependencies
        run: |
          cd backend
          npm ci
      - name: Run tests
        run: |
          cd backend
          npm test -- --coverage --coverageThreshold='{"global":{"lines":80}}'

  frontend-tests:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: subosito/flutter-action@v2
        with:
          flutter-version: '3.16.0'
      - name: Run tests
        run: |
          cd frontend
          flutter pub get
          flutter test --coverage
          flutter test --update-goldens
```

---

## 4. SEGURANÇA

### 4.1 Checklist de Segurança

#### Backend

- [ ] Criptografia AES-256-GCM para dados sensíveis
- [ ] Bcrypt para hash de senhas (cost 14)
- [ ] Prepared statements (prevenir SQL injection)
- [ ] Validação e sanitização de todos os inputs (Zod)
- [ ] Rate limiting por IP (express-rate-limit + Redis)
- [ ] CORS configurado corretamente
- [ ] Security headers implementados (Helmet.js)
- [ ] JWT com refresh token
- [ ] Blacklist de tokens revogados
- [ ] HTTPS obrigatório
- [ ] Logs de auditoria (LGPD)
- [ ] Gestão de consentimentos
- [ ] Anonimização de dados

#### Frontend

- [ ] Flutter Secure Storage para tokens
- [ ] Criptografia local de dados sensíveis
- [ ] Validação de inputs em todos os formulários
- [ ] Sanitização antes de enviar ao backend
- [ ] Biometria para login (opcional)
- [ ] Certificate pinning (opcional)
- [ ] Ofuscação de código no build
- [ ] Termo de aceite LGPD
- [ ] Coleta de consentimentos
- [ ] Opção de deletar conta

### 4.2 LGPD - Requisitos

#### Consentimentos Obrigatórios

1. **Processamento de Dados** (obrigatório)
2. **Marketing** (opcional)
3. **Compartilhamento com Terceiros** (opcional)
4. **Perfilamento** (opcional)

#### Direitos do Titular

- Acesso aos dados pessoais
- Correção de dados
- Anonimização
- Portabilidade
- Eliminação
- Revogação de consentimento
- Informação sobre compartilhamento

#### Implementação

```typescript
// Backend - Endpoints LGPD
GET    /api/v1/user/data             // Exportar dados (JSON)
POST   /api/v1/user/consent/grant    // Conceder consentimento
POST   /api/v1/user/consent/revoke   // Revogar consentimento
GET    /api/v1/user/audit-trail      // Histórico de acessos
DELETE /api/v1/user/account          // Deletar conta (anonimizar)
```

```dart
// Frontend - Tela de Privacidade
- Ver dados coletados
- Exportar dados (JSON)
- Gerenciar consentimentos
- Ver histórico de acessos
- Deletar conta
```

---

## 5. IMPLANTAÇÃO

### 5.1 Docker

**Backend:**

```dockerfile
# Dockerfile
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY --from=builder /app/dist ./dist
EXPOSE 8080
CMD ["node", "dist/main.js"]
```

**Frontend (Web):**

```dockerfile
# Dockerfile
FROM nginx:alpine
COPY build/web /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

### 5.2 Docker Compose

```yaml
# docker-compose.yml
version: '3.8'

services:
  postgres:
    image: postgres:15-alpine
    environment:
      POSTGRES_DB: erp_crm
      POSTGRES_USER: admin
      POSTGRES_PASSWORD: ${DB_PASSWORD}
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"

  backend:
    build: ./backend
    environment:
      DATABASE_URL: postgres://admin:${DB_PASSWORD}@postgres:5432/erp_crm
      REDIS_URL: redis://redis:6379
      JWT_ACCESS_SECRET: ${JWT_ACCESS_SECRET}
      JWT_REFRESH_SECRET: ${JWT_REFRESH_SECRET}
      ENCRYPTION_KEY: ${ENCRYPTION_KEY}
      PORT: 8080
    ports:
      - "8080:8080"
    depends_on:
      - postgres
      - redis

  frontend:
    build: ./frontend
    ports:
      - "80:80"
    depends_on:
      - backend

volumes:
  postgres_data:
```

### 5.3 Variáveis de Ambiente

**Backend (.env):**

```env
# Database
DATABASE_URL=postgres://user:pass@localhost:5432/erp_crm
DATABASE_MAX_CONNECTIONS=25

# Redis
REDIS_URL=redis://localhost:6379

# Security
JWT_ACCESS_SECRET=your-super-secret-access-key-min-32-chars
JWT_REFRESH_SECRET=your-super-secret-refresh-key-min-32-chars
ENCRYPTION_KEY=your-encryption-key-32-characters

# API
PORT=8080
API_RATE_LIMIT=100

# LGPD
TERMS_VERSION=1.0.0

# Node
NODE_ENV=production
```

**Frontend (.env):**

```env
API_BASE_URL=https://api.example.com
ENCRYPTION_KEY=same-as-backend-32-chars
ENABLE_BIOMETRIC_AUTH=true
```

---

## 6. CHECKLIST DE IMPLEMENTAÇÃO

### 6.1 Backend - Checklist

#### Estrutura

- [ ] Estrutura de pastas Clean Architecture criada
- [ ] Camadas: domain, use-cases, adapters, infrastructure
- [ ] Dependency injection configurada
- [ ] TypeScript configurado (tsconfig.json estrito)

#### Domain Layer

- [ ] Entities definidas (User, Customer, Product, Order, Invoice)
- [ ] Value Objects (Email, CPF, Money, Address)
- [ ] Domain errors

#### Use Cases Layer

- [ ] Interfaces de repositórios
- [ ] Interfaces de serviços
- [ ] Use cases CRUD para cada entidade
- [ ] Validações de negócio

#### Adapters Layer

- [ ] HTTP handlers (Express.js)
- [ ] DTOs + validação com Zod
- [ ] Middlewares (auth, rate limit, security headers, CORS)
- [ ] Rotas configuradas

#### Infrastructure Layer

- [ ] Conexão com PostgreSQL (pg)
- [ ] Repositórios implementados
- [ ] Migrations (node-pg-migrate ou similar)
- [ ] Cache Redis (ioredis)
- [ ] Serviço de criptografia (AES-256-GCM nativo)
- [ ] Serviço JWT (jsonwebtoken)
- [ ] Validação de inputs (Zod)
- [ ] Prevenção SQL injection (prepared statements)

#### Segurança

- [ ] Criptografia implementada
- [ ] Hash de senhas (bcryptjs, cost 14)
- [ ] JWT com refresh token
- [ ] Rate limiting (express-rate-limit + ioredis)
- [ ] Security headers (Helmet.js)
- [ ] CORS configurado (cors)
- [ ] Validação de inputs (Zod)
- [ ] Sanitização de dados
- [ ] LGPD - Gestão de consentimentos
- [ ] LGPD - Audit trail
- [ ] LGPD - Anonimização de dados

#### Testes

- [ ] Testes de unidade (use cases) — Jest
- [ ] Testes de integração (repositórios) — Jest + testcontainers
- [ ] Testes de integração (API) — Supertest
- [ ] Cobertura mínima 80%

### 6.2 Frontend - Checklist

#### Estrutura

- [ ] Estrutura de pastas Clean Architecture criada
- [ ] Módulos definidos (auth, customers, products, orders)
- [ ] Dependency injection (get_it)

#### Core

- [ ] Constants
- [ ] Theme
- [ ] Errors/Failures
- [ ] Network Info
- [ ] Utils (validators, formatters)
- [ ] Security (encryption, secure storage)

#### Features (para cada módulo)

- [ ] Entities
- [ ] Repositories (abstract)
- [ ] Use cases
- [ ] Models
- [ ] Data sources (remote + local)
- [ ] Repository implementation
- [ ] Providers (ChangeNotifier)
- [ ] Pages
- [ ] Widgets

#### Offline-First

- [ ] Local database (Hive/Drift)
- [ ] Cache de dados
- [ ] Sync Queue
- [ ] Network Info
- [ ] Desenvolvimento otimista implementado

#### Segurança

- [ ] Secure Storage implementado
- [ ] Criptografia local
- [ ] Validadores de input
- [ ] Sanitização de dados
- [ ] LGPD - Termo de aceite
- [ ] LGPD - Gestão de consentimentos
- [ ] LGPD - Tela de privacidade

#### Testes

- [ ] Testes de unidade (use cases, models)
- [ ] Testes de widget
- [ ] Testes de integração
- [ ] Golden tests
- [ ] Cobertura mínima 80%

### 6.3 DevOps - Checklist

- [ ] Dockerfile backend
- [ ] Dockerfile frontend
- [ ] docker-compose.yml
- [ ] CI/CD pipeline (GitHub Actions)
- [ ] Variáveis de ambiente
- [ ] Migrations automáticas
- [ ] Backup de banco de dados
- [ ] Monitoramento e logs
- [ ] SSL/TLS configurado

---

## 7. DEPENDÊNCIAS

### 7.1 Backend (Node.js + TypeScript)

```json
// package.json
{
  "name": "erp-crm-backend",
  "version": "1.0.0",
  "engines": { "node": ">=20" },
  "scripts": {
    "build": "tsc",
    "start": "node dist/main.js",
    "dev": "ts-node-dev --respawn src/main.ts",
    "test": "jest",
    "test:coverage": "jest --coverage"
  },
  "dependencies": {
    "express": "^4.18.2",
    "pg": "^8.11.3",
    "ioredis": "^5.3.2",
    "jsonwebtoken": "^9.0.2",
    "bcryptjs": "^2.4.3",
    "zod": "^3.22.4",
    "helmet": "^7.1.0",
    "cors": "^2.8.5",
    "express-rate-limit": "^7.1.5",
    "rate-limit-redis": "^4.2.0",
    "winston": "^3.11.0",
    "dotenv": "^16.3.1",
    "uuid": "^9.0.1"
  },
  "devDependencies": {
    "typescript": "^5.3.2",
    "@types/express": "^4.17.21",
    "@types/pg": "^8.10.9",
    "@types/jsonwebtoken": "^9.0.5",
    "@types/bcryptjs": "^2.4.6",
    "@types/cors": "^2.8.17",
    "@types/uuid": "^9.0.7",
    "jest": "^29.7.0",
    "@types/jest": "^29.5.11",
    "ts-jest": "^29.1.1",
    "supertest": "^6.3.3",
    "@types/supertest": "^6.0.2",
    "ts-node-dev": "^2.0.0"
  }
}
```

```json
// tsconfig.json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "commonjs",
    "lib": ["ES2022"],
    "outDir": "./dist",
    "rootDir": "./src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "declaration": true,
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist", "tests"]
}
```

### 7.2 Frontend (Flutter)

```yaml
# pubspec.yaml
dependencies:
  flutter:
    sdk: flutter
  # State Management
  provider: ^6.1.1
  # Dependency Injection
  get_it: ^7.6.4
  # Network
  dio: ^5.4.0
  connectivity_plus: ^5.0.2
  # Local Storage
  hive: ^2.2.3
  hive_flutter: ^1.1.0
  flutter_secure_storage: ^9.0.0
  # Security
  encrypt: ^5.0.3
  local_auth: ^2.1.8
  # Functional Programming
  dartz: ^0.10.1
  # Utils
  intl: ^0.18.1

dev_dependencies:
  flutter_test:
    sdk: flutter
  # Testing
  mockito: ^5.4.4
  build_runner: ^2.4.7
  # Code Quality
  flutter_lints: ^3.0.1
  # Golden Tests
  golden_toolkit: ^0.15.0
```

---

## 8. RECURSOS ADICIONAIS

### 8.1 Documentação Recomendada

**Clean Architecture:**
- "Clean Architecture" - Robert C. Martin
- https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html

**SOLID:**
- "Agile Software Development" - Robert C. Martin

**Node.js + TypeScript:**
- https://nodejs.org/en/docs/
- https://www.typescriptlang.org/docs/
- https://expressjs.com/
- https://zod.dev/

**Flutter:**
- https://docs.flutter.dev/
- https://pub.dev/

**LGPD:**
- Lei nº 13.709/2018
- https://www.gov.br/cidadania/pt-br/acesso-a-informacao/lgpd

### 8.2 Ferramentas Úteis

**Backend:**
- Postman/Insomnia - Testes de API
- pgAdmin - Gerenciamento PostgreSQL
- Redis Commander - Gerenciamento Redis
- Vitest / Jest - Testes unitários

**Frontend:**
- Flutter DevTools
- Android Studio / VSCode
- Figma - Design

**DevOps:**
- Docker Desktop
- GitHub Actions
- Sentry - Error tracking

---

## RESUMO EXECUTIVO

Este documento fornece diretrizes completas para construir um sistema ERP/CRM com:

✅ **Backend em Node.js + TypeScript** com Clean Architecture e SOLID

✅ **Frontend em Flutter** com Provider, Offline-First e Desenvolvimento Otimista

✅ **Segurança robusta** (criptografia AES-256-GCM, Bcrypt, Helmet, Zod, LGPD)

✅ **Testes completos** (unidade, integração, widget, golden)

✅ **Sem streams, sem setState** no Flutter

✅ **Conceito de módulos** sem lib modular

### Stack do Backend

| Categoria       | Golang (anterior) | Node.js (atual)         |
|-----------------|-------------------|-------------------------|
| Runtime         | Go 1.21           | Node.js 20 LTS          |
| Linguagem       | Go                | TypeScript              |
| Framework HTTP  | gorilla/mux       | Express.js              |
| Banco de dados  | lib/pq            | pg (node-postgres)      |
| Cache           | go-redis          | ioredis                 |
| JWT             | golang-jwt/jwt    | jsonwebtoken            |
| Hash de senha   | golang.org/crypto | bcryptjs                |
| Validação       | go-playground     | Zod                     |
| Rate Limit      | golang.org/x/time | express-rate-limit      |
| Security Headers| manual            | Helmet.js               |
| Testes          | testing + testify | Jest + Supertest        |

### Próximos Passos:

1. Criar estrutura de pastas conforme especificado
2. Implementar camadas seguindo exemplos de código
3. Aplicar princípios SOLID em todas as camadas
4. Implementar segurança (criptografia, validação, LGPD)
5. Escrever testes com cobertura mínima 80%
6. Configurar CI/CD
7. Deploy com Docker

---

**Versão:** 2.0.0

**Data:** 2025

**Autor:** Diretrizes para IA
