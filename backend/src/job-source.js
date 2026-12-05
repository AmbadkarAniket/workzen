import { normalizeSource } from './job-normalizers.js';
export { discoverJobs } from './source-discovery.js';

const escapeRegex = value => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Match role words in any order and expand only explicit, deterministic title equivalents. */
export function roleTitleFilter(value) {
  const normalized = value.trim()
    .replace(/\bfront[\s-]*end\b/gi, 'frontend')
    .replace(/\bback[\s-]*end\b/gi, 'backend')
    .replace(/\bfull[\s-]*stack\b/gi, 'fullstack');
  const equivalents = {
    developer: '(?:developer|engineer)', engineer: '(?:developer|engineer)',
    frontend: 'front[\\s-]*end', backend: 'back[\\s-]*end', fullstack: 'full[\\s-]*stack',
  };
  return [...new Set(normalized.split(/\s+/).filter(Boolean))].map(term => {
    const pattern = Object.hasOwn(equivalents, term.toLowerCase()) ? equivalents[term.toLowerCase()] : escapeRegex(term);
    // Bound role words so AI cannot match unrelated words such as paid or maintenance.
    return { title: { $regex: '(?<!\\w)(?:' + pattern + ')(?!\\w)', $options: 'i' } };
  });
}

export function matchingJobs(targetRole) {
  const filter = recentJobs();
  if (targetRole?.trim()) filter.$and.push(...roleTitleFilter(targetRole));
  return filter;
}

export function recentJobs(title, { company, location } = {}) {
  const filter = {
    lastSeenAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
    $or: [{ closedAt: null }, { $expr: { $gt: ['$lastSeenAt', '$closedAt'] } }],
    $and: [{ $or: [{ expiresAt: null }, { expiresAt: { $gt: new Date() } }] }],
    sourceStatus: { $ne: 'unknown' },
  };
  // Treat user-entered text as a literal substring in each searchable field.
  for (const [field, value] of Object.entries({ title, company, location })) {
    if (value) filter[field] = { $regex: value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
  }
  return filter;
}

export function normalizeJobs(input, board) {
  return normalizeSource(input, { provider: 'greenhouse', ...board });
}

