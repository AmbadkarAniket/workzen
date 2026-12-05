import { z } from 'zod';
import { descriptionText } from './job-description.js';
import { sourceKey } from './source-config.js';

const httpsUrl = z.url({ protocol: /^https$/ }).max(2048).refine(value => {
  const url = new URL(value);
  return !url.username && !url.password;
});
const text = z.string().trim().min(1).max(300);
const content = z.string().max(200000).nullish();
const greenhouse = z.object({
  id: z.number().int().positive(), title: text,
  location: z.object({ name: z.string().max(500) }), absolute_url: httpsUrl, content,
  metadata: z.array(z.object({ name: z.string(), value: z.unknown() })).max(100).nullish(),
});
const lever = z.object({
  id: z.string().min(1).max(200), text, hostedUrl: httpsUrl, description: content,
  descriptionPlain: content, additional: content,
  categories: z.object({ location: z.string().max(500).optional(), commitment: z.string().max(100).optional() }),
  lists: z.array(z.object({ text: z.string().max(500), content: z.string().max(100000) })).max(100).default([]),
});
const ashby = z.object({
  id: z.string().min(1).max(200).optional(), title: text, jobUrl: httpsUrl,
  location: z.string().max(500), descriptionHtml: content, descriptionPlain: content,
  employmentType: z.string().max(100).optional(), isListed: z.boolean(),
});
const jobicy = z.object({
  id: z.number().int().positive(), jobTitle: text, companyName: z.string().trim().min(1).max(200),
  url: httpsUrl.refine(value => new URL(value).hostname === 'jobicy.com'),
  jobGeo: z.string().max(500), jobDescription: content,
  jobType: z.array(z.string().max(100)).max(10).default([]),
  expiryDate: z.iso.datetime({ offset: true }).nullish(),
});
const schemas = { greenhouse, lever, ashby, jobicy };
const labels = { greenhouse: 'Greenhouse', lever: 'Lever', ashby: 'Ashby', jobicy: 'Jobicy' };
const employment = value => ({ FullTime: 'Full time', PartTime: 'Part time', Intern: 'Internship', Internship: 'Internship' })[value] ?? value ?? '';

/** Validate each public listing independently; rejected entries cannot retire existing jobs. */
export function normalizeSource(input, source) {
  const provider = source.provider ?? 'greenhouse';
  const raw = provider === 'lever' ? z.array(z.unknown()).max(5000).parse(input) :
    z.object({ jobs: z.array(z.unknown()).max(5000) }).parse(input).jobs;
  const listings = new Map();
  let invalidListings = 0;
  for (const entry of raw) {
    const parsed = schemas[provider].safeParse(entry);
    if (!parsed.success) { invalidListings++; continue; }
    const job = parsed.data;
    if (provider === 'ashby' && !job.isListed) continue;
    let sourceId, title, company = source.company, location, url, html, employmentType = '', expiresAt;
    if (provider === 'greenhouse') {
      sourceId = String(job.id); title = job.title; location = job.location.name; url = job.absolute_url; html = job.content;
      const value = job.metadata?.find(field => field.name.toLowerCase() === 'employment type')?.value;
      if (typeof value === 'string') employmentType = value.trim().slice(0, 100);
    } else if (provider === 'lever') {
      sourceId = job.id; title = job.text; location = job.categories.location ?? ''; url = job.hostedUrl;
      // Prefer HTML only as input to the text converter. Preserve list sections and closing copy.
      html = [job.description ?? job.descriptionPlain, ...job.lists.map(list => `<h3>${list.text}</h3>${list.content}`), job.additional].filter(Boolean).join('\n\n');
      employmentType = employment(job.categories.commitment);
    } else if (provider === 'ashby') {
      sourceId = job.id ?? new URL(job.jobUrl).pathname.split('/').filter(Boolean).at(-1);
      title = job.title; location = job.location; url = job.jobUrl; html = job.descriptionHtml ?? job.descriptionPlain;
      employmentType = employment(job.employmentType);
    } else {
      sourceId = String(job.id); title = job.jobTitle; company = job.companyName; location = job.jobGeo; url = job.url;
      html = job.jobDescription; employmentType = job.jobType.join(', '); expiresAt = job.expiryDate ? new Date(job.expiryDate) : undefined;
    }
    if (!sourceId) { invalidListings++; continue; }
    listings.set(sourceId, {
      source: sourceKey(source), sourceId,
      data: { title, company, location: location.trim(), url, employmentType, sourceLabel: labels[provider],
        sourceStatus: 'active',
        ...descriptionText(html ?? ''), ...(expiresAt && { expiresAt }) },
    });
  }
  return { listings: [...listings.values()], invalidListings };
}
