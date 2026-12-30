import { Router, Request, Response } from 'express';
import crypto from 'node:crypto';
import rateLimit from 'express-rate-limit';
import bcrypt from 'bcryptjs';
import { Creator } from '../models/Creator';
import { requireAuth, signToken, AuthRequest } from '../middleware/auth';
import { sendPasswordResetEmail } from '../services/mailer';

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
    if (String(password).length < 8) {
      res.status(400).json({ error: 'Password must be at least 8 characters' });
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
    console.error('[auth]', err);
    res.status(500).json({ error: 'Internal server error' });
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
    console.error('[auth]', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

async function verifyGoogleProfile(
  idToken?: string,
  accessToken?: string
): Promise<{ providerId: string; email: string; displayName: string; avatarUrl: string } | null> {
  if (idToken) {
    const resp = await fetch(
      `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(idToken)}`
    );
    if (!resp.ok) return null;
    const data = (await resp.json()) as {
      sub?: string;
      email?: string;
      email_verified?: string | boolean;
      name?: string;
      picture?: string;
      aud?: string;
    };
    const expectedAud = process.env.GOOGLE_CLIENT_ID;
    if (!expectedAud || data.aud !== expectedAud) return null;
    if (!data.sub || !data.email) return null;
    if (data.email_verified !== true && data.email_verified !== 'true') return null;
    return {
      providerId: data.sub,
      email: data.email.toLowerCase(),
      displayName: data.name || data.email.split('@')[0],
      avatarUrl: data.picture || '',
    };
  }
  if (accessToken) {
    const resp = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (!resp.ok) return null;
    const data = (await resp.json()) as {
      sub?: string;
      email?: string;
      email_verified?: string | boolean;
      name?: string;
      picture?: string;
    };
    if (!data.sub || !data.email) return null;
    if (data.email_verified !== true && data.email_verified !== 'true') return null;
    return {
      providerId: data.sub,
      email: data.email.toLowerCase(),
      displayName: data.name || data.email.split('@')[0],
      avatarUrl: data.picture || '',
    };
  }
  return null;
}

async function verifyGithubProfile(accessToken?: string): Promise<{
  providerId: string;
  email: string;
  displayName: string;
  handle: string;
  avatarUrl: string;
} | null> {
  if (!accessToken) return null;
  const headers = {
    Authorization: `Bearer ${accessToken}`,
    Accept: 'application/vnd.github+json',
    'User-Agent': 'boodoo-registry-api',
  };
  const userResp = await fetch('https://api.github.com/user', { headers });
  if (!userResp.ok) return null;
  const user = (await userResp.json()) as {
    id?: number;
    login?: string;
    name?: string;
    email?: string | null;
    avatar_url?: string;
  };
  let email = user.email ? user.email.toLowerCase() : '';
  if (!email) {
    const emailsResp = await fetch('https://api.github.com/user/emails', { headers });
    if (emailsResp.ok) {
      const emails = (await emailsResp.json()) as Array<{
        email: string;
        primary: boolean;
        verified: boolean;
      }>;
      const primary = emails.find((e) => e.primary && e.verified) || emails.find((e) => e.verified);
      email = primary?.email?.toLowerCase() || '';
    }
  }
  if (!user.id || !email) return null;
  return {
    providerId: String(user.id),
    email,
    displayName: user.name || user.login || email.split('@')[0],
    handle: user.login || email.split('@')[0],
    avatarUrl: user.avatar_url || '',
  };
}

// OAuth exchange hook for Google & GitHub (verifies provider token server-side)
authRouter.post('/oauth/:provider', async (req: Request, res: Response) => {
  const provider = req.params.provider;
  if (provider !== 'google' && provider !== 'github') {
    res.status(400).json({ error: 'Unsupported OAuth provider' });
    return;
  }
  const { idToken, accessToken, handle } = req.body || {};
  if (!idToken && !accessToken) {
    res.status(400).json({ error: 'idToken or accessToken is required' });
    return;
  }
  try {
    const verified =
      provider === 'google'
        ? await verifyGoogleProfile(
            idToken ? String(idToken) : undefined,
            accessToken ? String(accessToken) : undefined
          )
        : await verifyGithubProfile(accessToken ? String(accessToken) : undefined);

    if (!verified) {
      res.status(401).json({ error: 'Invalid or expired OAuth token' });
      return;
    }

    let creator = await Creator.findOne({ email: verified.email });
    if (!creator) {
      const rawHandle =
        handle || ('handle' in verified ? verified.handle : '') || verified.email.split('@')[0];
      const baseHandle =
        String(rawHandle)
          .toLowerCase()
          .replace(/[^a-z0-9-]/g, '') || `creator-${Date.now()}`;
      const existingHandle = await Creator.findOne({ handle: baseHandle });
      const uniqueHandle = existingHandle
        ? `${baseHandle}-${crypto.randomBytes(2).toString('hex')}`
        : baseHandle;
      creator = await Creator.create({
        handle: uniqueHandle,
        displayName: verified.displayName || uniqueHandle,
        email: verified.email,
        authProvider: provider,
        providerId: verified.providerId,
        avatarUrl: verified.avatarUrl,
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
    console.error('[auth]', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

authRouter.get('/me', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const creator = await Creator.findById(req.creatorId);
    if (!creator) {
      res.status(404).json({ error: 'Creator not found' });
      return;
    }
    res.json({ creator });
  } catch (err) {
    console.error('[auth]', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

authRouter.post('/forgot-password', async (req: Request, res: Response) => {
  try {
    const { email } = req.body || {};
    if (!email) {
      res.status(400).json({ error: 'email is required' });
      return;
    }
    const creator = await Creator.findOne({ email: String(email).toLowerCase() });
    const message = 'If an account exists for that email, a password reset token has been issued.';
    if (!creator) {
      res.json({ message });
      return;
    }
    const rawToken = crypto.randomBytes(32).toString('hex');
    const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
    creator.resetPasswordTokenHash = tokenHash;
    creator.resetPasswordExpiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
    await creator.save();

    if (process.env.SMTP_PASS) {
      await sendPasswordResetEmail(creator.email, rawToken);
      res.json({ message });
      return;
    }

    // In non-production environments without SMTP_PASS, return resetToken for local testing.
    if (process.env.NODE_ENV !== 'production') {
      res.json({ message, resetToken: rawToken });
      return;
    }
    res.json({ message });
  } catch (err) {
    console.error('[auth]', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

authRouter.post('/reset-password', async (req: Request, res: Response) => {
  try {
    const { token, newPassword } = req.body || {};
    if (!token || !newPassword) {
      res.status(400).json({ error: 'token and newPassword are required' });
      return;
    }
    if (String(newPassword).length < 8) {
      res.status(400).json({ error: 'Password must be at least 8 characters' });
      return;
    }
    const tokenHash = crypto.createHash('sha256').update(String(token)).digest('hex');
    const creator = await Creator.findOne({
      resetPasswordTokenHash: tokenHash,
      resetPasswordExpiresAt: { $gt: new Date() },
    }).select('+passwordHash +resetPasswordTokenHash +resetPasswordExpiresAt');

    if (!creator) {
      res.status(400).json({ error: 'Invalid or expired reset token' });
      return;
    }
    creator.passwordHash = await bcrypt.hash(String(newPassword), 10);
    creator.resetPasswordTokenHash = undefined;
    creator.resetPasswordExpiresAt = undefined;
    await creator.save();

    res.json({ message: 'Password has been reset successfully. You can now log in.' });
  } catch (err) {
    console.error('[auth]', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});
