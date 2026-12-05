import { resolve } from 'node:path';
import { z } from 'zod';
import { sourceSchema, sourceKey } from './source-config.js';

const schema = z.object({
  API_PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  MONGODB_URI: z.string().regex(/^mongodb(\+srv)?:\/\//).or(z.literal('')).default(''),
  JWT_SECRET: z.string().min(32).or(z.literal('')).default(''),
  AI_SERVICE_TOKEN: z.string().min(32).or(z.literal('')).default(''),
  AI_SERVICE_URL: z.url({ protocol: /^https?$/ }).default('http://127.0.0.1:8000'),
  RESUME_DIRECTORY: z.string().min(1).default('private-resumes'),
  OPERATOR_USER_IDS: z.string().default(''),
  HERMES_DISCOVERY_TOKEN: z.string().min(32).or(z.literal('')).default(''),
  HERMES_DISCOVERY_OWNER_ID: z.string().regex(/^[a-f0-9]{24}$/i).or(z.literal('')).default(''),
  GREENHOUSE_BOARDS: z.string().default('[]'),
  JOB_SOURCES: z.string().default('[]'),
  DAILY_TASK_LIMIT: z.coerce.number().int().min(1).max(100).default(20),
  REDIS_URL: z.url({ protocol: /^rediss?$/ }).or(z.literal('')).default(''),
  DISCOVERY_INTERVAL_MINUTES: z.coerce.number().int().min(30).max(1440).default(120),
});

export function readConfig(env = process.env) {
  const data = schema.parse(env);
  const boards = z.array(z.object({
    token: z.string().regex(/^[a-zA-Z0-9_-]{1,100}$/),
    company: z.string().trim().min(1).max(200),
  }).strict()).max(5).parse(JSON.parse(data.GREENHOUSE_BOARDS));
  const additions = z.array(sourceSchema).max(20).parse(JSON.parse(data.JOB_SOURCES));
  const sources = [...new Map([...boards.map(board => ({ provider: 'greenhouse', ...board })), ...additions]
    .map(source => [sourceKey(source), source])).values()];
  if (sources.length > 20) throw new Error('Configure at most 20 job sources');
  return {
    port: data.API_PORT,
    mongoUri: data.MONGODB_URI,
    jwtSecret: data.JWT_SECRET,
    aiToken: data.AI_SERVICE_TOKEN,
    aiUrl: data.AI_SERVICE_URL,
    resumeDirectory: resolve(data.RESUME_DIRECTORY),
    operatorUserIds: z.array(z.string().regex(/^[a-f0-9]{24}$/)).parse(
      data.OPERATOR_USER_IDS.split(',').map(value => value.trim().toLowerCase()).filter(Boolean),
    ),
    hermesToken: data.HERMES_DISCOVERY_TOKEN,
    hermesOwnerId: data.HERMES_DISCOVERY_OWNER_ID,
    dailyTaskLimit: data.DAILY_TASK_LIMIT,
    redisUrl: data.REDIS_URL,
    discoveryIntervalMinutes: data.DISCOVERY_INTERVAL_MINUTES,
    boards,
    sources,
  };
}
