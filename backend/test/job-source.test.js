import assert from 'node:assert/strict';
import { test } from 'node:test';
import { normalizeJobs, roleTitleFilter } from '../src/job-source.js';

test('role titles support word order and explicit equivalents while preserving literal input', () => {
  const matches = (role, title) => roleTitleFilter(role).every(item => new RegExp(item.title.$regex, 'i').test(title));
  assert.ok(matches('Software Developer', 'Senior Software Engineer, Platform'));
  assert.ok(matches('Software Engineer', 'Software Developer'));
  assert.ok(matches('frontend developer', 'Engineer, Front End'));
  assert.ok(matches('full-stack developer', 'Full Stack Software Engineer'));
  assert.ok(matches('AI Engineer', 'Software Engineer, AI'));
  assert.ok(!matches('AI Engineer', 'Software Engineer, Paid Services'));
  assert.ok(matches('C++ developer', 'C++ Software Engineer'));
  assert.ok(!matches('C++ developer', 'C Software Engineer'));
  assert.ok(!matches('Python developer', 'Data Analyst'));
  assert.ok(!matches('.*', 'Software Engineer'));
  assert.ok(!matches('constructor', 'Software Engineer'));
  assert.ok(matches('constructor', 'Constructor Specialist'));
});

test('job normalization drops invalid and duplicate listings and preserves source evidence', () => {
  const job = {
    id: 24, title: ' Python Developer ', location: { name: 'Remote' },
    absolute_url: 'https://example.test/jobs/24', content: '&lt;p&gt;Use Python.&lt;/p&gt;',
    metadata: [{ name: 'Employment Type', value: 'Full time' }],
  };
  const { listings, invalidListings } = normalizeJobs({
    jobs: [job, job, { ...job, id: 25, absolute_url: 'javascript:alert(1)' }, { id: 26 }],
  }, { company: 'Example', token: 'example' });
  assert.equal(invalidListings, 2);
  assert.deepEqual(listings, [{
    source: 'greenhouse:example', sourceId: '24',
    data: {
      title: 'Python Developer', company: 'Example', location: 'Remote',
      description: 'Use Python.', descriptionTruncated: false, sourceStatus: 'active', sourceLabel: 'Greenhouse', url: 'https://example.test/jobs/24', employmentType: 'Full time',
    },
  }]);
});
