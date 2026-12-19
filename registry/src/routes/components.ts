import { Router, Request, Response } from 'express';
import rateLimit from 'express-rate-limit';
import { Component } from '../models/Component.js';
import { registryJsonSchema, ATOMIC_LAYERS, SUPPORTED_STACKS } from '../schemas/registry.schema.js';
import { requireAuth, AuthenticatedRequest } from '../middleware/auth.js';

const router = Router();
router.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 120,
    standardHeaders: true,
    legacyHeaders: false,
  })
);

router.get('/', async (req: Request, res: Response): Promise<void> => {
  const { layer, stack, q, page = '1', limit = '20' } = req.query;

  const filter: Record<string, unknown> = { isLatest: true };
  if (typeof layer === 'string' && (ATOMIC_LAYERS as readonly string[]).includes(layer)) {
    filter.layer = layer;
  }
  if (typeof stack === 'string' && (SUPPORTED_STACKS as readonly string[]).includes(stack)) {
    filter.stacks = stack;
  }
  if (typeof q === 'string' && q.trim().length > 0) {
    filter.$text = { $search: q.trim() };
  }

  const pageNum = Math.max(1, Number.parseInt(String(page), 10) || 1);
  const limitNum = Math.min(50, Math.max(1, Number.parseInt(String(limit), 10) || 20));
  const skip = (pageNum - 1) * limitNum;

  const [items, total] = await Promise.all([
    Component.find(filter)
      .select('-__v')
      .sort({ downloads: -1, updatedAt: -1 })
      .skip(skip)
      .limit(limitNum)
      .lean(),
    Component.countDocuments(filter),
  ]);

  res.json({
    items,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      pages: Math.ceil(total / limitNum),
    },
  });
});

router.get('/:name', async (req: Request, res: Response): Promise<void> => {
  const name = String(req.params.name).toLowerCase().trim();
  const requestedVersion = typeof req.query.version === 'string' ? req.query.version.trim() : null;
  const query = requestedVersion ? { name, version: requestedVersion } : { name, isLatest: true };

  const [component, allVersions] = await Promise.all([
    Component.findOneAndUpdate(query, { $inc: { downloads: 1 } }, { new: true })
      .select('-__v')
      .lean(),
    Component.find({ name }).select('version -_id').sort({ createdAt: -1 }).lean(),
  ]);

  if (!component) {
    res.status(404).json({
      error: requestedVersion
        ? `Component "${name}@${requestedVersion}" not found in registry.`
        : `Component "${name}" not found in registry.`,
    });
    return;
  }

  res.json({
    ...component,
    versions: allVersions.map((v) => v.version),
  });
});

router.post(
  '/publish',
  requireAuth,
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const parsed = registryJsonSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: 'Invalid registry.json payload',
        details: parsed.error.flatten(),
      });
      return;
    }

    const data = parsed.data;
    const userId = req.user!.userId;

    const existingAny = await Component.findOne({ name: { $eq: String(data.name) } }).select(
      'owner'
    );
    if (existingAny && String(existingAny.owner) !== userId) {
      res.status(403).json({
        error: `Component "${data.name}" is owned by another publisher.`,
      });
      return;
    }

    const duplicateVersion = await Component.findOne({
      name: { $eq: String(data.name) },
      version: { $eq: String(data.version) },
    });
    if (duplicateVersion) {
      res.status(409).json({
        error: `Version ${data.name}@${data.version} is already published. Bump the version in registry.json to publish a new release.`,
      });
      return;
    }

    await Component.updateMany(
      { name: { $eq: String(data.name) }, isLatest: true },
      { $set: { isLatest: false } }
    );

    const created = await Component.create({
      ...data,
      isLatest: true,
      owner: userId,
    });

    res.status(201).json({
      message: `Published ${data.name}@${data.version}`,
      component: created,
    });
  }
);

router.delete(
  '/:name',
  requireAuth,
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const name = String(req.params.name).toLowerCase().trim();
    const existing = await Component.findOne({ name });

    if (!existing) {
      res.status(404).json({ error: `Component "${name}" not found.` });
      return;
    }

    if (String(existing.owner) !== req.user!.userId) {
      res.status(403).json({ error: 'You do not have permission to unpublish this component.' });
      return;
    }

    await existing.deleteOne();
    res.json({ message: `Unpublished "${name}".` });
  }
);

export default router;
