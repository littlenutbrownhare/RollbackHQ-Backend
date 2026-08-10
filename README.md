# RollbackHQ API

> **Undo for your AI.** A safety & rollback layer that sits between an AI system and a company's database — protecting business-critical figures from faulty AI output.

Backend for **RollbackHQ**, the Node/Express + MongoDB API that powers the RollbackHQ React frontend. In the P4 MVP the browser faked the database with Local Storage and the safety rules ran client-side. In P5 the rules moved to the server where they belong: **clients propose changes, and the server decides.**

Uplift Code Camp · FSWBATCH29 · Project 07-P005 (Backend API)

---

## Live links

| | URL |
|---|---|
| **API** | https://rollbackhq-api.onrender.com |
| **Interactive API docs (Swagger)** | https://rollbackhq-api.onrender.com/api-docs |
| **Frontend (connected & deployed)** | https://rollbackhq.netlify.app/live |
| **Build story (blog)** | https://dev.to/mafymafymafy00xx00 |

> The API runs on Render's free tier, which sleeps after inactivity. The first request may take 30-50 seconds to wake the server.

---

## Table of contents

- [The problem it solves](#the-problem-it-solves)
- [How it works](#how-it-works)
- [Wireframes (planning)](#wireframes-planning)
- [Screenshots](#screenshots)
- [Tech stack](#tech-stack)
- [Getting started](#getting-started)
- [Environment variables](#environment-variables)
- [API reference](#api-reference)
- [Data model](#data-model)
- [Project structure](#project-structure)
- [Testing](#testing)
- [Deployment](#deployment)
- [Limitations & roadmap](#limitations--roadmap)

---

## The problem it solves

Companies increasingly let AI read, compute, and write their core figures — forecasts, inventory, financial records. When the AI hallucinates a number, miscalculates, or overwrites a field, there is often no "before" version and no human checkpoint, so bad data reaches the system of record and drives bad decisions.

RollbackHQ provides the missing safety net: **snapshot → validate → approve → rollback.** Before any AI-driven change is committed, RollbackHQ captures a snapshot of the original data, validates the new value against safety rules, and routes risky changes to a human for approval — with one-click rollback to the last known-good version if the AI gets it wrong.

---

## How it works

- **Authentication** — register and log in with Bcrypt-hashed passwords and JWT tokens. Every route except register/login is protected by auth middleware.
- **Records** — CRUD with **soft delete** (a `deletedAt` timestamp; data is never truly removed). Creating a record auto-captures a v1 snapshot.
- **The safety pipeline** — when a change arrives, the server (1) snapshots the current value first, (2) validates it against a configurable threshold, and (3) stores it as `pending` or `flagged`. The record itself is **untouched** — only a human approval writes.
- **One-call decisions** — approving a change updates the record, flips the change status, and writes an audit entry in a single request, all **attributed to the logged-in user**. A guard returns `409` if a change was already decided.
- **Rollback & history** — restore any snapshot version (append-only, like git); a read-only, user-attributed audit log records every action.
- **Analytics** — an AI Trust Report built with MongoDB aggregation pipelines: totals, status breakdown, flag rate, and most-corrected records.

### Core principle

> **Clients propose, the server decides.** Anything the frontend can do, a user can do — so the safety rules and the writes live on the server, where users can't reach around them.

---

## Wireframes (planning)

The frontend was planned before implementation. It reuses the approved P4 RollbackHQ screens (Dashboard, AI Change Review, Snapshot History, Audit History, Settings) and adds a Live API screen that exercises the backend end to end. These wireframes are from the project proposal.

**Screen 1 — Login / Register.** Authenticates against `POST /api/auth/login` or `/register` and stores the returned JWT.

![Wireframe - Login / Register](screenshots/wf-live-login.png)

**Screen 2 — Connected state.** Create records, simulate AI changes (normal + faulty), approve/reject, and view the live AI Trust Report — all persisted in MongoDB via the API.

![Wireframe - Connected state](screenshots/wf-live-data.png)

---

## Screenshots

The React frontend logs in against this API, loads real data from MongoDB, simulates AI changes, and approves or rejects them — all persisted server-side.

![Live API page connected to the backend](screenshots/live-api.png)

**Dashboard** — protected records and recent AI-driven changes at a glance.

![Dashboard](screenshots/dashboard.png)

**AI Change Review** — a flagged change shows the before/after diff and the rule that triggered. Approve or reject.

![AI Change Review](screenshots/ai-changes.png)

**Snapshot History** — every version of a record; restore any known-good state.

![Snapshot History](screenshots/snapshots.png)

**Audit History** — a read-only log of every action, filterable by type.

![Audit History](screenshots/history.png)

**Settings** — the configurable anomaly threshold.

![Settings](screenshots/settings.png)

---

## Tech stack

| Layer | Technology |
|---|---|
| Runtime | Node.js |
| Framework | Express |
| Database | MongoDB (Mongoose) |
| Auth | bcryptjs + jsonwebtoken (JWT) |
| Security & config | helmet, cors, dotenv |
| API docs | swagger-ui-express + swagger-jsdoc |
| Testing | Jest |
| Hosting | Render (API) + MongoDB Atlas (database) |

---

## Getting started

1. Clone the repo and move into the backend folder:

        git clone <repo-url>
        cd rollbackhq-api

2. Install dependencies:

        npm install

3. Create a `.env` file (see below).

4. Start the development server (auto-restarts on save):

        npm run dev

   The API runs at http://localhost:5004 and the interactive docs at http://localhost:5004/api-docs

5. Run the test suite:

        npm test

---

## Environment variables

Create a `.env` file in the project root:

    PORT=5004
    MONGO_URI=your_mongodb_atlas_connection_string
    JWT_SECRET=your_secret_key

`.env` is gitignored and never committed. On the deployed host, `PORT` is assigned automatically; set `MONGO_URI` and `JWT_SECRET` in the host's environment settings.

---

## API reference

All endpoints except register and login require an `Authorization: Bearer <token>` header. Full interactive documentation with "Try it out" is at `/api-docs`.

| # | Method | Endpoint | Auth | Description |
|---|--------|----------|------|-------------|
| 1 | POST | /api/auth/register | — | Create a user (password Bcrypt-hashed) |
| 2 | POST | /api/auth/login | — | Log in, returns a JWT |
| 3 | GET | /api/records | ✓ | List records; `?includeDeleted=true` to include soft-deleted |
| 4 | POST | /api/records | ✓ | Create a record (auto-creates a v1 snapshot) |
| 5 | DELETE | /api/records/:id | ✓ | Soft-delete a record |
| 6 | GET | /api/records/:id/snapshots | ✓ | Version timeline for a record |
| 7 | POST | /api/records/:id/rollback | ✓ | Restore a snapshot's value |
| 8 | POST | /api/changes | ✓ | Propose a change (snapshot then validate) |
| 9 | GET | /api/changes | ✓ | List changes; `?status=` filter |
| 10 | PATCH | /api/changes/:id | ✓ | Approve or reject a change |
| 11 | GET | /api/settings | ✓ | Get the current anomaly threshold |
| 12 | PATCH | /api/settings | ✓ | Update the threshold |
| 13 | GET | /api/analytics | ✓ | AI Trust Report |

### Example requests & responses

**Register**

    POST /api/auth/register
    { "email": "maria@rollbackhq.com", "password": "test1234", "role": "steward" }

    201 Created
    { "token": "eyJhbGci...", "user": { "id": "...", "email": "maria@rollbackhq.com", "role": "steward" } }

**Propose a change** (a huge jump is auto-flagged)

    POST /api/changes
    Authorization: Bearer <token>
    { "recordId": "6a7457...", "newValue": 99999 }

    201 Created
    { "recordId": "6a7457...", "oldValue": 1200, "newValue": 99999,
      "status": "flagged", "reason": "Change of 8233% exceeds 500% threshold - likely AI error" }

**Approve a change** (one call updates record + change + audit)

    PATCH /api/changes/6a745a...
    Authorization: Bearer <token>
    { "decision": "approve" }

    200 OK
    { "status": "approved", "decidedBy": "6a73a2...", "decidedAt": "..." }

**Analytics**

    GET /api/analytics
    Authorization: Bearer <token>

    200 OK
    { "totals": { "records": 1, "changes": 7, "snapshots": 8 },
      "changesByStatus": { "pending": 0, "flagged": 0, "approved": 3, "rejected": 4 },
      "flagRate": 0, "mostCorrectedRecords": [ { "_id": "...", "changeCount": 7 } ] }

### HTTP status codes

`200` OK · `201` Created · `204` No Content (soft delete) · `400` Bad request · `401` Unauthorized · `404` Not found · `409` Conflict (deciding an already-decided change) · `500` Server error.

---

## Data model

Six collections. **Record** is the hub; **Change**, **Snapshot**, and **AuditEntry** reference it via `recordId` (one-to-many). **User** attributes decisions (`Change.decidedBy`) and actions (`AuditEntry.userId`; `null` = a system action such as auto-flagging). **Settings** holds the configurable anomaly threshold.

    User        _id, email, passwordHash, role, timestamps
    Record      _id, name, field, value, deletedAt, timestamps
    Change      _id, recordId, oldValue, newValue, status, reason, decidedBy, decidedAt, timestamps
    Snapshot    _id, recordId, version, value, label, capturedAt
    AuditEntry  _id, recordId, userId, action, detail, timestamp
    Settings    _id, thresholdPercent

---

## Project structure

    rollbackhq-api/
      config/        MongoDB connection (db.js) + Swagger config (swagger.js)
      controllers/   request handlers (auth, record, change, settings, analytics)
      middleware/    JWT auth gate (authMiddleware.js)
      models/        Mongoose schemas (User, Record, Change, Snapshot, AuditEntry, Settings)
      routes/        Express routers with Swagger annotations
      utils/         pure rule engine, token generator, settings helper (+ tests)
      screenshots/   README images
      server.js      app entry point

---

## Testing

Unit tests use **Jest**, targeting the pure logic modules (no database required):

    npm test

The rule engine and token generator are covered at **100%**:

    ------------------|---------|----------|---------|---------|
    File              | % Stmts | % Branch | % Funcs | % Lines |
    ------------------|---------|----------|---------|---------|
    All files         |     100 |      100 |     100 |     100 |
     generateToken.js |     100 |      100 |     100 |     100 |
     ruleEngine.js    |     100 |      100 |     100 |     100 |
    ------------------|---------|----------|---------|---------|
    Tests: 10 passed, 10 total

---

## Deployment

- **API** is deployed on **Render** (build: `npm install`, start: `npm start`). `MONGO_URI` and `JWT_SECRET` are set as environment variables; the port is assigned by Render via `process.env.PORT`.
- **Database** is **MongoDB Atlas**, with network access open (`0.0.0.0/0`) so the host can connect.
- **Frontend** is deployed on **Netlify** and points at the live API, so the full stack runs publicly: React (Netlify) → Express (Render) → MongoDB (Atlas).

---

## Limitations & roadmap

**MVP scope / known limitations**
- Atlas network access is open (`0.0.0.0/0`) for development convenience
- The AI is simulated by the frontend proposing changes; there is no live AI integration yet
- JWTs last 7 days; no refresh-token rotation

**Roadmap**
- Live AI integration replacing the simulated proposals
- Email/SMS alerts when an anomaly is flagged
- Role-based permissions (steward vs. viewer) enforced per route

---

*Built by Faye Hidalgo · Uplift Code Camp FSWBATCH29 · RollbackHQ (P4 frontend → P5 backend, and continuing).*