# Project progress

## December 5, 2026 — WorkZen uploaded to GitHub

Created the public repository https://github.com/AmbadkarAniket/workzen through the user's signed-in GitHub account, retaining the public visibility selected in the repository form. The connected GitHub plugin was signed into a different account, so it was not used for repository writes. Pushed the existing local main branch with its 115 source/documentation files; the remote branch matched local commit 59f45f912d7ce5875d9a28645a31476c4c8d98db. Confirmed no real .env files, cached databases, or private resume files were tracked. GitHub displayed the WorkZen README, banner link, feature tables and all three rendered Mermaid diagrams. Replaced the placeholder clone URL in README.md with the actual repository URL. No application code or runtime configuration changed. Hosting and the previously recorded production-readiness work remain pending.

## December 5, 2026 — WorkZen GitHub README and upload guide

Replaced the brief README with a detailed GitHub presentation: local SVG banner, technology badges, all eight workflows, deterministic scoring, three Mermaid diagrams, architecture, fresh-clone setup, cached-launcher distinctions, provider/source setup, API/data/security summaries, dated verification, repository structure, roadmap and documentation links. Actual capabilities are separated from recruiter-email/billing previews and pending production work. Added docs/GITHUB_UPLOAD.md with PowerShell steps, staged-file review, authentication guidance, first push, later updates and troubleshooting, checked against GitHub's official documentation. No project license was invented.

Expanded .gitignore to omit temporary checks, generated reports, local assistant settings, logs, TypeScript build metadata and key files in addition to existing environment/dependency/cache/private-resume exclusions. Created isolated preview Git metadata only under ignored .cache, without initializing the project root or pushing to GitHub. The preview found 115 upload candidates and retained both environment examples and lockfiles. Verified 24 relative links/assets, balanced fences, three Mermaid blocks and valid SVG XML/viewBox. A basic credential-pattern scan found no matches in candidate text; it is not a comprehensive secrets audit, and users should review staged files before publishing. No application tests were rerun for this documentation/ignore-only change. Existing production limitations remain as documented.

## December 5, 2026 — Website renamed to WorkZen

Updated the header wordmark, footer, homepage text, About page, browser title and meta description to WorkZen. Updated README headings and the project overview. Kept existing technical names and storage keys compatible with the running installation. Verified the live homepage returns HTTP 200 with the WorkZen title; a browser reload showed WorkZen in the tab, navigation, homepage text and footer. A source scan found no remaining old display-brand strings. `npm.cmd run build --workspace frontend` passed with the existing large-bundle warning. No new tests were added for this text-only change. Previously documented deployment and production-readiness work remains pending.

## December 5, 2026, 22:07 IST — Requested repeat verification

Repeated `node scripts/verify-workflows.mjs`: all eight workflows passed using source/provider fixtures, and all ten backend tests passed with zero failures or skips, including real MongoDB ownership checks. Repeated the nine Python tests successfully and rebuilt the frontend successfully. The existing large-bundle warning remains. The running local database responded to ping as `joblaunch_local` on port 27190 and contained 5,253 job records. The homepage, proxied API readiness and FastAPI health each returned HTTP 200. No application code changes were needed. This repeat run did not perform a new visual browser audit or new live provider generation; those checks are recorded in the preceding recovery entry. Production deployment, migration of old database records, scheduler supervision and production hardening remain pending.

## December 5, 2026 — MongoDB recovered and full local checks resumed

The new MongoDB 9.0.8 executable initially ran and passed the complete isolated suite. Windows Installer then rolled back the user's MSI installation: Application events 11723/11708 recorded error 1723 in UpdateMongoYAML and installation failure 1603 at 21:46 IST. The installed executable disappeared. Verified the downloaded MSI's Authenticode signature as valid for MongoDB, Inc., then used Windows Installer administrative extraction into `.cache/mongodb-msi-extracted` (exit 0), avoiding the failed service setup action. Copied the extracted server and its license into `.cache/mongodb`; the executable is not individually signed, but the source package signature was verified. Its version command works without changing Windows security policy. A ZIP download was abandoned in favor of the existing package.

Updated the launcher and workflow runner to select `JOBLAUNCH_MONGOD`, the project-local runtime, an installed runtime, or the legacy cached executable in that order. The launcher uses `.cache/joblaunch-local/mongo-v9` for MongoDB 9 and preserves `.cache/joblaunch-local/mongo` for MongoDB 8. Old accounts, applications and resumes have not been migrated. The new database has separate accounts and records; the private resume directory remains at its existing path. No existing user data was deleted or upgraded.

Verification using the recovered project-local runtime: all eight source/provider-fixture workflows passed, including the Hermes adapter discovery trigger, matching, both resume workflows, guidance, interview preparation, application summaries and notifications. All ten backend tests passed with zero skips, including real MongoDB ownership isolation and multi-source failure/cooldown handling. All nine Python tests passed. The frontend production build passed with the existing bundle-size warning. The normal launcher reported ready and a subsequent invocation reused the healthy stack. Public source refresh imported 5,253 current jobs from all 13 configured sources; Jobicy remains partial at 500 rolling-feed records.

Browser checks verified registration, profile saving, API/database status, source attribution, AI Engineer search, and a Software Developer Launch Agent run returning 50 matches from 100 ranked candidates across the 5,253-record catalog. Inspected the mobile profile layout and mobile menu. Live career guidance first failed with PROVIDER_ERROR because FreeLLMAPI was closed; starting the existing app restored its authenticated models endpoint and the retried synthetic guidance task completed on its first attempt with visible output. Logged out successfully and returned to the homepage. The synthetic account and owner-scoped test records were cleaned up. Keep FreeLLMAPI running for writing tasks; the launcher still does not start or supervise that optional app or the separate scheduler. The other three writing tasks were fixture-verified during this session, not rechecked against the live provider. No new desktop-width visual audit or sustained load benchmark was performed.

Reproduce from PowerShell: `.\Start-JobLaunch.bat --no-browser`, `node scripts/verify-workflows.mjs`, and `npm.cmd run build --workspace frontend`. The recovered executable is `.cache/mongodb/bin/mongod.exe`; verify it with `& '.\.cache\mongodb\bin\mongod.exe' --version`. Public deployment, data migration, supervised discovery scheduling and the previously recorded production-hardening work remain pending.

## December 5, 2026 — Local recheck, login corrections and runtime blocker

Inspected project instructions, manifests, environment-file names, tests and existing audit/setup/security docs. This directory still has no Git metadata. The full launcher fails before starting the application because Windows Application Control blocks `.cache/mongod.exe` (cached MongoDB 8.0.38). The same launch failed outside the sandbox. The isolated workflow suite also cannot spawn that executable; no database, ownership integration, worker or live writing-provider success is claimed for this recheck. Resolving the database runtime requires an administrator-approved MongoDB installation or an authorized reachable MongoDB service. Existing local database files were preserved.

Fixed the footer's Log in link opening registration, synchronized the authentication form with URL mode changes, and made email validation use the same whitespace trimming as submission. Launcher errors now identify the exact service and executable. The workflow runner awaits process creation and reports OS launch failures before starting dependent services.

Verification: frontend TypeScript/Vite production build passed with the existing greater-than-500-kB chunk warning. Node tests: 8 passed, 2 database-dependent tests skipped. Python tests: all 9 passed using the managed Python 3.12 interpreter from the AI directory. An in-process Vite server returned HTTP 200 for six page URLs and both changed frontend modules. Static React rendering verified default registration, explicit login, explicit registration, and the footer login destination (4 assertions). These are HTTP/render checks, not completed interactive browser workflows. The in-app browser could not connect to loopback, and local Chrome did not reach a rendered application page; desktop/mobile visual and interaction checks remain unresolved.

Reproduce the startup blocker with `.\Start-JobLaunch.bat --no-browser`, the isolated integration run with `node scripts/verify-workflows.mjs`, the frontend build with `npm.cmd run build --workspace frontend`, and backend tests with `npm.cmd test --workspace @joblaunch/backend`. For cached Python tests, set `$env:PYTHONPATH = 'D:\ai job research\.cache\ai-venv\Lib\site-packages'`, change to `ai-engine`, and run `& 'D:\ai job research\.cache\python\cpython-3.12-windows-x86_64-none\python.exe' -m unittest discover -s tests`. See the setup guide for standard installed runtimes. Public deployment and the production-readiness items recorded below remain pending.

## December 4, 2026 — Oracle free compute launch blocked by capacity

After verifying the unupgraded Free Tier/Promo account and Oracle's documented no-charge protection, attempted to launch the prepared Ubuntu 24.04 A1 instance in Mumbai AD-1. Oracle returned an API Error: Out of capacity for shape VM.Standard.A1.Flex. Retried with a verified smaller configuration of 1 OCPU and 6 GB RAM; Oracle returned the same capacity error. The account's home region has only one availability domain, and the fault domain was already left for Oracle to choose. No instance was successfully created, no public server IP was obtained and hosting/SSH verification could not proceed. The latest form is retained at 1 OCPU/6 GB, within free limits. No account upgrade, payment-method change, application upload or paid service was performed. Retry an Always Free launch later when regional capacity becomes available; do not switch to paid resources under the user's strict # Project progress
 requirement. Deployment/startup/build checks remain pending because no host was provisioned.


## December 4, 2026 — Free Tier billing protection verified

Read-only verification of Oracle's Upgrade and Manage Payment page confirmed Plan type Free Tier, Account type Promo, no listed payment method and a disabled account-upgrade button. Oracle's official Free Tier documentation states that the credit card will not be charged unless the account is upgraded (https://docs.oracle.com/en-us/iaas/Content/FreeTier/freetier.htm). This establishes documented no-billing protection while the tenancy stays unupgraded; it is not an unconditional guarantee against future account changes. The prior $2.76/month boot-volume estimate explicitly excluded tier unit pricing. The proposed 2-OCPU/12-GB A1 instance and default boot volume fit published free allowances based on the inspected root-compartment inventory. No launch was retried, no account or payment settings were changed, and no instance or application deployment was verified. The user requires a # Project progress
 bill; retain the Free Tier account and avoid paid upgrades or paid external application providers.


## December 4, 2026 — Oracle instance prepared; launch blocked

Verified the signed-in Oracle Console in the Mumbai home region. The root compartment lists no compute instances, boot volumes or block volumes. Prepared `joblaunch-ai` with Canonical Ubuntu 24.04, Always Free-eligible VM.Standard.A1.Flex, 2 OCPUs, 12 GB RAM, the default 46.6 GB boot volume with in-transit encryption, the existing public subnet in joblaunch-vcn, a public IPv4 address and the existing joblaunch-oci public SSH key. The private key remains local.

Oracle's current Always Free documentation lists 2 A1 OCPUs, 12 GB RAM and 200 GB combined boot/block storage in the home region. The console estimator nevertheless displays $2.76/month for the boot volume and states it does not reflect tier unit pricing. Automatic approval review rejected the launch because the user authorized free hosting and billing applicability is not explicitly confirmed. No successful instance creation, SSH connection or deployment was verified. The reviewed form is preserved for explicit cost-risk approval or manual launch. Application files and local data were not uploaded; production startup and hosting checks remain pending. This directory has no Git repository metadata.


## December 1, 2026 — root batch launcher

Added `Start-JobLaunch.bat` in the project root. It calls the existing five-service local launcher, opens the browser only after readiness succeeds, supports `--no-browser`, and retains startup failures for double-click use. Updated random secret generation to work in Windows PowerShell 5.1. The first test correctly reported the machine's script-policy restriction; the batch file now uses RemoteSigned for its PowerShell process only, without changing saved policy. Verified from `D:\` (outside the project directory, with spaces in the project path): `cmd.exe /d /c '"D:\ai job research\Start-JobLaunch.bat" --no-browser'` exited 0 and reused the healthy stack. This check did not restart the running services or open a new browser tab. Cached runtime dependencies remain required; optional FreeLLMAPI and the discovery scheduler are separate processes.

## December 1, 2026 — multiple free public job sources

Added Lever and Ashby employer boards and Jobicy's free remote-job feed alongside Greenhouse. The local `JOB_SOURCES` configuration now enables 13 sources: Anthropic, Stripe, Cloudflare, Figma, Databricks, Razorpay, Spotify, Palantir, OpenAI, Notion, Ramp, Perplexity and Jobicy. Live imports produced 5,245 current searchable records: 630 Anthropic, 767 Stripe, 539 Cloudflare, 135 Figma, 880 Databricks, 22 Razorpay, 103 Spotify, 299 Palantir, 864 OpenAI, 177 Notion, 181 Ramp, 148 Perplexity and 500 Jobicy. These are observed local counts, not platform-wide totals. PhonePe's public endpoint was unavailable and was removed from enabled configuration. Remotive and Arbeitnow were excluded because their current free-use restrictions do not fit this authenticated application and planned commercial use.

Added fixed-host source adapters, strict slug validation, bounded pagination/responses/duration, three concurrent feeds per pass, MongoDB source leases, hourly caching, Retry-After handling, complete-snapshot withdrawal safety and Jobicy availability checks. Partial Jobicy imports are labelled as limited to 500 recent feed records per pass; absence from that rolling feed never proves closure. Source state and visible attribution are connected to the authenticated frontend. Matching takes a bounded sample across sources rather than letting one refreshed board occupy every candidate slot. Duplicate prevention remains per source and source ID; identical roles syndicated under different provider IDs can still appear separately.

Descriptions now retain paragraphs, headings as text and bullet lists, decode repeated entities, omit executable HTML, and store up to 60,000 characters with a truncation flag. AI inputs remain bounded at 12,000 characters per description. The initial live refresh timed out; conversion rules are now compiled once and provider scheduling is interleaved. Later refreshes succeeded for all enabled sources and honored cached results. The existing saved Anthropic job descriptions were refreshed too.

Verification: ten Node tests passed including real disposable MongoDB, concurrent source claims, source failures, cooldowns, cursor traversal, invalid snapshots, owner isolation and the full worker matching flow. All eight workflows passed in the isolated stack with source/provider fixtures. The frontend production build passed with the existing large-chunk warning. npm audit reported zero known advisories after installing html-to-text and entities. Live normal-stack API checks confirmed all four providers, 13 healthy/partial source states, readable descriptions and attribution for Stripe, Razorpay, Spotify and OpenAI, 50 Software Developer results across multiple employers, 50 AI Engineer results, and a correctly empty nonexistent-role search. The synthetic account and its tasks, quota record and sessions were removed. The local stack was restarted to load the new configuration.

Remaining limits: configured-board coverage is finite, Jobicy is a bounded rolling feed, freshness requires the operator CLI or a running configured Hermes/BullMQ scheduler, source terms can change, cross-provider syndicated duplicates are possible, and no new visual browser check was performed. Live writing-provider availability and production hardening remain separate pending work. Reproduce a refresh with `node --env-file-if-exists=backend/.env scripts/refresh-jobs.mjs` after selecting the intended MONGODB_URI; reproduce the isolated full workflow checks with `node scripts/verify-workflows.mjs`.

## December 1, 2026 — zero-result search correction

Investigated the running local database: 630 current listings were available, but recent Software Developer searches returned zero because matching required the exact title phrase. Replaced that matching filter with deterministic role-word matching, explicit developer/engineer equivalents and frontend/backend/fullstack spelling variants. Word boundaries prevent AI from matching unrelated words such as paid. Other terms remain literal; misspelled roles and roles absent from the connected board can still return no candidates. Only Anthropic's Greenhouse board is currently populated.

Added result metadata distinguishing an empty catalog from a role with no matching titles, and updated Launch Agent and task-detail empty states. Existing completed tasks retain their old results; submit a new search. The normal local services were restarted to activate the worker correction, which invalidates the launcher's in-memory sessions and requires signing in again.

Verification: all eight fixture-backed workflows passed through the isolated Vite/Express/MongoDB/worker/FastAPI stack; all five Node tests passed including real MongoDB, role equivalents, literal regex input, ownership, invalid uploads and unsupported tools. The frontend production build passed with the existing large-chunk warning. A disposable synthetic account exercised the real local catalog through the normal Vite proxy: Software Developer ranked 98 candidates and returned the top 50; a deliberately nonexistent role returned zero with catalog diagnostics. The synthetic account, tasks, sessions and quota records were removed. No new visual browser check was performed; the prior browser-control attempt was blocked. Broad job-board coverage, live provider availability and production hardening remain unresolved.

The December 1 local audit found npm advisories for Axios and Vite. After upgrading them, npm reported zero known advisories, and the Python lockfile audit reported none. Restricted the Vite file scope to the frontend and its dependencies. Verified all eight workflows together in the isolated stack, four Node tests with MongoDB, nine Python tests, and the production build. Checked registration, search, pagination, job detail, application tracking and summary, live Career Guidance, and logout in the browser. Confirmed the protected API returns 401 with no-store and nosniff. The production build reported a large-chunk warning.

Job search now supports title, company, and location filters. A complete Greenhouse refresh hides withdrawn roles from discovery and matching. After the live refresh, all 630 searchable listing IDs matched the public Anthropic board across 13 API pages, with 13 AI Engineer results visible in the browser. Only Anthropic is configured. Public HTTPS deployment, account email flows, persistent audit logging, monitoring, restore and load tests, and a public-use AI provider remain pending.

Connected the local FreeLLMAPI desktop router to the Python service using a loopback endpoint and its unified key in the ignored AI environment file. The initial models returned quota errors, so the local configuration now selects `gpt-oss-20b` through Groq. All four writing workflows completed through the live Express API, worker, FastAPI and router using synthetic inputs and a public listing. Nine Python tests and three default Node tests passed. The opt-in MongoDB test was skipped in that Node run. Free-tier quota limits still apply.

Connected local Hermes to JobLaunch using a dedicated account, a scoped token, and the public Anthropic Greenhouse board. The one-time trigger was accepted and its worker task completed with 629 listings in the source response. Hermes recorded a successful manual execution of the local-only, script-only job. The schedule is configured for every two hours in a separate Hermes home. The default Hermes gateway and its overdue Telegram jobs were left alone. Three backend tests passed and the opt-in test requiring a disposable MongoDB URI was skipped on this run.

The Windows local stack restarted on November 30, 2026. The local launcher uses the existing managed Python interpreter and installed AI dependencies when available. The website returned HTTP 200 at `http://127.0.0.1:5173/`, API readiness confirmed MongoDB access, FastAPI returned `ok`, and the worker reported ready. Live AI writing and scheduled job refreshes still require configuration.

The Oracle Cloud Console had no compute instances in the Mumbai root compartment. The `joblaunch-ai` instance form is ready for review with Ubuntu 24.04 ARM64, an Always Free-eligible Ampere A1 shape, the existing public subnet, a public IPv4 address, and the local SSH public key. The console estimates $2.76 per month for the boot volume before tier pricing. Launch confirmation, verification of the applicable storage allowance, SSH access, and deployment are pending.

The local database had no recent listings. A one-time import through the public Greenhouse API added 634 Anthropic listings, including 13 with `AI Engineer` in the title. The original brief was rerun and all 13 results appeared in the user's browser. Empty completed runs now offer a rerun with the original brief. The frontend build passed. Recurring imports are still unconfigured.

The confirmed `frontend/` design remains the active app. Launch Agent now accepts previously saved resumes, including links directly from resume detail. Consent resets when the selected resume changes. In-progress runs have a direct link to their persisted activity details.

## Supplied TypeScript frontend

The full application from `frontend/` is now the running UI. Its fonts, theme tokens, light and dark modes, marketing layout, and design components were retained. The authenticated screens use the real API for all eight agent types, jobs, applications, resumes, notifications, profile settings, and service health. Public recruiter email examples and paid plans are identified as previews. Existing accounts can sign in without a display name.

The production build and local integration suite cover the app. The browser checks exercised sign-in and return to Launch Agent, real matching, opening a job, saving an application, marking a notification read, job selection, missing-provider messaging, mobile layout, and sign-out. Greenhouse and Gemini were exercised with fixtures. Live credentials and scheduler configuration remain pending.

## Full workspace connections

The root `LaunchAgent.tsx` supplies the Launch Agent design. The runnable React workspace reuses the established typography, styles and UI components for new pages.

- Added a private resume preview, searchable job selection, cursor-based resume selection, an operator discovery page, and service status. Added direct entry points for interview preparation, resume analysis and improvement, application summaries and job alerts.
- Task activity supports type and status filters, retryable loading errors, and user-triggered retries. Recommendations use the latest completed match independently of unrelated tasks. Resume retries require fresh consent.
- Verified the Vite production build, four Node tests with MongoDB, six Python tests, and all eight local agent workflows. Greenhouse and Gemini used fixtures in the workflow suite.
- Browser checks in an isolated stack covered operator discovery without configured boards, prefilling a job, a missing-provider failure, task filters, resume upload and preview, analysis consent, marking an alert read, running a match alert, service status, mobile and desktop status layout, and sign-out.
- Live Greenhouse, Gemini and Redis or Hermes scheduling still require configuration.

## Launch Agent integration

The supplied `LaunchAgent.tsx` is the design source for the Launch Agent page. The implementation restores its dotted hero, sticker-style panels, segmented job type control, skill chips, resume drop area and progress bar. The prototype's unavailable shared styles were recreated in the current frontend. The progress bar and results use real worker state.

The frontend built successfully. A signed-in browser check confirmed one column at 390 px, two columns at 1280 px, no horizontal overflow, visible skill chips and a completed match request. Three default backend tests passed. The separate MongoDB ownership test was skipped in this run because no test URI was provided.

The supplied brief-and-activity layout is live at `/launch-agent`. Role and optional scoring preferences feed the existing matcher. The screen displays persisted progress and supports private text resume upload and opt-in analysis. Existing routes and the MongoDB schema were retained.

Verified the browser flow at mobile, tablet and desktop widths, and passed the production build, four Node tests, six Python tests and an eight-workflow local run. Greenhouse and Gemini were represented by test fixtures. See [final audit](FINAL_AUDIT.md) for the outstanding live integration and production checks.

## Current phase

Local frontend, backend, and agent implementation.

- Added registration, login, JWT access tokens, rotating refresh sessions, and logout.
- Added authenticated APIs for profiles, job listings, applications, private text resumes, notifications, and agent task activity.
- Added eight agent tasks for discovery, matching, resume analysis, resume improvement, career guidance, interview preparation, application tracking and job notifications.
- Added a MongoDB-backed task worker with leases, retry limits, per-user quotas and in-app notification deduplication. Optional BullMQ and Hermes schedules trigger public discovery and queue notifications for opted-in accounts.
- Added a provider interface and a Gemini adapter. Matching can run with no external provider. The four writing workflows require Gemini.
- Added explanatory code comments and updated the Windows setup guide, API contract, agent guide, security, data model, architecture and testing docs.

## Verification

- Four Node tests passed including a real local MongoDB run. The integration test exercised two-account isolation, quota contention, refresh rotation and the full Express-to-worker-to-FastAPI matching flow.
- Six Python tests passed covering health, internal authorization, deterministic matching, evidence validation, writing workflow dispatch and provider timeout/quota handling.
- Live Greenhouse sources, Gemini credentials, Redis scheduling and an installed Hermes scheduler were not configured for verification. Tests use job-source and provider fixtures to exercise their application behavior.
- Resume uploads currently accept UTF-8 text. Notification delivery is within the application. Production deployment and load testing remain pending.

## Frontend build

The local React app now includes public landing and sign-in screens, an authenticated dashboard, job search and details, recommendations, applications, text resumes, the AI assistant, agent status and results, notifications, and settings. The client keeps tokens in memory and shares one token rotation across simultaneous requests. A full page reload requires sign-in again.

Build it with `npm.cmd run build --workspace @joblaunch/frontend`. For local use, start the API and worker as described in the setup guide, then run `npm.cmd run dev --workspace @joblaunch/frontend`.

Frontend verification passed for the Vite build, static rendering of twelve screens, and local HTTP requests through the Vite proxy for routes, registration, profile edits, resume upload and read, application lookup, job matching via the worker, and logout. The in-app browser timed out connecting to loopback, so visual browser verification is pending. The build still reports the existing React Router module directive warning.

## Full local workflow verification

- In the browser, verified the homepage, registration and login forms, and redirect from a protected route to login.
- Through the Vite proxy and local services, verified registration, login, refresh rotation, logout, profile edits, job search and details, application tracking and deletion, resume upload/read/delete, notification read status, and task pagination.
- All eight agent workflows completed with real MongoDB, Express, the worker, and FastAPI. Job discovery used a Greenhouse fixture through the Hermes adapter, and the four writing workflows used a Gemini fixture.
- All four Node tests and all six Python tests passed. The frontend build passed with the existing React Router warning.
- Live Greenhouse and Gemini calls, the Hermes scheduler, and Redis scheduling remain unverified.
