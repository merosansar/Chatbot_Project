# ChatBot API — Standard Mode (Single NestJS Application)

This is a **standard-mode** NestJS application — one process, one `main.ts`, one port (3001). No microservices, no API Gateway, no TCP transport. Modules (`AuthModule`, `UsersModule`, `ChatbotModule`) are wired together in-process inside a single `AppModule`.

## ⚠️ Cleanup required (manual step)

This project was briefly restructured into a microservices monorepo (`apps/` + `libs/` + Gateway) and has now been reverted back to standard mode. The microservices folders are **no longer used** — please delete them manually:

```bash
# from chatbotapi/
rmdir /s /q apps
rmdir /s /q libs
```

Only `src/` is used going forward.

---

## Architecture

```
Next.js UI ───HTTP───▶ NestJS App (port 3001, prefix /api)
                        ├── AuthModule     (login/register/refresh — cookie JWT)
                        ├── UsersModule    (profile, admin user list)
                        ├── ChatbotModule  (Gemini AI conversations)
                        └── DatabaseModule (Postgres + SQL Server + MongoDB, all in-process)
```

## Folder structure

```
chatbotapi/
├── src/
│   ├── auth/
│   │   ├── dto/                    # RegisterDto, LoginDto
│   │   ├── entities/                # RefreshToken (TypeORM)
│   │   ├── strategies/              # AccessTokenStrategy, RefreshTokenStrategy
│   │   ├── auth.controller.ts       # HTTP endpoints
│   │   ├── auth.service.ts
│   │   └── auth.module.ts
│   ├── users/
│   │   ├── dto/                    # UpdateProfileDto, ChangePasswordDto
│   │   ├── entities/                # User (TypeORM)
│   │   ├── users.controller.ts
│   │   ├── users.service.ts
│   │   └── users.module.ts
│   ├── chatbot/
│   │   ├── dto/                    # SendMessageDto, CreateConversationDto
│   │   ├── schemas/                 # Conversation (Mongoose)
│   │   ├── chatbot.controller.ts
│   │   ├── chatbot.service.ts       # Gemini AI integration
│   │   └── chatbot.module.ts
│   ├── common/
│   │   ├── guards/                  # AccessTokenGuard, RefreshTokenGuard
│   │   ├── decorators/               # @CurrentUser()
│   │   └── filters/                  # GlobalExceptionFilter
│   ├── config/
│   │   ├── configuration.ts          # env config factories
│   │   └── database.config.ts        # TypeORM connection factories
│   ├── database/
│   │   └── database.module.ts        # registers Postgres + MSSQL + MongoDB
│   ├── app.module.ts
│   └── main.ts
├── nest-cli.json                     # standard mode (no "monorepo" key)
├── tsconfig.json
├── package.json
├── .env.development
├── .env.staging
└── .env.production
```

---

## Running it

```bash
npm install
npm run start:dev      # development, watches for changes, loads .env.development
npm run start:staging  # NODE_ENV=staging, loads .env.staging
npm run start:prod     # NODE_ENV=production, loads .env.production (run `npm run build` first)
```

App runs at `http://localhost:3001/api`.

---

## API Documentation (Swagger / OpenAPI)

Interactive Swagger UI is available at:

```
http://localhost:3001/api/docs
```

Raw OpenAPI JSON spec (useful for generating a frontend client, importing into Postman/Insomnia, etc.):

```
http://localhost:3001/api/docs-json
```

### How auth works inside Swagger UI

Swagger UI offers two ways to authorize requests, matching the two auth methods the API accepts:

1. **Cookie auth (recommended, matches real browser behavior)** — Just call `POST /auth/login` directly from Swagger UI's "Try it out". Because Swagger UI runs in your browser and the API has CORS configured with `credentials: true`, the `access_token` / `refresh_token` httpOnly cookies get set automatically. After that, every other "Try it out" call on protected endpoints will include those cookies automatically — no extra step needed.
2. **Bearer token (for tools without cookie support, e.g. testing via copy-pasted token)** — Click the **Authorize** button (top right of Swagger UI), paste a raw access token into the `bearer` field, and it will be sent as `Authorization: Bearer <token>` on every request. You can grab a token value from the `access_token` cookie in your browser's DevTools after logging in once.

### Disabling Swagger in production

Swagger is **auto-disabled when `NODE_ENV=production`**, unless you explicitly set:

```env
SWAGGER_ENABLED=true
```

in `.env.production`. This is a safety default — most teams don't want a public, unauthenticated API explorer exposed on a production domain.

---

## API Endpoints

### Auth — `/api/auth`
| Method | Path | Auth | Description |
|---|---|---|---|
| POST | /register | Public | Create account |
| POST | /login | Public | Login, sets `access_token` + `refresh_token` httpOnly cookies |
| POST | /logout | JWT | Clears cookies, revokes refresh token |
| POST | /refresh | Refresh cookie | Rotates refresh token, re-issues access token |
| GET | /me | JWT | Current user info |
| POST | /change-password | JWT | Change password, revokes all refresh tokens |

### Users — `/api/users`
| Method | Path | Auth | Description |
|---|---|---|---|
| GET | /profile | JWT | Own profile |
| PATCH | /profile | JWT | Update own profile |
| GET | / | Admin | List all users |
| DELETE | /:id | Admin | Delete user |

### Chatbot — `/api/chatbot`
| Method | Path | Auth | Description |
|---|---|---|---|
| POST | /chat | JWT | Send message, get Gemini AI reply |
| POST | /conversations | JWT | Create new conversation |
| GET | /conversations | JWT | List user's conversations |
| GET | /conversations/:id | JWT | Get conversation + message history |
| DELETE | /conversations/:id | JWT | Soft-delete conversation |

---

## Databases

| Database | Connection name | Used for |
|---|---|---|
| PostgreSQL (Neon) | `postgres` | `users`, `refresh_tokens` tables |
| SQL Server | `mssql` | Reserved for audit logs / analytics (connected, no entities yet) |
| MongoDB | default Mongoose connection | `conversations` collection (chat history) |

All three are registered in `src/database/database.module.ts` and connect when the app starts.

---

## Auth flow (cookie-based JWT, access + refresh)

```
1. POST /api/auth/login
   → sets access_token cookie (15m, httpOnly)
   → sets refresh_token cookie (7d, httpOnly, path=/api/auth/refresh)

2. Every request automatically sends cookies (frontend uses axios withCredentials: true)

3. On 401 → frontend calls POST /api/auth/refresh
   → refresh token validated + rotated, new access_token cookie issued

4. POST /api/auth/logout → both cookies cleared, refresh token revoked in DB
```

The Next.js UI requires **no changes** — it was already calling `http://localhost:3001/api/*`, which is exactly where this standard-mode app listens.
