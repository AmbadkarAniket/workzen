import mongoose from 'mongoose';
import './models.js';

/** Wait for uniqueness indexes before accepting credentials, quotas, or background jobs. */
export async function connectDatabase(uri) {
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
  await Promise.all(Object.values(mongoose.models).map(model => model.init()));
}
