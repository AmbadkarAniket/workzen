# Initial integration audit

## Source and architecture

The workspace contains one npm workspace and a separate Python service. No Git checkout was present when inspected. The supplied frontend is a single React component, `D:\LaunchAgent.tsx`, with missing companion components and design tokens. Its timer drives a simulated workflow. The live React frontend already covers authentication, jobs, recommendations, applications, text resumes, AI assistance, notifications, settings and task activity.

| Layer | Implementation |
| --- | --- |
| Web | React 19, Vite 8, Tailwind 4, React Router 7, Axios and Lucide |
| Public API | Express 5, Helmet, Zod, JWT and Mongoose 9 |
| Data | MongoDB owners, sessions, public jobs and owned applications, resumes, tasks and notifications. Resume bytes are stored separately on disk. |
| Workflows | Shared Node worker, FastAPI and LangGraph. Greenhouse sources, optional Gemini, and optional BullMQ/Redis or Hermes scheduling. |

## API and frontend inventory

| API | Existing consumer |
| --- | --- |
| POST /auth/register, /auth/login, /auth/refresh, /auth/logout | Authentication and shared API client |
| GET and PUT /profile | Dashboard and settings |
| GET /jobs and /jobs/:id | Search and job details |
| GET and PUT /applications, DELETE /applications/:id | Tracker |
| GET and POST /resumes, GET /resumes/:id/content, DELETE /resumes/:id | Resume manager |
| POST and GET /agent-tasks, GET /agent-tasks/:id | Assistant, recommendations and activity |
| GET /notifications, PATCH /notifications/:id | Notification list |
| GET /health and /ready | HTTP process and MongoDB readiness |
| POST /internal/hermes/discovery and FastAPI POST /internal/workflows/run | Authenticated server-only operations |

Public routes use the `/api/v1` prefix. The JSON error envelope carries an error code and a user-facing message. Access is authorized by Express, and owned query filters include the session user. Existing tests cover owner isolation, refresh rotation, source normalization and AI workflow behavior.

## Findings

- The supplied brief collects target role, skills, location and job type, but it only queues a timer. The existing job match uses saved profile preferences and accepts no per-run brief.
- The supplied upload only remembers a file name and advertises PDF and Word. The implemented API accepts private UTF-8 text up to 32 KiB.
- Draft counts, contact discovery, and approval controls are simulated. No matching backend contracts exist for recruiter lookup, draft review or email sending.
- Existing access and refresh tokens live in memory. Reload currently requires sign-in. Refresh rotation and logout already have server-side session records.
- Vite's loopback proxy target is fixed. The browser uses a relative same-origin API path. The launch script assumes local cached binaries and has separate defaults from the standard setup guide.
- Production host, permitted Greenhouse board, Gemini credentials and scheduler service are absent from the available configuration. Live provider verification, restore drills and load testing remain open.

## Integration plan

1. Keep existing workspace routes and bring the supplied two-panel brief and activity design into the authenticated app. Use existing shared UI and Axios. Avoid adding animation libraries or reconstructing missing template dependencies.
2. Validate an optional per-run match brief and use it in the existing worker. Preserve requests without a brief, the current matching algorithm, and the database schema. Display only persisted task state and results.
3. Keep file handling in the private resume API and let users opt into a separate resume-analysis task. Render the actual queue and workflow errors. Keep authenticated browser requests same-origin and preserve current clients that use bearer and refresh tokens.
4. Add frontend tests for the integration and rerun the database, worker and Python tests. Verify a responsive browser view and document the production setup that can be reproduced without external credentials.
