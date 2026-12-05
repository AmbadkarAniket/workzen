# Set up JobLaunch AI

Run PowerShell in the workspace and install the existing workspace dependencies.

```powershell
Set-Location 'D:\ai job research'
npm.cmd ci
uv sync --locked --managed-python --project ai-engine --python 3.12
```

Follow the [Windows setup guide](docs/SETUP_GUIDE.md) to set MongoDB, the JWT secret and the shared AI service token in the local environment files. Start MongoDB, then run each command in its own PowerShell window from the workspace root.

```powershell
npm.cmd run dev --workspace @joblaunch/backend
uv run --locked --directory ai-engine --env-file .env uvicorn app.main:app --host 127.0.0.1 --port 8000
npm.cmd run worker --workspace @joblaunch/backend
npm.cmd run dev --workspace frontend
```

Open [Launch Agent](http://127.0.0.1:5173/launch-agent), sign in, and enter a target role. An empty result is expected before eligible jobs have been imported. Match runs use the score service even without Gemini. For resume analysis, configure Gemini, upload or select a text resume, and give consent.

If the Express port changes, copy [frontend/.env.example](frontend/.env.example) to `frontend/.env` and set `JOBLAUNCH_API_TARGET` before restarting Vite. The production site uses the same-origin API routing in the [deployment guide](docs/DEPLOYMENT.md).
