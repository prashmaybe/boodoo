import 'dotenv/config';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express, { Request, Response, NextFunction } from 'express';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';

const app = express();
app.set('trust proxy', 1);
const PORT = Number(process.env.PORT) || 4100;

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "'unsafe-inline'", 'https://cdn.jsdelivr.net'],
        styleSrc: [
          "'self'",
          "'unsafe-inline'",
          'https://cdn.jsdelivr.net',
          'https://fonts.googleapis.com',
        ],
        fontSrc: ["'self'", 'https://cdn.jsdelivr.net', 'https://fonts.gstatic.com', 'data:'],
        imgSrc: ["'self'", 'data:', 'https:'],
        connectSrc: ["'self'", process.env.BOODOO_API_URL || 'https://api.boodooframework.com'],
      },
    },
  })
);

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
    service: 'boodoo-registry-frontend',
    apiUrl: process.env.BOODOO_API_URL || 'https://api.boodooframework.com',
  });
});

const __dirname = path.dirname(fileURLToPath(import.meta.url));
app.use('/registry', express.static(path.resolve(__dirname, '../public')));
app.get('/', (_req: Request, res: Response) => res.redirect('/registry'));

app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error('[boodoo-registry] Unhandled error:', err.message);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`[boodoo-registry] Frontend listening on http://localhost:${PORT}/registry`);
});
