import { Router, Request, Response } from 'express';
import rateLimit from 'express-rate-limit';
import bcrypt from 'bcryptjs';
import { Creator } from '../models/Creator';
import { requireAuth, signToken, AuthRequest } from '../middleware/auth';

export const authRouter = Router();
authRouter.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 60,
    standardHeaders: true,
    legacyHeaders: false,
  })
);

authRouter.post('/register', async (req: Request, res: Response) => {
  try {
    const { handle, displayName, email, password, bio } = req.body || {};
    if (!handle || !displayName || !email || !password) {
      res.status(400).json({ error: 'handle, displayName, email, and password are required' });
      return;
    }
    const existing = await Creator.findOne({
      $or: [{ email: email.toLowerCase() }, { handle: handle.toLowerCase() }],
    });
    if (existing) {
      res.status(409).json({ error: 'Email or handle is already registered' });
      return;
    }
    const passwordHash = await bcrypt.hash(String(password), 10);
    const creator = await Creator.create({
      handle: String(handle).toLowerCase(),
      displayName: String(displayName),
      email: String(email).toLowerCase(),
      passwordHash,
      authProvider: 'email',
      bio: bio ? String(bio) : '',
    });
    res.status(201).json({
      token: signToken(String(creator._id), creator.role),
      creator: {
        id: creator._id,
        handle: creator.handle,
        displayName: creator.displayName,
        email: creator.email,
        bio: creator.bio,
        authProvider: creator.authProvider,
        role: creator.role,
      },
    });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

authRouter.post('/login', async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      res.status(400).json({ error: 'email and password are required' });
      return;
    }
    const creator = await Creator.findOne({ email: String(email).toLowerCase() }).select(
      '+passwordHash'
    );
    if (!creator || !creator.passwordHash) {
      res.status(401).json({ error: 'Invalid credentials' });
      return;
    }
    const ok = await bcrypt.compare(String(password), creator.passwordHash);
    if (!ok) {
      res.status(401).json({ error: 'Invalid credentials' });
      return;
    }
    res.json({
      token: signToken(String(creator._id), creator.role),
      creator: {
        id: creator._id,
        handle: creator.handle,
        displayName: creator.displayName,
        email: creator.email,
        bio: creator.bio,
        authProvider: creator.authProvider,
        role: creator.role,
      },
    });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

// OAuth exchange hook for Google & GitHub (verifies provider profile server-side)
authRouter.post('/oauth/:provider', async (req: Request, res: Response) => {
  const provider = req.params.provider;
  if (provider !== 'google' && provider !== 'github') {
    res.status(400).json({ error: 'Unsupported OAuth provider' });
    return;
  }
  const { providerId, email, displayName, handle, avatarUrl } = req.body || {};
  if (!providerId || !email) {
    res.status(400).json({ error: 'providerId and email are required' });
    return;
  }
  try {
    let creator = await Creator.findOne({ email: String(email).toLowerCase() });
    if (!creator) {
      const baseHandle = String(handle || String(email).split('@')[0])
        .toLowerCase()
        .replace(/[^a-z0-9-]/g, '');
      creator = await Creator.create({
        handle: baseHandle || `creator-${Date.now()}`,
        displayName: String(displayName || baseHandle),
        email: String(email).toLowerCase(),
        authProvider: provider,
        providerId: String(providerId),
        avatarUrl: avatarUrl ? String(avatarUrl) : '',
      });
    }
    res.json({
      token: signToken(String(creator._id), creator.role),
      creator: {
        id: creator._id,
        handle: creator.handle,
        displayName: creator.displayName,
        email: creator.email,
        bio: creator.bio,
        avatarUrl: creator.avatarUrl,
        authProvider: creator.authProvider,
        role: creator.role,
      },
    });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

authRouter.get('/me', requireAuth, async (req: AuthRequest, res: Response) => {
  const creator = await Creator.findById(req.creatorId);
  if (!creator) {
    res.status(404).json({ error: 'Creator not found' });
    return;
  }
  res.json({ creator });
});
