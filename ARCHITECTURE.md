# JobLaunch AI architecture

The React workspace sends same-origin requests through Axios to Express at `/api/v1`. Vite forwards the prefix during development. The production reverse proxy serves the built frontend and passes that same prefix to Express. Browser calls never reach AI, MongoDB, Redis or Hermes directly.

The Launch Agent form validates and sends a per-run brief to `POST /agent-tasks`. Express authenticates the user, enforces quota, and creates an owned task. A Node worker claims that task, filters recent jobs by a literal title substring, and sends candidate listings and scoring preferences to FastAPI. LangGraph ranks them. React polls the owned task and links to its persisted result. Omitted brief overrides use the account profile.

Private resumes go through the existing file API. Metadata is stored in MongoDB, and bytes are kept under a private, generated path. Consent can queue a separate resume-analysis task. Only the worker sends resume content to FastAPI and the configured provider. The application tracker, related notifications and other existing task types share the same Express process and authorization boundary.

Access and rotating refresh tokens stay in browser memory. Navigation within the React app keeps the session. A full reload requires sign-in. Express checks session expiry and ownership on authenticated requests.

See [service diagram](docs/SYSTEM_ARCHITECTURE.md), [API contract](docs/API_DOCUMENTATION.md), [database schema](docs/DATABASE_SCHEMA.md), and [security design](docs/SECURITY.md).
