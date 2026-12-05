# JobLaunch AI beginner’s guide

JobLaunch AI has three backend processes. Express receives requests from a browser or from PowerShell, checks the signed-in account and reads or writes MongoDB. The worker takes queued work such as job matching. FastAPI runs the matching and writing workflows and calls the configured text provider. You can exercise the whole backend from PowerShell independently of the frontend.

## Install and configure

Install Node.js 22.12+ on a supported major version, 64-bit Python 3.11+, and uv. Use a local MongoDB Community database or a dedicated Atlas project.

```powershell
Set-Location 'D:\ai job research'
npm.cmd ci
uv sync --locked --managed-python --project ai-engine --python 3.12
if (-not (Test-Path 'backend/.env')) {
    Copy-Item 'backend/.env.example' 'backend/.env'
}
if (-not (Test-Path 'ai-engine/.env')) {
    Copy-Item 'ai-engine/.env.example' 'ai-engine/.env'
}
notepad.exe 'backend/.env'
notepad.exe 'ai-engine/.env'
```

In the backend file, set `MONGODB_URI` and generate distinct random values for `JWT_SECRET` and `AI_SERVICE_TOKEN`. The example below generates a 32-byte random value. Run it separately for each credential. Copy the value of `AI_SERVICE_TOKEN` to the Python environment file as well. Deterministic matching can run without a provider. The writing agents require either Gemini or local FreeLLMAPI.

```powershell
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Configure a permitted source before starting discovery. `GREENHOUSE_BOARDS=[{"token":"your-board-token","company":"Your company"}]` shows the format. For manual discovery, grant operator access to your account ID as described in the [agent guide](AI_AGENTS.md).

For multiple free public sources, put a compressed copy of `scripts/job-sources.example.json` in the `JOB_SOURCES` variable in `backend/.env`, keeping it on one line. The file contains Greenhouse, Lever and Ashby employer boards and Jobicy's free remote feed. The legacy `GREENHOUSE_BOARDS` entries are merged and deduplicated. Restart the API and worker after editing source configuration. To refresh from an operator PowerShell terminal:

```powershell
node --env-file-if-exists=backend/.env scripts/refresh-jobs.mjs
```

The command honors shared source cooldowns. Set `MONGODB_URI` in that terminal if your cached local launcher uses a different database from `backend/.env`. The cached launcher's database is `mongodb://127.0.0.1:27190/joblaunch_local`. Do not point the command at an unintended database. Open Discover jobs to see source status and source-labelled listings. Refreshes require the CLI, an operator discovery task, or the configured running scheduler; opening a search does not poll every provider. No paid keys or application submissions are involved.

### Local FreeLLMAPI

Open the FreeLLMAPI desktop app and copy its unified API key from the Keys page into `FREELLMAPI_API_KEY` in `ai-engine/.env`. Set `AI_TEXT_PROVIDER=freellmapi`, leave `FREELLMAPI_BASE_URL` at `http://127.0.0.1:31415/v1` for the desktop default, and set `FREELLMAPI_MODEL` to an enabled text model. For direct Gemini, use `AI_TEXT_PROVIDER=gemini` with `GEMINI_API_KEY` and `GEMINI_MODEL`.

Restart the local stack after editing the file. Keep FreeLLMAPI running and try Career Guidance with a fictional question. The router calls its enabled upstream provider, whose quota applies. Use a synthetic resume for local integration testing. [FreeLLMAPI API reference](https://github.com/tashfeenahmed/freellmapi/blob/main/docs/en/api/01-rest-api.md)

## Start and check the services

The launcher and isolated workflow runner select MongoDB in this order: `JOBLAUNCH_MONGOD` (an explicit executable path), `.cache/mongodb/bin/mongod.exe`, the newest installed version under `C:\Program Files\MongoDB\Server`, then the legacy `.cache/mongod.exe`. The current portable runtime was extracted from a MongoDB-signed MSI after Windows Installer error 1723 rolled back the service installation. It does not require a Windows service. Package extraction logs are in `.cache/mongodb-extraction.log`.

The launcher retains the MongoDB 8 data folder `.cache/joblaunch-local/mongo` and uses `.cache/joblaunch-local/mongo-v9` for MongoDB 9. This avoids silently upgrading the old data files. The new folder has separate accounts and records; the old accounts and resumes have not been migrated. The connection remains `mongodb://127.0.0.1:27190/joblaunch_local`. Back up and plan any old-data migration separately.

If Windows blocks the selected executable, the error names its path. Use a permitted MongoDB runtime or the individual service commands with an authorized reachable database. A frontend build passing does not establish database or worker readiness.

For this configured checkout, double-click `Start-JobLaunch.bat` in the project root. It uses Windows PowerShell 5.1 with `RemoteSigned` for that process only (no saved policy change), starts the five local services, checks readiness and opens the website. You can also run `.\Start-JobLaunch.bat` from PowerShell. Use `.\Start-JobLaunch.bat --no-browser` for a terminal-only launch. Errors return a nonzero exit code; double-click launches pause so the message remains visible. Closing the launcher leaves the services running. Optional FreeLLMAPI and Hermes/Redis scheduling must be started separately when needed.

If this workspace already has the cached local MongoDB binary, Python environment, and Node dependencies, you can start the frontend, API, worker, database, and AI service together from PowerShell. Open `http://127.0.0.1:5173/` after the script reports ready.

```powershell
Set-Location 'D:\ai job research'
& '.\scripts\start-local.ps1'
```

For a fresh setup, use the individual commands below.

Run `Set-Location 'D:\ai job research'` in three PowerShell windows. Run one command in each.

```powershell
npm.cmd run dev --workspace @joblaunch/backend
```

```powershell
uv run --locked --directory ai-engine --env-file .env uvicorn app.main:app --host 127.0.0.1 --port 8000
```

```powershell
npm.cmd run worker --workspace @joblaunch/backend
```

Check the running services from a fourth window.

```powershell
Invoke-RestMethod 'http://127.0.0.1:3000/api/v1/health'
Invoke-RestMethod 'http://127.0.0.1:3000/api/v1/ready'
Invoke-RestMethod 'http://127.0.0.1:8000/health'
```

Expect `ok` from the health routes and `ready` from the MongoDB check. Ctrl+C stops a running service. If a task stays queued, check the worker terminal.

## Try a workflow before the frontend arrives

Use disposable credentials in your development database. Use the login route in place of registration when testing the same account again.

```powershell
$joblaunchApi = 'http://127.0.0.1:3000/api/v1'
$joblaunchCredentials = @{
    email = 'learner@example.test'
    password = 'replace-with-a-test-password'
} | ConvertTo-Json
$joblaunchSession = Invoke-RestMethod -Method Post -Uri "$joblaunchApi/auth/register" -ContentType 'application/json' -Body $joblaunchCredentials
$joblaunchHeaders = @{ Authorization = "Bearer $($joblaunchSession.accessToken)" }
$joblaunchProfile = @{
    skills = @('Python')
    yearsExperience = 1
    locations = @('Remote')
    employmentTypes = @('Full time')
    autoNotify = $false
} | ConvertTo-Json
Invoke-RestMethod -Method Put -Uri "$joblaunchApi/profile" -Headers $joblaunchHeaders -ContentType 'application/json' -Body $joblaunchProfile
$joblaunchTask = Invoke-RestMethod -Method Post -Uri "$joblaunchApi/agent-tasks" -Headers $joblaunchHeaders -ContentType 'application/json' -Body '{"type":"job-matching"}'
Invoke-RestMethod -Uri "$joblaunchApi/agent-tasks/$($joblaunchTask.data._id)" -Headers $joblaunchHeaders
```

Repeat the last command to see the result. An empty list is expected before eligible listings are imported. To use the frontend, start `npm.cmd run dev --workspace frontend` and open http://127.0.0.1:5173.

## Read the code in request order

1. [app.js](../backend/src/app.js) mounts the API and the error handler.
2. [auth.js](../backend/src/auth.js) explains password hashing, login, session checks, and token rotation.
3. [resources.js](../backend/src/resources.js) validates user input and applies ownership filters.
4. [worker.js](../backend/src/worker.js) claims tasks and schedules retries.
5. [task-runner.js](../backend/src/task-runner.js) looks up the inputs a task is allowed to use.
6. [workflows.py](../ai-engine/app/workflows.py) calculates match scores and directs work through LangGraph.
7. [hermes.js](../backend/src/hermes.js) limits Hermes to asking for a public job refresh.

The [API contract](API_DOCUMENTATION.md) shows the requests the frontend makes. The [testing guide](TESTING.md) explains how to confirm account isolation and run the agent tests.
