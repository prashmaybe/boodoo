import { Router, Request, Response } from 'express';
import rateLimit from 'express-rate-limit';
import { Component, normalizeLayer } from '../models/Component';
import { ComponentVersion } from '../models/ComponentVersion';
import { CoreDownload } from '../models/CoreDownload';
import { requireAuth, isAdmin, AuthRequest } from '../middleware/auth';
import { runAutomatedChecks } from '../services/validator';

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
  const filter: Record<string, unknown> = { status: 'live' };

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

  const components = await Component.find(filter)
    .populate('creatorId', 'handle displayName avatarUrl')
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

// Component detail page + version history
registryRouter.get('/:slug', async (req: Request, res: Response) => {
  const component = await Component.findOne({
    slug: String(req.params.slug).toLowerCase(),
    status: 'live',
  }).populate('creatorId', 'handle displayName bio avatarUrl githubUrl website');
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
    res.json({
      slug: component.slug,
      version: versionDoc.version,
      repoUrl: component.repoUrl,
      minBoodooVersion: versionDoc.minBoodooVersion,
      maxBoodooVersion: versionDoc.maxBoodooVersion,
      platforms: versionDoc.platforms,
      variants: component.variants,
      schemaJson: versionDoc.schemaJson,
      files: versionDoc.files,
    });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

// Publish a new component (runs automated checks before going live)
registryRouter.post('/', requireAuth, async (req: AuthRequest, res: Response) => {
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

  const component = await Component.create({
    slug,
    creatorId: req.creatorId,
    title: payload.title || slug,
    description: payload.description || '',
    category: normalizeLayer(payload.layer || payload.category),
    keywords: Array.isArray(payload.keywords) ? payload.keywords : [],
    repoUrl: payload.repoUrl,
    platforms: payload.platforms,
    variants: payload.variants,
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
    schemaJson: payload.schemaJson || payload,
    files: payload.files || {},
    checkStatus: 'passed',
    checkReport: check.report,
  });

  component.latestVersion = payload.version;
  component.versionCount += 1;
  component.platforms = payload.platforms;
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
