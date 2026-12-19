import { Router, Request, Response } from 'express';
import { Creator } from '../models/Creator';
import { Component } from '../models/Component';
import { requireAuth, AuthRequest } from '../middleware/auth';

export const creatorsRouter = Router();

creatorsRouter.get('/:handle', async (req: Request, res: Response) => {
  const creator = await Creator.findOne({ handle: String(req.params.handle).toLowerCase() });
  if (!creator) {
    res.status(404).json({ error: 'Creator not found' });
    return;
  }
  const components = await Component.find({ creatorId: creator._id, status: 'live' }).sort({
    updatedAt: -1,
  });
  res.json({ creator, components });
});

creatorsRouter.put('/me', requireAuth, async (req: AuthRequest, res: Response) => {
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
});
