import { Router, Request, Response } from 'express';
import rateLimit from 'express-rate-limit';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { User } from '../models/User.js';
import { requireAuth, AuthenticatedRequest } from '../middleware/auth.js';

const router = Router();
router.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 60,
    standardHeaders: true,
    legacyHeaders: false,
  })
);

const registerSchema = z.object({
  username: z
    .string()
    .min(3)
    .max(32)
    .regex(
      /^[a-z0-9_-]+$/i,
      'Username can only contain letters, numbers, hyphens, and underscores'
    ),
  email: z.string().email(),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  githubHandle: z.string().min(1),
});

const loginSchema = z.object({
  username: z.string().min(1),
  password: z.string().min(1),
});

function signToken(userId: string, username: string): string {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET environment variable is required.');
  }
  const expiresIn = (process.env.JWT_EXPIRES_IN || '30d') as jwt.SignOptions['expiresIn'];
  return jwt.sign({ userId, username }, secret, { expiresIn });
}

router.post('/register', async (req: Request, res: Response): Promise<void> => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Validation failed', details: parsed.error.flatten() });
    return;
  }

  const { username, email, password, githubHandle } = parsed.data;
  const normalizedUsername = username.toLowerCase();
  const normalizedEmail = email.toLowerCase();

  const existing = await User.findOne({
    $or: [{ username: normalizedUsername }, { email: normalizedEmail }],
  });
  if (existing) {
    res.status(409).json({ error: 'Username or email already registered.' });
    return;
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({
    username: normalizedUsername,
    email: normalizedEmail,
    passwordHash,
    githubHandle,
  });

  const token = signToken(String(user._id), user.username);
  res.status(201).json({
    message: 'Account created successfully.',
    token,
    user: {
      username: user.username,
      email: user.email,
      githubHandle: user.githubHandle,
    },
  });
});

router.post('/login', async (req: Request, res: Response): Promise<void> => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Username and password are required.' });
    return;
  }

  const { username, password } = parsed.data;
  const user = await User.findOne({
    $or: [{ username: username.toLowerCase() }, { email: username.toLowerCase() }],
  });

  if (!user || !user.passwordHash || !(await bcrypt.compare(password, user.passwordHash))) {
    res.status(401).json({ error: 'Invalid username or password.' });
    return;
  }

  const token = signToken(String(user._id), user.username);
  res.json({
    message: 'Logged in successfully.',
    token,
    user: {
      username: user.username,
      email: user.email,
      githubHandle: user.githubHandle,
    },
  });
});

router.get('/github', (_req: Request, res: Response): void => {
  const clientId = process.env.GITHUB_CLIENT_ID;
  const callbackBase = process.env.OAUTH_CALLBACK_BASE;
  if (!clientId || !callbackBase) {
    res.status(501).json({ error: 'GitHub OAuth is not configured on this server.' });
    return;
  }
  const redirectUri = `${callbackBase}/api/auth/github/callback`;
  const url = `https://github.com/login/oauth/authorize?client_id=${encodeURIComponent(clientId)}&redirect_uri=${encodeURIComponent(redirectUri)}&scope=read:user%20user:email`;
  res.redirect(url);
});

router.get('/github/callback', async (req: Request, res: Response): Promise<void> => {
  const code = String(req.query.code || '');
  const clientId = process.env.GITHUB_CLIENT_ID;
  const clientSecret = process.env.GITHUB_CLIENT_SECRET;
  if (!code || !clientId || !clientSecret) {
    res.status(400).json({ error: 'Missing GitHub OAuth code or server configuration.' });
    return;
  }

  const tokenRes = await fetch('https://github.com/login/oauth/access_token', {
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify({ client_id: clientId, client_secret: clientSecret, code }),
  });
  const tokenData = (await tokenRes.json()) as { access_token?: string };
  if (!tokenData.access_token) {
    res.status(401).json({ error: 'GitHub OAuth token exchange failed.' });
    return;
  }

  const userRes = await fetch('https://api.github.com/user', {
    headers: { Authorization: `Bearer ${tokenData.access_token}`, 'User-Agent': 'boodoo-registry' },
  });
  const ghUser = (await userRes.json()) as { id: number; login: string; email?: string };
  const email = (ghUser.email || `${ghUser.login}@users.noreply.github.com`).toLowerCase();
  const username = ghUser.login
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '-')
    .slice(0, 32);

  let user = await User.findOne({
    $or: [{ provider: 'github', providerId: String(ghUser.id) }, { email }],
  });
  if (!user) {
    user = await User.create({
      username,
      email,
      githubHandle: ghUser.login,
      provider: 'github',
      providerId: String(ghUser.id),
    });
  }

  const token = signToken(String(user._id), user.username);
  res.json({
    message: 'Authenticated with GitHub.',
    token,
    user: { username: user.username, email: user.email, githubHandle: user.githubHandle },
  });
});

router.get('/google', (_req: Request, res: Response): void => {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const callbackBase = process.env.OAUTH_CALLBACK_BASE;
  if (!clientId || !callbackBase) {
    res.status(501).json({ error: 'Google OAuth is not configured on this server.' });
    return;
  }
  const redirectUri = `${callbackBase}/api/auth/google/callback`;
  const url = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${encodeURIComponent(clientId)}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=code&scope=openid%20email%20profile`;
  res.redirect(url);
});

router.get('/google/callback', async (req: Request, res: Response): Promise<void> => {
  const code = String(req.query.code || '');
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const callbackBase = process.env.OAUTH_CALLBACK_BASE;
  if (!code || !clientId || !clientSecret || !callbackBase) {
    res.status(400).json({ error: 'Missing Google OAuth code or server configuration.' });
    return;
  }

  const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: `${callbackBase}/api/auth/google/callback`,
      grant_type: 'authorization_code',
    }),
  });
  const tokenData = (await tokenRes.json()) as { access_token?: string };
  if (!tokenData.access_token) {
    res.status(401).json({ error: 'Google OAuth token exchange failed.' });
    return;
  }

  const userRes = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
    headers: { Authorization: `Bearer ${tokenData.access_token}` },
  });
  const gUser = (await userRes.json()) as { id: string; email: string; name?: string };
  const email = gUser.email.toLowerCase();
  const baseUsername =
    email
      .split('@')[0]
      .replace(/[^a-z0-9_-]/g, '-')
      .slice(0, 28) || 'user';

  let user = await User.findOne({ $or: [{ provider: 'google', providerId: gUser.id }, { email }] });
  if (!user) {
    user = await User.create({
      username: baseUsername,
      email,
      provider: 'google',
      providerId: gUser.id,
    });
  }

  const token = signToken(String(user._id), user.username);
  res.json({
    message: 'Authenticated with Google.',
    token,
    user: { username: user.username, email: user.email },
  });
});

router.get(
  '/whoami',
  requireAuth,
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const user = await User.findById(req.user?.userId).select(
      'username email githubHandle createdAt'
    );
    if (!user) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }
    res.json({ user });
  }
);

export default router;
