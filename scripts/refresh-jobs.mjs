import mongoose from 'mongoose';
import { readConfig } from '../backend/src/config.js';
import { connectDatabase } from '../backend/src/database.js';
import { discoverJobs } from '../backend/src/source-discovery.js';
import { Job } from '../backend/src/models.js';
import { recentJobs } from '../backend/src/job-source.js';

// Operator CLI: reads only configured public feeds and never submits applications.
try {
  const config = readConfig();
  if (!config.mongoUri || !config.sources.length) throw new Error('Missing database or source configuration');
  await connectDatabase(config.mongoUri);
  const result = await discoverJobs(config.sources, AbortSignal.timeout(90000));
  const catalog = await Job.aggregate([
    { $match: recentJobs() }, { $group: { _id: '$source', listings: { $sum: 1 } } }, { $sort: { _id: 1 } },
  ]);
  console.log(JSON.stringify({ result, catalog, total: catalog.reduce((sum, source) => sum + source.listings, 0) }, null, 2));
} catch (error) {
  console.error('Job refresh failed:', error.name);
  process.exitCode = 1;
} finally { await mongoose.disconnect(); }
