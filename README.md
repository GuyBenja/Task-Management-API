# 📝 Task Manager — Monorepo (Backend + Mobile)

A full-stack **Task Management** project with a REST API, mobile client and MongoDB persistence:

- **Backend** — Node.js + Express + MongoDB (JWT + RBAC, Swagger, tests)
- **Mobile** — React Native (Expo + TypeScript), consuming the API with Bearer-token authentication

Built to demonstrate API design, authentication and authorization, data persistence, mobile integration and automated integration testing. The project is a portfolio application, not a production service.

---

## 🌳 Repository Structure

```
Task-Management-API/
├─ backend/                      # Node + Express + MongoDB API
│  ├─ src/
│  │  ├─ app.js                  # Express app setup (security, routes, docs)
│  │  ├─ server.js               # Server entry (binds 0.0.0.0)
│  │  ├─ config/
│  │  │  ├─ db.js                # Mongoose connect/disconnect
│  │  │  └─ swagger.js           # OpenAPI (swagger-jsdoc)
│  │  ├─ middleware/             # auth, error handler
│  │  ├─ models/                 # User.js, Task.js (Mongoose)
│  │  ├─ routes/                 # auth.routes.js, tasks.routes.js
│  │  └─ utils/                  # responses.js, validators.js
│  ├─ tests/                     # Jest + Supertest (auth, RBAC, pagination)
│  ├─ .env / .env.test / .env.example
│  └─ package.json
├─ mobile/                       # Expo React Native app
│  ├─ App.tsx
│  ├─ app.json
│  └─ src/
│     ├─ api/                    # axios client
│     ├─ components/             # TaskCard, TaskActions, FiltersBar, etc.
│     ├─ config/env.ts           # API_BASE_URL (your LAN IP)
│     ├─ context/                # AuthContext (SecureStore)
│     ├─ navigation/             # Stack navigator
│     ├─ screens/                # Login, Register, Tasks
│     └─ theme/ui/hooks/...      # UI & helpers
├─ .github/workflows/            # Backend CI
├─ compose.yaml                  # Local API + MongoDB containers
├─ package.json                  # Root workspaces and scripts
└─ package-lock.json             # Reproducible installs
```

---

## 🚀 Features

### Backend

- 🔒 **Auth & RBAC** — Register/Login with JWT (HttpOnly cookie or Bearer header), bcrypt hashing; public registration creates regular users only; admins are provisioned by a trusted operator
- ✅ **Tasks**

  - Create / list / update status / update priority / delete
  - **Filters**: `ALL | PENDING | LATE | DONE`
  - **Sorting**: `id | dueDate | title | priority | status`

    > `id` maps to creation time (`createdAt`) for stable order

  - **Pagination**: `limit` (1–100, default 20), `skip` (offset)
  - Ownership: users see/manage **their** tasks; admin sees/manages **all**

- 🧱 **API**

  - Consistent envelope `{ success, message, data, error }`
  - Central error handler
  - Swagger (OpenAPI) at `/api-docs`

- 🛡️ **Security**

  - Helmet, CORS, rate-limit, cookie parser

### Mobile (Expo)

- 📱 **Screens**: Login, Register, Tasks
- 🧭 **UX**: 3-dot actions per task (change Status/Priority), clear Logout, “New Task”
- 🔎 **Filters**: status + sort (incl. `dueDate`)
- 🔐 **Auth**: Bearer token persisted with `expo-secure-store`

---

## 🛠️ Tech Stack

- **Backend:** Node.js, Express, Mongoose, JWT, bcrypt
- **Docs:** Swagger (swagger-jsdoc + swagger-ui-express)
- **Mobile:** React Native (Expo), React Navigation, axios, SecureStore
- **Tests:** Jest + Supertest

---

## ⚙️ Getting Started

### 1) Clone

```bash
git clone https://github.com/GuyBenja/Task-Management-API.git
cd Task-Management-API
```

### 2) Install (Node.js 22 and npm)

From the repository root:

```bash
npm ci                       # all workspaces
# or, for the API only:
npm ci --workspace backend --include-workspace-root=false
```

### 3) Environment

#### `backend/.env`

```env
PORT=3000
MONGODB_CONNECTION_STRING=mongodb://127.0.0.1:27017/task_manager
JWT_SECRET=replace-with-a-long-random-secret

# Security / rate limiting
CORS_ORIGINS=http://localhost:3000
RATE_WINDOW_MINUTES=15
RATE_MAX=100
```

#### `backend/.env.test` (for tests — separate DB)

```env
MONGODB_CONNECTION_STRING_TEST=mongodb://127.0.0.1:27017/task_manager_test
JWT_SECRET=local-test-secret-not-for-production
NODE_ENV=test
```

#### `mobile/src/config/env.ts`

```ts
// Use your computer's LAN IP so the phone can reach the API.
export const API_BASE_URL = "http://<YOUR_LAN_IP>:3000";
```

> iPhone and PC must be on the **same Wi-Fi**. If needed, allow TCP 3000 in Windows Firewall.

### 4) Run

**Backend (Swagger at /api-docs):**

```bash
# from repo root
npm run start:api
# or
cd backend && npm start
```

**Mobile (Expo):**

```bash
cd mobile
# Prefer local CLI (avoids npx cache issues):
npm run start -- -c

```

- Press **`t`** in Expo terminal to switch to **Tunnel** if LAN doesn’t work.
- Scan the QR with **Expo Go** (iOS).

---

## 📌 API Overview

| Method | Endpoint          | Description                                      |
| -----: | ----------------- | ------------------------------------------------ |
|   POST | `/auth/register`  | Create regular user (username, password)           |
|   POST | `/auth/login`     | Login → HttpOnly cookie + JWT response for Bearer auth    |
|   POST | `/tasks/new`      | Create task (owner = current user)               |
|    GET | `/tasks/size`     | Count tasks (by `status`)                        |
|    GET | `/tasks/content`  | List tasks with `status`, `sortBy`, `limit/skip` |
|    PUT | `/tasks/status`   | Update task status (owner/admin)                 |
|    PUT | `/tasks/priority` | Update task priority (owner/admin)               |
| DELETE | `/tasks`          | Delete task (owner/admin)                        |

**`/tasks/content` query params**

- `status`: `ALL | PENDING | LATE | DONE` (default `ALL`)
- `sortBy`: `id | dueDate | title | priority | status`
- `limit`: 1–100 (default 20), `skip`: 0+

📖 Full schemas & examples in **Swagger** → `/api-docs`.

### API quick check

With the API running locally, create an account, call `/auth/login`, then use its response token to authorize protected requests with `Authorization: Bearer <token>`.

```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"demo","password":"replace-with-a-password"}'

curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"demo","password":"replace-with-a-password"}'

# Replace <token> with the login response data.token
curl "http://localhost:3000/tasks/content?status=ALL&limit=20&skip=0" \
  -H "Authorization: Bearer <token>"
```

### Local Docker demo

Docker and Docker Compose provide the API and MongoDB. Set a unique JWT secret in a local root `.env` file (do not commit it).

```bash
docker compose up --build
# API: http://localhost:3000/health
# OpenAPI: http://localhost:3000/api-docs
docker compose down
```

The Compose configuration binds the API to loopback and keeps MongoDB internal. It is for local development, not hardened hosting. The database persists in a named volume.

---

## 🧪 Tests (Backend)

```bash
# from repo root
npm run test:api

# or directly:
cd backend && npm test
```

- Runs against an isolated MongoDB database configured in `backend/.env.test` (local MongoDB or a dedicated test instance). **Tests clear collections; never point them at a real application database.**
- Includes integration coverage for authentication, registration role validation, cookie security, Bearer auth, ownership/RBAC and pagination.
- GitHub Actions workflow starts an isolated MongoDB service, runs the backend test suite, and builds the backend container image.

---

## 🔐 Security Notes

- **Never** commit `.env` / real Atlas URIs. If leaked — rotate credentials.
- Use a long, randomly generated `JWT_SECRET`; authentication cookies use HttpOnly, SameSite=Lax and Secure in production. Browser deployments must use HTTPS and an explicit CORS allowlist.
- Public registration can only create ordinary users. For a local admin demo, register normally, then a trusted database operator can promote that user in the dedicated demo database using `db.users.updateOne({ username: "demo" }, { $set: { role: "admin" } })` in mongosh. Log in again to receive a token with the new role. Never grant roles via public input.
- Rate-limit + Helmet are enabled; tune via env vars.

---

## 🧯 Expo Troubleshooting

**Error:** `Package subpath './src/lib/TerminalReporter' is not defined by "exports" in metro`
**Cause:** global `npx` pulled Metro 0.83.x which Expo SDK doesn’t expect.
**Fix:**

```powershell
# PowerShell – from anywhere
Get-Process -Name node -ErrorAction SilentlyContinue | Stop-Process -Force
Remove-Item -Recurse -Force "$env:LOCALAPPDATA\npm-cache\_npx" -ErrorAction SilentlyContinue

# run Expo using the local CLI
cd mobile
npm run start -- -c
```

---

## 🗺️ Roadmap

- [x] Swagger documentation for all endpoints
- [x] E2E tests: auth, RBAC, pagination
- [ ] Task edit endpoint (title/content/dueDate + status recompute)
- [ ] Search & date range filters
- [x] Docker & Docker Compose (API + MongoDB local demo)
- [x] CI workflow (GitHub Actions): backend integration tests + image build
- [ ] Refresh tokens & `/auth/logout` + axios retry interceptor

---

## 👤 About

I’m Guy Binyamin, a software developer with a B.Sc. in Computer Science and experience building and maintaining production automation and integrations. This project demonstrates my backend and mobile development skills.

- [LinkedIn](https://www.linkedin.com/in/guy-binyamin-1a4323286/) · [Portfolio](https://guybenja.github.io/portfolio/)
