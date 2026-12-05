# Changelog

## GitHub documentation and upload preparation — December 5, 2026

Rebuilt the WorkZen README with a custom SVG banner, stack badges, feature/agent tables, user workflow, task lifecycle and architecture diagrams, setup, configuration, API/data summaries, test results, roadmap and documentation links. Added a PowerShell GitHub upload guide. Expanded Git exclusions for temporary work, generated reports, local assistant settings, build metadata, logs and private-key material. Validated relative documentation links, SVG XML, code fences and a Git upload candidate preview; no remote repository was created or pushed.

## WorkZen website branding — December 5, 2026

Renamed the website to WorkZen in the navigation, footer, homepage, About page, browser title and description. Updated the README and project overview. Existing database names, configuration keys, package identifiers and launcher filenames remain compatible with the current installation.

## MongoDB runtime recovery — December 5, 2026

Added project-local and installed MongoDB runtime discovery, with an explicit `JOBLAUNCH_MONGOD` override, to the launcher and isolated workflow runner. Isolated data folders by MongoDB major version to preserve the previous database files. Recovered a working runtime from the verified MongoDB-signed package after the MSI service setup rolled back with error 1723. All eight fixture-backed workflows and all ten backend tests passed using the recovered runtime. Refreshed the fresh database from 13 public sources and verified browser registration, profile saving, service status, search and real matching. See PROJECT_PROGRESS.md for provider results and remaining production work.

## Local recheck and login navigation — December 5, 2026

Corrected the footer login destination, kept the login/register form synchronized with URL mode changes, and trimmed email input consistently during validation. Startup errors identify the failing service and executable; workflow verification handles process launch failures before starting dependencies. The current cached MongoDB executable is blocked by Windows Application Control, so full integration and browser verification remain incomplete; see PROJECT_PROGRESS.md for actual check results.

## Windows batch launcher — December 1, 2026

Added `Start-JobLaunch.bat` in the main folder to start the five-service local stack and open the browser after readiness succeeds. It supports paths containing spaces, reuses a healthy stack and preserves startup errors. Updated local secret generation for Windows PowerShell 5.1 compatibility.

## Multiple public job sources — December 1, 2026

Added Lever and Ashby employer-board adapters and Jobicy's free remote-job feed alongside Greenhouse. Added strict source configuration, shared source leases and cooldowns, pagination limits, rate-limit handling, source-status API and frontend coverage/attribution. Matching samples across sources. Replaced flattened descriptions with decoded plain text preserving paragraphs and lists; stored text is bounded and truncation is disclosed. Added an operator refresh CLI, starter catalog and multi-source regression tests. Sources with conflicting free-use terms remain disabled.

## Role search correction — December 1, 2026

Fixed Launch Agent returning no candidates for Software Developer when listings use Software Engineer. Matching now handles role words in any order, developer/engineer equivalents and frontend/backend/fullstack spelling variants. Added catalog counts and actionable empty-result messages without broadening matches to unrelated roles. Added regression coverage and a reproducible isolated workflow runner under `scripts/`.

## Local security and workflow audit

Updated Axios and Vite to clear reported npm advisories. Restricted the Vite development server's file scope. Added company and location filters to job search and hid withdrawn roles after a complete board refresh while preserving saved application links.

## Local AI provider

Added a configurable FreeLLMAPI adapter for the local desktop gateway. The gateway key stays in the AI service environment, and the adapter maps quotas, timeouts, and upstream errors to the existing task statuses. Direct Gemini remains available.

## Launch Agent integration

Adapted the supplied brief-and-activity screen to the existing JobLaunch workspace. Replaced simulated progress with real queued task polling and persisted results. Added optional per-run match preferences, the shared text resume upload flow, and sign-in return to the original protected route.

## Backend and agents

Added account sessions, owner-scoped resources, private text resumes, Greenhouse discovery, a leased worker, LangGraph workflows, in-app notifications, BullMQ scheduling, and a restricted Hermes discovery adapter. Added API documentation for the forthcoming frontend.

## Foundation

Added a React landing page, Express health and readiness checks, and a Python health endpoint.

## Frontend

Added the responsive JobLaunch workspace and connected all screens to the existing API. Added job-filtered application lookup so editing a tracked role can load its current status and notes.
