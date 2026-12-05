# System architecture

Express is the modular application API. It owns authentication, permissions, and MongoDB data access. The background worker pulls persistent tasks from MongoDB and calls Python when a task needs matching or generated guidance. Public job discovery and application summaries run directly in the worker.

```mermaid
flowchart LR
    Client["Browser or API client"] --> Express["Express API"]
    Express --> Mongo[("MongoDB")]
    Express --> Files[("Private resume files")]
    Mongo --> Worker["Shared background worker"]
    Worker --> Mongo
    Worker --> Files
    Worker --> FastAPI["FastAPI and LangGraph"]
    FastAPI -.-> Gemini["Gemini API"]
    FastAPI -.-> Router["FreeLLMAPI on loopback"]
    Router -.-> Upstream["Configured upstream text model"]
    Worker -.-> Redis[("Redis and BullMQ scheduler")]
    Hermes["Hermes script-only cron"] -.-> Express
    Worker --> Sources["Greenhouse / Lever / Ashby / Jobicy public APIs"]
```

Dashed connections require optional integration configuration. The browser talks to Express. The worker checks ownership again before reading resume bytes and calls the authenticated FastAPI route with only the fields needed to run that task. Each matching task stores its output on the owned task record. Notification creation uses a unique owner and job constraint.

Public discovery adapters share normalization, bounded fetches and durable per-source leases/cooldowns. Sources use fixed HTTPS hosts; browser input cannot supply an endpoint. Source failures are reported independently. The API exposes safe source status to the UI and retains provenance on listings. Both supported schedulers use the same discovery service.

Read [the API contract](API_DOCUMENTATION.md), [the database schema](DATABASE_SCHEMA.md), and [the agent guide](AI_AGENTS.md) for the contracts between these parts.
