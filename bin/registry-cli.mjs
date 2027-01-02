import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import readline from 'node:readline';
import { fileURLToPath, URLSearchParams } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const BOODOO_RAW_BASE = 'https://raw.githubusercontent.com/prashmaybe/boodoo/main';

const BUILTIN_EXAMPLES = [
  {
    name: 'example:layouts/dashboard',
    layer: 'example',
    stacks: ['html'],
    description: 'Responsive dashboard layout example',
    files: ['examples/layouts/dashboard/index.html', 'examples/layouts/dashboard/README.md'],
  },
  {
    name: 'example:react/accordion',
    layer: 'example',
    stacks: ['react'],
    description: 'React accordion example',
    files: ['examples/react/accordion/AccordionExample.jsx', 'examples/react/accordion/README.md'],
  },
  {
    name: 'example:react/modal',
    layer: 'example',
    stacks: ['react'],
    description: 'React modal example',
    files: ['examples/react/modal/ModalExample.jsx', 'examples/react/modal/README.md'],
  },
  {
    name: 'example:react-native/button',
    layer: 'example',
    stacks: ['react-native'],
    description: 'React Native button example',
    files: [
      'examples/react-native/button/ButtonExample.js',
      'examples/react-native/button/README.md',
    ],
  },
  {
    name: 'example:react-native/card',
    layer: 'example',
    stacks: ['react-native'],
    description: 'React Native card example',
    files: ['examples/react-native/card/CardExample.js', 'examples/react-native/card/README.md'],
  },
  {
    name: 'example:vanilla-js/bottom-sheet',
    layer: 'example',
    stacks: ['html'],
    description: 'Vanilla JS bottom sheet example',
    files: [
      'examples/vanilla-js/bottom-sheet/index.html',
      'examples/vanilla-js/bottom-sheet/README.md',
    ],
  },
  {
    name: 'example:vanilla-js/combobox',
    layer: 'example',
    stacks: ['html'],
    description: 'Vanilla JS combobox example',
    files: ['examples/vanilla-js/combobox/index.html', 'examples/vanilla-js/combobox/README.md'],
  },
  {
    name: 'example:vanilla-js/command-palette',
    layer: 'example',
    stacks: ['html'],
    description: 'Vanilla JS command palette example',
    files: [
      'examples/vanilla-js/command-palette/index.html',
      'examples/vanilla-js/command-palette/README.md',
    ],
  },
  {
    name: 'example:vanilla-js/data-table',
    layer: 'example',
    stacks: ['html'],
    description: 'Vanilla JS data table example',
    files: [
      'examples/vanilla-js/data-table/index.html',
      'examples/vanilla-js/data-table/README.md',
    ],
  },
  {
    name: 'example:vanilla-js/dropdown',
    layer: 'example',
    stacks: ['html'],
    description: 'Vanilla JS dropdown example',
    files: ['examples/vanilla-js/dropdown/index.html', 'examples/vanilla-js/dropdown/README.md'],
  },
  {
    name: 'example:vanilla-js/dropzone',
    layer: 'example',
    stacks: ['html'],
    description: 'Vanilla JS dropzone example',
    files: ['examples/vanilla-js/dropzone/index.html', 'examples/vanilla-js/dropzone/README.md'],
  },
  {
    name: 'example:vanilla-js/form-validation',
    layer: 'example',
    stacks: ['html'],
    description: 'Vanilla JS form validation example',
    files: [
      'examples/vanilla-js/form-validation/index.html',
      'examples/vanilla-js/form-validation/README.md',
    ],
  },
  {
    name: 'example:vanilla-js/modal',
    layer: 'example',
    stacks: ['html'],
    description: 'Vanilla JS modal example',
    files: ['examples/vanilla-js/modal/index.html', 'examples/vanilla-js/modal/README.md'],
  },
  {
    name: 'example:vanilla-js/navbar',
    layer: 'example',
    stacks: ['html'],
    description: 'Vanilla JS navbar example',
    files: ['examples/vanilla-js/navbar/index.html', 'examples/vanilla-js/navbar/README.md'],
  },
  {
    name: 'example:vanilla-js/toast',
    layer: 'example',
    stacks: ['html'],
    description: 'Vanilla JS toast example',
    files: ['examples/vanilla-js/toast/index.html', 'examples/vanilla-js/toast/README.md'],
  },
  {
    name: 'example:vue/dropdown',
    layer: 'example',
    stacks: ['vue'],
    description: 'Vue dropdown example',
    files: ['examples/vue/dropdown/DropdownExample.vue', 'examples/vue/dropdown/README.md'],
  },
  {
    name: 'example:vue/modal',
    layer: 'example',
    stacks: ['vue'],
    description: 'Vue modal example',
    files: ['examples/vue/modal/ModalExample.vue', 'examples/vue/modal/README.md'],
  },
];

function getBuiltinTemplates() {
  const indexPath = path.resolve(__dirname, '../templates/index.json');
  if (!fs.existsSync(indexPath)) return [];
  try {
    const data = JSON.parse(fs.readFileSync(indexPath, 'utf8'));
    return (data.templates || []).map((t) => ({
      name: `template:${t.id}`,
      id: t.id,
      layer: 'template',
      category: t.category,
      stacks: t.platforms || ['html', 'react', 'vue'],
      description: t.description || t.name,
      repoPath: `templates/${t.path}`,
    }));
  } catch {
    return [];
  }
}

function getBuiltinItems() {
  return [...getBuiltinTemplates(), ...BUILTIN_EXAMPLES];
}

function resolveSafeDest(relPath) {
  const cwd = path.resolve(process.cwd());
  const dest = path.resolve(cwd, String(relPath || ''));
  const rel = path.relative(cwd, dest);
  if (!rel || rel.startsWith('..') || path.isAbsolute(rel)) {
    throw new Error(`Refusing to write outside working directory: ${relPath}`);
  }
  return dest;
}

async function installBuiltinItem(item, requestedStack) {
  let files = [];
  if (item.layer === 'template') {
    const allowedStacks = requestedStack ? [requestedStack] : item.stacks;
    const stackFileMap = {
      html: 'html/index.html',
      react: 'react/App.jsx',
      vue: 'vue/App.vue',
    };
    files = allowedStacks
      .filter((s) => stackFileMap[s])
      .map((s) => ({
        path: `${item.repoPath}/${stackFileMap[s]}`,
        stack: s,
      }));
  } else {
    files = (item.files || []).map((f) => ({ path: f }));
  }

  if (files.length === 0) {
    throw new Error(`No files found for stack "${requestedStack || 'any'}" in ${item.name}.`);
  }

  for (const file of files) {
    const rawUrl = `${BOODOO_RAW_BASE}/${file.path.replace(/^\/+/, '')}`;
    const res = await fetch(rawUrl);
    if (!res.ok) {
      throw new Error(`Failed to fetch ${rawUrl} (${res.status})`);
    }
    const content = await res.text();
    const dest = resolveSafeDest(file.path);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, content, 'utf8');
    console.log(`\x1b[32m✔ Added ${path.relative(process.cwd(), dest)} (${item.name})\x1b[0m`);
  }
}

const REGISTRY_URL = (process.env.BOODOO_REGISTRY_URL || 'https://api.boodooframework.com').replace(
  /\/+$/,
  ''
);
const RC_PATH = path.join(os.homedir(), '.boodoorc');

function ask(question, hidden = false) {
  if (!hidden) {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
    return new Promise((resolve) => {
      rl.question(`${question}: `, (answer) => {
        rl.close();
        resolve(answer.trim());
      });
    });
  }
  return new Promise((resolve) => {
    process.stdout.write(`${question}: `);
    const stdin = process.stdin;
    stdin.resume();
    stdin.setRawMode?.(true);
    let value = '';
    const onData = (char) => {
      const str = char.toString('utf8');
      if (str === '\r' || str === '\n') {
        stdin.setRawMode?.(false);
        stdin.removeListener('data', onData);
        stdin.pause();
        process.stdout.write('\n');
        resolve(value.trim());
      } else if (str === '\u0003') {
        stdin.setRawMode?.(false);
        stdin.pause();
        process.exit(1);
      } else if (str === '\u007f' || str === '\b') {
        value = value.slice(0, -1);
      } else {
        value += str;
      }
    };
    stdin.on('data', onData);
  });
}

function readRc() {
  if (!fs.existsSync(RC_PATH)) return {};
  try {
    return JSON.parse(fs.readFileSync(RC_PATH, 'utf8'));
  } catch {
    return {};
  }
}

function writeRc(data) {
  fs.writeFileSync(RC_PATH, JSON.stringify(data, null, 2), { encoding: 'utf8', mode: 0o600 });
}

let verboseMode = process.env.BOODOO_VERBOSE === '1' || process.env.BOODOO_VERBOSE === 'true';

async function apiRequest(endpoint, options = {}) {
  const timeoutMs = Number(process.env.BOODOO_API_TIMEOUT_MS) || 30000;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const method = options.method || 'GET';
  const url = `${REGISTRY_URL}${endpoint}`;
  const startTime = Date.now();
  if (verboseMode) {
    const bodyBytes = options.body ? Buffer.byteLength(options.body, 'utf8') : 0;
    console.log(`[verbose] → ${method} ${url}${bodyBytes ? ` (${bodyBytes} bytes)` : ''}`);
  }
  let res;
  try {
    res = await fetch(url, {
      ...options,
      signal: options.signal || controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      },
    });
    if (verboseMode) {
      console.log(`[verbose] ← ${res.status} ${res.statusText} (${Date.now() - startTime}ms)`);
    }
  } catch (err) {
    if (err.name === 'AbortError') {
      throw new Error(`Request to ${url} timed out after ${timeoutMs / 1000}s.`);
    }
    if (verboseMode) {
      console.log(
        `[verbose] ✖ ${method} ${url} failed after ${Date.now() - startTime}ms: ${err.message}`
      );
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
  const contentType = res.headers.get('content-type') || '';
  const body = contentType.includes('application/json') ? await res.json().catch(() => ({})) : {};
  if (!res.ok) {
    if (res.status === 401 && !body.error && !body.message) {
      throw new Error('Invalid email or password.');
    }
    if (
      (res.status === 502 || res.status === 503 || res.status === 504) &&
      !body.error &&
      !body.message
    ) {
      throw new Error(
        `Registry API is temporarily unavailable (HTTP ${res.status} from ${url}). Please try again later.`
      );
    }
    if (res.status === 429 && !body.error && !body.message) {
      throw new Error(`Too many requests (HTTP 429 from ${url}). Please wait and retry.`);
    }
    let msg =
      body.error ||
      body.message ||
      `Request failed (${res.status}${res.statusText ? ` ${res.statusText}` : ''})`;
    if (body.checkReport) {
      if (Array.isArray(body.checkReport)) {
        const lines = body.checkReport.map((item) => {
          if (item && item.warning) {
            return `  \x1b[33m⚠ ${item.name}: ${item.message}\x1b[0m`;
          }
          if (item && item.passed) {
            return `  \x1b[32m✔ ${item.name}: ${item.message}\x1b[0m`;
          }
          return `  \x1b[31m✖ ${item?.name || 'check'}: ${item?.message || 'Failed'}\x1b[0m`;
        });
        msg += `\n${lines.join('\n')}`;
      } else {
        const reportStr =
          typeof body.checkReport === 'string'
            ? body.checkReport
            : JSON.stringify(body.checkReport, null, 2);
        msg += `\n${reportStr}`;
      }
    }
    throw new Error(msg);
  }
  return body;
}

function getAuthToken(args = []) {
  const tokenIdx = args.indexOf('--token');
  if (tokenIdx !== -1 && args[tokenIdx + 1]) {
    return args[tokenIdx + 1];
  }
  if (process.env.BOODOO_TOKEN) {
    return process.env.BOODOO_TOKEN;
  }
  return readRc().token || null;
}

function compareSemver(a, b) {
  const pa = String(a).split('-')[0].split('.').map(Number);
  const pb = String(b).split('-')[0].split('.').map(Number);
  for (let i = 0; i < 3; i++) {
    const da = pa[i] || 0;
    const db = pb[i] || 0;
    if (da !== db) return da < db ? -1 : 1;
  }
  return 0;
}

function getLocalBoodooVersion() {
  const pkgPath = path.resolve(process.cwd(), 'package.json');
  if (!fs.existsSync(pkgPath)) return null;
  try {
    const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
    const raw =
      pkg.dependencies?.boodoo || pkg.devDependencies?.boodoo || pkg.peerDependencies?.boodoo;
    if (!raw) return null;
    const match = String(raw).match(/\d+\.\d+\.\d+/);
    return match ? match[0] : null;
  } catch {
    return null;
  }
}

function loadManifestAndPayload() {
  const manifestPath = path.resolve(process.cwd(), 'registry.json');
  if (!fs.existsSync(manifestPath)) {
    throw new Error(
      'No registry.json found in the current directory. Run `create-boodoo init` to create one.'
    );
  }
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  const payload = { ...manifest };
  if (Array.isArray(manifest.files)) {
    const filesMap = {};
    for (const relPath of manifest.files) {
      const entryPath = typeof relPath === 'string' ? relPath : relPath.path;
      const fullPath = path.resolve(process.cwd(), entryPath);
      if (!fs.existsSync(fullPath)) {
        throw new Error(`File listed in registry.json not found: ${entryPath}`);
      }
      filesMap[entryPath] = fs.readFileSync(fullPath, 'utf8');
    }
    payload.files = filesMap;
  }
  return { manifest, payload };
}

async function validateManifestPayload(manifest) {
  const minVer = manifest.minBoodooVersion;
  const maxVer = manifest.maxBoodooVersion;
  if (minVer && maxVer && compareSemver(minVer, maxVer) > 0) {
    throw new Error(
      `Invalid boodoo version range: minBoodooVersion (${minVer}) is greater than maxBoodooVersion (${maxVer}).`
    );
  }
  const declaredVersions = [minVer, maxVer].filter(Boolean);
  if (declaredVersions.length > 0) {
    try {
      const npmRes = await fetch('https://registry.npmjs.org/boodoo');
      if (!npmRes.ok) {
        console.warn(
          `\x1b[33m⚠ Could not verify boodoo versions on npm (HTTP ${npmRes.status}). Continuing...\x1b[0m`
        );
      } else {
        const npmData = await npmRes.json();
        const available = new Set(Object.keys(npmData.versions || {}));
        const latest = npmData['dist-tags']?.latest;
        const invalid = declaredVersions.filter((v) => !available.has(v));
        if (invalid.length > 0) {
          throw new Error(
            `Declared boodoo version(s) not found on npm: ${invalid.join(', ')}.${latest ? ` Latest available: ${latest}` : ''}`
          );
        }
        console.log(
          `\x1b[32m✔ boodoo-version-availability: Verified ${declaredVersions.join(' - ')} exist on npm.\x1b[0m`
        );
      }
    } catch (err) {
      if (err.message?.startsWith('Declared boodoo version(s) not found')) {
        throw err;
      }
      console.warn(
        `\x1b[33m⚠ Could not verify boodoo versions on npm (${err.message}). Continuing...\x1b[0m`
      );
    }
  }
}

export async function handleRegistryCommand(cmd, args) {
  if (args.includes('--verbose') || args.includes('-v')) {
    verboseMode = true;
  }
  switch (cmd) {
    case 'register': {
      const { token, username: currentUser } = readRc();
      if (token) {
        throw new Error(
          `Already logged in${currentUser ? ` as ${currentUser}` : ''}. Run \`create-boodoo logout\` first.`
        );
      }
      const handle = await ask('Username (handle)');
      const displayName = await ask('Display name');
      const email = await ask('Email');
      const githubHandle = await ask('GitHub handle (optional)');
      const password = await ask('Password (min 8 chars)', true);
      const data = await apiRequest('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          handle,
          displayName,
          email,
          password,
          ...(githubHandle ? { githubHandle } : {}),
        }),
      });
      const user = data.creator || data.user || {};
      const registeredUser = user.handle || user.username || handle;
      writeRc({ ...readRc(), token: data.token, username: registeredUser });
      console.log(`\x1b[32m✔ Registered and logged in as ${registeredUser}\x1b[0m`);
      return;
    }

    case 'login': {
      const { token, username: currentUser } = readRc();
      if (token) {
        throw new Error(
          `Already logged in${currentUser ? ` as ${currentUser}` : ''}. Run \`create-boodoo logout\` first.`
        );
      }
      const email = await ask('Email');
      const password = await ask('Password', true);
      const data = await apiRequest('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      const user = data.creator || data.user || {};
      const loggedInUser = user.handle || user.username || user.email || email;
      writeRc({ ...readRc(), token: data.token, username: loggedInUser });
      console.log(`\x1b[32m✔ Logged in as ${loggedInUser}\x1b[0m`);
      return;
    }

    case 'logout': {
      const rc = readRc();
      if (!rc.token) {
        console.log('Not currently logged in.');
        return;
      }
      delete rc.token;
      delete rc.username;
      writeRc(rc);
      console.log('\x1b[32m✔ Logged out.\x1b[0m');
      return;
    }

    case 'forgot-password': {
      const email = await ask('Email');
      const data = await apiRequest('/api/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email }),
      });
      console.log(`\x1b[32m✔ ${data.message || 'Password reset requested.'}\x1b[0m`);
      if (data.resetToken) {
        console.log(`\x1b[33mReset token (dev only): ${data.resetToken}\x1b[0m`);
      }
      return;
    }

    case 'reset-password': {
      const token = await ask('Reset token');
      const newPassword = await ask('New password (min 8 chars)', true);
      const data = await apiRequest('/api/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({ token, newPassword }),
      });
      console.log(`\x1b[32m✔ ${data.message || 'Password reset successfully.'}\x1b[0m`);
      return;
    }

    case 'whoami': {
      const { token } = readRc();
      if (!token) {
        throw new Error('Not logged in. Run `npx create-boodoo login` first.');
      }
      const data = await apiRequest('/api/auth/me', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const user = data.creator || data.user || {};
      const name = user.handle || user.username || 'unknown';
      const github = user.githubHandle ? ` — github: @${user.githubHandle}` : '';
      console.log(`${name} (${user.email || 'no email'})${github}`);
      return;
    }

    case 'init': {
      const manifestPath = path.resolve(process.cwd(), 'registry.json');
      const force = args.includes('--force');
      if (fs.existsSync(manifestPath) && !force) {
        throw new Error(
          'registry.json already exists in this directory. Use --force to overwrite.'
        );
      }
      const dirName = path
        .basename(process.cwd())
        .toLowerCase()
        .replace(/[^a-z0-9-]/g, '-');
      const template = {
        slug: dirName || 'my-component',
        title: dirName
          ? dirName.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
          : 'My Component',
        version: '1.0.0',
        minBoodooVersion: '1.0.0',
        maxBoodooVersion: '1.4.9',
        description: 'Describe your Boodoo component here.',
        category: 'general',
        platforms: ['html'],
        repoUrl: 'https://github.com/your-username/your-repo',
        files: [],
      };
      fs.writeFileSync(manifestPath, JSON.stringify(template, null, 2) + '\n', 'utf8');
      console.log(
        `\x1b[32m✔ Created ${path.relative(process.cwd(), manifestPath) || 'registry.json'}\x1b[0m`
      );
      return;
    }

    case 'validate': {
      const { manifest, payload } = loadManifestAndPayload();
      await validateManifestPayload(manifest);
      const slug = payload.slug || payload.name;
      const version = payload.version;
      const repoUrl = payload.repoUrl || payload.repository;
      const platforms = payload.platforms || payload.stacks || [];
      const errors = [];
      if (!slug || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug))
        errors.push('Invalid or missing slug.');
      if (!version || !/^\d+\.\d+\.\d+(?:-[0-9A-Za-z-.]+)?$/.test(version))
        errors.push('Invalid or missing semver version.');
      if (!repoUrl || !/^https:\/\/(github|gitlab)\.com\/[^/]+\/[^/]+/.test(repoUrl))
        errors.push('Invalid or missing public GitHub/GitLab repoUrl.');
      if (!Array.isArray(platforms) || platforms.length === 0)
        errors.push('At least one platform is required (html, js, react, vue, react-native).');
      if (errors.length > 0) {
        throw new Error(
          `Validation failed:\n${errors.map((e) => `  \x1b[31m✖ ${e}\x1b[0m`).join('\n')}`
        );
      }
      console.log(`\x1b[32m✔ registry.json is valid (${slug}@${version})\x1b[0m`);
      return;
    }

    case 'publish': {
      const dryRun = args.includes('--dry-run');
      const token = getAuthToken(args);
      if (!dryRun && !token) {
        throw new Error('Not logged in. Run `create-boodoo login` or set BOODOO_TOKEN.');
      }
      const { manifest, payload } = loadManifestAndPayload();
      await validateManifestPayload(manifest);
      if (dryRun) {
        console.log(
          `\x1b[32m✔ Dry run complete for ${payload.slug || payload.name}@${payload.version} (${Object.keys(payload.files || {}).length} file(s))\x1b[0m`
        );
        return;
      }

      const slug = payload.slug || payload.name;
      console.log(`Publishing ${slug}@${payload.version} to ${REGISTRY_URL}...`);
      let data;
      try {
        data = await apiRequest('/api/registry', {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
          body: JSON.stringify(payload),
        });
      } catch (err) {
        if (slug && /already exists/i.test(err.message || '')) {
          console.log(
            `\x1b[33m⚠ Component "${slug}" already exists. Publishing new version ${payload.version}...\x1b[0m`
          );
          data = await apiRequest(`/api/registry/${encodeURIComponent(slug)}/versions`, {
            method: 'POST',
            headers: { Authorization: `Bearer ${token}` },
            body: JSON.stringify(payload),
          });
        } else {
          throw err;
        }
      }
      console.log(
        `\x1b[32m✔ ${data.message || `Published ${data.component?.slug || slug}@${data.version?.version || manifest.version}`}\x1b[0m`
      );
      return;
    }

    case 'unpublish':
    case 'delete': {
      const slug = args.find((a) => !a.startsWith('-'));
      if (!slug) {
        throw new Error('Usage: create-boodoo unpublish <slug>');
      }
      const token = getAuthToken(args);
      if (!token) {
        throw new Error('Not logged in. Run `create-boodoo login` or set BOODOO_TOKEN.');
      }
      await apiRequest(`/api/registry/${encodeURIComponent(slug)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      console.log(`\x1b[32m✔ Unpublished "${slug}"\x1b[0m`);
      return;
    }

    case 'info':
    case 'view': {
      const slug = args.find((a) => !a.startsWith('-'));
      if (!slug) {
        throw new Error('Usage: create-boodoo info <slug>');
      }
      const data = await apiRequest(`/api/registry/${encodeURIComponent(slug)}`);
      const c = data.component || data;
      const versions = Array.isArray(data.versions) ? data.versions : [];
      const latest = versions[0];
      console.log(`\n${c.title || c.slug} (${c.slug}@${c.latestVersion || c.version})`);
      if (c.description) console.log(`  ${c.description}`);
      if (latest?.minBoodooVersion || latest?.maxBoodooVersion) {
        console.log(
          `  Boodoo:    ${latest.minBoodooVersion || '?'} – ${latest.maxBoodooVersion || '?'}`
        );
      }
      console.log(`  Platforms: ${(c.platforms || c.stacks || []).join(', ') || '—'}`);
      if (c.repoUrl || c.repository) console.log(`  Repo:      ${c.repoUrl || c.repository}`);
      if (c.creatorId?.handle) console.log(`  Author:    @${c.creatorId.handle}`);
      if (versions.length > 0) {
        console.log(`  Versions:  ${versions.map((v) => v.version).join(', ')}`);
      }
      if (latest?.files && typeof latest.files === 'object') {
        const fileList = Array.isArray(latest.files) ? latest.files : Object.keys(latest.files);
        if (fileList.length > 0) {
          console.log(`  Files:     ${fileList.join(', ')}`);
        }
      }
      console.log('');
      return;
    }

    case 'help': {
      console.log(`
Boodoo Registry CLI Commands:
  create-boodoo register              Register a new creator account
  create-boodoo login                 Log in with email and password
  create-boodoo logout                Log out and clear saved token
  create-boodoo forgot-password       Request a password reset token
  create-boodoo reset-password        Reset password using a reset token
  create-boodoo whoami                Show currently logged-in creator
  create-boodoo init [--force]        Create a starter registry.json
  create-boodoo validate              Validate registry.json & boodoo versions
  create-boodoo publish [--dry-run]   Publish component or new version
  create-boodoo unpublish <slug>      Unpublish a component you own
  create-boodoo info <slug>           Inspect component metadata & versions
  create-boodoo add <slug>[@ver]      Install a component (--stack, --variant)
  create-boodoo list                  List registry & built-in components
  create-boodoo search <query>        Search registry components

Options:
  --token <token>                     Auth token override (or BOODOO_TOKEN env)
  --dry-run                           Validate without publishing
`);
      return;
    }

    case 'add': {
      const rawTarget = args[0];
      if (!rawTarget) {
        throw new Error(
          'Usage: npx create-boodoo add <component-name>[@version] [--stack <stack>] [--variant <variant>]'
        );
      }
      const [name, requestedVersion] = rawTarget.split('@');
      const stackIdx = args.indexOf('--stack');
      const requestedStack = stackIdx !== -1 ? args[stackIdx + 1] : null;
      const variantIdx = args.indexOf('--variant');
      let requestedVariant = variantIdx !== -1 ? args[variantIdx + 1] : null;

      const versionQs = requestedVersion ? `?version=${encodeURIComponent(requestedVersion)}` : '';
      const builtinMatch = getBuiltinItems().find((item) => item.name === name);
      if (builtinMatch) {
        await installBuiltinItem(builtinMatch, requestedStack);
        return;
      }

      // Match plain core component slugs (e.g. "modal", "card", "button") against built-in examples
      const slugLower = name.toLowerCase();
      const coreMatches = BUILTIN_EXAMPLES.filter((item) => {
        const base = item.name.split('/').pop()?.toLowerCase();
        if (base !== slugLower) return false;
        if (requestedStack && !item.stacks.includes(requestedStack)) return false;
        return true;
      });
      if (coreMatches.length > 0) {
        for (const match of coreMatches) {
          await installBuiltinItem(match, requestedStack);
        }
        return;
      }
      const componentResp = await apiRequest(
        `/api/registry/${encodeURIComponent(name)}/install${versionQs}`
      );
      const component = componentResp.component || componentResp;

      // Warn if local project's boodoo version is outside declared range
      const localVer = getLocalBoodooVersion();
      if (localVer) {
        const minVer = component.minBoodooVersion;
        const maxVer = component.maxBoodooVersion;
        if (
          (minVer && compareSemver(localVer, minVer) < 0) ||
          (maxVer && compareSemver(localVer, maxVer) > 0)
        ) {
          console.warn(
            `\x1b[33m⚠ Warning: Your project uses boodoo ${localVer}, but ${component.slug || name}@${component.version} declares support for ${minVer || '?'} – ${maxVer || '?'}.\x1b[0m`
          );
        }
      }

      // New API returns files as { path: content } directly
      if (
        component.files &&
        !Array.isArray(component.files) &&
        typeof component.files === 'object'
      ) {
        const variantMap =
          component.variants && typeof component.variants === 'object' ? component.variants : null;
        let allowedPaths = null;
        if (variantMap && requestedVariant && requestedVariant !== 'all') {
          const spec = variantMap[requestedVariant];
          if (!spec || !Array.isArray(spec.files)) {
            throw new Error(
              `Unknown variant "${requestedVariant}". Available: ${Object.keys(variantMap).join(', ')}`
            );
          }
          allowedPaths = new Set(spec.files.map((p) => String(p).replace(/^\/+/, '')));
        }
        const entries = Object.entries(component.files).filter(([relPath]) => {
          const normalized = relPath.replace(/^\/+/, '');
          if (allowedPaths && !allowedPaths.has(normalized)) return false;
          if (requestedStack && !normalized.startsWith(`${requestedStack}/`)) return false;
          return true;
        });
        if (entries.length === 0) {
          throw new Error(
            `No files found for stack "${requestedStack || 'any'}"${requestedVariant ? ` / variant "${requestedVariant}"` : ''} in ${component.slug || name}@${component.version}.`
          );
        }
        for (const [relPath, content] of entries) {
          const dest = resolveSafeDest(relPath);
          fs.mkdirSync(path.dirname(dest), { recursive: true });
          fs.writeFileSync(dest, String(content), 'utf8');
          console.log(
            `\x1b[32m✔ Added ${path.relative(process.cwd(), dest)} (${component.slug || name}@${component.version})\x1b[0m`
          );
        }
        return;
      }

      const repoUrl = (component.repository || component.repoUrl || '').replace(/\/+$/, '');
      let rawBase = component.rawBaseUrl ? component.rawBaseUrl.replace(/\/+$/, '') : '';
      if (!rawBase) {
        const ghMatch = repoUrl.match(/^https:\/\/github\.com\/([^/]+)\/([^/]+)$/);
        let parsedRepoUrl = null;
        try {
          parsedRepoUrl = new URL(repoUrl);
        } catch {
          parsedRepoUrl = null;
        }
        if (ghMatch) {
          rawBase = `https://raw.githubusercontent.com/${ghMatch[1]}/${ghMatch[2]}/main`;
        } else if (parsedRepoUrl && parsedRepoUrl.hostname === 'gitlab.com') {
          rawBase = `${repoUrl}/-/raw/main`;
        } else {
          rawBase = `${repoUrl}/raw/main`;
        }
      }

      const variantMap =
        component.variants && typeof component.variants === 'object' ? component.variants : null;
      const variantKeys = variantMap ? Object.keys(variantMap) : [];
      if (variantKeys.length === 0 && requestedVariant && requestedVariant !== 'default') {
        throw new Error(
          `Component "${component.name}@${component.version}" does not define variants (only "default" is available).`
        );
      }
      if (variantKeys.length > 0 && !requestedVariant) {
        console.log(`\nAvailable variants for ${component.name}:`);
        variantKeys.forEach((key, idx) => {
          const desc = variantMap[key]?.description ? ` â€” ${variantMap[key].description}` : '';
          console.log(`  ${idx + 1}. ${key}${desc}`);
        });
        console.log(`  ${variantKeys.length + 1}. all â€” Install all variants`);
        const choice = await ask(`Choose variant [1-${variantKeys.length + 1}] (default: 1)`);
        const num = Number.parseInt(choice, 10);
        if (!choice) {
          requestedVariant = variantKeys[0];
        } else if (!Number.isNaN(num) && num >= 1 && num <= variantKeys.length) {
          requestedVariant = variantKeys[num - 1];
        } else if (!Number.isNaN(num) && num === variantKeys.length + 1) {
          requestedVariant = 'all';
        } else if (choice === 'all' || variantKeys.includes(choice)) {
          requestedVariant = choice;
        } else {
          throw new Error(
            `Invalid variant selection "${choice}" for ${component.name}@${component.version}. Available: ${variantKeys.join(', ')}, all`
          );
        }
      }

      let files = requestedStack
        ? component.files.filter((f) => f.stack === requestedStack)
        : component.files;

      if (variantMap && requestedVariant && requestedVariant !== 'all') {
        const variantSpec = variantMap[requestedVariant];
        if (!variantSpec || !Array.isArray(variantSpec.files)) {
          throw new Error(
            `Unknown variant "${requestedVariant}" for ${component.name}@${component.version}. Available: ${variantKeys.join(', ')}`
          );
        }
        const allowed = new Set(variantSpec.files.map((p) => p.replace(/^\/+/, '')));
        files = files.filter((f) => {
          const filePath = typeof f === 'string' ? f : f.path;
          return allowed.has(String(filePath).replace(/^\/+/, ''));
        });
      }

      if (files.length === 0) {
        throw new Error(
          `No files found for stack "${requestedStack || 'any'}"${requestedVariant ? ` / variant "${requestedVariant}"` : ''} in ${component.name}@${component.version}.`
        );
      }

      for (const file of files) {
        const rawUrl = `${rawBase}/${file.path.replace(/^\/+/, '')}`;
        const res = await fetch(rawUrl);
        if (!res.ok) {
          throw new Error(`Failed to fetch ${rawUrl} (${res.status})`);
        }
        const content = await res.text();
        const dest = resolveSafeDest(file.target || file.path);
        fs.mkdirSync(path.dirname(dest), { recursive: true });
        fs.writeFileSync(dest, content, 'utf8');
        console.log(
          `\x1b[32m✔ Added ${path.relative(process.cwd(), dest)} (${component.name}@${component.version})\x1b[0m`
        );
      }
      return;
    }

    case 'list':
    case 'ls': {
      const params = new URLSearchParams();
      const layerIdx = args.indexOf('--layer');
      const stackIdx = args.indexOf('--stack');
      const layerFilter = layerIdx !== -1 ? args[layerIdx + 1] : null;
      const stackFilter = stackIdx !== -1 ? args[stackIdx + 1] : null;
      if (layerFilter) params.set('layer', layerFilter);
      if (stackFilter) params.set('stack', stackFilter);
      const qs = params.toString() ? `?${params.toString()}` : '';

      let items = [];
      try {
        const data = await apiRequest(`/api/registry${qs}`);
        items = data.components || data.items || [];
      } catch {
        items = [];
      }

      const builtins = getBuiltinItems().filter((item) => {
        if (layerFilter && item.layer !== layerFilter) return false;
        if (stackFilter && !item.stacks.includes(stackFilter)) return false;
        return true;
      });

      if (items.length === 0 && builtins.length === 0) {
        console.log('No components found in the registry.');
        return;
      }

      if (items.length > 0) {
        console.log(`Registry components (${items.length}):`);
        for (const item of items) {
          console.log(
            `- ${item.name}@${item.version} [${item.layer}] (${(item.stacks || []).join(', ')}) â€” ${item.description}`
          );
        }
      }

      const templates = builtins.filter((b) => b.layer === 'template');
      if (templates.length > 0) {
        console.log(`\nBuilt-in templates (${templates.length}):`);
        for (const t of templates) {
          console.log(`- ${t.name} [template] (${t.stacks.join(', ')}) â€” ${t.description}`);
        }
      }

      const examples = builtins.filter((b) => b.layer === 'example');
      if (examples.length > 0) {
        console.log(`\nBuilt-in examples (${examples.length}):`);
        for (const e of examples) {
          console.log(`- ${e.name} [example] (${e.stacks.join(', ')}) â€” ${e.description}`);
        }
      }
      return;
    }

    case 'search': {
      const query = args.join(' ').trim();
      const qLower = query.toLowerCase();
      const qs = query ? `?q=${encodeURIComponent(query)}` : '';
      let items = [];
      try {
        const data = await apiRequest(`/api/registry${qs}`);
        items = data.components || data.items || [];
      } catch {
        items = [];
      }

      const matchingBuiltins = getBuiltinItems().filter(
        (b) =>
          !qLower ||
          b.name.toLowerCase().includes(qLower) ||
          b.description.toLowerCase().includes(qLower) ||
          b.stacks.some((s) => s.toLowerCase().includes(qLower))
      );

      if (items.length === 0 && matchingBuiltins.length === 0) {
        console.log('No matching components found.');
        return;
      }
      for (const item of items) {
        console.log(
          `- ${item.name}@${item.version} [${item.layer}] (${item.stacks.join(', ')}) â€” ${item.description}`
        );
      }
      for (const b of matchingBuiltins) {
        console.log(`- ${b.name} [${b.layer}] (${b.stacks.join(', ')}) â€” ${b.description}`);
      }
      return;
    }

    case 'outdated': {
      const lockPath = path.resolve(process.cwd(), '.boodoo-registry.json');
      if (!fs.existsSync(lockPath)) {
        console.log('No .boodoo-registry.json found in the current directory.');
        return;
      }
      const lock = JSON.parse(fs.readFileSync(lockPath, 'utf8'));
      const entries = Object.entries(lock.components || {});
      if (entries.length === 0) {
        console.log('No registry components recorded.');
        return;
      }
      let outdatedCount = 0;
      for (const [slug, meta] of entries) {
        try {
          const data = await apiRequest(`/api/registry/${encodeURIComponent(slug)}`);
          const latest = data.component?.latestVersion || data.version;
          const current = meta?.version || 'unknown';
          if (latest && latest !== current) {
            outdatedCount += 1;
            console.log(`- ${slug}: ${current} -> ${latest}`);
          }
        } catch (err) {
          console.log(`- ${slug}: failed to check (${err.message})`);
        }
      }
      if (outdatedCount === 0) {
        console.log('\x1b[32m✔ All installed registry components are up to date.\x1b[0m');
      } else {
        console.log(`\nRun \`npx create-boodoo update <slug>\` to upgrade.`);
      }
      return;
    }

    case 'update': {
      const targetSlug = args[0]?.trim();
      if (!targetSlug) {
        throw new Error('Usage: npx create-boodoo update <slug>');
      }
      const cleanSlug = targetSlug.split('@')[0];
      const lockPath = path.resolve(process.cwd(), '.boodoo-registry.json');
      const lock = fs.existsSync(lockPath)
        ? JSON.parse(fs.readFileSync(lockPath, 'utf8'))
        : { components: {} };
      const current = lock.components?.[cleanSlug]?.version || null;
      const installData = await apiRequest(
        `/api/registry/${encodeURIComponent(cleanSlug)}/install`
      );
      if (current && current === installData.version) {
        console.log(`\x1b[32m✔ ${cleanSlug} is already at latest version (${current}).\x1b[0m`);
        return;
      }
      console.log(
        `Updating ${cleanSlug}${current ? ` from ${current}` : ''} to ${installData.version}...`
      );
      const files = installData.files || {};
      for (const [relPath, content] of Object.entries(files)) {
        const dest = path.resolve(process.cwd(), relPath);
        fs.mkdirSync(path.dirname(dest), { recursive: true });
        fs.writeFileSync(dest, String(content), 'utf8');
        console.log(`  + ${relPath}`);
      }
      lock.components = lock.components || {};
      lock.components[cleanSlug] = {
        version: installData.version,
        updatedAt: new Date().toISOString(),
      };
      fs.writeFileSync(lockPath, JSON.stringify(lock, null, 2) + '\n', 'utf8');
      console.log(`\x1b[32m✔ Updated ${cleanSlug} to v${installData.version}\x1b[0m`);
      return;
    }

    case 'outdated': {
      const lockPath = path.resolve(process.cwd(), '.boodoo-registry.json');
      if (!fs.existsSync(lockPath)) {
        console.log('No .boodoo-registry.json found in the current directory.');
        return;
      }
      const lock = JSON.parse(fs.readFileSync(lockPath, 'utf8'));
      const entries = Object.entries(lock.components || {});
      if (entries.length === 0) {
        console.log('No registry components recorded.');
        return;
      }
      let outdatedCount = 0;
      for (const [slug, meta] of entries) {
        try {
          const data = await apiRequest(`/api/registry/${encodeURIComponent(slug)}`);
          const latest = data.component?.latestVersion || data.version;
          const current = meta?.version || 'unknown';
          if (latest && latest !== current) {
            outdatedCount += 1;
            console.log(`- ${slug}: ${current} -> ${latest}`);
          }
        } catch (err) {
          console.log(`- ${slug}: failed to check (${err.message})`);
        }
      }
      if (outdatedCount === 0) {
        console.log('\x1b[32m✔ All installed registry components are up to date.\x1b[0m');
      } else {
        console.log(`\nRun \`npx create-boodoo update <slug>\` to upgrade.`);
      }
      return;
    }

    case 'update': {
      const targetSlug = args[0]?.trim();
      if (!targetSlug) {
        throw new Error('Usage: npx create-boodoo update <slug>');
      }
      const cleanSlug = targetSlug.split('@')[0];
      const lockPath = path.resolve(process.cwd(), '.boodoo-registry.json');
      const lock = fs.existsSync(lockPath)
        ? JSON.parse(fs.readFileSync(lockPath, 'utf8'))
        : { components: {} };
      const current = lock.components?.[cleanSlug]?.version || null;
      const installData = await apiRequest(
        `/api/registry/${encodeURIComponent(cleanSlug)}/install`
      );
      if (current && current === installData.version) {
        console.log(`\x1b[32m✔ ${cleanSlug} is already at latest version (${current}).\x1b[0m`);
        return;
      }
      console.log(
        `Updating ${cleanSlug}${current ? ` from ${current}` : ''} to ${installData.version}...`
      );
      const files = installData.files || {};
      for (const [relPath, content] of Object.entries(files)) {
        const dest = path.resolve(process.cwd(), relPath);
        fs.mkdirSync(path.dirname(dest), { recursive: true });
        fs.writeFileSync(dest, String(content), 'utf8');
        console.log(`  + ${relPath}`);
      }
      lock.components = lock.components || {};
      lock.components[cleanSlug] = {
        version: installData.version,
        updatedAt: new Date().toISOString(),
      };
      fs.writeFileSync(lockPath, JSON.stringify(lock, null, 2) + '\n', 'utf8');
      console.log(`\x1b[32m✔ Updated ${cleanSlug} to v${installData.version}\x1b[0m`);
      return;
    }

    default:
      throw new Error(`Unknown registry command: ${cmd}`);
  }
}
