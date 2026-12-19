import mongoose from 'mongoose';
import { createApp } from './app.js';
import { createMongoRepository } from './task-model.js';

const port = Number(process.env.PORT ?? 3000);
let databaseState = process.env.MONGO_URI ? 'connecting' : 'not-configured';
let repository;
if (process.env.MONGO_URI) {
  try {
    await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 8000 });
    databaseState = 'connected';
    repository = createMongoRepository();
  } catch (error) {
    databaseState = 'unavailable';
    console.error(`MongoDB connection failed: ${error.message}`);
  }
}

const app = createApp({ repository, getDbState: () => databaseState, serveClient: true });
const server = app.listen(port, '0.0.0.0', () => console.log(`Sprintly listening on ${port}; database: ${databaseState}`));

async function shutdown() {
  server.close();
  if (mongoose.connection.readyState) await mongoose.disconnect();
  process.exit(0);
}
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
