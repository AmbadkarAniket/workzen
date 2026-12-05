import { once } from 'node:events';
import { spawn } from 'node:child_process';
import { setTimeout as pause } from 'node:timers/promises';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { randomUUID } from 'node:crypto';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import mongoose from 'mongoose';
import { createApp } from '../src/app.js';
import { connectDatabase } from '../src/database.js';
import { readConfig } from '../src/config.js';
import { Job, Notification, SourceSync } from '../src/models.js';
import { runTask } from '../src/task-runner.js';
import { discoverJobs, recentJobs, matchingJobs } from '../src/job-source.js';
import { enqueueScheduledNotifications } from '../src/scheduled-notifications.js';

const secret = 'test-only-secret-for-joblaunch-1234567890';
const testUri = process.env.MONGODB_TEST_URI;
const hermesToken = 'test-only-hermes-credential-1234567890';

async function startApi(t, ready, config) {
  const server = createApp(ready, config).listen(0, '127.0.0.1');
  t.after(() => new Promise(resolve => server.close(resolve)));
  await once(server, 'listening');
  const base = 'http://127.0.0.1:' + server.address().port;
  return (path, options) => fetch(base + path, options);
}

const api = '/api/v1';

function request(method, token, data) {
  const headers = {};
  if (token) headers.authorization = 'Bearer ' + token;
  if (data !== undefined) headers['content-type'] = 'application/json';
  return { method, headers, body: data === undefined ? undefined : JSON.stringify(data) };
}

test('API rejects missing credentials and the Hermes route requires a separate token', async t => {
  const config = readConfig({ JWT_SECRET: secret, HERMES_DISCOVERY_TOKEN: hermesToken, HERMES_DISCOVERY_OWNER_ID: '000000000000000000000001' });
  const call = await startApi(t, () => true, config);
  assert.equal((await call(api + '/profile')).status, 401);
  assert.equal((await call(api + '/auth/register', request('POST', null, { email: 'bad' }))).status, 400);
  assert.equal((await call('/internal/hermes/discovery', request('POST', secret))).status, 401);
  assert.equal((await call('/internal/hermes/discovery', request('POST', hermesToken))).status, 503);
});

test('two accounts cannot access each other’s private resources', { skip: !testUri }, async t => {
  const directory = await mkdtemp(join(tmpdir(), 'joblaunch-test-'));
  t.after(() => rm(directory, { recursive: true, force: true }));
  // Use a fresh database name, regardless of the name in the configured test URI.
  const uri = new URL(testUri);
  uri.pathname = '/joblaunch_test_' + randomUUID().replaceAll('-', '');
  await connectDatabase(uri.toString());
  t.after(async () => {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  });

  const config = readConfig({
    JWT_SECRET: secret, RESUME_DIRECTORY: directory, DAILY_TASK_LIMIT: '2',
    HERMES_DISCOVERY_TOKEN: hermesToken, GREENHOUSE_BOARDS: '[{"token":"test-board","company":"Test Company"}]',
  });
  const call = await startApi(t, () => true, config);
  const password = 'an example test password';
  async function register(email, displayName) {
    const result = await call(api + '/auth/register', request('POST', null, { email, password, displayName }));
    assert.equal(result.status, 201);
    return result.json();
  }
  const a = await register('a@example.test', 'Test Account A');
  const b = await register('b@example.test');
  const aToken = a.accessToken;
  const bToken = b.accessToken;
  assert.equal((await call(api + '/auth/login', request('POST', null, { email: 'a@example.test', password }))).status, 200);
  assert.equal((await call(api + '/auth/login', request('POST', null, { email: 'a@example.test', password: 'a wrong test password' }))).status, 401);

  const profile = { skills: ['Python'], locations: ['Remote'], yearsExperience: 2, employmentTypes: [] };
  assert.equal((await call(api + '/profile', request('PUT', aToken, profile))).status, 200);
  const aAccount = await (await call(api + '/profile', request('GET', aToken))).json();
  const aProfile = aAccount.data;
  assert.equal(aProfile.displayName, 'Test Account A');
  assert.deepEqual(aAccount.capabilities, { jobDiscovery: false, discoveryConfigured: false });
  config.operatorUserIds.push(aProfile._id);
  const operator = await (await call(api + '/profile', request('GET', aToken))).json();
  assert.deepEqual(operator.capabilities, { jobDiscovery: true, discoveryConfigured: config.boards.length > 0 });
  const bProfile = (await (await call(api + '/profile', request('GET', bToken))).json()).data;
  assert.equal(aProfile.profile.skills[0], 'Python');
  assert.equal(bProfile.email, 'b@example.test');
  assert.deepEqual(bProfile.profile?.skills ?? [], []);

  const job = await Job.create({ source: 'test', sourceId: '123', title: 'Python Engineer', company: 'Test', location: 'Remote', description: 'Python', lastSeenAt: new Date() });
  await Job.create({ source: 'test', sourceId: '124', title: 'Data Analyst', company: 'Test', location: 'Remote', description: 'Python', lastSeenAt: new Date() });
  const search = await call(api + '/jobs?q=Python', request('GET', aToken));
  assert.equal((await search.json()).data.length, 1);
  const combinedSearch = await call(api + '/jobs?q=python&company=test&location=remote', request('GET', aToken));
  assert.deepEqual((await combinedSearch.json()).data.map(item => item._id), [job.id]);
  const noResults = await call(api + '/jobs?q=Python&location=Pune', request('GET', aToken));
  assert.deepEqual((await noResults.json()).data, []);
  const literalSearch = await call(api + '/jobs?q=' + encodeURIComponent('.*'), request('GET', aToken));
  assert.deepEqual((await literalSearch.json()).data, []);
  const firstPage = await (await call(api + '/jobs?company=test&limit=1', request('GET', aToken))).json();
  assert.ok(firstPage.nextCursor);
  const secondPage = await (await call(api + '/jobs?company=test&limit=1&before=' + firstPage.nextCursor, request('GET', aToken))).json();
  assert.deepEqual(secondPage.data.map(item => item._id), [job.id]);
  assert.equal(secondPage.nextCursor, null);
  const software = await Job.create({ source: 'test', sourceId: 'software', title: 'Software Engineer, Platform', company: 'Other', location: 'Remote', description: 'Build software', lastSeenAt: new Date() });
  assert.deepEqual((await Job.find(matchingJobs('Software Developer')).lean()).map(item => String(item._id)), [software.id]);
  const empty = await runTask({ type: 'job-matching', userId: aProfile._id, input: { brief: { targetRole: 'NoSuchRoleForTest' } } }, config, AbortSignal.timeout(1000));
  assert.deepEqual(empty, { matches: [], search: { availableListings: 3, rankedListings: 0 } });
  const appResult = await call(api + '/applications', request('PUT', aToken, { jobId: job.id, status: 'saved' }));
  const application = (await appResult.json()).data;
  assert.equal(appResult.status, 200);
  assert.equal((await call(api + '/applications/' + application._id, request('DELETE', bToken))).status, 404);

  const upload = await call(api + '/resumes', {
    method: 'POST', headers: { authorization: 'Bearer ' + aToken, 'content-type': 'text/plain', 'x-resume-name': 'test.txt' }, body: 'Python developer',
  });
  assert.equal(upload.status, 201);
  const resumeId = (await upload.json()).data._id;
  assert.equal((await call(api + '/resumes/' + resumeId, request('GET', bToken))).status, 404);
  const ownResume = await (await call(api + '/resumes/' + resumeId, request('GET', aToken))).json();
  assert.equal(ownResume.data._id, resumeId);
  assert.equal((await call(api + '/resumes/' + resumeId + '/content', request('GET', bToken))).status, 404);
  assert.equal((await call(api + '/resumes/' + resumeId, request('DELETE', bToken))).status, 404);
  const ownContent = await call(api + '/resumes/' + resumeId + '/content', request('GET', aToken));
  assert.equal(ownContent.headers.get('cache-control'), 'no-store');
  assert.equal(await ownContent.text(), 'Python developer');
  for (const [body, status] of [[Buffer.from([0xff]), 400], ['hello\0world', 400], ['   ', 400], ['x'.repeat(32769), 413]]) {
    const invalid = await call(api + '/resumes', {
      method: 'POST', headers: { authorization: 'Bearer ' + aToken, 'content-type': 'text/plain', 'x-resume-name': 'invalid.txt' }, body,
    });
    assert.equal(invalid.status, status);
  }
  assert.equal((await call(api + '/profile', request('PUT', bToken, { ...profile, userId: aProfile._id }))).status, 400);
  assert.equal((await call(api + '/agent-tasks', request('POST', bToken, { type: 'terminal', command: 'whoami' }))).status, 400);

  const notice = await Notification.create({ userId: aProfile._id, jobId: job.id, message: 'Example notification' });
  assert.equal((await call(api + '/notifications/' + notice.id, request('PATCH', bToken, { read: true }))).status, 404);
  assert.equal((await call(api + '/notifications/' + notice.id, request('PATCH', aToken, { read: true }))).status, 200);

  const queue = async (token, data) => call(api + '/agent-tasks', request('POST', token, data ?? { type: 'application-tracking' }));
  assert.equal((await queue(bToken, { type: 'job-discovery' })).status, 403);
  assert.equal((await queue(bToken, { type: 'resume-analysis', resumeId, allowExternalAI: true })).status, 404);
  assert.equal((await queue(aToken, { type: 'resume-analysis', resumeId, allowExternalAI: false })).status, 400);
  const accepted = await queue(aToken);
  assert.equal(accepted.status, 202);
  const task = (await accepted.json()).data;
  assert.equal((await call(api + '/agent-tasks/' + task._id, request('GET', bToken))).status, 404);
  for (const resource of ['applications', 'resumes', 'notifications', 'agent-tasks']) {
    assert.deepEqual((await (await call(api + '/' + resource, request('GET', bToken))).json()).data, []);
  }
  const result = await runTask({ ...task, userId: new mongoose.Types.ObjectId(task.userId) }, config, AbortSignal.timeout(1000));
  assert.deepEqual(result, { total: 1, byStatus: { saved: 1 } });
  assert.equal((await queue(aToken, { type: 'job-matching', brief: { targetRole: '' } })).status, 400);
  const brief = { targetRole: 'python engineer', location: 'Pune' };
  const batches = await Promise.all(Array.from({ length: 2 }, () => queue(aToken, { type: 'job-matching', brief })));
  assert.deepEqual(batches.map(response => response.status).sort(), [202, 429]);

  if (process.env.AI_TEST_SERVICE_TOKEN) {
    const matchingTask = (await batches.find(response => response.ok).json()).data;
    const worker = spawn(process.execPath, ['src/worker.js'], {
      env: { ...process.env, MONGODB_URI: uri.toString(), AI_SERVICE_TOKEN: process.env.AI_TEST_SERVICE_TOKEN },
      stdio: ['ignore', 'ignore', 'inherit'],
    });
    const stopped = once(worker, 'exit');
    try {
      let item;
      for (let attempt = 0; attempt < 40; attempt++) {
        item = (await (await call(api + '/agent-tasks/' + matchingTask._id, request('GET', aToken))).json()).data;
        if (['completed', 'failed'].includes(item.status)) break;
        await pause(250);
      }
      assert.equal(item.status, 'completed', item.error);
      assert.deepEqual(item.result.matches.map(match => [match.jobId, match.score]), [[job.id, 50]]);
      const filtered = await (await call(api + '/agent-tasks?type=job-matching&status=completed', request('GET', aToken))).json();
      assert.deepEqual(filtered.data.map(task => task._id), [matchingTask._id]);
      const otherAccount = await (await call(api + '/agent-tasks?type=job-matching&status=completed', request('GET', bToken))).json();
      assert.deepEqual(otherAccount.data, []);
      const profileAfterRun = await call(api + '/profile', request('GET', aToken));
      assert.deepEqual((await profileAfterRun.json()).data.profile.locations, ['Remote']);
    } finally {
      worker.kill();
      await stopped;
    }
  }

  assert.equal((await call(api + '/profile', request('PUT', aToken, { ...profile, autoNotify: true }))).status, 200);
  await enqueueScheduledNotifications(120, AbortSignal.timeout(3000));
  await enqueueScheduledNotifications(120, AbortSignal.timeout(3000));
  const scheduled = (await (await call(api + '/agent-tasks', request('GET', aToken))).json()).data;
  assert.equal(scheduled.filter(item => item.type === 'job-notification').length, 1);
  const otherTasks = (await (await call(api + '/agent-tasks', request('GET', bToken))).json()).data;
  assert.deepEqual(otherTasks, []);

  config.hermesOwnerId = aProfile._id;
  const discovery = await Promise.all([
    call('/internal/hermes/discovery', request('POST', hermesToken)),
    call('/internal/hermes/discovery', request('POST', hermesToken)),
  ]);
  assert.deepEqual(discovery.map(response => response.status), [202, 202]);
  const tasks = (await (await call(api + '/agent-tasks', request('GET', aToken))).json()).data;
  assert.equal(tasks.filter(item => item.type === 'job-discovery').length, 1);

  const rotations = await Promise.all(Array.from({ length: 2 }, () =>
    call(api + '/auth/refresh', request('POST', null, { refreshToken: a.refreshToken }))));
  assert.deepEqual(rotations.map(response => response.status).sort(), [200, 401]);
  const rotated = await rotations.find(response => response.ok).json();
  assert.equal((await call(api + '/auth/logout', request('POST', rotated.accessToken))).status, 204);
  assert.equal((await call(api + '/profile', request('GET', rotated.accessToken))).status, 401);

  // Use a source fixture with the real MongoDB adapter to verify duplicate prevention.
  const withdrawn = await Job.create({
    source: 'greenhouse:test-board', sourceId: '125', title: 'Withdrawn role', lastSeenAt: new Date(Date.now() - 60_000),
  });
  let includeWithdrawn = false;
  const source = t.mock.method(globalThis, 'fetch', async url => {
    assert.equal(url, 'https://boards-api.greenhouse.io/v1/boards/test-board/jobs?content=true');
    const jobs = [{
      id: 124, title: 'Source Role', location: { name: 'Remote' }, content: '<p>Role description</p>',
      absolute_url: 'https://example.test/jobs/124',
    }];
    if (includeWithdrawn) jobs.push({ ...jobs[0], id: 125, title: 'Withdrawn role' });
    return Response.json({ jobs });
  });
  try {
    for (let run = 0; run < 2; run++) {
      const discovery = await discoverJobs(config.boards, AbortSignal.timeout(3000));
      assert.equal(discovery.listings, 1);
    }
    assert.equal(await Job.countDocuments({ source: 'greenhouse:test-board', sourceId: '124' }), 1);
    assert.equal(await Job.countDocuments(recentJobs('Withdrawn')), 0);
    assert.ok(await Job.exists({ _id: withdrawn.id }));
    includeWithdrawn = true;
    await SourceSync.updateOne({ source: 'greenhouse:test-board' }, { $set: { nextRefreshAt: new Date(0) } });
    const reappeared = await discoverJobs(config.boards, AbortSignal.timeout(3000));
    assert.equal(reappeared.listings, 2);
    assert.equal(await Job.countDocuments(recentJobs('Withdrawn')), 1);
  } finally {
    source.mock.restore();
  }
  assert.equal((await call(api + '/jobs/' + withdrawn.id, request('GET', bToken))).status, 200);
});
