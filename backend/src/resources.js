import { Router, raw } from 'express';
import mongoose from 'mongoose';
import { mkdir, readFile, writeFile, unlink } from 'node:fs/promises';
import { join } from 'node:path';
import { z } from 'zod';
import { HttpError, missing, objectId, validate } from './http.js';
import { AgentTask, Application, Job, Notification, Resume, Session, SourceSync, UsageRecord, User } from './models.js';
import { sourceKey } from './source-config.js';
import { recentJobs } from './job-source.js';

const label = z.string().trim().min(1).max(100);
const labels = z.array(label).max(30);
const profile = z.object({
  skills: labels, yearsExperience: z.number().min(0).max(80), locations: labels, employmentTypes: labels, autoNotify: z.boolean().default(false),
}).strict();
const pagination = z.object({
  limit: z.coerce.number().int().min(1).max(50).default(20),
  before: objectId.optional(),
}).strict();
const application = z.object({
  jobId: objectId,
  status: z.enum(['saved', 'applied', 'interview', 'offer', 'rejected', 'withdrawn']),
  notes: z.string().max(4000).default(''),
}).strict();
const question = z.string().trim().min(1).max(2000);
const taskInput = z.discriminatedUnion('type', [
  z.object({ type: z.literal('job-discovery') }).strict(),
  z.object({
    type: z.literal('job-matching'),
    brief: z.object({
      targetRole: label,
      location: label.optional(),
      skills: labels.optional(),
      employmentTypes: labels.optional(),
    }).strict().optional(),
  }).strict(),
  z.object({ type: z.literal('job-notification') }).strict(),
  z.object({ type: z.literal('application-tracking') }).strict(),
  z.object({ type: z.literal('resume-analysis'), resumeId: objectId, allowExternalAI: z.literal(true), jobId: objectId.optional() }).strict(),
  z.object({ type: z.literal('resume-improvement'), resumeId: objectId, allowExternalAI: z.literal(true), jobId: objectId.optional() }).strict(),
  z.object({ type: z.literal('career-guidance'), question }).strict(),
  z.object({ type: z.literal('interview-preparation'), jobId: objectId }).strict(),
]);
const taskListQuery = pagination.extend({
  type: z.enum(taskInput.options.map(schema => schema.shape.type.value)).optional(),
  status: z.enum(['queued', 'running', 'completed', 'failed']).optional(),
});

async function list(model, filter, input, projection) {
  const { limit, before } = validate(pagination, input);
  if (before) filter._id = { $lt: before };
  const rows = await model.find(filter, projection).sort({ _id: -1 }).limit(limit + 1).lean();
  return { data: rows.slice(0, limit), nextCursor: rows.length > limit ? String(rows[limit - 1]._id) : null };
}

export async function loadResume(directory, userId, resumeId) {
  const metadata = await Resume.findOne({ _id: resumeId, userId }).lean();
  if (!metadata) throw missing();
  return readFile(join(directory, String(metadata._id)), 'utf8');
}

async function chargeTask(userId, dailyLimit) {
  const now = new Date();
  const date = now.toISOString().slice(0, 10);
  const filter = { userId, date, count: { $lt: dailyLimit } };
  const update = { $inc: { count: 1 }, $setOnInsert: { expiresAt: new Date(now.getTime() + 172_800_000) } };
  try {
    await UsageRecord.updateOne(filter, update, { upsert: true, setDefaultsOnInsert: false });
  } catch (error) {
    if (error.code !== 11000) throw error;
    // A concurrent insert may win. Retry against that row without creating a duplicate.
    const result = await UsageRecord.updateOne(filter, update);
    if (!result.matchedCount) throw new HttpError(429, 'TASK_QUOTA', 'Daily task limit reached');
  }
  return () => UsageRecord.updateOne({ userId, date, count: { $gt: 0 } }, { $inc: { count: -1 } });
}

export function resourcesRouter(config) {
  const router = Router();
  const owner = request => ({ userId: request.userId });
  const ownedRecord = request => ({ ...owner(request), _id: validate(objectId, request.params.id) });
  const canDiscover = request => config.operatorUserIds.includes(request.userId);

  router.post('/auth/logout', async (request, response) => {
    await Session.deleteOne({ _id: request.sessionId, ...owner(request) });
    response.sendStatus(204);
  });
  router.get('/profile', async (request, response) => {
    const data = await User.findById(request.userId).select('email displayName profile').lean();
    if (!data) throw missing();
    const jobDiscovery = canDiscover(request);
    response.json({ data, capabilities: {
      jobDiscovery,
      discoveryConfigured: jobDiscovery && config.sources.length > 0,
    } });
  });
  router.put('/profile', async (request, response) => {
    const data = validate(profile, request.body);
    const user = await User.findByIdAndUpdate(request.userId, { $set: { profile: data } }, {
      returnDocument: 'after', projection: 'email displayName profile',
    }).lean();
    response.json({ data: user });
  });
  router.get('/jobs', async (request, response) => {
    const { q, company, location, ...page } = validate(pagination.extend({
      q: label.optional(), company: label.optional(), location: label.optional(),
    }), request.query);
    response.json(await list(Job, recentJobs(q, { company, location }), page, '-description'));
  });
  router.get('/job-sources', async (_request, response) => {
    const states = await SourceSync.find({ source: { $in: config.sources.map(sourceKey) } })
      .select('source status lastSuccessAt nextRefreshAt listings -_id').lean();
    const bySource = new Map(states.map(state => [state.source, state]));
    response.json({ data: config.sources.map(source => ({
      source: sourceKey(source), provider: source.provider, company: source.company ?? 'Multiple employers',
      status: 'not-synced', ...bySource.get(sourceKey(source)),
    })) });
  });
  router.get('/jobs/:id', async (request, response) => {
    const data = await Job.findById(validate(objectId, request.params.id)).lean();
    if (!data) throw missing();
    response.json({ data });
  });
  router.get('/applications', async (request, response) => {
    const { jobId, ...page } = validate(pagination.extend({ jobId: objectId.optional() }), request.query);
    const filter = owner(request);
    if (jobId) filter.jobId = jobId;
    response.json(await list(Application, filter, page));
  });
  router.put('/applications', async (request, response) => {
    const { jobId, ...data } = validate(application, request.body);
    if (!await Job.exists({ _id: jobId })) throw missing();
    const filter = { ...owner(request), jobId };
    const item = await Application.findOneAndUpdate(filter, { $set: data }, { upsert: true, returnDocument: 'after' }).lean();
    response.json({ data: item });
  });
  router.delete('/applications/:id', async (request, response) => {
    if (!(await Application.deleteOne(ownedRecord(request))).deletedCount) throw missing();
    response.sendStatus(204);
  });
  router.get('/resumes', async (request, response) => {
    response.json(await list(Resume, owner(request), request.query));
  });
  router.post('/resumes', raw({ type: 'text/plain', limit: '32kb' }), async (request, response) => {
    const name = validate(label, request.get('x-resume-name'));
    if (!Buffer.isBuffer(request.body)) throw new HttpError(415, 'INVALID_TYPE', 'Upload a UTF-8 text/plain resume');
    let content;
    try {
      content = new TextDecoder('utf-8', { fatal: true }).decode(request.body);
    } catch {
      throw new HttpError(400, 'INVALID_RESUME', 'Resume must be valid UTF-8 text');
    }
    if (!content.trim() || content.includes('\0')) throw new HttpError(400, 'INVALID_RESUME', 'Resume must contain text');
    const _id = new mongoose.Types.ObjectId();
    await mkdir(config.resumeDirectory, { recursive: true });
    // The stored path uses a server-generated ID. The display name never becomes a path.
    const path = join(config.resumeDirectory, String(_id));
    await writeFile(path, request.body, { flag: 'wx', mode: 0o600 });
    let data;
    try {
      data = await Resume.create({ _id, ...owner(request), name, bytes: request.body.length });
    } catch (error) {
      await unlink(path).catch(cleanup => console.error('Resume cleanup failed:', cleanup.code));
      throw error;
    }
    response.status(201).json({ data });
  });
  router.get('/resumes/:id', async (request, response) => {
    const data = await Resume.findOne(ownedRecord(request)).lean();
    if (!data) throw missing();
    response.json({ data });
  });
  router.get('/resumes/:id/content', async (request, response) => {
    const { _id } = ownedRecord(request);
    const content = await loadResume(config.resumeDirectory, request.userId, _id);
    response.set('Cache-Control', 'no-store').type('text/plain').send(content);
  });
  router.delete('/resumes/:id', async (request, response) => {
    const metadata = await Resume.findOneAndDelete(ownedRecord(request)).lean();
    if (!metadata) throw missing();
    // Removing metadata first immediately revokes access if file cleanup must be retried.
    await unlink(join(config.resumeDirectory, String(metadata._id))).catch(error => {
      if (error.code !== 'ENOENT') console.error('Resume file cleanup failed:', error.code);
    });
    response.sendStatus(204);
  });
  router.get('/notifications', async (request, response) => {
    response.json(await list(Notification, owner(request), request.query));
  });
  router.patch('/notifications/:id', async (request, response) => {
    const update = validate(z.object({ read: z.boolean() }).strict(), request.body);
    const data = await Notification.findOneAndUpdate(ownedRecord(request), { $set: update }, { returnDocument: 'after' }).lean();
    if (!data) throw missing();
    response.json({ data });
  });
  router.post('/agent-tasks', async (request, response) => {
    const { type, ...input } = validate(taskInput, request.body);
    if (type === 'job-discovery') {
      if (!canDiscover(request)) {
        throw new HttpError(403, 'FORBIDDEN', 'Job discovery requires an operator account');
      }
    }
    if (input.resumeId && !await Resume.exists({ _id: input.resumeId, ...owner(request) })) throw missing();
    if (input.jobId && !await Job.exists({ _id: input.jobId })) throw missing();
    const refund = await chargeTask(request.userId, config.dailyTaskLimit);
    let data;
    try {
      data = await AgentTask.create({ ...owner(request), type, input });
    } catch (error) {
      await refund().catch(() => console.error('Task quota refund failed'));
      throw error;
    }
    response.status(202).json({ data });
  });
  router.get('/agent-tasks', async (request, response) => {
    const { type, status, ...page } = validate(taskListQuery, request.query);
    const filter = owner(request);
    if (type) filter.type = type;
    if (status) filter.status = status;
    response.json(await list(AgentTask, filter, page, '-leaseId -leaseUntil'));
  });
  router.get('/agent-tasks/:id', async (request, response) => {
    const data = await AgentTask.findOne(ownedRecord(request)).select('-leaseId -leaseUntil').lean();
    if (!data) throw missing();
    response.json({ data });
  });

  return router;
}

