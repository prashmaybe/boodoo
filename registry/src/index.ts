import 'dotenv/config';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import mongoose from 'mongoose';
import authRoutes from './routes/auth.js';
import componentRoutes from './routes/components.js';

const app = express();
const PORT = Number(process.env.PORT) || 4100;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/boodoo-registry';

app.use(helmet());
app.use(cors({ origin: process.env.CORS_ORIGIN || '*' }));
app.use(express.json({ limit: '256kb' }));

app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 300,
    standardHeaders: true,
    legacyHeaders: false,
  })
);

app.get('/health', (_req: Request, res: Response) => {
  res.json({
    status: 'ok',
    service: 'boodoo-registry',
    dbState: mongoose.connection.readyState,
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/components', componentRoutes);
app.use('/registry/api/auth', authRoutes);
app.use('/registry/api/components', componentRoutes);

const __dirname = path.dirname(fileURLToPath(import.meta.url));
app.use('/registry', express.static(path.resolve(__dirname, '../public')));
app.get('/', (_req: Request, res: Response) => res.redirect('/registry'));

app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error('[boodoo-registry] Unhandled error:', err.message);
  res.status(500).json({ error: 'Internal server error' });
});

async function start(): Promise<void> {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('[boodoo-registry] Connected to MongoDB');
    app.listen(PORT, () => {
      console.log(`[boodoo-registry] API listening on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('[boodoo-registry] Failed to start:', err);
    process.exit(1);
  }
}

start();
