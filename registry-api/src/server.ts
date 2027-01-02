import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import { authRouter } from './routes/auth';
import { creatorsRouter } from './routes/creators';
import { organisationsRouter } from './routes/organisations';
import { registryRouter } from './routes/registry';

const app = express();
app.set('trust proxy', 1);
const PORT = Number(process.env.PORT || 4000);

function buildMongoUri(): string {
  if (process.env.MONGODB_URI) {
    return process.env.MONGODB_URI;
  }
  const host = process.env.MONGO_HOST || '127.0.0.1';
  const port = process.env.MONGO_PORT || '27017';
  const dbName = process.env.MONGO_DBNAME || 'boodoo_registry';
  const user = process.env.MONGO_USER;
  const password = process.env.MONGO_PASSWORD;
  const authMechanism = process.env.MONGO_AUTH_MECHANISM;

  const credentials = user
    ? `${encodeURIComponent(user)}:${encodeURIComponent(password || '')}@`
    : '';
  const query =
    authMechanism && authMechanism !== 'DEFAULT'
      ? `?authMechanism=${encodeURIComponent(authMechanism)}`
      : '';

  return `mongodb://${credentials}${host}:${port}/${dbName}${query}`;
}

const MONGODB_URI = buildMongoUri();
const DEFAULT_CORS_ORIGINS = ['https://boodooframework.com', 'http://localhost:4100'];
const CORS_ORIGINS = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(',')
      .map((s) => s.trim())
      .filter(Boolean)
  : DEFAULT_CORS_ORIGINS;

app.use(cors({ origin: CORS_ORIGINS }));
app.use(express.json({ limit: '5mb' }));

app.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'boodoo-registry-api',
    dbState: mongoose.connection.readyState,
  });
});

app.use('/api/auth', authRouter);
app.use('/api/creators', creatorsRouter);
app.use('/api/organisations', organisationsRouter);
app.use('/api/registry', registryRouter);

app.use((_req, res) => {
  res.status(404).json({ error: 'Not found' });
});

app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

async function start() {
  await mongoose.connect(MONGODB_URI);
  console.log('Connected to MongoDB');
  app.listen(PORT, () => {
    console.log(`Boodoo Registry API running on http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  console.error('Failed to start registry API:', err);
  process.exit(1);
});
