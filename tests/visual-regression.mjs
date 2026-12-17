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

const server = http.createServer((req, res) => {
  const reqPath = (req.url || '/').split('?')[0];
  let filePath = path.join(rootDir, 'site', reqPath === '/' ? 'index.html' : reqPath);
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    filePath = path.join(rootDir, reqPath);
  }
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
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
];

for (const p of pages) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await context.newPage();
  await page.goto(p.url, { waitUntil: 'networkidle' });
  if (p.theme === 'dark') {
    await page.evaluate(() => document.documentElement.setAttribute('data-boodoo-theme', 'dark'));
  }
  const outPath = path.join(outDir, `${p.name}.png`);
  await page.screenshot({ path: outPath, fullPage: false });
  console.log(`Captured ${p.name}.png`);
  await context.close();
}

await browser.close();
server.close();
