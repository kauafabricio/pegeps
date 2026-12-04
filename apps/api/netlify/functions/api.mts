import mongoose from 'mongoose';
import serverless from 'serverless-http';
import { createApp } from '../../dist/app.js';
import { connectDatabase } from '../../dist/config/db.js';

type ServerlessHandler = ReturnType<typeof serverless>;

let connectionPromise: Promise<void> | null = null;
let cachedHandler: ServerlessHandler | null = null;

async function ensureDatabaseConnected(): Promise<void> {
  if (mongoose.connection.readyState === 1) {
    return;
  }
  if (!connectionPromise) {
    connectionPromise = connectDatabase().catch((err) => {
      connectionPromise = null;
      throw err;
    });
  }
  await connectionPromise;
}

function getHandler(): ServerlessHandler {
  if (!cachedHandler) {
    const app = createApp();
    cachedHandler = serverless(app, {
      binary: ['image/*', 'application/octet-stream'],
    });
  }
  return cachedHandler;
}

type ServerlessEvent = Parameters<ServerlessHandler>[0];
type ServerlessContext = Parameters<ServerlessHandler>[1];

export const handler = async (event: ServerlessEvent, context: ServerlessContext) => {
  if (context && typeof context === 'object' && 'callbackWaitsForEmptyEventLoop' in context) {
    context.callbackWaitsForEmptyEventLoop = false;
  }
  await ensureDatabaseConnected();
  return getHandler()(event, context);
};
