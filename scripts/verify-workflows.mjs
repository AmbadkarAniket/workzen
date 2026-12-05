import { spawn } from 'node:child_process';
import { mkdir } from 'node:fs/promises';
import { setTimeout as delay } from 'node:timers/promises';
import { resolve, join } from 'node:path';
import { existsSync, readdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { randomBytes } from 'node:crypto';
import mongoose from 'mongoose';
import { AgentTask, User } from '../backend/src/models.js';
import assert from 'node:assert/strict';
const db = resolve('.cache', 'smoke-' + Date.now());
await mkdir(db);
// Each run uses fresh test data; never point this runtime at the user's saved database.
const mongoInstallRoot = join(process.env.ProgramFiles || 'C:/Program Files', 'MongoDB', 'Server');
const installedMongo = existsSync(mongoInstallRoot) ? readdirSync(mongoInstallRoot)
  .filter(version => /^\d+\.\d+$/.test(version))
  .sort((a, b) => b.localeCompare(a, undefined, { numeric: true }))
  .map(version => join(mongoInstallRoot, version, 'bin', 'mongod.exe')).find(existsSync) : undefined;
const portableMongo = resolve('.cache/mongodb/bin/mongod.exe');
const mongo = process.env.JOBLAUNCH_MONGOD || (existsSync(portableMongo) ? portableMongo : installedMongo) || resolve('.cache/mongod.exe');
// Use the managed interpreter when the cached Windows virtualenv launcher is unavailable.
const managedPython = resolve('.cache/python/cpython-3.12-windows-x86_64-none/python.exe');
const python = process.env.JOBLAUNCH_TEST_PYTHON || (existsSync(managedPython) ? managedPython : resolve('ai-engine/.venv/Scripts/python.exe'));
if (python === managedPython) process.env.PYTHONPATH = resolve('.cache/ai-venv/Lib/site-packages');
Object.assign(process.env, {
  MONGODB_URI: 'mongodb://127.0.0.1:27195/smoke',
  MONGODB_TEST_URI: 'mongodb://127.0.0.1:27195/',
  JWT_SECRET: randomBytes(32).toString('hex'),
  AI_SERVICE_TOKEN: randomBytes(32).toString('hex'),
  AI_SERVICE_URL: 'http://127.0.0.1:8025',
  HERMES_DISCOVERY_TOKEN: randomBytes(32).toString('hex'),
  HERMES_DISCOVERY_OWNER_ID: '000000000000000000000123',
  GREENHOUSE_BOARDS: '[{"token":"joblaunch-fixture","company":"Fixture Company"}]',
  JOBLAUNCH_API_TARGET: 'http://127.0.0.1:3025', API_PORT: '3025', RESUME_DIRECTORY: resolve(db, 'resumes'), GEMINI_API_KEY: '',
  REDIS_URL: '', OPERATOR_USER_IDS: '', JOB_SOURCES: '[]',
});
process.env.AI_TEST_SERVICE_TOKEN = process.env.AI_SERVICE_TOKEN;
const processes = [];
async function start(command, args, cwd = '.') {
  let child;
  try {
    child = spawn(command, args, { cwd, stdio: 'inherit', windowsHide: true });
  } catch (error) {
    throw new Error(`Could not start ${command}: ${error.code || error.message}. Check runtime installation and Windows Application Control policy.`, { cause: error });
  }
  processes.push(child);
  // Handle OS launch failures before polling readiness or starting dependent services.
  await new Promise((done, fail) => {
    child.once('spawn', done);
    child.once('error', error => fail(new Error(`Could not start ${command}: ${error.code || error.message}. Check runtime installation and Windows Application Control policy.`, { cause: error })));
  });
  return child;
}
const base = 'http://127.0.0.1:5186';
try {
  await start(mongo, ['--bind_ip', '127.0.0.1', '--port', '27195', '--dbpath', db, '--logpath', resolve(db, 'db.log')]);
  await start(python, ['-c', [
  'import uvicorn',
  'from app import workflows',
  'class Fixture:',
  '    async def generate(self, instructions, evidence, max_tokens): return "Fixture guidance"',
  'workflows.configured_provider = lambda: Fixture()',
  'uvicorn.run("app.main:app", port=8025)',
].join('\n')], 'ai-engine');
  await start(process.execPath, ['src/server.js'], 'backend');
  // This isolated proxy has its own API and port; allow it beside the user's dev server.
  await start(process.execPath, ['../node_modules/vite/bin/vite.js','--port','5186','--bypass-lock'], 'frontend');
  let ready = false;
  for (let i = 0; i < 40; i++) {
    try {
      ready = (await fetch(base+'/api/v1/ready', { signal: AbortSignal.timeout(1500) })).ok
        && (await fetch('http://127.0.0.1:8025/health', { signal: AbortSignal.timeout(1500) })).ok;
    } catch {}
    if (ready) break;
    await delay(250);
  }
  if (!ready) throw new Error('Proxy did not report ready');
  const sourceFixture = resolve('scripts/workflow-source-fixture.mjs');
  await start(process.execPath, ['--import', pathToFileURL(sourceFixture).href, 'src/worker.js'], 'backend');
  await mongoose.connect(process.env.MONGODB_URI);
  await User.create({
    _id: process.env.HERMES_DISCOVERY_OWNER_ID, email: 'operator@example.test', passwordHash: 'fixture-account',
  });
  const hermesHeaders = { authorization: 'Bearer ' + process.env.HERMES_DISCOVERY_TOKEN };
  for (let attempt = 0; attempt < 2; attempt++) {
    const response = await fetch('http://127.0.0.1:3025/internal/hermes/discovery', {method:'POST', headers:hermesHeaders});
    assert.equal(response.status, 202);
  }
  let discovery;
  for (let attempt = 0; attempt < 30; attempt++) {
    discovery = await AgentTask.findOne({type:'job-discovery'}).lean();
    if (['completed','failed'].includes(discovery?.status)) break;
    await delay(300);
  }
  assert.equal(discovery?.status, 'completed', discovery?.error);
  assert.equal(discovery.result.listings, 1);
  assert.equal(await AgentTask.countDocuments({type:'job-discovery'}), 1);
  console.log('PASS job discovery via the Hermes adapter (Greenhouse fixture).');
  for (const route of ['/','/auth','/launch','/dashboard','/dashboard/assistant','/src/main.tsx']) {
    const result = await fetch(base + route);
    if (!result.ok) throw new Error('Failed route ' + route);
    await result.text();
  }
  let token;
  async function request(path, method = 'GET', payload, extra = {}) {
    const headers = { ...(token && { authorization: 'Bearer ' + token }), ...(payload && {'content-type':'application/json'}), ...extra };
    const data = !payload || extra['content-type'] ? payload : JSON.stringify(payload);
    const result = await fetch(base + '/api/v1' + path, {method, headers, body: data, signal: AbortSignal.timeout(5000)});
    const body = await result.text();
    if (!result.ok) throw new Error(path+' returned '+result.status+' '+body);
    return result.headers.get('content-type')?.startsWith('application/json') ? JSON.parse(body) : body;
  }
  token = (await request('/auth/register','POST',{ email:'test@example.test', password:'dummy generated test password' })).accessToken;
  const profile = await request('/profile','PUT',{skills:['Python'], locations:['Remote'], employmentTypes:[], yearsExperience:1});
  if (profile.data.profile.skills[0] !== 'Python') throw new Error('Profile was not saved');
  const resume = await request('/resumes','POST','Test resume',{'content-type':'text/plain','x-resume-name':'test.txt'});
  if (await request('/resumes/'+resume.data._id+'/content') !== 'Test resume') throw new Error('Resume differed');
  const { data: jobs } = await request('/jobs?q=Python');
  assert.equal(jobs.length, 1);
  const jobId = jobs[0]._id;
  assert.equal((await request('/jobs/' + jobId)).data.company, 'Fixture Company');
  const input = {jobId, status:'interview', notes:'Review Python'};
  const tracked = (await request('/applications','PUT', input)).data;
  assert.equal((await request('/applications?jobId=' + jobId)).data[0].notes,'Review Python');
  const cases = [
    [{type:'resume-analysis',resumeId:resume.data._id,allowExternalAI:true}, 'text'],
    [{type:'resume-improvement',resumeId:resume.data._id,allowExternalAI:true}, 'text'],
    [{type:'career-guidance',question:'How can I prepare for a Python role?'}, 'text'],
    [{type:'interview-preparation',jobId}, 'text'],
    [{type:'application-tracking'}, 'byStatus'],
    [{type:'job-notification'}, 'matched'],
  ];
  for (const [input, field] of cases) {
    const created = (await request('/agent-tasks','POST',input)).data;
    let task;
    for (let attempt=0;attempt<30;attempt++) {
      task = (await request('/agent-tasks/'+created._id)).data;
      if (['completed','failed'].includes(task.status)) break;
      await delay(300);
    }
    assert.equal(task.status,'completed',task.error);
    if (field === 'text') assert.equal(task.result.text,'Fixture guidance');
    if (field === 'byStatus') assert.equal(task.result.byStatus.interview,1);
    if (field === 'matched') assert.equal(task.result.matched,1);
    console.log('PASS ' + input.type + (field === 'text' ? ' (Gemini fixture)' : ''));
  }
  const notice=(await request('/notifications')).data[0];
  assert.equal(notice.jobId,jobId);
  await request('/notifications/'+notice._id,'PATCH',{read:true});
  assert.equal((await request('/notifications')).data[0].read,true);
  await request('/applications/'+tracked._id,'DELETE');
  assert.equal((await request('/applications')).data.length,0);
  const run = await request('/agent-tasks','POST',{type:'job-matching'});
  let task;
  for (let i=0;i<30;i++) {
    task = (await request('/agent-tasks/'+run.data._id)).data;
    if (['completed','failed'].includes(task.status)) break;
    await delay(300);
  }
  if (task.status !== 'completed') throw new Error('Matching task: '+task.status+' '+task.error);
  assert.equal(task.result.matches[0].score, 70);
  console.log('PASS job matching');
  await request('/resumes/'+resume.data._id,'DELETE');
  assert.equal((await request('/resumes')).data.length,0);
  await request('/auth/logout','POST');
  const relogin=await request('/auth/login','POST',{email:'test@example.test',password:'dummy generated test password'});
  const rotated=await request('/auth/refresh','POST',{refreshToken:relogin.refreshToken});
  assert.notEqual(rotated.refreshToken,relogin.refreshToken);
  token=rotated.accessToken; assert.ok((await request('/agent-tasks?limit=1')).nextCursor);
  console.log('Passed frontend routes and proxied registration, profile, resume, applications, matching and logout.');
  await start(process.execPath, ['--test'], 'backend');
  const code = await new Promise((done, fail) => processes.at(-1).once('exit', done).once('error', fail));
  if (code) throw new Error('Backend tests exited with '+code);
} finally {
  await mongoose.disconnect(); processes.forEach(child => child.kill());
}
