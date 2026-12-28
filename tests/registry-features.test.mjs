import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

// Mock minimal browser globals before importing registry frontend modules
globalThis.window = { __ENV__: { BOODOO_API_URL: 'https://api.example.test' } };
globalThis.document = {
  createElement: () => ({}),
  getElementById: () => null,
  querySelector: () => null,
  querySelectorAll: () => [],
};

const { normalizeRegistryItem } = await import('../registry/public/js/api.js');
const { handleRegistryCommand } = await import('../bin/registry-cli.mjs');

test('normalizeRegistryItem maps installs, ratings, dependencies, and verified author', () => {
  const doc = {
    slug: 'pricing-card',
    title: 'Pricing Card',
    category: 'molecule',
    platforms: ['html', 'react'],
    latestVersion: '1.2.0',
    installs: 42,
    weeklyInstalls: 7,
    ratingAvg: 4.5,
    ratingCount: 2,
    dependencies: ['button', 'badge'],
    repoUrl: 'https://github.com/example/pricing-card',
    creatorId: {
      handle: 'alice',
      displayName: 'Alice Dev',
      verified: true,
    },
  };

  const item = normalizeRegistryItem(doc, [{ version: '1.2.0' }, { version: '1.0.0' }]);
  assert.equal(item.name, 'pricing-card');
  assert.equal(item.layer, 'molecule');
  assert.equal(item.installs, 42);
  assert.equal(item.downloads, 42);
  assert.equal(item.weeklyInstalls, 7);
  assert.equal(item.ratingAvg, 4.5);
  assert.equal(item.ratingCount, 2);
  assert.deepEqual(item.dependencies, ['button', 'badge']);
  assert.equal(item.repository, 'https://github.com/example/pricing-card');
  assert.deepEqual(item.author, {
    name: 'Alice Dev',
    github: 'alice',
    handle: 'alice',
    verified: true,
  });
  assert.deepEqual(item.versions, ['1.2.0', '1.0.0']);
});

test('normalizeRegistryItem handles fallbacks when fields are missing', () => {
  const item = normalizeRegistryItem({
    slug: 'legacy-widget',
    category: 'unknown-layer',
    downloads: 9,
  });
  assert.equal(item.layer, 'other');
  assert.equal(item.installs, 0);
  assert.equal(item.downloads, 9);
  assert.equal(item.weeklyInstalls, 0);
  assert.equal(item.ratingAvg, 0);
  assert.equal(item.ratingCount, 0);
  assert.deepEqual(item.dependencies, []);
  assert.deepEqual(item.author, {
    name: 'Unknown',
    github: '',
    handle: '',
    verified: false,
  });
});

test('registry API models define fields for deps, analytics, reviews, reports, and verified creators', () => {
  const componentSrc = fs.readFileSync('registry-api/src/models/Component.ts', 'utf8');
  const versionSrc = fs.readFileSync('registry-api/src/models/ComponentVersion.ts', 'utf8');
  const creatorSrc = fs.readFileSync('registry-api/src/models/Creator.ts', 'utf8');
  const reviewSrc = fs.readFileSync('registry-api/src/models/Review.ts', 'utf8');
  const reportSrc = fs.readFileSync('registry-api/src/models/Report.ts', 'utf8');

  for (const field of ['dependencies', 'installs', 'weeklyInstalls', 'ratingAvg', 'ratingCount']) {
    assert.ok(componentSrc.includes(field), `Component model must define ${field}`);
  }
  assert.ok(versionSrc.includes('dependencies'));
  assert.ok(versionSrc.includes('changelog'));
  assert.ok(creatorSrc.includes('verified'));
  assert.ok(reviewSrc.includes('componentId') && reviewSrc.includes('rating'));
  assert.ok(reviewSrc.includes('unique: true'));
  for (const reason of ['broken', 'outdated', 'unsafe', 'other']) {
    assert.ok(reportSrc.includes(`'${reason}'`), `Report model must allow reason ${reason}`);
  }
});

test('registry API routes expose reviews, reports, moderation, analytics, and creator stats', () => {
  const regRoute = fs.readFileSync('registry-api/src/routes/registry.ts', 'utf8');
  const creatorRoute = fs.readFileSync('registry-api/src/routes/creators.ts', 'utf8');

  assert.ok(regRoute.includes("if (sort === 'installs')"));
  assert.ok(regRoute.includes("if (sort === 'rating')"));
  assert.ok(regRoute.includes('$inc: { installs: 1, weeklyInstalls: 1 }'));
  assert.ok(regRoute.includes("'/:slug/reviews'"));
  assert.ok(regRoute.includes("'/:slug/reviews/me'"));
  assert.ok(regRoute.includes("'/:slug/reports'"));
  assert.ok(regRoute.includes("'/moderation/reports'"));
  assert.ok(regRoute.includes("'/moderation/reports/:id'"));
  assert.ok(creatorRoute.includes('totalInstalls'));
  assert.ok(creatorRoute.includes('weeklyInstalls'));
  assert.ok(creatorRoute.includes('totalComponents'));
});

test('frontend detail and creator pages link 2 ways and keep accessible form fields', () => {
  const detailSrc = fs.readFileSync('registry/public/js/detail.js', 'utf8');
  const creatorSrc = fs.readFileSync('registry/public/js/creator.js', 'utf8');
  const creatorHtml = fs.readFileSync('registry/public/creator.html', 'utf8');

  // Two-way linking
  assert.ok(detailSrc.includes('/registry/creator.html?handle='));
  assert.ok(creatorSrc.includes('/registry/component.html?name='));

  // Key sections
  assert.ok(detailSrc.includes('Dependencies'));
  assert.ok(detailSrc.includes('Available Versions & Rollback'));
  assert.ok(detailSrc.includes('Ratings & Reviews'));
  assert.ok(detailSrc.includes('Report Component'));
  assert.ok(detailSrc.includes("ratingSelect.id = 'review-rating'"));
  assert.ok(detailSrc.includes("commentInput.id = 'review-comment'"));
  assert.ok(detailSrc.includes("reasonSelect.id = 'report-reason'"));
  assert.ok(detailSrc.includes("detailsInput.id = 'report-details'"));
  assert.ok(creatorHtml.includes('id="creator-profile"'));
});

test('CLI outdated and update commands handle lockfile, upgrades, and up-to-date state', async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'boodoo-reg-test-'));
  const prevCwd = process.cwd();
  const prevFetch = globalThis.fetch;

  try {
    process.chdir(tmpDir);

    // No lockfile case
    await handleRegistryCommand('outdated', []);

    // Usage error when update has no slug
    await assert.rejects(() => handleRegistryCommand('update', []), /Usage:/);

    // Seed lockfile with an outdated component
    const lockPath = path.join(tmpDir, '.boodoo-registry.json');
    fs.writeFileSync(
      lockPath,
      JSON.stringify({ components: { 'my-card': { version: '1.0.0' } } }, null, 2)
    );

    globalThis.fetch = async (url) => {
      const s = String(url);
      if (s.endsWith('/api/registry/my-card')) {
        return {
          ok: true,
          json: async () => ({ component: { latestVersion: '1.2.0' } }),
        };
      }
      if (s.endsWith('/api/registry/my-card/install')) {
        return {
          ok: true,
          json: async () => ({
            slug: 'my-card',
            version: '1.2.0',
            files: { 'components/my-card/index.html': '<div>Updated</div>' },
          }),
        };
      }
      return { ok: false, status: 404, json: async () => ({ error: 'Not found' }) };
    };

    await handleRegistryCommand('outdated', []);
    await handleRegistryCommand('update', ['my-card']);

    const updatedLock = JSON.parse(fs.readFileSync(lockPath, 'utf8'));
    assert.equal(updatedLock.components['my-card'].version, '1.2.0');
    assert.equal(
      fs.readFileSync(path.join(tmpDir, 'components/my-card/index.html'), 'utf8'),
      '<div>Updated</div>'
    );

    // Already up to date paths
    await handleRegistryCommand('outdated', []);
    await handleRegistryCommand('update', ['my-card']);
  } finally {
    globalThis.fetch = prevFetch;
    process.chdir(prevCwd);
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
