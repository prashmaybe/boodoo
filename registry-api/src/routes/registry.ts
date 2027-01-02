import { Router, Request, Response } from 'express';
import rateLimit from 'express-rate-limit';
import { Component, normalizeLayer } from '../models/Component';
import { ComponentVersion } from '../models/ComponentVersion';
import { CoreDownload } from '../models/CoreDownload';
import { Review } from '../models/Review';
import { Report, ReportReason, ReportStatus } from '../models/Report';
import { requireAuth, isAdmin, AuthRequest } from '../middleware/auth';
import { runAutomatedChecks } from '../services/validator';

function normalizeDependencies(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return [...new Set(raw.map((d) => String(d).trim().toLowerCase()).filter(Boolean))];
}

async function recomputeRating(
  componentId: unknown
): Promise<{ ratingAvg: number; ratingCount: number }> {
  const agg = await Review.aggregate([
    { $match: { componentId } },
    { $group: { _id: '$componentId', avg: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);
  const ratingAvg = agg.length ? Math.round(agg[0].avg * 10) / 10 : 0;
  const ratingCount = agg.length ? agg[0].count : 0;
  await Component.findByIdAndUpdate(componentId, { ratingAvg, ratingCount });
  return { ratingAvg, ratingCount };
}

export const registryRouter = Router();
registryRouter.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 120,
    standardHeaders: true,
    legacyHeaders: false,
  })
);

// List, search, filter, sort live components
registryRouter.get('/', async (req: Request, res: Response) => {
  const { q, platform, category, sort = 'updated' } = req.query as Record<string, unknown>;
  const filter: Record<string, unknown> = { status: 'live', visibility: { $ne: 'private' } };

  if (typeof q === 'string' && q.trim()) {
    filter.$text = { $search: q.trim() };
  }
  if (typeof platform === 'string' && platform.trim()) {
    filter.platforms = { $eq: platform.trim() };
  }
  if (typeof category === 'string' && category.trim()) {
    filter.category = { $eq: category.trim() };
  }

  let sortSpec: Record<string, 1 | -1> = { updatedAt: -1 };
  if (sort === 'newest') sortSpec = { publishedAt: -1 };
  if (sort === 'versions') sortSpec = { versionCount: -1 };
  if (sort === 'installs') sortSpec = { installs: -1 };
  if (sort === 'rating') sortSpec = { ratingAvg: -1, ratingCount: -1 };

  const components = await Component.find(filter)
    .populate('creatorId', 'handle displayName avatarUrl verified')
    .sort(sortSpec)
    .limit(100);

  res.json({ count: components.length, components });
});

// Get CLI download counts for core Boodoo components
registryRouter.get('/core/downloads', async (_req: Request, res: Response) => {
  const docs = await CoreDownload.find({}).select('slug downloads -_id').lean();
  const downloads: Record<string, number> = {};
  for (const doc of docs) {
    downloads[doc.slug] = doc.downloads;
  }
  res.json({ downloads });
});

// Increment CLI download count for a core Boodoo component
registryRouter.post('/core/:slug/download', async (req: Request, res: Response) => {
  try {
    const slug = String(req.params.slug)
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9-]/g, '');
    if (!slug) {
      res.status(400).json({ error: 'Invalid component slug' });
      return;
    }
    const updated = await CoreDownload.findOneAndUpdate(
      { slug },
      { $inc: { downloads: 1 }, $set: { lastDownloadedAt: new Date() } },
      { upsert: true, new: true }
    );
    res.json({ slug: updated.slug, downloads: updated.downloads });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

// List moderation reports (admin only)
registryRouter.get('/moderation/reports', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    if (!(await isAdmin(req.creatorId))) {
      res.status(403).json({ error: 'Admin access required' });
      return;
    }
    const statusParam = typeof req.query.status === 'string' ? req.query.status.trim() : 'open';
    const filter: Record<string, unknown> = statusParam === 'all' ? {} : { status: statusParam };
    const reports = await Report.find(filter)
      .populate('reporterId', 'handle displayName')
      .sort({ createdAt: -1 })
      .limit(100);
    res.json({ count: reports.length, reports });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

// Update moderation report status (admin only)
registryRouter.patch(
  '/moderation/reports/:id',
  requireAuth,
  async (req: AuthRequest, res: Response) => {
    try {
      if (!(await isAdmin(req.creatorId))) {
        res.status(403).json({ error: 'Admin access required' });
        return;
      }
      const allowed: ReportStatus[] = ['open', 'reviewed', 'resolved', 'dismissed'];
      const status = String(req.body?.status || '') as ReportStatus;
      if (!allowed.includes(status)) {
        res.status(400).json({ error: `Invalid status. Allowed: ${allowed.join(', ')}` });
        return;
      }
      const updated = await Report.findByIdAndUpdate(req.params.id, { status }, { new: true });
      if (!updated) {
        res.status(404).json({ error: 'Report not found' });
        return;
      }
      res.json({ report: updated });
    } catch (err) {
      res.status(500).json({ error: (err as Error).message });
    }
  }
);

// Component detail page + version history
registryRouter.get('/:slug', async (req: Request, res: Response) => {
  const component = await Component.findOne({
    slug: String(req.params.slug).toLowerCase(),
    status: 'live',
  }).populate('creatorId', 'handle displayName bio avatarUrl githubUrl website verified');
  if (!component) {
    res.status(404).json({ error: 'Component not found' });
    return;
  }
  const versions = await ComponentVersion.find({
    componentId: component._id,
    checkStatus: 'passed',
  }).sort({
    publishedAt: -1,
  });
  res.json({ component, versions });
});

// Install endpoint for create-boodoo CLI
registryRouter.get('/:slug/install', async (req: Request, res: Response) => {
  try {
    const slug = String(req.params.slug).toLowerCase();

    const component = await Component.findOne({ slug, status: 'live' });
    if (!component) {
      res.status(404).json({ error: 'Component not found' });
      return;
    }
    const targetVersion =
      typeof req.query.version === 'string' && req.query.version.trim()
        ? req.query.version.trim()
        : component.latestVersion;
    const versionDoc = await ComponentVersion.findOne({
      componentId: component._id,
      version: { $eq: String(targetVersion) },
      checkStatus: 'passed',
    });
    if (!versionDoc) {
      res.status(404).json({ error: `Version ${targetVersion} not found for ${slug}` });
      return;
    }
    await Component.findByIdAndUpdate(component._id, {
      $inc: { installs: 1, weeklyInstalls: 1 },
    });
    res.json({
      slug: component.slug,
      version: versionDoc.version,
      repoUrl: component.repoUrl,
      minBoodooVersion: versionDoc.minBoodooVersion,
      maxBoodooVersion: versionDoc.maxBoodooVersion,
      platforms: versionDoc.platforms,
      variants: component.variants,
      dependencies: versionDoc.dependencies?.length
        ? versionDoc.dependencies
        : component.dependencies || [],
      changelog: versionDoc.changelog || '',
      schemaJson: versionDoc.schemaJson,
      files: versionDoc.files,
    });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

// List reviews (ratings & comments) for a component
registryRouter.get('/:slug/reviews', async (req: Request, res: Response) => {
  try {
    const component = await Component.findOne({
      slug: String(req.params.slug).toLowerCase(),
      status: 'live',
    }).select('_id ratingAvg ratingCount');
    if (!component) {
      res.status(404).json({ error: 'Component not found' });
      return;
    }
    const reviews = await Review.find({ componentId: component._id })
      .populate('creatorId', 'handle displayName avatarUrl verified')
      .sort({ updatedAt: -1 })
      .limit(100);
    res.json({
      ratingAvg: component.ratingAvg || 0,
      ratingCount: component.ratingCount || 0,
      reviews,
    });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

// Create or update caller's review for a component
registryRouter.post('/:slug/reviews', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const component = await Component.findOne({
      slug: String(req.params.slug).toLowerCase(),
      status: 'live',
    }).select('_id');
    if (!component) {
      res.status(404).json({ error: 'Component not found' });
      return;
    }
    const rating = Number(req.body?.rating);
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      res.status(400).json({ error: 'Rating must be an integer between 1 and 5' });
      return;
    }
    const comment =
      typeof req.body?.comment === 'string' ? req.body.comment.trim().slice(0, 1000) : '';
    const review = await Review.findOneAndUpdate(
      { componentId: component._id, creatorId: req.creatorId },
      { rating, comment },
      { upsert: true, new: true, runValidators: true }
    ).populate('creatorId', 'handle displayName avatarUrl verified');
    const summary = await recomputeRating(component._id);
    res.status(201).json({ review, ...summary });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

// Delete caller's review for a component
registryRouter.delete('/:slug/reviews/me', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const component = await Component.findOne({
      slug: String(req.params.slug).toLowerCase(),
      status: 'live',
    }).select('_id');
    if (!component) {
      res.status(404).json({ error: 'Component not found' });
      return;
    }
    await Review.findOneAndDelete({ componentId: component._id, creatorId: req.creatorId });
    const summary = await recomputeRating(component._id);
    res.json({ deleted: true, ...summary });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

// Report a component for moderation review
registryRouter.post('/:slug/reports', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const slug = String(req.params.slug).toLowerCase();
    const component = await Component.findOne({ slug, status: 'live' }).select('_id slug');
    if (!component) {
      res.status(404).json({ error: 'Component not found' });
      return;
    }
    const allowed: ReportReason[] = ['broken', 'outdated', 'unsafe', 'other'];
    const reason = String(req.body?.reason || '') as ReportReason;
    if (!allowed.includes(reason)) {
      res.status(400).json({ error: `Invalid reason. Allowed: ${allowed.join(', ')}` });
      return;
    }
    const details =
      typeof req.body?.details === 'string' ? req.body.details.trim().slice(0, 1000) : '';
    const report = await Report.create({
      componentId: component._id,
      slug: component.slug,
      reporterId: req.creatorId,
      reason,
      details,
    });
    res.status(201).json({ reported: true, report });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

// Publish a new component (runs automated checks before going live)
registryRouter.post('/', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const payload = req.body || {};
    const check = runAutomatedChecks(payload);
    if (!check.passed) {
      res.status(422).json({
        published: false,
        message: 'Automated checks failed. Fix issues and reapply.',
        checkReport: check.report,
      });
      return;
    }

    const slug = String(payload.slug).toLowerCase();
    const existing = await Component.findOne({ slug });
    if (existing) {
      res
        .status(409)
        .json({ error: `Slug "${slug}" already exists. Publish a new version instead.` });
      return;
    }

    const description =
      typeof payload.description === 'string' && payload.description.trim()
        ? payload.description.trim()
        : '';
    if (!description) {
      res.status(400).json({ error: 'Field "description" is required.' });
      return;
    }

    const component = await Component.create({
      slug,
      creatorId: req.creatorId,
      title: payload.title || slug,
      description,
      category: normalizeLayer(payload.layer || payload.category),
      keywords: Array.isArray(payload.keywords) ? payload.keywords : [],
      repoUrl: payload.repoUrl,
      platforms: payload.platforms,
      variants: payload.variants,
      dependencies: normalizeDependencies(payload.dependencies),
      latestVersion: payload.version,
      versionCount: 1,
      status: 'live',
    });

    const versionDoc = await ComponentVersion.create({
      componentId: component._id,
      slug,
      version: payload.version,
      minBoodooVersion: payload.minBoodooVersion,
      maxBoodooVersion: payload.maxBoodooVersion,
      platforms: payload.platforms,
      dependencies: normalizeDependencies(payload.dependencies),
      changelog: typeof payload.changelog === 'string' ? payload.changelog.trim() : '',
      schemaJson: payload.schemaJson || payload,
      files: payload.files || {},
      checkStatus: 'passed',
      checkReport: check.report,
    });

    res.status(201).json({
      published: true,
      component,
      version: versionDoc,
      checkReport: check.report,
    });
  } catch (err) {
    const e = err as { name?: string; message?: string };
    const status = e.name === 'ValidationError' ? 400 : 500;
    res.status(status).json({ error: e.message || 'Failed to publish component' });
  }
});

// Publish a new version of an existing component
registryRouter.post('/:slug/versions', requireAuth, async (req: AuthRequest, res: Response) => {
  const slug = String(req.params.slug).toLowerCase();
  const component = await Component.findOne({ slug, status: 'live' });
  if (!component) {
    res.status(404).json({ error: 'Component not found' });
    return;
  }
  if (String(component.creatorId) !== req.creatorId && !(await isAdmin(req.creatorId))) {
    res.status(403).json({ error: 'Component not owned by you' });
    return;
  }

  const payload = { ...req.body, slug, repoUrl: req.body?.repoUrl || component.repoUrl };
  const check = runAutomatedChecks(payload);
  if (!check.passed) {
    res.status(422).json({
      published: false,
      message: 'Automated checks failed. Fix issues and reapply.',
      checkReport: check.report,
    });
    return;
  }

  const duplicate = await ComponentVersion.findOne({
    componentId: component._id,
    version: { $eq: String(payload.version) },
  });
  if (duplicate) {
    res.status(409).json({ error: `Version ${payload.version} already published` });
    return;
  }

  const versionDoc = await ComponentVersion.create({
    componentId: component._id,
    slug,
    version: payload.version,
    minBoodooVersion: payload.minBoodooVersion,
    maxBoodooVersion: payload.maxBoodooVersion,
    platforms: payload.platforms,
    dependencies: normalizeDependencies(payload.dependencies),
    changelog: typeof payload.changelog === 'string' ? payload.changelog.trim() : '',
    schemaJson: payload.schemaJson || payload,
    files: payload.files || {},
    checkStatus: 'passed',
    checkReport: check.report,
  });

  component.latestVersion = payload.version;
  component.versionCount += 1;
  component.platforms = payload.platforms;
  if (Array.isArray(payload.dependencies)) {
    component.dependencies = normalizeDependencies(payload.dependencies);
  }
  if (payload.layer || payload.category) {
    component.category = normalizeLayer(payload.layer || payload.category);
  }
  await component.save();

  res.status(201).json({
    published: true,
    component,
    version: versionDoc,
    checkReport: check.report,
  });
});

// Remove/unpublish own component (or any component if admin)
registryRouter.delete('/:slug', requireAuth, async (req: AuthRequest, res: Response) => {
  const slug = String(req.params.slug).toLowerCase();
  const existing = await Component.findOne({ slug });
  if (!existing) {
    res.status(404).json({ error: 'Component not found' });
    return;
  }
  if (String(existing.creatorId) !== req.creatorId && !(await isAdmin(req.creatorId))) {
    res.status(403).json({ error: 'Component not owned by you' });
    return;
  }
  existing.status = 'removed';
  await existing.save();
  res.json({ removed: true, slug: existing.slug });
});
