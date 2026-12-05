# Backend and agent tests

Run from the repository root.

The cached Windows setup supports `node scripts/verify-workflows.mjs` from the project root. It starts isolated services with a fresh database, exercises all eight workflows through the Vite proxy using source/provider fixtures, then runs all Node tests with MongoDB and worker integration enabled. It selects `JOBLAUNCH_MONGOD`, `.cache/mongodb/bin/mongod.exe`, an installed MongoDB server, or the legacy `.cache/mongod.exe` in that order. It also requires installed Node dependencies and either the managed cached Python environment or `JOBLAUNCH_TEST_PYTHON` pointing to an interpreter with the AI dependencies. Logs and disposable database files remain under `.cache/`; the harness stops its own child processes. Its separate ports allow testing alongside the normal local stack.

```powershell
npm.cmd test --workspace @joblaunch/backend
uv run --locked --directory ai-engine python -m unittest discover -s tests
```

To include the real MongoDB integration test, set `MONGODB_TEST_URI` to a disposable database server before running the Node command. The suite creates a unique temporary database, tests registration, login, refresh races, quotas, task visibility, and cross-account reads or writes, then drops that temporary database. Use a dedicated test server because this suite needs permission to create and drop databases.

```powershell
$env:MONGODB_TEST_URI = 'mongodb://127.0.0.1:27017/'
npm.cmd test --workspace @joblaunch/backend
Remove-Item Env:MONGODB_TEST_URI
```

The Python suite exercises the authenticated LangGraph endpoint, score calculations, failure handling, and the FreeLLMAPI adapter's loopback restriction. It substitutes provider responses in tests so they do not spend API credits. Check [project progress](../PROJECT_PROGRESS.md) for completed runtime verification.

## Launch Agent checks

Run the production build with `npm.cmd run build --workspace frontend`. For the matching worker assertion, start FastAPI with an `AI_SERVICE_TOKEN` and supply the same token in the test shell as `AI_TEST_SERVICE_TOKEN`. Set `AI_SERVICE_URL` to that FastAPI address and `MONGODB_TEST_URI` to the disposable MongoDB instance before rerunning the Node tests. The integration suite checks that the optional brief filters by title, affects the score, and leaves the saved profile intact.

The [final audit](../FINAL_AUDIT.md) records actual browser and integration checks, including the distinction between fixture and live providers.

`backend/test/sources.test.js` covers provider allowlists, board-slug validation, HTML/entity conversion, unlisted Ashby jobs, source normalization, literal salary absence and Retry-After. With `MONGODB_TEST_URI`, it also covers shared refresh caching, concurrent claims, independent source failures, Jobicy cursor traversal, invalid-snapshot safety and expired-job exclusion. The normal workflow harness sets a disposable MongoDB URI and runs these integration assertions. Live feed checks are separate from fixtures and recorded in PROJECT_PROGRESS.md.

## Connected workspace

The MongoDB integration suite covers discovery capabilities, owner-only resume metadata and filtered task history. In a signed-in browser, test picking a job from the assistant, previewing an uploaded text resume, and following its analysis link. A consent checkbox must be checked before submitting a resume task. Job discovery appears on Discover jobs for operators. Without a configured board the discovery control is disabled. Settings links to Service status.
