import { Router, Request, Response } from 'express';
import crypto from 'crypto';
import rateLimit from 'express-rate-limit';
import { Types } from 'mongoose';
import { Organisation } from '../models/Organisation';
import { Component } from '../models/Component';
import { getPlanConfig } from '../config/plans';
import { requireAuth, AuthRequest } from '../middleware/auth';

export const organisationsRouter = Router();
organisationsRouter.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 120,
    standardHeaders: true,
    legacyHeaders: false,
  })
);

function normalizeHandle(raw: unknown): string {
  return String(raw || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

// Public endpoint to fetch configurable plan limits & pricing
organisationsRouter.get('/plans', (_req: Request, res: Response) => {
  res.json({ plans: getPlanConfig() });
});

// List all organisations where the authenticated user is owner or member
organisationsRouter.get('/me', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const userId = new Types.ObjectId(req.creatorId);
    const organisations = await Organisation.find({
      $or: [{ ownerId: userId }, { members: userId }],
    }).sort({ createdAt: -1 });
    res.json({ organisations });
  } catch (err) {
    console.error('Failed to list organisations:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get public organisation profile and linked live components
organisationsRouter.get('/:handle', async (req: Request, res: Response) => {
  try {
    const handle = String(req.params.handle).toLowerCase();
    const organisation = await Organisation.findOne({ handle }).populate(
      'ownerId',
      'handle displayName avatarUrl verified'
    );
    if (!organisation) {
      res.status(404).json({ error: 'Organisation not found' });
      return;
    }
    const components = await Component.find({
      organisationId: organisation._id,
      status: 'live',
      visibility: { $ne: 'private' },
    })
      .populate('creatorId', 'handle displayName avatarUrl verified')
      .sort({ updatedAt: -1 });

    const totalInstalls = components.reduce((sum, c) => sum + (c.installs || 0), 0);
    const weeklyInstalls = components.reduce((sum, c) => sum + (c.weeklyInstalls || 0), 0);

    res.json({
      organisation,
      components,
      stats: {
        totalComponents: components.length,
        totalInstalls,
        weeklyInstalls,
      },
    });
  } catch (err) {
    console.error('Failed to fetch organisation:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create a new organisation (a user can own/belong to multiple)
organisationsRouter.post('/', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const { handle: rawHandle, name, description, website, avatarUrl } = req.body || {};
    const trimmedName = String(name || '').trim();
    const handle = normalizeHandle(rawHandle || trimmedName);

    if (!trimmedName) {
      res.status(400).json({ error: 'Organisation name is required' });
      return;
    }
    if (!handle || handle.length < 2 || handle.length > 50) {
      res.status(400).json({
        error: 'Organisation handle must be 2-50 characters (lowercase letters, numbers, hyphens)',
      });
      return;
    }

    const existing = await Organisation.findOne({ handle });
    if (existing) {
      res.status(409).json({ error: 'An organisation with that handle already exists' });
      return;
    }

    const userId = new Types.ObjectId(req.creatorId);
    const plans = getPlanConfig();
    const ownedCount = await Organisation.countDocuments({ ownerId: userId });
    if (ownedCount >= plans.free.maxOrganisationsPerUser) {
      res.status(403).json({
        error: `Free plan limit reached: maximum ${plans.free.maxOrganisationsPerUser} organisations per user. Upgrade to ${plans.paid.name} (${plans.paid.pricePerUserPerMonth} ${plans.paid.currency}/user/${plans.paid.interval}) for more.`,
        upgradeRequired: true,
        plans,
      });
      return;
    }

    const organisation = await Organisation.create({
      handle,
      name: trimmedName,
      description: description ? String(description).trim().slice(0, 500) : '',
      website: website ? String(website).trim() : '',
      avatarUrl: avatarUrl ? String(avatarUrl).trim() : '',
      ownerId: userId,
      members: [userId],
    });

    res.status(201).json({ organisation });
  } catch (err) {
    console.error('Failed to create organisation:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update organisation details (owner only)
organisationsRouter.put('/:handle', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const handle = String(req.params.handle).toLowerCase();
    const organisation = await Organisation.findOne({ handle });
    if (!organisation) {
      res.status(404).json({ error: 'Organisation not found' });
      return;
    }
    if (String(organisation.ownerId) !== String(req.creatorId)) {
      res.status(403).json({ error: 'Only the organisation owner can update details' });
      return;
    }

    const { name, description, website, avatarUrl } = req.body || {};
    if (name !== undefined) organisation.name = String(name).trim().slice(0, 100);
    if (description !== undefined)
      organisation.description = String(description).trim().slice(0, 500);
    if (website !== undefined) organisation.website = String(website).trim();
    if (avatarUrl !== undefined) organisation.avatarUrl = String(avatarUrl).trim();
    await organisation.save();

    res.json({ organisation });
  } catch (err) {
    console.error('Failed to update organisation:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Invite a user by email to join an organisation (owner only)
organisationsRouter.post(
  '/:handle/invites',
  requireAuth,
  async (req: AuthRequest, res: Response) => {
    try {
      const handle = String(req.params.handle).toLowerCase();
      const email = String(req.body?.email || '')
        .trim()
        .toLowerCase();

      if (!email || !email.includes('@')) {
        res.status(400).json({ error: 'A valid email address is required' });
        return;
      }

      const organisation = await Organisation.findOne({ handle }).select('+pendingInvites');
      if (!organisation) {
        res.status(404).json({ error: 'Organisation not found' });
        return;
      }
      if (String(organisation.ownerId) !== String(req.creatorId)) {
        res.status(403).json({ error: 'Only the organisation owner can invite members' });
        return;
      }

      const token = crypto.randomBytes(24).toString('hex');
      const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
      organisation.pendingInvites = organisation.pendingInvites.filter((i) => i.email !== email);
      organisation.pendingInvites.push({
        email,
        token,
        invitedBy: new Types.ObjectId(req.creatorId),
        expiresAt,
      });
      await organisation.save();

      res.status(201).json({
        invite: { email, token, expiresAt, organisationHandle: organisation.handle },
      });
    } catch (err) {
      console.error('Failed to create organisation invite:', err);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
);

// Accept an organisation invitation using its token
organisationsRouter.post(
  '/invites/accept',
  requireAuth,
  async (req: AuthRequest, res: Response) => {
    try {
      const token = String(req.body?.token || '').trim();
      if (!token) {
        res.status(400).json({ error: 'Invite token is required' });
        return;
      }

      const organisation = await Organisation.findOne({
        'pendingInvites.token': token,
      }).select('+pendingInvites');
      if (!organisation) {
        res.status(404).json({ error: 'Invitation not found or already used' });
        return;
      }

      const invite = organisation.pendingInvites.find((i) => i.token === token);
      if (!invite || invite.expiresAt.getTime() < Date.now()) {
        res.status(410).json({ error: 'Invitation has expired' });
        return;
      }

      const userId = new Types.ObjectId(req.creatorId);
      if (!organisation.members.some((m) => String(m) === String(userId))) {
        organisation.members.push(userId);
      }
      organisation.pendingInvites = organisation.pendingInvites.filter((i) => i.token !== token);
      await organisation.save();

      res.json({ organisation });
    } catch (err) {
      console.error('Failed to accept organisation invite:', err);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
);

// Link a registry component to an organisation
organisationsRouter.put(
  '/:handle/components/:slug',
  requireAuth,
  async (req: AuthRequest, res: Response) => {
    try {
      const handle = String(req.params.handle).toLowerCase();
      const slug = String(req.params.slug).toLowerCase();
      const organisation = await Organisation.findOne({ handle });
      if (!organisation) {
        res.status(404).json({ error: 'Organisation not found' });
        return;
      }

      const isMember =
        String(organisation.ownerId) === String(req.creatorId) ||
        organisation.members.some((m) => String(m) === String(req.creatorId));
      if (!isMember) {
        res.status(403).json({ error: 'You are not a member of this organisation' });
        return;
      }

      const component = await Component.findOne({ slug, status: 'live' });
      if (!component) {
        res.status(404).json({ error: 'Registry component not found' });
        return;
      }
      if (String(component.creatorId) !== String(req.creatorId)) {
        res.status(403).json({ error: 'Only the component owner can link it to an organisation' });
        return;
      }

      if (
        component.visibility === 'private' &&
        organisation.plan !== 'paid' &&
        String(component.organisationId || '') !== String(organisation._id)
      ) {
        const plans = getPlanConfig();
        const privateCount = await Component.countDocuments({
          organisationId: organisation._id,
          visibility: 'private',
          status: 'live',
        });
        if (privateCount >= plans.free.maxPrivateRegistriesPerOrg) {
          res.status(403).json({
            error: `Free plan limit reached: an organisation can have up to ${plans.free.maxPrivateRegistriesPerOrg} private registries. Upgrade to ${plans.paid.name} (${plans.paid.pricePerUserPerMonth} ${plans.paid.currency}/user/${plans.paid.interval}) for more.`,
            upgradeRequired: true,
            plans,
          });
          return;
        }
      }

      component.organisationId = organisation._id as Types.ObjectId;
      await component.save();

      res.json({ component, organisation });
    } catch (err) {
      console.error('Failed to link component to organisation:', err);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
);

// Unlink a registry component from an organisation
organisationsRouter.delete(
  '/:handle/components/:slug',
  requireAuth,
  async (req: AuthRequest, res: Response) => {
    try {
      const handle = String(req.params.handle).toLowerCase();
      const slug = String(req.params.slug).toLowerCase();
      const organisation = await Organisation.findOne({ handle });
      if (!organisation) {
        res.status(404).json({ error: 'Organisation not found' });
        return;
      }

      const component = await Component.findOne({ slug, organisationId: organisation._id });
      if (!component) {
        res.status(404).json({ error: 'Linked component not found in this organisation' });
        return;
      }
      const isOrgOwner = String(organisation.ownerId) === String(req.creatorId);
      const isCompOwner = String(component.creatorId) === String(req.creatorId);
      if (!isOrgOwner && !isCompOwner) {
        res.status(403).json({ error: 'Not authorized to unlink this component' });
        return;
      }

      component.organisationId = undefined;
      await component.save();

      res.json({ component });
    } catch (err) {
      console.error('Failed to unlink component from organisation:', err);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
);
