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
    const dest = path.resolve(process.cwd(), file.path);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, content, 'utf8');
    console.log(`\x1b[32mâœ” Added ${path.relative(process.cwd(), dest)} (${item.name})\x1b[0m`);
  }
}

const REGISTRY_URL = (process.env.BOODOO_REGISTRY_URL || 'https://api.boodooframework.com').replace(
  /\/+$/,
  ''
);
const RC_PATH = path.join(os.homedir(), '.boodoorc');

function ask(question, hidden = false) {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  return new Promise((resolve) => {
    if (!hidden) {
      rl.question(`${question}: `, (answer) => {
        rl.close();
        resolve(answer.trim());
      });
      return;
    }
    process.stdout.write(`${question}: `);
    const stdin = process.stdin;
    stdin.setRawMode?.(true);
    let value = '';
    const onData = (char) => {
      const str = char.toString('utf8');
      if (str === '\r' || str === '\n') {
        stdin.setRawMode?.(false);
        stdin.removeListener('data', onData);
        process.stdout.write('\n');
        rl.close();
        resolve(value.trim());
      } else if (str === '\u0003') {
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
  fs.writeFileSync(RC_PATH, JSON.stringify(data, null, 2), 'utf8');
}

async function apiRequest(endpoint, options = {}) {
  const res = await fetch(`${REGISTRY_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(body.error || `Request failed (${res.status})`);
  }
  return body;
}

export async function handleRegistryCommand(cmd, args) {
  switch (cmd) {
    case 'register': {
      const username = await ask('Username');
      const email = await ask('Email');
      const githubHandle = await ask('GitHub handle');
      const password = await ask('Password (min 8 chars)', true);
      const data = await apiRequest('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({ username, email, githubHandle, password }),
      });
      writeRc({ ...readRc(), token: data.token, username: data.user.username });
      console.log(`\x1b[32mâœ” Registered and logged in as ${data.user.username}\x1b[0m`);
      return;
    }

    case 'login': {
      const username = await ask('Username or Email');
      const password = await ask('Password', true);
      const data = await apiRequest('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ username, password }),
      });
      writeRc({ ...readRc(), token: data.token, username: data.user.username });
      console.log(`\x1b[32mâœ” Logged in as ${data.user.username}\x1b[0m`);
      return;
    }

    case 'whoami': {
      const { token } = readRc();
      if (!token) {
        throw new Error('Not logged in. Run `npx create-boodoo login` first.');
      }
      const data = await apiRequest('/api/auth/whoami', {
        headers: { Authorization: `Bearer ${token}` },
      });
      console.log(
        `${data.user.username} (${data.user.email}) â€” github: @${data.user.githubHandle}`
      );
      return;
    }

    case 'publish': {
      const { token } = readRc();
      if (!token) {
        throw new Error('Not logged in. Run `npx create-boodoo login` first.');
      }
      const manifestPath = path.resolve(process.cwd(), 'registry.json');
      if (!fs.existsSync(manifestPath)) {
        throw new Error('No registry.json found in the current directory.');
      }
      const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
      const data = await apiRequest('/api/components/publish', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: JSON.stringify(manifest),
      });
      console.log(`\x1b[32mâœ” ${data.message}\x1b[0m`);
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
      const component = await apiRequest(`/api/components/${encodeURIComponent(name)}${versionQs}`);

      const repoUrl = component.repository.replace(/\/+$/, '');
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
        const dest = path.resolve(process.cwd(), file.target || file.path);
        fs.mkdirSync(path.dirname(dest), { recursive: true });
        fs.writeFileSync(dest, content, 'utf8');
        console.log(
          `\x1b[32mâœ” Added ${path.relative(process.cwd(), dest)} (${component.name}@${component.version})\x1b[0m`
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
        const data = await apiRequest(`/api/components${qs}`);
        items = data.items || [];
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
        const data = await apiRequest(`/api/components${qs}`);
        items = data.items || [];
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

    default:
      throw new Error(`Unknown registry command: ${cmd}`);
  }
}
