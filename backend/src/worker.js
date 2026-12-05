import { randomUUID } from 'node:crypto';
import { setTimeout as pause } from 'node:timers/promises';
import { Queue, Worker } from 'bullmq';
import mongoose from 'mongoose';
import { readConfig } from './config.js';
import { connectDatabase } from './database.js';
import { AgentTask } from './models.js';
import { discoverJobs } from './job-source.js';
import { runTask } from './task-runner.js';
import { enqueueScheduledNotifications } from './scheduled-notifications.js';

const config = readConfig();
if (!config.mongoUri) throw new Error('Worker requires MONGODB_URI');
await connectDatabase(config.mongoUri);
const stop = new AbortController();
const maxAttempts = 3;
let scheduler;
let background;

for (const signal of ['SIGINT', 'SIGTERM']) process.once(signal, () => stop.abort());

if (config.redisUrl && config.sources.length) {
  const url = new URL(config.redisUrl);
  const connection = {
    host: url.hostname, port: Number(url.port || 6379), db: Number(url.pathname.slice(1) || 0),
    username: decodeURIComponent(url.username) || undefined,
    password: decodeURIComponent(url.password) || undefined,
    tls: url.protocol === 'rediss:' ? {} : undefined,
    maxRetriesPerRequest: null,
    connectTimeout: 5000,
  };
  scheduler = new Queue('joblaunch-scheduled', { connection });
  scheduler.on('error', () => console.error('Scheduled queue connection failed'));
  background = new Worker('joblaunch-scheduled', async job => {
    if (job.name !== 'discover') throw new Error('Unrecognized scheduled task');
    const signal = AbortSignal.timeout(90_000);
    await discoverJobs(config.sources, signal);
    await enqueueScheduledNotifications(config.discoveryIntervalMinutes, signal);
  }, { connection, concurrency: 1 });
  background.on('error', () => console.error('Scheduled worker connection failed'));
  void scheduler.upsertJobScheduler(
    'greenhouse-discovery', { every: config.discoveryIntervalMinutes * 60_000 },
    { name: 'discover', opts: { attempts: 3, backoff: { type: 'exponential', delay: 30_000 }, removeOnComplete: 20, removeOnFail: 20 } },
  ).catch(() => console.error('Could not register the discovery schedule'));
}

async function processTask() {
  const now = new Date();
  await AgentTask.updateMany(
    { status: 'running', leaseUntil: { $lte: now }, attempts: { $gte: maxAttempts } },
    { $set: { status: 'failed', error: 'ATTEMPTS_EXHAUSTED', finishedAt: now }, $unset: { leaseId: '', leaseUntil: '' } },
  );
  const leaseId = randomUUID();
  // Atomic claims prevent two workers from executing the same task during a healthy lease.
  const task = await AgentTask.findOneAndUpdate({
    attempts: { $lt: maxAttempts },
    $or: [{ status: 'queued', leaseUntil: null }, { status: { $in: ['queued', 'running'] }, leaseUntil: { $lte: now } }],
  }, {
    $set: { status: 'running', leaseId, leaseUntil: new Date(now.getTime() + 120_000) },
    $inc: { attempts: 1 },
  }, { sort: { createdAt: 1 }, returnDocument: 'after' }).select('+scheduleKey').lean();
  if (!task) return false;

  const lease = { _id: task._id, leaseId };
  try {
    const signal = AbortSignal.timeout(90_000);
    const result = await runTask(task, config, signal);
    if (task.type === 'job-discovery' && task.scheduleKey?.startsWith('hermes:')) {
      await enqueueScheduledNotifications(config.discoveryIntervalMinutes, signal);
    }
    await AgentTask.updateOne(lease, {
      $set: { status: 'completed', result, finishedAt: new Date() },
      $unset: { leaseId: '', leaseUntil: '', error: '' },
    });
  } catch (error) {
    const retry = (error.retryable || task.type === 'job-discovery') && task.attempts < maxAttempts && error.code !== 'JOB_SOURCE_NOT_CONFIGURED';
    const fields = retry
      ? { status: 'queued', leaseUntil: new Date(Date.now() + 2000 * 2 ** task.attempts) }
      : { status: 'failed', finishedAt: new Date() };
    await AgentTask.updateOne(lease, {
      $set: { ...fields, error: typeof error.code === 'string' && /^[A-Z_]+$/.test(error.code) ? error.code : 'TASK_FAILED' },
      $unset: retry ? { leaseId: '' } : { leaseId: '', leaseUntil: '' },
    });
  }
  return true;
}

try {
  console.log('Agent worker ready');
  while (!stop.signal.aborted) {
    try {
      if (await processTask()) continue;
    } catch (error) {
      console.error('Task polling failed:', error.name);
    }
    await pause(1000, undefined, { signal: stop.signal }).catch(() => {});
  }
} finally {
  await background?.close();
  await scheduler?.close();
  await mongoose.disconnect();
}

