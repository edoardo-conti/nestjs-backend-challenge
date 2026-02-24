# NestJS Backend Challenge

NestJS monorepo with an HTTP gateway and two TCP microservices: one for authentication (JWT + bcrypt), one for user persistence (MongoDB). Communication between all services is synchronous over TCP.

## Architecture

```
      ┌─────────────────────────────────────────────────────┐
      │                    Gateway :3000                    │
      │              HTTP · ValidationPipe · Swagger        │
      └────────────────────┬──────────────┬─────────────────┘
                           │ TCP          │ TCP
               ┌───────────▼────┐    ┌────▼────────────┐
               │  auth-service  │    │  user-service   │
               │     :4001      │    │     :4002       │
               │ JWT · bcryptjs │    │   Clean Arch    │
               └──────────┬─────┘    └────┬────────────┘
                          │ TCP           │ MongoDB
                          └──────►────────┘
```

```
apps/
  gateway/        # HTTP entry point, no business logic, no JWT secret
  auth-service/   # Stateless, owns JWT signing/verification and password hashing
  user-service/   # Owns user data, domain / application / infrastructure layers
libs/
  shared/         # Message pattern constants and MicroserviceExceptionFilter
```

## Design Decisions

- **Two services instead of one.** auth-service is CPU-bound (bcrypt); user-service is I/O-bound (MongoDB). Separating them also means JWT_SECRET and hashing configuration never reach the data layer. The gateway holds neither, token validation is delegated to auth-service over TCP, keeping the signing authority in one place.

- **TCP over a message broker.** Every interaction here is synchronous request/response. TCP is the right primitive for that and avoids the operational overhead of running Redis or NATS for two services.

- **Exception propagation across TCP.** NestJS's default microservice filter serializes `HttpException` as a plain string, stripping the status code. `MicroserviceExceptionFilter` in `libs/shared` overrides this to preserve `{ statusCode, message }` across service boundaries. The gateway's `RpcExceptionFilter` maps those objects back to HTTP responses. Both filters are separate concerns: one normalizes errors at the producer, the other re-raises them at the HTTP layer.

- **Repository pattern in user-service.** `UserRepository` is a TypeScript interface with a `Symbol` DI token. `UsersService` depends on the interface; `MongoUserRepository` is the adapter wired in the infrastructure module. The application layer has no Mongoose import, swapping the database requires only a new adapter.


## Stack

| | Choice | Reason |
|---|---|---|
| Framework | NestJS 10 | Required by challenge |
| Transport | TCP (`@nestjs/microservices`) | Synchronous request/response; no broker overhead for two services |
| Database | MongoDB 7 | Required by challenge |
| Auth | `@nestjs/jwt` + `bcryptjs` | Pure JS, no native binary compilation, Alpine-safe |
| Validation | `class-validator` + `ValidationPipe` | `whitelist: true, forbidNonWhitelisted: true`, unknown fields return 400 |
| Docs | `@nestjs/swagger` | Required by challenge |

## Running Locally

**Prerequisites:** Docker

```bash
git clone https://github.com/edoardo-conti/nestjs-backend-challenge.git
cd nestjs-backend-challenge

cp .env.example .env   # set JWT_SECRET

docker compose up --build
```

Startup order is enforced via health checks: MongoDB → user-service → auth-service → gateway. Only port 3000 is exposed to the host; TCP ports are internal to the Docker network.

- API: `http://localhost:3000`
- Swagger: `http://localhost:3000/docs`

## API

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/auth/register` | x | Register a new user |
| POST | `/auth/login` | x | Authenticate, returns `accessToken` |
| GET | `/auth/me` | ✓ | Currently authenticated user |
| GET | `/auth/users` | ✓ | List all users |
| PUT | `/auth/users/:id` | ✓ | Update a user |
| DELETE | `/auth/users/:id` | ✓ | Delete a user |

To test protected endpoints in Swagger: call `POST /auth/login`, copy the `accessToken`, click **Authorize** and paste it without the `Bearer` prefix.

## Tests

```bash
npm test
```

16 tests for `UsersService` (create, findByEmail, findById, findAll, update, delete) and 5 for `AuthService` (register, login, validate). Infrastructure and transport layers are covered by integration through Docker Compose.