# WorkZen frontend

This is the supplied TypeScript design with its original theme tokens, Plus Jakarta Sans, DM Sans, Caveat typography, sticker components, and light and dark modes. The authenticated workspace uses the actual Express API. Public walkthrough illustrations are product examples. Paid plans and recruiter email are planned features.

## Run locally

From the project root in PowerShell:

```powershell
npm.cmd ci
npm.cmd run dev --workspace frontend
npm.cmd run build --workspace frontend
```

The dev server proxies `/api/v1` to the local backend. Follow the [project setup](../SETUP.md) for MongoDB, Express, the worker, and FastAPI. An optional `JOBLAUNCH_API_TARGET` in `frontend/.env` can override the dev proxy.

| Route | What users can do |
| --- | --- |
| `/`, `/about`, `/ai-tech` | Explore the product, design, and illustrative walkthroughs |
| `/auth` | Register or sign in |
| `/launch` | Submit a job brief, optionally upload or analyze a text resume, and follow live status |
| `/dashboard` | View the application pipeline and recent agent activity |
| `/dashboard/jobs` | Search and page through jobs, view details, track roles, and prepare for interviews |
| `/dashboard/jobs/discovery` | Run and review configured Greenhouse discovery as an operator |
| `/dashboard/recommendations` | Run matching and view ranked listings |
| `/dashboard/applications` | Save, edit, remove, and summarize applications |
| `/dashboard/resumes` | Upload, preview, download, delete, and send a resume for analysis or improvement with consent |
| `/dashboard/assistant`, `/dashboard/activity` | Submit tasks with relevant inputs, filter activity, review results, and retry failures |
| `/dashboard/notifications` | Check for matches, open a job, and mark alerts read |
| `/dashboard/profile`, `/dashboard/status` | Edit preferences, opt into scheduled alerts, and check service availability |

The shared Axios client lives in `src/lib/api.ts`. Access and refresh tokens are held in memory. A full reload requires sign-in. Theme and typography remain in `src/index.css`.
