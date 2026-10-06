# 🏗️ Guia de Arquitetura e Diretrizes PHP Backend

## 📑 Índice

1. [Estrutura de projeto](#1-estrutura-de-projeto)
2. [Padrões de código e PSR](#2-padrões-de-código-e-psr)
3. [Arquitetura em camadas](#3-arquitetura-em-camadas)
4. [Injeção de dependência e containers](#4-injeção-de-dependência-e-containers)
5. [Banco de dados e repositórios](#5-banco-de-dados-e-repositórios)
6. [APIs RESTful](#6-apis-restful)
7. [Tratamento de erros e logging](#7-tratamento-de-erros-e-logging)
8. [Testes](#8-testes)
9. [Performance e cache](#9-performance-e-cache)
10. [Checklist e ferramentas](#10-checklist-e-ferramentas)

---

## 1. Estrutura de projeto

### Organização recomendada

```
project/
├── src/
│   ├── Application/         # Casos de uso (Use Cases)
│   │   ├── Commands/
│   │   └── Queries/
│   ├── Domain/              # Entidades e regras de negócio
│   │   ├── Entities/
│   │   ├── Repositories/    # Interfaces
│   │   └── ValueObjects/
│   ├── Infrastructure/      # Implementações concretas
│   │   ├── Database/
│   │   ├── Http/
│   │   └── Queue/
│   └── Presentation/        # Controllers, Request, Response
│       ├── Controllers/
│       ├── Middleware/
│       └── Resources/
├── tests/
│   ├── Unit/
│   ├── Integration/
│   └── Feature/
├── config/
├── public/
│   └── index.php
├── composer.json
└── .env
```

---

### Entry point (public/index.php)

```php
<?php

declare(strict_types=1);

require_once __DIR__ . '/../vendor/autoload.php';

$app = require __DIR__ . '/../config/app.php';
$app->run();
```

---

## 2. Padrões de código e PSR

### PSRs obrigatórias

| PSR | Descrição |
|-----|-----------|
| PSR-1 | Basic Coding Standard |
| PSR-4 | Autoloading |
| PSR-7 | HTTP Message Interface |
| PSR-11 | Container Interface |
| PSR-12 | Extended Coding Style |
| PSR-15 | HTTP Handlers (Middleware) |

---

### Declarações obrigatórias

```php
<?php

declare(strict_types=1);

namespace App\Domain\Entities;
```

---

### Tipagem estrita

❌ ERRADO:

```php
function calcularTotal($preco, $quantidade) {
    return $preco * $quantidade;
}
```

✅ CORRETO:

```php
function calcularTotal(float $preco, int $quantidade): float
{
    return $preco * $quantidade;
}
```

---

### Value Objects

```php
final class Email
{
    private string $value;

    public function __construct(string $value)
    {
        if (!filter_var($value, FILTER_VALIDATE_EMAIL)) {
            throw new \InvalidArgumentException("Email inválido: {$value}");
        }

        $this->value = strtolower($value);
    }

    public function getValue(): string
    {
        return $this->value;
    }

    public function equals(self $other): bool
    {
        return $this->value === $other->value;
    }
}
```

---

### Enums (PHP 8.1+)

```php
enum Status: string
{
    case Active   = 'active';
    case Inactive = 'inactive';
    case Pending  = 'pending';

    public function label(): string
    {
        return match($this) {
            Status::Active   => 'Ativo',
            Status::Inactive => 'Inativo',
            Status::Pending  => 'Pendente',
        };
    }
}
```

---

## 3. Arquitetura em camadas

### Domain Layer — Entidade

```php
final class User
{
    private UserId $id;
    private Email  $email;
    private string $name;
    private Status $status;

    public function __construct(
        UserId $id,
        Email  $email,
        string $name,
    ) {
        $this->id     = $id;
        $this->email  = $email;
        $this->name   = $name;
        $this->status = Status::Pending;
    }

    public function activate(): void
    {
        if ($this->status === Status::Active) {
            throw new \DomainException('Usuário já está ativo');
        }

        $this->status = Status::Active;
    }

    public function getId(): UserId  { return $this->id; }
    public function getEmail(): Email { return $this->email; }
    public function getName(): string { return $this->name; }
    public function getStatus(): Status { return $this->status; }
}
```

---

### Domain Layer — Interface de Repositório

```php
interface UserRepositoryInterface
{
    public function findById(UserId $id): ?User;
    public function findByEmail(Email $email): ?User;
    public function save(User $user): void;
    public function delete(UserId $id): void;
}
```

---

### Application Layer — Use Case (Command)

```php
final class CreateUserCommand
{
    public function __construct(
        public readonly string $name,
        public readonly string $email,
        public readonly string $password,
    ) {}
}

final class CreateUserHandler
{
    public function __construct(
        private UserRepositoryInterface $users,
        private PasswordHasher          $hasher,
        private EventDispatcher         $events,
    ) {}

    public function handle(CreateUserCommand $command): UserId
    {
        $email = new Email($command->email);

        if ($this->users->findByEmail($email) !== null) {
            throw new UserAlreadyExistsException($email);
        }

        $user = new User(
            id:    UserId::generate(),
            email: $email,
            name:  $command->name,
        );

        $this->users->save($user);
        $this->events->dispatch(new UserCreatedEvent($user));

        return $user->getId();
    }
}
```

---

### Presentation Layer — Controller

```php
final class UserController
{
    public function __construct(
        private CreateUserHandler $createUser,
    ) {}

    public function store(Request $request): JsonResponse
    {
        $command = new CreateUserCommand(
            name:     $request->input('name'),
            email:    $request->input('email'),
            password: $request->input('password'),
        );

        $userId = $this->createUser->handle($command);

        return new JsonResponse(['id' => $userId->toString()], 201);
    }
}
```

---

## 4. Injeção de dependência e containers

### Vinculações no container (PSR-11)

```php
$container->bind(
    UserRepositoryInterface::class,
    PdoUserRepository::class,
);

$container->singleton(
    EventDispatcher::class,
    fn() => new SyncEventDispatcher(),
);
```

---

### Constructor injection (obrigatório)

❌ ERRADO:

```php
class OrderService
{
    public function process(): void
    {
        $repo = new OrderRepository(new PDO(...));
    }
}
```

✅ CORRETO:

```php
final class OrderService
{
    public function __construct(
        private OrderRepositoryInterface $orders,
        private PaymentGateway           $payments,
    ) {}
}
```

---

## 5. Banco de dados e repositórios

### Implementação de repositório com PDO

```php
final class PdoUserRepository implements UserRepositoryInterface
{
    public function __construct(private PDO $pdo) {}

    public function findById(UserId $id): ?User
    {
        $stmt = $this->pdo->prepare(
            'SELECT id, name, email, status FROM users WHERE id = :id'
        );
        $stmt->execute(['id' => $id->toString()]);

        $row = $stmt->fetch(PDO::FETCH_ASSOC);

        return $row ? $this->hydrate($row) : null;
    }

    public function save(User $user): void
    {
        $this->pdo->prepare(
            'INSERT INTO users (id, name, email, status)
             VALUES (:id, :name, :email, :status)
             ON DUPLICATE KEY UPDATE name = :name, status = :status'
        )->execute([
            'id'     => $user->getId()->toString(),
            'name'   => $user->getName(),
            'email'  => $user->getEmail()->getValue(),
            'status' => $user->getStatus()->value,
        ]);
    }

    private function hydrate(array $row): User
    {
        return User::restore(
            id:     new UserId($row['id']),
            email:  new Email($row['email']),
            name:   $row['name'],
            status: Status::from($row['status']),
        );
    }
}
```

---

### Migrations versionadas

```bash
# Nomear com timestamp + descrição
2024_01_15_120000_create_users_table.sql
2024_01_16_093000_add_status_to_users.sql
```

```sql
-- 2024_01_15_120000_create_users_table.sql
CREATE TABLE users (
    id         CHAR(36)     NOT NULL PRIMARY KEY,
    name       VARCHAR(255) NOT NULL,
    email      VARCHAR(255) NOT NULL UNIQUE,
    status     VARCHAR(20)  NOT NULL DEFAULT 'pending',
    created_at TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_email (email),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```

---

### Transações

```php
public function transfer(Account $from, Account $to, Money $amount): void
{
    $this->pdo->beginTransaction();

    try {
        $from->debit($amount);
        $to->credit($amount);

        $this->accounts->save($from);
        $this->accounts->save($to);

        $this->pdo->commit();
    } catch (\Throwable $e) {
        $this->pdo->rollBack();
        throw $e;
    }
}
```

---

## 6. APIs RESTful

### Convenções de rotas

| Método | Rota | Ação |
|--------|------|------|
| GET | /users | Listar |
| GET | /users/{id} | Buscar por ID |
| POST | /users | Criar |
| PUT | /users/{id} | Substituir |
| PATCH | /users/{id} | Atualizar parcialmente |
| DELETE | /users/{id} | Remover |

---

### Resposta padronizada

```php
final class ApiResponse
{
    public static function success(mixed $data, int $status = 200): JsonResponse
    {
        return new JsonResponse([
            'success' => true,
            'data'    => $data,
        ], $status);
    }

    public static function error(string $message, int $status, array $errors = []): JsonResponse
    {
        return new JsonResponse([
            'success' => false,
            'message' => $message,
            'errors'  => $errors,
        ], $status);
    }
}
```

---

### Validação de request

```php
final class CreateUserRequest
{
    public function rules(): array
    {
        return [
            'name'     => 'required|string|max:255',
            'email'    => 'required|email|unique:users',
            'password' => 'required|string|min:8|confirmed',
        ];
    }

    public function messages(): array
    {
        return [
            'email.unique'        => 'Este e-mail já está em uso.',
            'password.confirmed'  => 'A confirmação de senha não confere.',
        ];
    }
}
```

---

### Versionamento de API

```
/api/v1/users
/api/v2/users
```

```php
// Manter v1 funcional enquanto v2 estiver em uso
$router->group(['prefix' => 'api/v1'], function () use ($router) {
    $router->get('/users', [UserController::class, 'index']);
});

$router->group(['prefix' => 'api/v2'], function () use ($router) {
    $router->get('/users', [UserV2Controller::class, 'index']);
});
```

---

## 7. Tratamento de erros e logging

### Hierarquia de exceções

```php
// Exceção base da aplicação
class AppException extends \RuntimeException {}

// Exceções de domínio
class DomainException extends AppException {}
class UserAlreadyExistsException extends DomainException {}
class InsufficientFundsException extends DomainException {}

// Exceções de infraestrutura
class InfrastructureException extends AppException {}
class DatabaseConnectionException extends InfrastructureException {}
class ExternalServiceException extends InfrastructureException {}
```

---

### Handler global de exceções

```php
final class ExceptionHandler
{
    public function __construct(private LoggerInterface $logger) {}

    public function handle(\Throwable $e): JsonResponse
    {
        if ($e instanceof DomainException) {
            return ApiResponse::error($e->getMessage(), 422);
        }

        if ($e instanceof NotFoundException) {
            return ApiResponse::error('Recurso não encontrado', 404);
        }

        if ($e instanceof AuthorizationException) {
            return ApiResponse::error('Acesso negado', 403);
        }

        $this->logger->error('Unhandled exception', [
            'message' => $e->getMessage(),
            'file'    => $e->getFile(),
            'line'    => $e->getLine(),
            'trace'   => $e->getTraceAsString(),
        ]);

        return ApiResponse::error('Erro interno do servidor', 500);
    }
}
```

---

### Logging estruturado (PSR-3)

```php
$this->logger->info('Usuário criado', [
    'user_id'    => $user->getId()->toString(),
    'email'      => $user->getEmail()->getValue(),
    'ip'         => $request->ip(),
    'user_agent' => $request->userAgent(),
    'timestamp'  => time(),
]);
```

---

## 8. Testes

### Estrutura de teste unitário

```php
final class CreateUserHandlerTest extends TestCase
{
    private UserRepositoryInterface&MockObject $users;
    private CreateUserHandler $handler;

    protected function setUp(): void
    {
        $this->users   = $this->createMock(UserRepositoryInterface::class);
        $this->handler = new CreateUserHandler(
            $this->users,
            new BcryptPasswordHasher(),
            new NullEventDispatcher(),
        );
    }

    public function test_creates_user_successfully(): void
    {
        $this->users->expects($this->once())
            ->method('findByEmail')
            ->willReturn(null);

        $this->users->expects($this->once())
            ->method('save');

        $command = new CreateUserCommand('João', 'joao@example.com', 'senha123');
        $userId  = $this->handler->handle($command);

        $this->assertNotNull($userId);
    }

    public function test_throws_when_email_already_exists(): void
    {
        $this->users->method('findByEmail')
            ->willReturn(UserFactory::make());

        $this->expectException(UserAlreadyExistsException::class);

        $this->handler->handle(
            new CreateUserCommand('João', 'joao@example.com', 'senha123')
        );
    }
}
```

---

### Teste de integração com banco real

```php
final class PdoUserRepositoryTest extends TestCase
{
    private PDO $pdo;
    private PdoUserRepository $repo;

    protected function setUp(): void
    {
        $this->pdo  = new PDO('sqlite::memory:');
        $this->pdo->exec(file_get_contents(__DIR__ . '/schema.sql'));
        $this->repo = new PdoUserRepository($this->pdo);
    }

    public function test_persists_and_retrieves_user(): void
    {
        $user = UserFactory::make();
        $this->repo->save($user);

        $found = $this->repo->findById($user->getId());

        $this->assertNotNull($found);
        $this->assertTrue($user->getEmail()->equals($found->getEmail()));
    }
}
```

---

### Cobertura mínima recomendada

| Tipo | Cobertura mínima |
|------|-----------------|
| Domain (Entities, VOs) | 100% |
| Application (Use Cases) | 90% |
| Infrastructure | 70% |
| Presentation | 60% |

---

## 9. Performance e cache

### Opcache (php.ini)

```ini
opcache.enable = 1
opcache.memory_consumption = 256
opcache.max_accelerated_files = 20000
opcache.validate_timestamps = 0
opcache.revalidate_freq = 0
```

---

### Cache em camadas

```php
final class CachedUserRepository implements UserRepositoryInterface
{
    public function __construct(
        private UserRepositoryInterface $inner,
        private CacheInterface          $cache,
        private int                     $ttl = 3600,
    ) {}

    public function findById(UserId $id): ?User
    {
        $key = "user:{$id->toString()}";

        return $this->cache->get($key, function () use ($id) {
            $user = $this->inner->findById($id);

            return $user;
        });
    }

    public function save(User $user): void
    {
        $this->inner->save($user);
        $this->cache->delete("user:{$user->getId()->toString()}");
    }
}
```

---

### Paginação eficiente com cursor

❌ ERRADO (lento em tabelas grandes):

```php
$stmt = $pdo->prepare('SELECT * FROM users LIMIT :limit OFFSET :offset');
```

✅ CORRETO:

```php
$stmt = $pdo->prepare(
    'SELECT * FROM users WHERE id > :cursor ORDER BY id ASC LIMIT :limit'
);
$stmt->execute(['cursor' => $lastId, 'limit' => 20]);
```

---

### Filas para tarefas assíncronas

```php
// Não bloquear a requisição com operações lentas
final class CreateUserHandler
{
    public function handle(CreateUserCommand $command): UserId
    {
        $user = new User(...);
        $this->users->save($user);

        // Disparar em fila, não na requisição
        $this->queue->push(new SendWelcomeEmailJob($user->getId()));
        $this->queue->push(new NotifySlackJob($user->getId()));

        return $user->getId();
    }
}
```

---

## 10. Checklist e ferramentas

### Ferramentas

```bash
composer require --dev phpstan/phpstan
composer require --dev vimeo/psalm
composer require --dev phpunit/phpunit
composer require --dev rector/rector
composer require --dev friendsofphp/php-cs-fixer
```

---

### Execução

```bash
vendor/bin/php-cs-fixer fix --dry-run
vendor/bin/phpstan analyse src --level 9
vendor/bin/psalm --taint-analysis
vendor/bin/phpunit --coverage-html coverage/
vendor/bin/rector process src --dry-run
```

---

### CI/CD com GitHub Actions

```yaml
name: CI

on: [push, pull_request]

jobs:
  quality:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: shivammathur/setup-php@v2
        with:
          php-version: '8.3'
          coverage: xdebug

      - run: composer install --prefer-dist --no-interaction

      - run: vendor/bin/php-cs-fixer fix --dry-run --diff
      - run: vendor/bin/phpstan analyse src --level 9
      - run: vendor/bin/psalm
      - run: vendor/bin/phpunit --coverage-clover coverage.xml

      - uses: codecov/codecov-action@v4
```

---

## ✅ Checklist de arquitetura

### Estrutura

* `declare(strict_types=1)` em todos os arquivos
* Namespaces seguindo PSR-4
* Separação clara de camadas (Domain / Application / Infrastructure / Presentation)
* Nenhuma lógica de negócio nos controllers

### Domain

* Entidades com estado privado e métodos expressivos
* Value Objects imutáveis para tipos primitivos do domínio
* Interfaces de repositório no Domain, implementações na Infrastructure
* Enums para status e tipos fixos

### Application

* Um handler por caso de uso
* Commands e Queries separados (CQRS quando necessário)
* Handlers recebem dependências via construtor

### Banco de dados

* Sempre Prepared Statements
* Migrations versionadas e imutáveis após aplicadas
* Transações em operações compostas
* Índices nos campos usados em WHERE e JOIN

### API

* Versionamento desde o início (`/api/v1/`)
* Respostas padronizadas
* Códigos HTTP corretos (200, 201, 204, 400, 401, 403, 404, 422, 500)
* Validação antes de chegar no handler

### Qualidade

* PHPStan nível 8 ou superior
* Cobertura de testes no domínio próxima de 100%
* CI bloqueando merge se testes quebrarem

---

## 📚 Recursos

* PHP-FIG PSRs — php-fig.org/psr
* PHP: The Right Way — phptherightway.com
* Domain-Driven Design — Eric Evans
* Clean Architecture — Robert C. Martin
