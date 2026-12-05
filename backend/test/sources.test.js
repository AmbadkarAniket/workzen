import assert from 'node:assert/strict';
import { test } from 'node:test';
import { randomUUID } from 'node:crypto';
import mongoose from 'mongoose';
import { readConfig } from '../src/config.js';
import { sourceKey, sourceUrl } from '../src/source-config.js';
import { normalizeSource } from '../src/job-normalizers.js';
import { descriptionText } from '../src/job-description.js';
import { discoverJobs, retryDelay } from '../src/source-discovery.js';
import { connectDatabase } from '../src/database.js';
import { Job, SourceSync } from '../src/models.js';
import { recentJobs, matchingJobs } from '../src/job-source.js';

test('source configuration allows only fixed providers and safe board slugs', () => {
  const config = readConfig({ GREENHOUSE_BOARDS: '[{"token":"example","company":"Example"}]', JOB_SOURCES: '[{"provider":"jobicy"},{"provider":"lever","token":"example","company":"Example","region":"eu"}]' });
  assert.equal(config.sources.length, 3);
  assert.equal(sourceKey(config.sources[2]), 'lever:eu:example');
  assert.equal(sourceUrl(config.sources[2]), 'https://api.eu.lever.co/v0/postings/example?mode=json');
  for (const source of [
    { provider: 'http', url: 'http://127.0.0.1' },
    { provider: 'lever', token: '../secret', company: 'Test' },
    { provider: 'jobicy', url: 'https://example.test' },
  ]) assert.throws(() => readConfig({ JOB_SOURCES: JSON.stringify([source]) }));
});

test('descriptions preserve paragraphs and lists, decode repeated entities and drop executable HTML', () => {
  const output = descriptionText('&amp;lt;h2&amp;gt;Role &amp;amp; team&amp;lt;/h2&amp;gt;&amp;lt;p&amp;gt;Build things.&amp;lt;/p&amp;gt;<ul><li>Python &amp; SQL</li><li>Remote&nbsp;work</li></ul><script>alert(1)</script><img src="https://example.test/tracker">');
  assert.match(output.description, /Role & team\n\nBuild things\./);
  assert.match(output.description, /Python & SQL\n/);
  assert.match(output.description, /Remote work/);
  assert.doesNotMatch(output.description, /amp;|nbsp;|alert\(1\)|<script|tracker/);
  assert.equal(output.descriptionTruncated, false);
  const long = descriptionText('word '.repeat(15000));
  assert.equal(long.description.length, 60000);
  assert.equal(long.descriptionTruncated, true);
});

test('Lever, Ashby and Jobicy normalize public evidence without fabricating salaries', () => {
  const leverJob = { id: 'same-id', text: 'Software Engineer', categories: { location: 'Remote', commitment: 'FullTime' }, hostedUrl: 'https://jobs.lever.co/example/same-id', description: '<p>Build tools</p>', lists: [{ text: 'Requirements', content: '<li>Python</li>' }], additional: '<p>Apply today</p>' };
  const l = normalizeSource([leverJob, leverJob, { ...leverJob, id: 'bad', hostedUrl: 'javascript:alert(1)' }], { provider: 'lever', token: 'example', company: 'Example' });
  assert.equal(l.listings.length, 1); assert.equal(l.invalidListings, 1);
  assert.match(l.listings[0].data.description, /Requirements/);
  assert.match(l.listings[0].data.description, /Apply today/);
  assert.equal(l.listings[0].data.employmentType, 'Full time');
  const ashbyJob = { id: 'same-id', title: 'Software Engineer', location: 'Remote', jobUrl: 'https://jobs.ashbyhq.com/example/same-id', descriptionHtml: '<p>Build tools</p>', isListed: true };
  const a = normalizeSource({ jobs: [ashbyJob, { ...ashbyJob, id: 'private', isListed: false }] }, { provider: 'ashby', token: 'example', company: 'Example' });
  assert.equal(a.listings.length, 1); assert.equal(a.invalidListings, 0);
  const j = normalizeSource({ jobs: [{ id: 1, jobTitle: 'Software Engineer', companyName: 'Example', jobGeo: 'Anywhere', url: 'https://jobicy.com/jobs/1-role', jobDescription: '<p>Build tools</p>', jobType: ['Full-Time'] }] }, { provider: 'jobicy' });
  assert.equal(j.listings[0].data.sourceLabel, 'Jobicy');
  for (const result of [l, a, j]) assert.equal(result.listings[0].data.salary, undefined);
});

test('rate-limit delays respect numeric and HTTP-date Retry-After values', () => {
  assert.equal(retryDelay('7200'), 7200000);
  assert.equal(retryDelay('Tue, 01 Dec 2026 12:00:00 GMT', Date.parse('2026-12-01T10:00:00Z')), 7200000);
  assert.equal(retryDelay('invalid'), 300000);
});

test('multi-source sync caches globally, isolates failures and never retires jobs from partial snapshots', { skip: !process.env.MONGODB_TEST_URI }, async t => {
  const uri = new URL(process.env.MONGODB_TEST_URI); uri.pathname = '/joblaunch_sources_' + randomUUID().replaceAll('-', '');
  await connectDatabase(uri.toString());
  t.after(async () => { await mongoose.connection.dropDatabase(); await mongoose.disconnect(); });
  const sources = [
    { provider: 'greenhouse', token: 'example', company: 'Example' },
    { provider: 'lever', token: 'example', company: 'Example' },
    { provider: 'ashby', token: 'example', company: 'Example' },
    { provider: 'jobicy' },
  ];
  const gh = { id: 1, title: 'Software Engineer', location: { name: 'Remote' }, absolute_url: 'https://example.test/1', content: '<p>Python</p>' };
  let ghJobs = [gh], cursor = false, calls = 0, limited = false;
  const mock = t.mock.method(globalThis, 'fetch', async (value, options) => {
    calls++; assert.equal(options.redirect, 'error'); assert.ok(!options.headers.authorization);
    const url = new URL(value);
    if (url.host === 'boards-api.greenhouse.io') return Response.json({ jobs: ghJobs });
    if (url.host === 'api.lever.co') return Response.json([], { status: 429, headers: { 'retry-after': '7200' } });
    if (url.host === 'api.ashbyhq.com') return Response.json({ jobs: [] });
    assert.equal(url.host, 'jobicy.com');
    if (limited) return Response.json({}, { status: 429, headers: { 'retry-after': '7200' } });
    if (url.pathname.endsWith('/status')) return Response.json({ jobs: [{ id: 2, status: 'active' }] });
    if (url.searchParams.has('cursor')) { cursor = true; return Response.json({ jobs: [], nextCursor: null, hasMore: false }); }
    return Response.json({ jobs: [{ id: 2, jobTitle: 'Designer', companyName: 'Different company', jobGeo: 'Anywhere', jobType: [], url: 'https://jobicy.com/jobs/2', jobDescription: '<p>Design</p>' }], nextCursor: 'opaque+cursor', hasMore: true });
  });
  const first = await discoverJobs(sources, AbortSignal.timeout(15000));
  assert.equal(first.sources.find(item => item.board === 'lever:example').status, 'rate-limited');
  assert.ok(cursor); assert.equal(await Job.countDocuments(), 2);
  const countBeforeCache = calls;
  const cached = await discoverJobs(sources, AbortSignal.timeout(3000));
  assert.equal(calls, countBeforeCache); assert.ok(cached.sources.some(source => source.status === 'cached'));
  assert.ok((await SourceSync.findOne({ source: 'lever:example' })).nextRefreshAt > new Date(Date.now() + 7100000));
  ghJobs = [{ id: 'invalid' }];
  await SourceSync.updateOne({ source: 'greenhouse:example' }, { $set: { nextRefreshAt: new Date(0) } });
  await discoverJobs([sources[0]], AbortSignal.timeout(3000));
  assert.equal(await Job.countDocuments(recentJobs('Software')), 1);
  // Concurrent manual runs have one winner at the unique source lease boundary.
  ghJobs = [gh]; calls = 0;
  await SourceSync.updateOne({ source: 'greenhouse:example' }, { $set: { nextRefreshAt: new Date(0) } });
  await Promise.all([discoverJobs([sources[0]], AbortSignal.timeout(3000)), discoverJobs([sources[0]], AbortSignal.timeout(3000))]);
  assert.equal(calls, 1); assert.equal(await Job.countDocuments({ source: 'greenhouse:example' }), 1);
  // Expired records remain inaccessible to matching, even with an equivalent role title.
  await Job.updateOne({ source: 'greenhouse:example' }, { $set: { expiresAt: new Date(0) } });
  assert.equal(await Job.countDocuments(matchingJobs('Software Developer')), 0);
  mock.mock.restore();
});
