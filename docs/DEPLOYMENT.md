# Backend deployment

A small initial deployment can run the Express API, FastAPI service and one worker on the same host. Use a managed MongoDB service or a maintained private MongoDB installation. Choose one job schedule through Redis/BullMQ or a same-host Hermes runtime. Evaluate Oracle Cloud or another host against measured requests and background load before sizing it.

Build the frontend with `npm.cmd ci` and `npm.cmd run build --workspace frontend`. Serve `frontend/dist` from the public TLS reverse proxy. Fall back to `index.html` for client-side routes such as `/launch-agent`, and forward `/api/v1/*` to Express before applying that fallback. This keeps browser traffic same-origin. Use long-lived caching for fingerprinted assets and revalidate the HTML.

Run Express with the production `start` script and run FastAPI and the worker under supervision using the [setup guide](SETUP_GUIDE.md). Keep FastAPI and the Hermes adapter private. Configure MongoDB, the shared AI token, the JWT secret, permitted job boards and the scheduler in protected service environments. Keep Gemini credentials in the Python service.

Persist the private resume directory on a dedicated volume. Include MongoDB and the resume volume in encrypted backups. Restore them together to a separate environment and check that an authorized account can recover its resume while a second test account cannot access it. Exercise the same restore process with private agent and notification records.

Monitor Express and FastAPI liveness, MongoDB readiness, oldest queued task age, failed task count, and provider errors. Measure request latency and queue drain time with realistic account and agent traffic before exposing the application publicly. See [security](SECURITY.md) for production work that remains.

Set `JOB_SOURCES` for the permitted public feeds and monitor `/api/v1/job-sources` after deployment. Preserve Jobicy attribution and links. Keep one supported discovery scheduler running; source cooldowns are shared across workers, but scheduler configuration does not itself supervise the process. Allow outbound HTTPS only to configured source hosts. A bounded partial feed is reported as partial; it is not a complete platform import.
