import { randomUUID } from 'node:crypto';
import { setTimeout as pause } from 'node:timers/promises';
import { z } from 'zod';
import { Job, SourceSync } from './models.js';
import { sourceKey, sourceSchema, sourceUrl } from './source-config.js';
import { normalizeSource } from './job-normalizers.js';

const maxPages = 5;
const cacheMs = 60 * 60 * 1000;

export function retryDelay(value, now = Date.now()) {
  const delay = /^\d+$/.test(value ?? '') ? Number(value) * 1000 : Date.parse(value) - now;
  // Never retry early when the provider asks for a long pause.
  return Number.isFinite(delay) && delay > 0 ? Math.max(300000, delay) : 300000;
}

async function fetchJson(url, signal) {
  const response = await fetch(url, { signal, redirect: 'error', headers: { accept: 'application/json', 'user-agent': 'JobLaunchAI/0.1 (public-job-discovery)' } });
  if (!response.ok) {
    await response.body?.cancel();
    const error = new Error('SOURCE_UNAVAILABLE');
    error.delay = retryDelay(response.headers.get('retry-after'));
    error.rateLimited = response.status === 429;
    throw error;
  }
  const chunks = [];
  let bytes = 0;
  for await (const chunk of response.body) {
    bytes += chunk.byteLength;
    if (bytes > 32 * 1024 * 1024) throw new Error('SOURCE_TOO_LARGE');
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks, bytes).toString('utf8'));
}

/** Follow only validated cursors on fixed hosts, never a provider-supplied next-page URL. */
async function readSource(source, signal) {
  const jobs = [], seenCursors = new Set();
  let complete = false, cursor;
  for (let page = 0; page < maxPages; page++) {
    const url = new URL(sourceUrl(source));
    if (source.provider === 'lever') { url.searchParams.set('skip', String(page * 1000)); url.searchParams.set('limit', '1000'); }
    if (cursor) url.searchParams.set('cursor', cursor);
    const body = await fetchJson(url.href, signal);
    if (source.provider === 'lever') {
      const batch = z.array(z.unknown()).max(1000).parse(body);
      jobs.push(...batch);
      complete = batch.length < 1000;
    } else {
      const batch = z.object({ jobs: z.array(z.unknown()).max(5000), success: z.boolean().optional(),
        nextCursor: z.string().min(1).max(4096).nullish(), hasMore: z.boolean().optional() }).parse(body);
      if (batch.success === false) throw new Error('SOURCE_UNAVAILABLE');
      jobs.push(...batch.jobs);
      if (source.provider !== 'jobicy') complete = true;
      else {
        complete = !batch.nextCursor && batch.hasMore !== true;
        cursor = batch.nextCursor;
        if (!complete && (!cursor || seenCursors.has(cursor))) throw new Error('INVALID_CURSOR');
        seenCursors.add(cursor);
      }
    }
    if (jobs.length > 5000) throw new Error('SOURCE_TOO_LARGE');
    if (complete) break;
    await pause(1000, undefined, { signal });
  }
  return { body: source.provider === 'lever' ? jobs : { jobs }, complete };
}

async function checkJobicyStatus(signal, observedAt) {
  // Check the least recently checked stored jobs first, at most five batches per pass.
  const stored = await Job.find({ source: 'jobicy', closedAt: null }).sort({ statusCheckedAt: 1, _id: 1 }).limit(500).select('sourceId').lean();
  for (let offset = 0; offset < stored.length; offset += 100) {
    const ids = stored.slice(offset, offset + 100).map(job => job.sourceId);
    const url = new URL('https://jobicy.com/api/jobs/status');
    url.searchParams.set('ids', ids.join(','));
    const body = z.object({ jobs: z.array(z.object({ id: z.number().int().positive(), status: z.enum(['active', 'closed', 'unknown']) })).max(100) })
      .parse(await fetchJson(url.href, signal));
    const allowed = new Set(ids);
    for (const job of body.jobs) {
      if (!allowed.has(String(job.id))) continue;
      const update = { sourceStatus: job.status, ...(job.status === 'active' ? { lastSeenAt: observedAt } : job.status === 'closed' ? { closedAt: observedAt } : {}) };
      await Job.updateOne({ source: 'jobicy', sourceId: String(job.id) }, { $set: { ...update, statusCheckedAt: observedAt } });
    }
  }
}

async function syncSource(source, parentSignal) {
  const key = sourceKey(source), leaseId = randomUUID(), observedAt = new Date();
  let lease;
  try {
    lease = await SourceSync.findOneAndUpdate({ source: key, $and: [
      { $or: [{ nextRefreshAt: null }, { nextRefreshAt: { $lte: observedAt } }] },
      { $or: [{ leaseUntil: null }, { leaseUntil: { $lte: observedAt } }] },
    ] }, { $set: { leaseId, leaseUntil: new Date(Date.now() + 120000) } }, { upsert: true, returnDocument: 'after' }).lean();
  } catch (error) { if (error.code !== 11000) throw error; }
  if (!lease) {
    const previous = await SourceSync.findOne({ source: key }).lean();
    return { board: key, status: previous?.lastSuccessAt ? 'cached' : 'deferred', listings: previous?.listings ?? 0 };
  }
  const signal = AbortSignal.any([parentSignal, AbortSignal.timeout(45000)]);
  const leaseFilter = { source: key, leaseId };
  try {
    const { body, complete } = await readSource(source, signal);
    const { listings, invalidListings } = normalizeSource(body, source);
    for (let start = 0; start < listings.length; start += 100) {
      signal.throwIfAborted();
      await Job.bulkWrite(listings.slice(start, start + 100).map(({ source: providerSource, sourceId, data }) => ({
        updateOne: { filter: { source: providerSource, sourceId }, update: {
          $set: data, $max: { lastSeenAt: observedAt }, $setOnInsert: { discoveredAt: observedAt },
          ...(!data.expiresAt && { $unset: { expiresAt: '' } }),
        }, upsert: true },
      })), { ordered: false });
    }
    // Rolling feeds are not complete vacancy snapshots. Missing feed entries never imply closure.
    if (source.provider === 'jobicy') await checkJobicyStatus(signal, observedAt);
    else if (complete && !invalidListings) await Job.updateMany({ source: key, lastSeenAt: { $lt: observedAt } }, { $max: { closedAt: observedAt } });
    await SourceSync.updateOne(leaseFilter, { $set: {
      nextRefreshAt: new Date(Date.now() + cacheMs), lastSuccessAt: observedAt, status: complete ? 'ok' : 'partial', listings: listings.length,
    }, $unset: { leaseId: '', leaseUntil: '' } });
    return { board: key, listings: listings.length, invalidListings, status: complete ? 'ok' : 'partial' };
  } catch (error) {
    console.error('Job source unavailable:', key, error.name);
    await SourceSync.updateOne(leaseFilter, { $set: { status: error.rateLimited ? 'rate-limited' : 'unavailable',
      nextRefreshAt: new Date(Date.now() + (error.delay ?? 300000)) }, $unset: { leaseId: '', leaseUntil: '' } });
    return { board: key, status: error.rateLimited ? 'rate-limited' : 'unavailable', listings: 0 };
  }
}

/** Three fetch slots per pass, fixed hosts, shared hourly caching, and isolated source failures. */
export async function discoverJobs(input, signal) {
  const sources = z.array(sourceSchema).min(1).max(20).parse(input.map(source => ({ provider: 'greenhouse', ...source })));
  const outcomes = new Array(sources.length);
  const groups = new Map();
  sources.forEach((source, position) => {
    if (!groups.has(source.provider)) groups.set(source.provider, []);
    groups.get(source.provider).push(position);
  });
  const queue = [];
  while (queue.length < sources.length) for (const group of groups.values()) if (group.length) queue.push(group.shift());
  let index = 0;
  await Promise.all(Array.from({ length: Math.min(3, sources.length) }, async () => {
    while (index < sources.length) {
      const current = queue[index++];
      if (signal.aborted) { outcomes[current] = { board: sourceKey(sources[current]), status: 'deferred', listings: 0 }; continue; }
      outcomes[current] = await syncSource(sources[current], signal);
    }
  }));
  if (!outcomes.some(source => ['ok', 'partial', 'cached', 'deferred'].includes(source.status))) throw new Error('All configured job sources are unavailable');
  return { listings: outcomes.reduce((sum, source) => sum + source.listings, 0), sources: outcomes };
}
