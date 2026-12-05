import express from 'express';
import helmet from 'helmet';
import { authenticate, authRouter } from './auth.js';
import { errorResponse, HttpError } from './http.js';
import { resourcesRouter } from './resources.js';
import { hermesDiscovery } from './hermes.js';

export function createApp(databaseReady, config) {
  const app = express();
  app.disable('x-powered-by');
  app.use(helmet());

  app.get('/api/v1/health', (_request, response) => {
    response.json({ status: 'ok', service: 'api' });
  });

  // Keep liveness independent of MongoDB so startup problems remain diagnosable.
  app.get('/api/v1/ready', (_request, response) => {
    const ready = databaseReady();
    response.status(ready ? 200 : 503).json({ status: ready ? 'ready' : 'unavailable' });
  });

  if (config) {
    app.post('/internal/hermes/discovery', hermesDiscovery(config, databaseReady));
    const api = express.Router();
    api.use((_request, response, next) => {
      response.set('Cache-Control', 'no-store');
      if (!databaseReady() || !config.jwtSecret) {
        return next(new HttpError(503, 'NOT_READY', 'Application services are unavailable'));
      }
      next();
    });
    api.use(express.json({ limit: '24kb' }));
    api.use('/auth', authRouter(config.jwtSecret));
    api.use(authenticate(config.jwtSecret), resourcesRouter(config));
    app.use('/api/v1', api);
  }

  app.use((_request, response) => {
    response.status(404).json({ error: { code: 'NOT_FOUND', message: 'Route unavailable' } });
  });
  app.use(errorResponse);
  return app;
}
