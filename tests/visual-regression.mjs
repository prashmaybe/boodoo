// Lightweight Playwright visual snapshot runner for Boodoo Web UI.
// Screenshots are written to tests/visual-snapshots/ (gitignored) and uploaded as CI artifacts.
import { chromium } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const rootDir = process.cwd();
const outDir = path.join(rootDir, 'tests', 'visual-snapshots');
fs.mkdirSync(outDir, { recursive: true });

const mimeTypes = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
};

function indexFiles(baseDir, prefix = '') {
  const map = new Map();
  if (!fs.existsSync(baseDir)) return map;
  for (const entry of fs.readdirSync(baseDir, { withFileTypes: true })) {
    const fullPath = path.join(baseDir, entry.name);
    const relPath = prefix ? `${prefix}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      for (const [k, v] of indexFiles(fullPath, relPath)) {
        map.set(k, v);
      }
    } else if (entry.isFile()) {
      map.set(relPath, fullPath);
    }
  }
  return map;
}

const siteFiles = indexFiles(path.resolve(rootDir, 'site'));
const distFiles = indexFiles(path.resolve(rootDir, 'dist'), 'dist');

const server = http.createServer((req, res) => {
  let reqPath;
  try {
    reqPath = decodeURIComponent((req.url || '/').split('?')[0]);
  } catch {
    res.writeHead(400);
    res.end('Bad request');
    return;
  }
  const key = path.posix
    .normalize(reqPath === '/' ? 'index.html' : reqPath)
    .replace(/^(\.\.\/)+/, '')
    .replace(/^\/+/, '');
  const filePath = siteFiles.get(key) || distFiles.get(key);
  if (!filePath) {
    res.writeHead(404);
    res.end('Not found');
    return;
  }
  const ext = path.extname(filePath);
  res.writeHead(200, { 'Content-Type': mimeTypes[ext] || 'application/octet-stream' });
  fs.createReadStream(filePath).pipe(res);
});

await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const { port } = server.address();
const baseUrl = `http://127.0.0.1:${port}`;

const browser = await chromium.launch();
const pages = [
  { name: 'home-light', url: `${baseUrl}/index.html`, theme: 'light' },
  { name: 'home-dark', url: `${baseUrl}/index.html`, theme: 'dark' },
  { name: 'studio-light', url: `${baseUrl}/examples/studio/index.html`, theme: 'light' },
  { name: 'studio-dark', url: `${baseUrl}/examples/studio/index.html`, theme: 'dark' },
];

let AxeBuilder = null;
try {
  ({ default: AxeBuilder } = await import('@axe-core/playwright'));
} catch {
  // @axe-core/playwright is optional locally; CI installs it or skips axe checks gracefully
}

const a11yReport = [];

for (const p of pages) {
  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    reducedMotion: 'reduce',
  });
  const page = await context.newPage();
  await page.goto(p.url, { waitUntil: 'networkidle' });
  if (p.theme === 'dark') {
    await page.evaluate(() => document.documentElement.setAttribute('data-boodoo-theme', 'dark'));
    await page.waitForTimeout(100);
  }

  // Keyboard navigation & focus management check
  await page.keyboard.press('Tab');
  const activeTag = await page.evaluate(() => document.activeElement?.tagName || 'BODY');
  if (activeTag === 'BODY') {
    throw new Error(`Keyboard Tab focus failed on ${p.name}: activeElement remained BODY`);
  }

  // Optional axe-core WCAG 2.2 AA & contrast audit
  let violations = [];
  if (AxeBuilder) {
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag22aa'])
      .analyze();
    violations = results.violations.filter((v) => v.impact === 'critical' || v.impact === 'serious');
    if (violations.length > 0) {
      console.error(`A11y violations on ${p.name}:`, violations.map((v) => v.id));
      for (const v of violations) {
        console.error(`  [${v.id}] ${v.help} (${v.impact}):`);
        for (const node of v.nodes.slice(0, 5)) {
          console.error(`    - ${node.target.join(' ')}: ${node.failureSummary?.split('\n')[0] || ''}`);
        }
      }
      process.exitCode = 1;
    }
  }

  a11yReport.push({ page: p.name, theme: p.theme, activeTagAfterTab: activeTag, seriousOrCriticalViolations: violations.length });

  const outPath = path.join(outDir, `${p.name}.png`);
  await page.screenshot({ path: outPath, fullPage: false });
  console.log(`Captured ${p.name}.png (Tab -> ${activeTag}, a11y violations: ${violations.length})`);
  await context.close();
}

fs.writeFileSync(path.join(outDir, 'a11y-report.json'), JSON.stringify(a11yReport, null, 2));

await browser.close();
server.close();
