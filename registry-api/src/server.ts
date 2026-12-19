import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import { authRouter } from './routes/auth';
import { creatorsRouter } from './routes/creators';
import { registryRouter } from './routes/registry';

const app = express();
const PORT = Number(process.env.PORT || 4000);
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/boodoo_registry';
const DEFAULT_CORS_ORIGINS = ['https://boodooframework.com', 'http://localhost:4100'];
const CORS_ORIGINS = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(',')
      .map((s) => s.trim())
      .filter(Boolean)
  : DEFAULT_CORS_ORIGINS;

app.use(cors({ origin: CORS_ORIGINS }));
app.use(express.json({ limit: '5mb' }));

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'boodoo-registry-api' });
});

app.use('/api/auth', authRouter);
app.use('/api/creators', creatorsRouter);
app.use('/api/registry', registryRouter);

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
