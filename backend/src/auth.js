import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { Router } from 'express';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { HttpError, validate } from './http.js';
import { Session, User } from './models.js';

const deriveKey = promisify(scrypt);
const refreshLifetime = 7 * 24 * 60 * 60 * 1000;
const credentials = z.object({
  email: z.email().max(254).transform(value => value.toLowerCase()),
  password: z.string().min(12).max(128),
}).strict();
const refreshInput = z.object({ refreshToken: z.string().regex(/^[a-f0-9]{64}$/) }).strict();
const digest = token => createHash('sha256').update(token).digest('hex');
const unauthorized = () => new HttpError(401, 'UNAUTHORIZED', 'Invalid credentials or expired session');
const tokenOptions = { algorithm: 'HS256', issuer: 'joblaunch-api', audience: 'joblaunch-client' };

async function hashPassword(password, salt = randomBytes(16).toString('hex')) {
  const key = await deriveKey(password, salt, 64);
  return salt + ':' + key.toString('hex');
}

function tokenResponse(secret, session, refreshToken) {
  const accessToken = jwt.sign({ sid: String(session._id) }, secret, {
    ...tokenOptions, subject: String(session.userId), expiresIn: '15m',
  });
  return { accessToken, refreshToken, expiresIn: 900 };
}

async function issueSession(secret, userId) {
  const refreshToken = randomBytes(32).toString('hex');
  const session = await Session.create({
    userId, digest: digest(refreshToken), expiresAt: new Date(Date.now() + refreshLifetime),
  });
  return tokenResponse(secret, session, refreshToken);
}

/** Limit expensive unauthenticated password operations in this single API process. */
function limitAuthRequests() {
  const counts = new Map();
  let windowEnd = 0;
  return (request, _response, next) => {
    if (Date.now() >= windowEnd) {
      counts.clear();
      windowEnd = Date.now() + 60_000;
    }
    const count = counts.get(request.ip) ?? 0;
    if (count >= 15 || (!count && counts.size >= 10_000)) {
      return next(new HttpError(429, 'RATE_LIMIT', 'Try again in a minute'));
    }
    counts.set(request.ip, count + 1);
    next();
  };
}

export function authRouter(secret) {
  const router = Router();
  router.use(limitAuthRequests());
  router.post('/register', async (request, response) => {
    const registration = credentials.extend({ displayName: z.string().trim().min(2).max(100).optional() });
    const { email, password, displayName } = validate(registration, request.body);
    const user = await User.create({ email, displayName, passwordHash: await hashPassword(password) });
    response.status(201).json(await issueSession(secret, user._id));
  });
  router.post('/login', async (request, response) => {
    const { email, password } = validate(credentials, request.body);
    const user = await User.findOne({ email }).select('+passwordHash');
    const stored = user?.passwordHash ?? '0'.repeat(32) + ':' + '0'.repeat(128);
    const candidate = await hashPassword(password, stored.split(':')[0]);
    if (!timingSafeEqual(Buffer.from(candidate), Buffer.from(stored)) || !user) throw unauthorized();
    response.json(await issueSession(secret, user._id));
  });
  router.post('/refresh', async (request, response) => {
    const { refreshToken } = validate(refreshInput, request.body);
    const replacement = randomBytes(32).toString('hex');
    // The old digest is part of the update filter so concurrent refreshes cannot both succeed.
    const session = await Session.findOneAndUpdate(
      { digest: digest(refreshToken), expiresAt: { $gt: new Date() } },
      { $set: { digest: digest(replacement) } },
      { returnDocument: 'after' },
    );
    if (!session) throw unauthorized();
    response.json(tokenResponse(secret, session, replacement));
  });
  return router;
}

export function authenticate(secret) {
  return async (request, _response, next) => {
    let claims;
    try {
      const header = request.get('authorization');
      if (!header?.startsWith('Bearer ')) throw unauthorized();
      claims = jwt.verify(header.slice(7), secret, {
        algorithms: [tokenOptions.algorithm], issuer: tokenOptions.issuer, audience: tokenOptions.audience,
      });
    } catch {
      throw unauthorized();
    }
    const session = await Session.exists({ _id: claims.sid, userId: claims.sub, expiresAt: { $gt: new Date() } });
    if (!session) throw unauthorized();
    request.userId = claims.sub;
    request.sessionId = claims.sid;
    next();
  };
}
