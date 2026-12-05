import { AgentTask, User } from './models.js';

/** One notification run per opted-in account and interval, even when a scheduler retries. */
export async function enqueueScheduledNotifications(intervalMinutes, signal) {
  const window = Math.floor(Date.now() / (intervalMinutes * 60_000));
  const users = User.find({ 'profile.autoNotify': true }).select('_id').lean().cursor();
  try {
    for await (const user of users) {
      signal.throwIfAborted();
      const scheduleKey = 'notification:' + window + ':' + user._id;
      try {
        await AgentTask.updateOne({ scheduleKey }, {
          $setOnInsert: { userId: user._id, type: 'job-notification', input: {} },
        }, { upsert: true });
      } catch (error) {
        if (error.code !== 11000) throw error;
      }
    }
  } finally {
    await users.close();
  }
}
