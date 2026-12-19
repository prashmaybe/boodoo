#!/usr/bin/env node
// =====================================================================
// Boodoo Community Registry CLI helper
// Usage:
//   node build/registry-cli.mjs add <slug>
//   node build/registry-cli.mjs add <slug>@<version>
// =====================================================================

import fs from 'node:fs';
import path from 'node:path';

const REGISTRY_API = process.env.BOODOO_REGISTRY_URL || 'https://api.boodooframework.com';

async function main() {
  const [, , cmd, spec] = process.argv;
  if (cmd !== 'add' || !spec) {
    console.log('Usage: create-boodoo add <component-slug>[@<version>]');
    process.exit(1);
  }

  const [slug, version] = spec.split('@');
  const query = version ? `?version=${encodeURIComponent(version)}` : '';
  const url = `${REGISTRY_API}/api/registry/${encodeURIComponent(slug)}/install${query}`;

  const res = await fetch(url);
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    console.error(`Failed to fetch ${spec}: ${err.error || res.status}`);
    process.exit(1);
  }

  const pkg = await res.json();
  const targetDir = path.resolve(process.cwd(), 'src', 'boodoo-components', pkg.slug);
  fs.mkdirSync(targetDir, { recursive: true });

  const entries = Object.entries(pkg.files || {});
  for (const [relPath, content] of entries) {
    const fullPath = path.join(targetDir, relPath);
    fs.mkdirSync(path.dirname(fullPath), { recursive: true });
    fs.writeFileSync(fullPath, String(content), 'utf8');
  }

  fs.writeFileSync(
    path.join(targetDir, 'boodoo.component.json'),
    JSON.stringify(pkg.schemaJson || pkg, null, 2) + '\n',
    'utf8'
  );

  console.log(`Installed ${pkg.slug}@${pkg.version} → ${targetDir}`);
  console.log(`Compatible with boodoo ${pkg.minBoodooVersion} - ${pkg.maxBoodooVersion}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
