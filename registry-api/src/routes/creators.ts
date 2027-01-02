import { Router, Request, Response } from 'express';
import rateLimit from 'express-rate-limit';
import { Creator } from '../models/Creator';
import { Component } from '../models/Component';
import { requireAuth, AuthRequest } from '../middleware/auth';

export const creatorsRouter = Router();
creatorsRouter.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 120,
    standardHeaders: true,
    legacyHeaders: false,
  })
);

creatorsRouter.get('/:handle', async (req: Request, res: Response) => {
  try {
    const creator = await Creator.findOne({ handle: String(req.params.handle).toLowerCase() });
    if (!creator) {
      res.status(404).json({ error: 'Creator not found' });
      return;
    }
    const components = await Component.find({
      creatorId: creator._id,
      status: 'live',
      visibility: { $ne: 'private' },
    }).sort({
      updatedAt: -1,
    });
    const totalInstalls = components.reduce((sum, c) => sum + (c.installs || 0), 0);
    const weeklyInstalls = components.reduce((sum, c) => sum + (c.weeklyInstalls || 0), 0);
    res.json({
      creator,
      components,
      stats: {
        totalComponents: components.length,
        totalInstalls,
        weeklyInstalls,
      },
    });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

creatorsRouter.put('/me', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const { displayName, bio, avatarUrl, website, githubUrl } = req.body || {};
    const updated = await Creator.findByIdAndUpdate(
      req.creatorId,
      {
        ...(displayName !== undefined ? { displayName: String(displayName) } : {}),
        ...(bio !== undefined ? { bio: String(bio) } : {}),
        ...(avatarUrl !== undefined ? { avatarUrl: String(avatarUrl) } : {}),
        ...(website !== undefined ? { website: String(website) } : {}),
        ...(githubUrl !== undefined ? { githubUrl: String(githubUrl) } : {}),
      },
      { new: true }
    );
    res.json({ creator: updated });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});
