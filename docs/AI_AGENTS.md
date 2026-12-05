# Agents and task execution

| Agent | Output |
| --- | --- |
| Job discovery | Public listings from configured Greenhouse, Lever and Ashby employer boards and Jobicy's free remote-job feed. |
| Job matching | A ranked list with evidence and scores. |
| Resume analysis | Strengths, gaps and suggested edits based on an owned resume. |
| Resume improvement | Proposed bullets and questions for missing facts. |
| Career guidance | A response to a career question. |
| Interview preparation | Practice questions and guidance for a stored listing. |
| Application tracking | Totals grouped by application status. |
| Job notification | Up to ten deduplicated in-app notifications for matches scoring at least 50. |

MongoDB stores task ownership, status, results and errors. Express validates requests and charges a daily per-user quota. The shared worker leases one task at a time and confirms the lease before writing its outcome. Retryable failures requeue with backoff. An expired lease can be reclaimed. Scheduled discovery through BullMQ or Hermes can queue notifications for profiles that opt in with `autoNotify`.

FastAPI's LangGraph chooses either the matching branch or the guidance branch. Matching considers the most recently seen listings, up to 100, and returns up to 50. Skills earn a share of 50 points based on the fraction of distinct profile skills found in listing text. A recognizable experience requirement earns up to 20, a matching location up to 20 and an explicitly labelled employment type up to 10. Missing fields earn zero. These starter weights live in `ai-engine/app/workflows.py`. A score measures evidence overlap, not hiring likelihood.

The configured text provider can prioritize prewritten matching evidence for the first five results. Its output cannot alter scores or introduce new facts into the explanation. The four writing workflows use direct Gemini or local FreeLLMAPI. The API forwards resume text only when that request explicitly grants permission. FreeLLMAPI may send the prompt to its enabled upstream provider. Provider responses are suggestions for review. See [local provider setup](SETUP_GUIDE.md#local-freellmapi).

## Source and automation setup

`GREENHOUSE_BOARDS` remains supported for up to five legacy boards. `JOB_SOURCES` adds typed sources, with at most 20 distinct sources combined. Greenhouse, Lever and Ashby entries use `provider`, `token` (the public board slug), and `company`. Lever optionally accepts `region: "eu"`. Jobicy uses only `{"provider":"jobicy"}`. See [the starter catalog](../scripts/job-sources.example.json). Configure only sources whose current terms permit your intended use.

The shared discovery service uses three fetch slots, up to five pages and 5,000 records per source, 32 MiB per response, a 45-second per-source deadline and the enclosing 90-second task deadline. Jobicy pages contain 100 records, so the current pass imports at most 500 recent jobs; `partial` explicitly reports that limit. Durable MongoDB source leases prevent overlapping refreshes of the same source. Successful or bounded partial passes are cached for one hour. Failures wait at least five minutes; HTTP Retry-After can extend that pause. The scheduler does not need separate adapters: BullMQ and the restricted Hermes trigger call this same service. Keep the chosen scheduler running; configuration alone does not start it.

Listings upsert by provider/board and source ID. Only a complete valid employer-board snapshot retires missing records. Jobicy is a rolling seven-day feed, so absence does not imply closure. Up to 500 stored Jobicy IDs are checked through its status endpoint per pass, oldest checks first; unknown results are hidden without claiming confirmed closure. Supplied expiry dates are also enforced. This is bounded coverage, not a complete copy of every platform. Saved applications retain their job references. Unknown salary values stay empty.

Descriptions are converted to plain text with paragraphs and bullets, decoded up to three times, and stored up to 60,000 characters with an explicit truncation flag. AI workflows still receive at most 12,000 characters per description. Matching samples candidates across active sources (at most 20) so one large fresh board does not occupy every candidate slot; the total remains capped at 100 and output at 50.

Verified source documentation: [Greenhouse](https://docs.greenhouse.io/job-board.html), [Lever](https://github.com/lever/postings-api), [Ashby](https://developers.ashbyhq.com/docs/public-job-posting-api), [Jobicy terms and API](https://jobicy.com/jobs-rss-feed). Jobicy requires its name and listing URL to remain visible; the app shows both. Remotive's free feed is not enabled because it prohibits requiring signup to view its listings. Arbeitnow is not enabled because its current documentation asks commercial integrations to arrange a paid agreement.

For manual discovery, register an account, read its authenticated profile to get its ID, set `OPERATOR_USER_IDS` in the API environment, then restart the API. Operator privileges use the database account ID, so an address typed into a registration form cannot grant operator access.

For recurring discovery, configure either `REDIS_URL` with the worker or the Hermes adapter. For Hermes, set `HERMES_DISCOVERY_OWNER_ID` to a dedicated account ID and give the API and the script the same separate `HERMES_DISCOVERY_TOKEN`. The adapter accepts only a public discovery trigger and deduplicates by time window. It receives no private task result. The script uses loopback port 3000. For a same-host Hermes installation, place the script in the configured Hermes scripts directory and create a script-only cron job with local delivery.

```text
hermes cron create "every 120m" --no-agent --script request-discovery.py --deliver local --name "JobLaunch public discovery"
```

Supply the integration token to the script's runtime. Keep Gemini, MongoDB, JWT and AI service secrets in the application processes that use them. [Hermes script-only cron documentation](https://hermes-agent.nousresearch.com/docs/guides/cron-script-only)

### Local JobLaunch schedule on Windows

The local launcher loads `backend/.env` for the API and worker. This checkout has a dedicated Hermes home under `.cache/hermes` with a matching discovery token. Its only scheduled job refreshes the Anthropic board every 120 minutes. It runs with local delivery and skips missed runs. Keep the JobLaunch stack and this gateway running for scheduled refreshes.

From the project root, use a separate PowerShell window for the JobLaunch Hermes home.

```powershell
$env:HERMES_HOME = (Resolve-Path '.cache\hermes').Path
hermes cron status
hermes cron list
```

If this gateway is stopped, run `hermes gateway run` from the same window. The separate home keeps local JobLaunch scheduling independent of the default Hermes jobs.
