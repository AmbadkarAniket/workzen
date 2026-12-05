import { z } from 'zod';

const token = z.string().regex(/^[a-zA-Z0-9_-]{1,100}$/);
const company = z.string().trim().min(1).max(200);
export const sourceSchema = z.discriminatedUnion('provider', [
  z.object({ provider: z.literal('greenhouse'), token, company }).strict(),
  z.object({ provider: z.literal('lever'), token, company, region: z.enum(['global', 'eu']).default('global') }).strict(),
  z.object({ provider: z.literal('ashby'), token, company }).strict(),
  z.object({ provider: z.literal('jobicy') }).strict(),
]);

export const sourceKey = source => source.provider === 'jobicy' ? 'jobicy' :
  `${source.provider ?? 'greenhouse'}:${source.region === 'eu' ? 'eu:' : ''}${source.token}`;

/** Only operator-selected slugs enter these fixed HTTPS endpoints; arbitrary URLs are rejected. */
export function sourceUrl(source) {
  switch (source.provider ?? 'greenhouse') {
    case 'greenhouse': return `https://boards-api.greenhouse.io/v1/boards/${source.token}/jobs?content=true`;
    case 'lever': return `https://${source.region === 'eu' ? 'api.eu.lever.co' : 'api.lever.co'}/v0/postings/${source.token}?mode=json`;
    case 'ashby': return `https://api.ashbyhq.com/posting-api/job-board/${source.token}`;
    case 'jobicy': return 'https://jobicy.com/api/jobs?count=100';
    default: throw new Error('Unsupported source');
  }
}
