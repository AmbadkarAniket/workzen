<p align="center">
  <img src="docs/assets/workzen-banner.svg" alt="WorkZen — discover jobs, rank evidence, prepare with AI, and track applications" width="100%" />
</p>

<h1 align="center">WorkZen</h1>

<p align="center">
  <strong>A calmer, more organized job search — powered by evidence and AI.</strong><br />
  For students, freshers, and job seekers who want relevant opportunities and a clear next step.
</p>

<p align="center">
  <img alt="Frontend: React and TypeScript" src="https://img.shields.io/badge/Frontend-React%20%2B%20TypeScript-61DAFB?style=flat-square" />
  <img alt="API: Express" src="https://img.shields.io/badge/API-Express-20232A?style=flat-square" />
  <img alt="Database: MongoDB" src="https://img.shields.io/badge/Database-MongoDB-47A248?style=flat-square" />
  <img alt="AI: FastAPI and LangGraph" src="https://img.shields.io/badge/AI-FastAPI%20%2B%20LangGraph-009688?style=flat-square" />
  <img alt="Status: local development" src="https://img.shields.io/badge/Status-Local%20development-FF7348?style=flat-square" />
</p>

<p align="center">
  <a href="#features">Features</a> ·
  <a href="#how-it-works">Workflow</a> ·
  <a href="#architecture">Architecture</a> ·
  <a href="#getting-started">Setup</a> ·
  <a href="#testing">Testing</a> ·
  <a href="docs/GITHUB_UPLOAD.md">Upload to GitHub</a>
</p>

---

## Why WorkZen?

Job searching often means switching between job boards, resume versions, notes, and application trackers. WorkZen brings those steps into one workspace: discover public listings, understand why they match, prepare with AI, and track your progress.

**You stay in control.** Match scores come from measurable evidence. Resume text goes to an external AI provider only with consent for that request. Applications and outbound emails are not submitted by the current implementation.

> **Status:** The core application runs locally. Public hosting and production hardening remain pending. Recruiter email workflows and paid plans shown in the public walkthrough are previews.

## Features

| Area | What works today |
| --- | --- |
| **Job discovery** | Imports configured employer boards from Greenhouse, Lever, and Ashby, plus Jobicy's public remote-job feed. Preserves source attribution and original links. |
| **Search and matching** | Search by title, company, and location. Launch a role-specific brief and receive scored recommendations with evidence. |
| **Private resumes** | Upload, preview, download, and delete owned UTF-8 `.txt` resumes, up to 32 KiB. |
| **AI preparation** | Resume analysis, resume improvement, career guidance, and interview preparation through a configured text provider. |
| **Application tracking** | Save roles, update statuses and notes, and generate application summaries. |
| **Job alerts** | Deduplicated in-app match notifications; scheduled alerts require an active configured scheduler and user opt-in. |
| **Account workspace** | Registration, sign-in, profile preferences, task history, retries, and service status. |
| **Interface** | Responsive layouts, light/dark themes, loading and empty states, and validation feedback. |

### Eight agent workflows

| Workflow | Result | External writing provider needed? |
| --- | --- | --- |
| Job discovery | Normalized public listings from configured sources | No |
| Job matching | Ranked jobs, scores, and evidence | No; provider evidence selection is optional |
| Resume analysis | Strengths, gaps, and suggested edits | Yes; resume consent required |
| Resume improvement | Suggested edits and questions for missing facts | Yes; resume consent required |
| Career guidance | Guidance for a career question | Yes |
| Interview preparation | Practice material based on a stored job | Yes |
| Application tracking | Counts grouped by saved application status | No |
| Job notification | Up to ten eligible, deduplicated in-app alerts | No |

## How it works

```mermaid
flowchart LR
    Account["Create an account"] --> Profile["Set skills and preferences"]
    Profile --> Brief["Choose a target role"]
    Brief --> Match["Rank current public listings"]
    Match --> Review["Review scores and evidence"]
    Review --> Prepare["Prepare with optional AI guidance"]
    Prepare --> Track["Save and track applications"]
    Track --> Alerts["Review activity and match alerts"]
```

1. **Discover:** An operator refresh, configured Hermes trigger, or Redis/BullMQ schedule imports public jobs.
2. **Normalize:** Source adapters validate listings, preserve provenance, convert descriptions to plain text, and upsert by source and source ID.
3. **Match:** A worker samples up to 100 relevant jobs across sources and asks the AI service to score evidence against the user's role and preferences.
4. **Prepare:** Writing workflows use Gemini or a local FreeLLMAPI router. Resume workflows require a fresh consent decision.
5. **Track:** Results stay on the user's task record. Users save applications, maintain their own statuses, and review in-app notifications.

### What a match score means

| Evidence | Maximum points |
| --- | ---: |
| Skills found in listing text | 50 |
| Meeting an explicit experience requirement | 20 |
| Matching location | 20 |
| Explicitly labelled employment type | 10 |
| **Total** | **100** |

Missing evidence earns zero. Scores measure overlap, **not the probability of being hired**. Matching returns at most 50 results. Developer/engineer equivalents and frontend/backend/fullstack spelling variants are supported; general job search uses literal substrings.

### Task lifecycle

```mermaid
stateDiagram-v2
    [*] --> queued
    queued --> running: Worker claims a lease
    running --> completed: Result saved
    running --> queued: Retryable failure with backoff
    running --> failed: Terminal error or attempt limit
    completed --> [*]
    failed --> [*]
```

Workers use leases, bounded task duration, and at most three attempts. Daily per-user quotas limit task submissions. See [agent execution details](docs/AI_AGENTS.md).

## Architecture

```mermaid
flowchart TB
    Browser["React + Vite browser app"] -->|"/api/v1"| API["Express modular API"]
    API <--> DB[("MongoDB: accounts, jobs, tasks, results")]
    API --> Files[("Private resume storage")]
    Worker["Shared task worker"] <--> DB
    Worker --> Files
    Worker --> AI["FastAPI + LangGraph"]
    Worker --> Sources["Greenhouse / Lever / Ashby / Jobicy"]
    AI -.-> Gemini["Gemini"]
    AI -.-> Router["Local FreeLLMAPI router"]
    Router -.-> Provider["Configured upstream text model"]
    Hermes["Hermes script-only scheduler"] -.->|"Restricted discovery adapter"| API
    Redis[("Redis + BullMQ")] -.->|"Scheduled discovery triggers"| Worker
```

**Express** owns authentication, validation, permissions, and application data. **MongoDB** persists the main task queue; **Redis/BullMQ** is an optional scheduler. **LangGraph** coordinates matching and writing branches. **Hermes** triggers approved discovery operations through a restricted adapter with no general filesystem, database, or credential tool access. The project does not use n8n.

### Technology stack

| Layer | Tools |
| --- | --- |
| Frontend | React 19, TypeScript, Vite, Tailwind CSS, React Router, Axios |
| UI and motion | Lucide icons, Framer Motion, responsive layouts, theme tokens |
| Main API | Node.js, Express, Mongoose, Zod, JWT, Helmet |
| Database and files | MongoDB metadata/task records; private filesystem resume storage |
| AI service | Python, FastAPI, Pydantic, HTTPX, LangGraph |
| Text providers | Gemini or local FreeLLMAPI with a configured upstream provider |
| Background work | Shared MongoDB-backed worker; optional Redis/BullMQ or Hermes scheduling |

## Getting started

### Prerequisites

- Git and Node.js **22.12+** on a supported major version.
- 64-bit Python **3.11+**; Python **3.12** is used by this setup.
- `uv` for Python dependencies.
- A running MongoDB server or an authorized MongoDB connection.
- Optional: a writing provider and one supported scheduler.

The commands below use **PowerShell**. Replace the repository owner after publishing:

```powershell
git clone https://github.com/YOUR-USERNAME/workzen.git
Set-Location workzen
npm.cmd ci
uv sync --locked --managed-python --project ai-engine --python 3.12
```

### Configure the environment

Create local files without overwriting existing settings:

```powershell
if (-not (Test-Path 'backend/.env')) {
    Copy-Item 'backend/.env.example' 'backend/.env'
}
if (-not (Test-Path 'ai-engine/.env')) {
    Copy-Item 'ai-engine/.env.example' 'ai-engine/.env'
}
```

| Setting | Where | Purpose |
| --- | --- | --- |
| `MONGODB_URI` | `backend/.env` | Intended database, e.g. `mongodb://127.0.0.1:27017/workzen` for a fresh manual setup |
| `JWT_SECRET` | Backend | Random authentication secret of at least 32 characters |
| `AI_SERVICE_TOKEN` | Backend **and** AI service | Same shared internal-service token in both files |
| `AI_SERVICE_URL` | Backend | Defaults to `http://127.0.0.1:8000` |
| `RESUME_DIRECTORY` | Backend | Private storage outside the frontend and public web root |
| `JOB_SOURCES` | Backend | Permitted sources from [the starter catalog](scripts/job-sources.example.json) |
| `AI_TEXT_PROVIDER` | `ai-engine/.env` | `gemini` or `freellmapi` for writing workflows |
| Provider credentials and model | AI service | `GEMINI_API_KEY` / `GEMINI_MODEL`, or `FREELLMAPI_*` |
| `REDIS_URL` | Backend, optional | Enables BullMQ scheduling when sources are configured |
| `HERMES_DISCOVERY_TOKEN`, `HERMES_DISCOVERY_OWNER_ID` | Backend, optional | Restricted integration for a dedicated account |

Generate a random secret below. Run it separately for the JWT secret and AI token; only the AI token is shared between services.

```powershell
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Environment files, keys, runtime caches, and private uploads are excluded from Git. Keep `.env.example` files free of real credentials. See the [complete setup guide](docs/SETUP_GUIDE.md) for source and provider configuration.

### Start a fresh installation

Start MongoDB first. From the repository root, run each application process in a separate PowerShell terminal:

```powershell
# Terminal 1: API
npm.cmd run dev --workspace @joblaunch/backend
```

```powershell
# Terminal 2: AI service
uv run --locked --directory ai-engine --env-file .env uvicorn app.main:app --host 127.0.0.1 --port 8000
```

```powershell
# Terminal 3: shared worker
npm.cmd run worker --workspace @joblaunch/backend
```

```powershell
# Terminal 4: frontend
npm.cmd run dev --workspace frontend
```

Open **[http://127.0.0.1:5173](http://127.0.0.1:5173)**. Keep FreeLLMAPI running if it is your writing provider. Search stays empty until sources are configured and jobs are imported.

### Existing Windows checkout: one-click launch

The configured development computer can use the existing launcher to start and check MongoDB, Express, FastAPI, the worker, and Vite:

```powershell
Set-Location 'D:\ai job research'
.\Start-JobLaunch.bat
```

This launcher depends on cached Python packages and runtimes, which are **not uploaded to GitHub**. Fresh clones should use the manual setup. `JOBLAUNCH_MONGOD` can select a MongoDB executable. The launcher does not start FreeLLMAPI or the Hermes gateway.

| Setup | MongoDB connection |
| --- | --- |
| Fresh manual setup example | `mongodb://127.0.0.1:27017/workzen` |
| Existing cached local launcher | `mongodb://127.0.0.1:27190/joblaunch_local` |

On the existing checkout, connect Compass to `mongodb://127.0.0.1:27190` and open `joblaunch_local`. MongoDB 9 uses a separate folder from the preserved MongoDB 8 database; old accounts and records have not been migrated.

> WorkZen is the website name. Existing `joblaunch` package names, configuration keys, launcher filenames, and database names remain for compatibility.

### Import jobs

Configure `JOB_SOURCES` in `backend/.env`, then refresh the intended database:

```powershell
node --env-file-if-exists=backend/.env scripts/refresh-jobs.mjs
```

For the cached launcher, explicitly select its database in that terminal:

```powershell
$env:MONGODB_URI = 'mongodb://127.0.0.1:27190/joblaunch_local'
node --env-file-if-exists=backend/.env scripts/refresh-jobs.mjs
Remove-Item Env:MONGODB_URI
```

Refreshes honor source limits and shared cooldowns. WorkZen does not search the entire web. Jobicy is a bounded rolling feed. Deduplication is by source and source ID; syndicated roles can still appear across providers. Unknown salary fields remain empty.

## API and data

Application endpoints use **`/api/v1`**. Private endpoints require a bearer access token and enforce account ownership.

| Endpoint | Purpose |
| --- | --- |
| `GET /api/v1/health`, `GET /api/v1/ready` | API liveness and database readiness |
| `POST /api/v1/auth/register`, `/login`, `/refresh`, `/logout` | Account sessions; abbreviated paths share `/api/v1/auth` |
| `GET /api/v1/jobs`, `/jobs/:id`, `/job-sources` | Listings, details, and source coverage; abbreviated paths share `/api/v1` |
| `GET /api/v1/profile`, `PUT /api/v1/profile` | Account preferences |
| `/api/v1/resumes`, `/api/v1/applications` | Private resumes and application records |
| `POST /api/v1/agent-tasks`, `GET /api/v1/agent-tasks/:id` | Queue tasks and read outcomes |
| `/api/v1/notifications` | In-app alerts |

Paginated lists use `limit`, `before`, and a returned `nextCursor`. Collections cover users, sessions, jobs, source-sync state, applications, resumes, agent tasks, notifications, and usage counters. Resume bytes stay in private storage; metadata stays in MongoDB.

See [endpoint contracts and payloads](docs/API_DOCUMENTATION.md) and [collection ownership and indexes](docs/DATABASE_SCHEMA.md).

## Security and privacy

- Salted scrypt password hashing, short-lived JWTs, and rotating refresh tokens stored as digests.
- Owner-scoped private records, authorized file access, and cross-account integration tests.
- Zod/Pydantic validation, security headers, bounded requests, authentication rate limits, and daily task quotas.
- Fixed-host source adapters, plain-text descriptions, provenance, cooldowns, and response limits.
- Per-request consent before sending resume text to an external AI provider.
- Separate credentials for the restricted Hermes discovery adapter.

Browser tokens currently stay in memory. **Reloading requires signing in again.** Production email verification, password recovery, persistent audit logging, monitoring, restore drills, and deployment security checks remain open. See [security details](docs/SECURITY.md).

## Testing

```powershell
# Database integration cases skip without a disposable MongoDB URI
npm.cmd test --workspace @joblaunch/backend

# Python unit tests
uv run --locked --directory ai-engine python -m unittest discover -s tests

# TypeScript check and production build
npm.cmd run build --workspace frontend
```

On the configured Windows checkout, start an isolated integration stack with a fresh test database:

```powershell
node scripts/verify-workflows.mjs
```

The harness needs a MongoDB executable, Node dependencies, and cached Python dependencies or `JOBLAUNCH_TEST_PYTHON`. Sources and writing providers use fixtures in this suite. See [testing prerequisites](docs/TESTING.md).

### Latest recorded verification — December 5, 2026

| Check | Recorded result |
| --- | --- |
| Backend with real MongoDB | **10 tests passed**, zero failures or skips |
| Python | **9 tests passed** |
| Integration harness | **All 8 workflows passed** with source/provider fixtures |
| Production build | **Passed**, existing bundle-size warning |
| Live catalog refresh | **5,253 jobs** from 13 configured sources on the development computer |
| Browser checks | Registration, profile saving, service status, job search, matching, live career guidance, and logout |

These are dated local results, not CI status or a production-capacity guarantee. Listings and model quotas change. The database and credentials are not included in this repository. See [PROJECT_PROGRESS.md](PROJECT_PROGRESS.md).

## Project structure

```text
workzen/
├── frontend/                 # React pages, components, API client and themes
├── backend/
│   ├── src/                  # Express API, models, adapters and shared worker
│   └── test/                 # Node and ownership integration tests
├── ai-engine/
│   ├── app/                  # FastAPI, LangGraph workflows and text providers
│   └── tests/                # Python unit tests
├── automation/hermes/        # Restricted discovery trigger script
├── scripts/                  # Launcher, source refresh and workflow harness
├── docs/                     # Architecture, API, security, setup and deployment
├── Start-JobLaunch.bat        # Existing Windows launcher
├── PROJECT_PROGRESS.md       # Dated verification and unresolved work
└── README.md
```

## Roadmap and deployment

- [x] Account, profile, resume, job, application, notification, and task APIs.
- [x] Eight local workflows and a connected React workspace.
- [x] Multi-source discovery, provenance, bounded matching, and private files.
- [x] Local MongoDB integration and workflow verification.
- [ ] Public HTTPS hosting and supervised services.
- [ ] Production email flows, audit logging, monitoring, and restore validation.
- [ ] Measured load tests before claims about the initial 100-user target.
- [ ] Recruiter email, external application actions, and billing; public examples remain previews.

Deployment should serve the frontend and `/api/v1` from the same public origin, keep MongoDB/FastAPI/internal adapters private, supervise workers and scheduling, and back up both database and resume storage. Follow the [deployment guide](docs/DEPLOYMENT.md).

## Documentation

| Guide | Contents |
| --- | --- |
| [Project overview](docs/PROJECT_OVERVIEW.md) | Scope and capabilities |
| [Setup](docs/SETUP_GUIDE.md) | Windows setup, environment, providers |
| [Architecture](docs/SYSTEM_ARCHITECTURE.md) | Service boundaries and data flow |
| [Database schema](docs/DATABASE_SCHEMA.md) | Ownership, indexes, queries |
| [API](docs/API_DOCUMENTATION.md) | Endpoints, payloads, errors |
| [AI agents](docs/AI_AGENTS.md) | Matching, consent, Hermes, scheduling |
| [Security](docs/SECURITY.md) | Protections and production gaps |
| [Testing](docs/TESTING.md) | Unit and integration verification |
| [Deployment](docs/DEPLOYMENT.md) | Hosting and operational checks |
| [GitHub upload](docs/GITHUB_UPLOAD.md) | First upload and future updates |
| [Changelog](docs/CHANGELOG.md) | Implemented changes |
| [Project progress](PROJECT_PROGRESS.md) | Actual results and open issues |

## Contributing and licensing

Read [AGENTS.md](AGENTS.md), keep changes focused, document contracts, and run relevant checks. Use synthetic accounts and resumes for tests. Never commit real credentials or private user data.

No project license has been selected yet. Choose an appropriate license before representing the repository as open source; dependency and provider terms still apply.

---

<p align="center"><strong>WorkZen</strong><br />A clearer search. A better-prepared next step.</p>
