import mongoose from 'mongoose';
import { createApp } from './app.js';
import { readConfig } from './config.js';
import { connectDatabase } from './database.js';

let config;
try {
  config = readConfig();
} catch {
  console.error('Invalid configuration. Check backend/.env against backend/.env.example.');
  process.exit(1);
}

let initialized = false;
const app = createApp(() => initialized && mongoose.connection.readyState === 1, config);
const server = app.listen(config.port, '127.0.0.1', () => {
  console.log('API listening on http://127.0.0.1:' + config.port);
});

if (config.mongoUri) {
  connectDatabase(config.mongoUri)
    .then(() => { initialized = true; })
    .catch(() => console.error('MongoDB startup failed. Check configuration and restart the API.'));
}

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.once(signal, () => {
    server.close(async () => {
      try {
        await mongoose.disconnect();
      } catch {
        console.error('MongoDB shutdown failed.');
        process.exitCode = 1;
      }
    });
  });
}
