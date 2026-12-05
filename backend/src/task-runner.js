import { z } from 'zod';
import { Application, Job, Notification, User } from './models.js';
import { discoverJobs, recentJobs, matchingJobs } from './job-source.js';
import { loadResume } from './resources.js';

const rankedResult = z.object({
  matches: z.array(z.object({
    jobId: z.string(), score: z.number().int().min(0).max(100), explanation: z.string(),
    evidence: z.array(z.string()),
  })).max(50),
});

class TaskError extends Error {
  constructor(code, retryable = false) {
    super(code);
    this.code = code;
    this.retryable = retryable;
  }
}

/** Only the worker can choose which fields from the owner's account go to Python. */
async function requestWorkflow(config, body, signal) {
  if (!config.aiToken) throw new TaskError('AI_NOT_CONFIGURED');
  try {
    const response = await fetch(new URL('/internal/workflows/run', config.aiUrl), {
      method: 'POST', redirect: 'error', signal,
      headers: { 'content-type': 'application/json', authorization: 'Bearer ' + config.aiToken },
      body: JSON.stringify(body),
    });
    if (!response.ok) {
      const failure = await response.json().catch(() => ({}));
      const known = ['PROVIDER_NOT_CONFIGURED', 'PROVIDER_TIMEOUT', 'PROVIDER_QUOTA', 'PROVIDER_ERROR'];
      const code = known.includes(failure.detail) ? failure.detail : 'AI_REQUEST_FAILED';
      throw new TaskError(code, response.status >= 500 && code !== 'PROVIDER_NOT_CONFIGURED');
    }
    return await response.json();
  } catch (error) {
    if (error instanceof TaskError) throw error;
    throw new TaskError('AI_UNAVAILABLE', true);
  }
}

async function rankJobs(config, profile, signal, targetRole) {
  const filter = matchingJobs(targetRole);
  const sources = (await Job.distinct('source', filter)).sort().slice(0, 20);
  const buckets = await Promise.all(sources.map(source => Job.find({ ...filter, source })
    .sort({ lastSeenAt: -1, _id: -1 }).limit(Math.ceil(100 / sources.length)).lean()));
  const jobs = [];
  // Round-robin candidates so a newly refreshed large board cannot crowd out every other source.
  for (let row = 0; jobs.length < 100 && buckets.some(bucket => row < bucket.length); row++) {
    for (const bucket of buckets) if (bucket[row] && jobs.length < 100) jobs.push(bucket[row]);
  }
  const availableListings = await Job.countDocuments(recentJobs());
  const search = { availableListings, rankedListings: jobs.length };
  if (!jobs.length) return { matches: [], search };
  const result = rankedResult.parse(await requestWorkflow(config, {
    type: 'job-matching', profile,
    jobs: jobs.map(job => ({ ...publicJob(job), jobId: String(job._id) })),
  }, signal));
  return { ...result, search };
}

function publicJob(job) {
  return { title: job.title, company: job.company, location: job.location, description: (job.description ?? '').slice(0, 12000), employmentType: job.employmentType ?? '' };
}

async function makeNotifications(userId, matches) {
  const strongMatches = matches.filter(match => match.score >= 50).slice(0, 10);
  if (strongMatches.length) {
    // A unique owner/job index keeps repeated jobs or worker retries from sending duplicates.
    await Notification.bulkWrite(strongMatches.map(match => ({
      updateOne: {
        filter: { userId, jobId: match.jobId },
        update: { $setOnInsert: { message: match.explanation, read: false } },
        upsert: true,
      },
    })));
  }
  return { matched: strongMatches.length };
}

export async function runTask(task, config, signal) {
  const { type, userId, input } = task;
  if (type === 'job-discovery') {
    if (!config.sources.length) throw new TaskError('JOB_SOURCE_NOT_CONFIGURED');
    return discoverJobs(config.sources, signal);
  }
  if (type === 'application-tracking') {
    const counts = await Application.aggregate([{ $match: { userId } }, { $group: { _id: '$status', count: { $sum: 1 } } }]);
    return { total: counts.reduce((sum, item) => sum + item.count, 0), byStatus: Object.fromEntries(counts.map(item => [item._id, item.count])) };
  }
  const user = await User.findById(userId).select('profile').lean();
  if (!user) throw new TaskError('ACCOUNT_UNAVAILABLE');
  const { skills, yearsExperience, locations, employmentTypes } = user.profile ?? {};
  const profile = { skills, yearsExperience, locations, employmentTypes };
  if (type === 'job-notification' && task.scheduleKey && !user.profile?.autoNotify) {
    return { matched: 0, optedOut: true };
  }
  if (type === 'job-matching' || type === 'job-notification') {
    const brief = type === 'job-matching' ? input?.brief : undefined;
    // Per-run overrides affect this task only. Alerts continue to use the saved profile.
    const preferences = {
      ...profile,
      skills: brief?.skills ?? skills,
      locations: brief?.location ? [brief.location] : locations,
      employmentTypes: brief?.employmentTypes ?? employmentTypes,
    };
    const result = await rankJobs(config, preferences, signal, brief?.targetRole);
    return type === 'job-matching' ? result : makeNotifications(userId, result.matches);
  }
  const body = { type, profile };
  if (input.resumeId) {
    // Recheck consent at execution because older queued records may outlive API validation changes.
    if (input.allowExternalAI !== true) throw new TaskError('RESUME_CONSENT_REQUIRED');
    body.resume = await loadResume(config.resumeDirectory, userId, input.resumeId);
  }
  if (input.jobId) {
    const job = await Job.findById(input.jobId).lean();
    if (!job) throw new TaskError('JOB_UNAVAILABLE');
    body.job = publicJob(job);
  }
  if (input.question) body.question = input.question;
  return requestWorkflow(config, body, signal);
}

