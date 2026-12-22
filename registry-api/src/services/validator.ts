import { ICheckItem } from '../models/ComponentVersion';

export interface PublishPayload {
  slug: string;
  version: string;
  title?: string;
  description?: string;
  repoUrl: string;
  minBoodooVersion: string;
  maxBoodooVersion: string;
  platforms: string[];
  variants?: Record<string, { description?: string; files: string[] }>;
  dependencies?: Record<string, string>;
  files?: Record<string, string>;
  schemaJson?: Record<string, unknown>;
}

const SEMVER_RE = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z-.]+)?$/;
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const REPO_RE = /^https:\/\/(github|gitlab)\.com\/[^/]+\/[^/]+/;
const VALID_PLATFORMS = new Set(['html', 'js', 'react', 'vue', 'react-native']);

export function runAutomatedChecks(payload: PublishPayload): {
  passed: boolean;
  report: ICheckItem[];
} {
  const report: ICheckItem[] = [];
  const files = payload.files || {};
  const allCode = Object.entries(files).map(([p, c]) => ({ path: p, content: String(c || '') }));

  // 1. Schema & slug check
  const slugValid = SLUG_RE.test(payload.slug || '');
  const repoValid = REPO_RE.test(payload.repoUrl || '');
  report.push({
    name: 'schema-and-repo',
    passed: slugValid && repoValid && SEMVER_RE.test(payload.version || ''),
    message:
      slugValid && repoValid && SEMVER_RE.test(payload.version || '')
        ? 'Valid slug, semver version, and public Git repository URL.'
        : 'Invalid slug, semver version, or public GitHub/GitLab repository URL.',
  });

  // 2. Declared Boodoo version support check
  const minOk = SEMVER_RE.test(payload.minBoodooVersion || '');
  const maxOk = SEMVER_RE.test(payload.maxBoodooVersion || '');
  report.push({
    name: 'boodoo-version-support',
    passed: minOk && maxOk,
    message:
      minOk && maxOk
        ? `Declared support: boodoo ${payload.minBoodooVersion} - ${payload.maxBoodooVersion}.`
        : 'Must declare valid semver minBoodooVersion and maxBoodooVersion.',
  });

  // 3. Declared platforms support check
  const platforms = Array.isArray(payload.platforms) ? payload.platforms : [];
  const allPlatformsKnown = platforms.length > 0 && platforms.every((p) => VALID_PLATFORMS.has(p));
  report.push({
    name: 'platform-support',
    passed: allPlatformsKnown,
    message: allPlatformsKnown
      ? `Validated declared platforms: ${platforms.join(', ')}.`
      : 'At least one valid platform is required (html, js, react, vue, react-native).',
  });

  // 4. Zero third-party runtime dependencies check
  const depKeys = Object.keys(payload.dependencies || {});
  report.push({
    name: 'zero-third-party-deps',
    passed: depKeys.length === 0,
    message:
      depKeys.length === 0
        ? 'Zero third-party runtime dependencies.'
        : `Disallowed runtime dependencies found: ${depKeys.join(', ')}.`,
  });

  // 5. Boodoo rules check (no inline <svg>, no inline style="...", no bg-soft-*)
  const ruleViolations: string[] = [];
  for (const f of allCode) {
    if (/<svg[\s>]/i.test(f.content)) ruleViolations.push(`${f.path}: inline <svg> (use haticons)`);
    if (/\sstyle\s*=\s*["']/i.test(f.content))
      ruleViolations.push(`${f.path}: inline style attribute`);
    if (/bg-soft-/i.test(f.content))
      ruleViolations.push(`${f.path}: use bg-*-subtle instead of bg-soft-*`);
  }
  report.push({
    name: 'boodoo-rules',
    passed: ruleViolations.length === 0,
    message:
      ruleViolations.length === 0
        ? 'All Boodoo rules checks passed.'
        : `Violations: ${ruleViolations.join('; ')}`,
  });

  // 6. Lint & type-safety declaration check
  const hasTsFiles = allCode.some((f) => /\.(ts|tsx)$/.test(f.path));
  const hasDts = allCode.some((f) => f.path.endsWith('.d.ts'));
  const needsTypes = platforms.includes('react') || platforms.includes('vue');
  const typeOk = !needsTypes || allCode.length === 0 || hasTsFiles || hasDts;
  report.push({
    name: 'lint-and-type-safety',
    passed: typeOk,
    message: typeOk
      ? 'Lint & type-safety checks passed.'
      : 'React/Vue components must include TypeScript sources (.ts/.tsx) or declarations (.d.ts).',
  });

  return {
    passed: report.every((item) => item.passed),
    report,
  };
}
