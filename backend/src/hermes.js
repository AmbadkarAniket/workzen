import { createHash, timingSafeEqual } from 'node:crypto';
import { HttpError } from './http.js';
import { AgentTask, User } from './models.js';

const digest = value => createHash('sha256').update(value).digest();

/** Hermes can request one public refresh. It cannot choose a tool, owner, or input URL. */
export function hermesDiscovery(config, databaseReady) {
  return async (request, response) => {
    if (!config.hermesToken || !config.hermesOwnerId) {
      throw new HttpError(404, 'NOT_FOUND', 'Route unavailable');
    }
    const actual = digest(request.get('authorization') ?? '');
    const expected = digest('Bearer ' + config.hermesToken);
    if (!timingSafeEqual(actual, expected)) throw new HttpError(401, 'UNAUTHORIZED', 'Invalid integration token');
    if (!databaseReady() || !config.sources.length) throw new HttpError(503, 'NOT_READY', 'Job discovery unavailable');
    if (!await User.exists({ _id: config.hermesOwnerId })) {
      throw new HttpError(503, 'NOT_READY', 'Integration owner unavailable');
    }

    const interval = config.discoveryIntervalMinutes * 60_000;
    const scheduleKey = 'hermes:' + Math.floor(Date.now() / interval);
    try {
      await AgentTask.updateOne({ scheduleKey }, {
        $setOnInsert: { userId: config.hermesOwnerId, type: 'job-discovery', input: {} },
      }, { upsert: true });
    } catch (error) {
      if (error.code !== 11000) throw error;
    }
    // Keep private task IDs and application data out of the Hermes response.
    response.status(202).json({ status: 'accepted' });
  };
}

