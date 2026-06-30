# ChatBot AI — Full-Stack Monorepo

A production-ready AI chatbot built with **NestJS** (API) + **Next.js** (UI), featuring cookie-based JWT auth, three databases, and Gemini AI.

---

## Tech Stack

| Layer    | Technology                                         |
|----------|----------------------------------------------------|
| Backend  | NestJS 10, Passport, TypeORM, Mongoose             |
| Frontend | Next.js 14 (App Router), Zustand, shadcn/ui        |
| Auth     | Cookie-based JWT (access + refresh token rotation) |
| DB 1     | PostgreSQL via Neon (users, refresh tokens)        |
| DB 2     | SQL Server (audit / analytics)                     |
| DB 3     | MongoDB (chat conversation history)                |
| AI       | Google Gemini 2.0 Flash                            |

---

## Project Structure

```
chatbot/
├── chatbotapi/          # NestJS backend
│   ├── src/
│   │   ├── auth/        # Login, register, JWT strategies
│   │   ├── users/       # User CRUD
│   │   ├── chatbot/     # Chat endpoints + Gemini
│   │   ├── database/    # Multi-DB module
│   │   ├── config/      # Config factories
│   │   └── common/      # Guards, decorators, filters
│   ├── .env.development
│   ├── .env.staging
│   └── .env.production
│
└── chatbotui/           # Next.js frontend
    ├── app/
    │   ├── (auth)/      # login, register pages
    │   └── (protected)/ # chat page (auth-guarded)
    ├── components/
    │   ├── ui/          # shadcn primitives
    │   ├── auth/        # LoginForm, RegisterForm
    │   ├── chat/        # ChatWindow, MessageBubble, ChatInput
    │   ├── layout/      # Header, Sidebar, AppLayout
    │   └── shared/      # Loader, Error, Unauthorized
    ├── store/           # Zustand stores
    ├── lib/             # API client, API helpers, utils
    ├── hooks/           # useToast
    ├── .env.development
    ├── .env.staging
    └── .env.production
```

---

## API Endpoints

### Auth  `POST /api/auth/...`
| Method | Path              | Auth     | Description                          |
|--------|-------------------|----------|--------------------------------------|
| POST   | /register         | Public   | Create account                       |
| POST   | /login            | Public   | Login → sets httpOnly cookies        |
| POST   | /logout           | JWT      | Clears cookies, revokes refresh token|
| POST   | /refresh          | Cookie   | Rotate refresh token, re-issue access|
| GET    | /me               | JWT      | Get current user info                |
| POST   | /change-password  | JWT      | Change password + revoke all tokens  |

### Users  `GET|PATCH|DELETE /api/users/...`
| Method | Path         | Auth     | Description           |
|--------|--------------|----------|-----------------------|
| GET    | /profile     | JWT      | Own profile           |
| PATCH  | /profile     | JWT      | Update own profile    |
| GET    | /            | Admin    | List all users        |
| DELETE | /:id         | Admin    | Delete user           |

### Chatbot  `/api/chatbot/...`
| Method | Path                   | Auth | Description                    |
|--------|------------------------|------|--------------------------------|
| POST   | /chat                  | JWT  | Send message, get AI reply     |
| POST   | /conversations         | JWT  | Create new conversation        |
| GET    | /conversations         | JWT  | List user's conversations      |
| GET    | /conversations/:id     | JWT  | Get conversation + messages    |
| DELETE | /conversations/:id     | JWT  | Soft-delete conversation       |

---

## Setup & Installation

### 1. Clone and enter the project
```bash
cd "E:\AI Projects\claudeproject\chatbot"
```

### 2. API setup
```bash
cd chatbotapi
npm install
```

Edit `.env.development` with your database credentials:
```env
# PostgreSQL (Neon)
POSTGRES_HOST=ep-xxxx.us-east-1.aws.neon.tech
POSTGRES_USER=your_user
POSTGRES_PASSWORD=your_password
POSTGRES_DB=chatbot_dev

# SQL Server
MSSQL_HOST=localhost
MSSQL_USER=sa
MSSQL_PASSWORD=YourPassword!
MSSQL_DB=chatbot_dev

# MongoDB
MONGODB_URI=mongodb://localhost:27017/chatbot_dev

# Google Gemini
GEMINI_API_KEY=your_key_here
```

Start the API:
```bash
npm run start:dev       # development
npm run start:prod      # production
```

### 3. UI setup
```bash
cd ../chatbotui
npm install
```

Start the UI:
```bash
npm run dev             # development (uses .env.development)
```

---

## Authentication Flow

```
1.  POST /api/auth/login
    → Sets access_token cookie (15min, httpOnly)
    → Sets refresh_token cookie (7d, httpOnly, path=/api/auth/refresh)

2.  Every API request sends cookies automatically (withCredentials: true)

3.  On 401 → axios interceptor calls POST /api/auth/refresh silently
    → New access_token cookie issued, original request retried

4.  On refresh failure → redirect to /login

5.  POST /api/auth/logout → both cookies cleared + token revoked in DB
```

---

## Environment Files

Both API and UI support three environment files:

| File               | Used when                        |
|--------------------|----------------------------------|
| `.env.development` | `npm run start:dev` / `npm run dev` |
| `.env.staging`     | `NODE_ENV=staging npm start`     |
| `.env.production`  | `NODE_ENV=production npm start`  |

---

## Color Theme

| Role      | Color         | Hex       |
|-----------|---------------|-----------|
| Primary   | Orange        | `#F97316` |
| Secondary | Green         | `#22C55E` |

Configured via CSS custom properties in `globals.css` using shadcn's theming system.

---

## Database Usage

| Database   | Used for                                    |
|------------|---------------------------------------------|
| PostgreSQL | Users table, refresh_tokens table           |
| SQL Server | (Ready for audit logs, analytics, reporting)|
| MongoDB    | Conversation documents with message history |
