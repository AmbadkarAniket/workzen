import mongoose from 'mongoose';

const { Schema } = mongoose;
const owner = { type: Schema.Types.ObjectId, required: true, index: true };
const model = (name, fields, indexes = []) => {
  const schema = new Schema(fields, { timestamps: true, bufferCommands: false });
  for (const [keys, options] of indexes) schema.index(keys, options);
  return mongoose.model(name, schema);
};

export const User = model('User', {
  email: { type: String, required: true, unique: true },
  displayName: String,
  passwordHash: { type: String, required: true, select: false },
  profile: {
    skills: [String],
    yearsExperience: Number,
    locations: [String],
    employmentTypes: [String],
    autoNotify: { type: Boolean, default: false },
  },
});

export const Session = model('Session', {
  userId: owner,
  digest: { type: String, required: true, unique: true },
  expiresAt: { type: Date, required: true },
}, [[{ expiresAt: 1 }, { expireAfterSeconds: 0 }]]);

export const Job = model('Job', {
  source: { type: String, required: true },
  sourceId: { type: String, required: true },
  title: String,
  company: String,
  location: String,
  description: String,
  url: String,
  salary: String,
  employmentType: String,
  sourceLabel: String,
  sourceStatus: String,
  descriptionTruncated: Boolean,
  expiresAt: Date,
  statusCheckedAt: Date,
  discoveredAt: Date,
  lastSeenAt: Date,
  closedAt: Date,
}, [[{ source: 1, sourceId: 1 }, { unique: true }], [{ lastSeenAt: -1, _id: -1 }, {}],
  [{ source: 1, lastSeenAt: -1, _id: -1 }, {}], [{ source: 1, statusCheckedAt: 1, _id: 1 }, {}]]);

// Shared public-source state prevents overlapping workers or manual triggers from repolling feeds.
export const SourceSync = model('SourceSync', {
  source: { type: String, required: true, unique: true },
  leaseId: String,
  leaseUntil: Date,
  nextRefreshAt: Date,
  lastSuccessAt: Date,
  status: String,
  listings: Number,
});

export const Application = model('Application', {
  userId: owner,
  jobId: { type: Schema.Types.ObjectId, required: true },
  status: { type: String, required: true },
  notes: String,
}, [[{ userId: 1, jobId: 1 }, { unique: true }]]);

export const Resume = model('Resume', {
  userId: owner,
  name: { type: String, required: true },
  bytes: { type: Number, required: true },
});

export const AgentTask = model('AgentTask', {
  userId: owner,
  type: String,
  input: Schema.Types.Mixed,
  result: Schema.Types.Mixed,
  status: { type: String, default: 'queued' },
  attempts: { type: Number, default: 0 },
  leaseUntil: Date,
  leaseId: String,
  scheduleKey: { type: String, unique: true, sparse: true, select: false },
  finishedAt: Date,
  error: String,
}, [[{ status: 1, leaseUntil: 1, createdAt: 1 }, {}], [{ userId: 1, _id: -1 }, {}]]);

export const Notification = model('Notification', {
  userId: owner,
  jobId: { type: Schema.Types.ObjectId, required: true },
  message: String,
  read: { type: Boolean, default: false },
}, [[{ userId: 1, jobId: 1 }, { unique: true }]]);

export const UsageRecord = model('UsageRecord', {
  userId: owner,
  date: String,
  count: { type: Number, default: 0 },
  expiresAt: Date,
}, [[{ userId: 1, date: 1 }, { unique: true }], [{ expiresAt: 1 }, { expireAfterSeconds: 0 }]]);
