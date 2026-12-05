# Backend API for the frontend

Use the same origin and the `/api/v1` prefix. During local development the existing Vite proxy sends `/api` to Express. A separately hosted frontend will need that path routed to the API by its deployment proxy.

Send JSON with `Content-Type: application/json`. Authenticated endpoints also require `Authorization: Bearer <accessToken>`. Token responses provide `accessToken`, `refreshToken`, and `expiresIn` in seconds. Use the new refresh token after every successful refresh. Serialize refresh requests in the client.

| Method and path | Request or purpose |
| --- | --- |
| GET /health | Express liveness. |
| GET /ready | Whether MongoDB and its indexes are ready. Returns 503 while unavailable. |
| POST /auth/register | `{"email":"me@example.test","password":"use-a-long-password","displayName":"Example User"}`. Returns 201 and tokens. The display name is optional for existing clients. |
| POST /auth/login | Send email and password. Returns tokens. |
| POST /auth/refresh | `{"refreshToken":"<token>"}`. Returns replacement tokens. |
| POST /auth/logout | Authenticated. Revokes the current session and returns 204. |
| GET /profile | Read the signed-in user's profile. The returned `data._id` identifies that account. `capabilities.jobDiscovery` and `capabilities.discoveryConfigured` describe whether the signed-in account can start discovery. |
| PUT /profile | `{"skills":["Python"],"locations":["Remote"],"yearsExperience":1,"employmentTypes":["Full time"],"autoNotify":false}`. Sends the full profile. |
| GET /jobs | Optional `q`, `company`, and `location` filters. Searches are literal, case-insensitive substrings combined with AND. Accepts list pagination. |
| GET /jobs/:id | Listing details and original HTTPS URL. |
| GET /job-sources | Authenticated public-source coverage: `data` contains configured source key, provider, company, sync status, last success, next allowed refresh and listing count when available. No integration credentials or lease IDs are returned. At most 20 rows; no pagination needed. |
| GET /applications | Application tracker list. Optional exact job filter via jobId. |
| PUT /applications | `{"jobId":"<job ID>","status":"saved","notes":""}`. Creates or updates one record for this job. |
| DELETE /applications/:id | Delete one owned application record. Returns 204. |
| GET /resumes | Resume metadata. |
| GET /resumes/:id | Metadata for one owned resume. |
| POST /resumes | Send UTF-8 text in the request body, with `Content-Type: text/plain` and `X-Resume-Name: resume.txt`. Limit 32 KiB. Returns 201 with the metadata. |
| GET /resumes/:id/content | Download owned resume content as plain text. |
| DELETE /resumes/:id | Revoke access and remove the stored resume. Returns 204. |
| GET /notifications | In-app notifications. |
| PATCH /notifications/:id | `{"read":true}`. |
| POST /agent-tasks | Queue an agent. Returns 202 and `data._id`; see payload examples below. |
| GET /agent-tasks | List your task history. Optional `type` and `status` filters apply before pagination. |
| GET /agent-tasks/:id | Read a private task's status, result, or error. |

Paginated endpoints accept `limit` from 1 to 50 and `before` from the previous `nextCursor`. Response shape is `{"data":[...],"nextCursor":null}`. Single records use `{"data":{...}}`. Errors use `{"error":{"code":"NOT_FOUND","message":"Record unavailable"}}`. Handle 400 for validation, 401 for invalid sessions, 403 for operator-only actions, 404 for inaccessible records, 409 for duplicates, 413 for large bodies, 415 for unsupported resume files, 429 for quotas and 503 for unavailable dependencies.

## Agent request examples

```json
{"type":"job-matching"}
{"type":"resume-analysis","resumeId":"<resume ID>","allowExternalAI":true}
{"type":"resume-improvement","resumeId":"<resume ID>","jobId":"<optional job ID>","allowExternalAI":true}
{"type":"career-guidance","question":"What should I learn for a junior backend role?"}
{"type":"interview-preparation","jobId":"<job ID>"}
{"type":"application-tracking"}
{"type":"job-notification"}
{"type":"job-discovery"}
```

Poll the returned task ID until `completed` or `failed`. The other states are `queued` and `running`. If the worker is stopped, tasks stay queued. Structured matching results contain job IDs, scores, explanations and evidence. Resume and career text is plain text for display. Application tracking summarizes saved records and leaves their statuses under user control.

The Launch Agent page may send an optional `brief` for job matching.

```json
{"type":"job-matching","brief":{"targetRole":"Frontend developer","location":"Remote","skills":["React"],"employmentTypes":["Full-time","Full time"]}}
```

`targetRole` requires every role word in the title, in any order, ignoring case. Developer and engineer are explicit equivalents; frontend, backend and fullstack accept spaced or hyphenated spelling. Other words remain literal; this is not fuzzy or semantic search. `/jobs?q=` keeps its literal substring behavior. Location, skills and employment types are optional scoring preferences. Omitted values use the saved profile. Neither form changes the saved profile. Resume analysis is a separate task with its own consent and quota use.

New matching results include `search: { availableListings, rankedListings }`. The first count covers current listings across connected boards; the second counts candidates sent for ranking (at most 100). An empty catalog is distinguished from a role with no matching titles. Empty candidate sets complete without calling the AI service. Older task results do not have this metadata and are not recomputed; submit a new search to use the new behavior.

Job records may include `sourceLabel`, `sourceStatus`, `descriptionTruncated` and `expiresAt`. Render descriptions as text with preserved whitespace. Retain the original HTTPS listing URL and visible source attribution, particularly for Jobicy. Discovery results report each source as `ok`, `partial`, `cached`, `deferred`, `rate-limited` or `unavailable`; inspect the source outcomes rather than assuming every feed was refreshed. `listings` counts records returned or cached by source, not the number newly inserted.
