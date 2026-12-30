#!/usr/bin/env node

/**
 * create-boodoo CLI
 * Instant project scaffolder with boodoo pre-configured (JS & TS supported)
 */

import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';
import { fileURLToPath } from 'node:url';
import { handleRegistryCommand } from './registry-cli.mjs';

const pkgJson = JSON.parse(fs.readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
const BOODOO_VERSION = pkgJson.version;

export function prompt(question, defaultVal = '') {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  return new Promise((resolve) => {
    rl.question(`${question} ${defaultVal ? `(${defaultVal}): ` : ': '}`, (answer) => {
      rl.close();
      resolve(answer.trim() || defaultVal);
    });
  });
}

export function parseArgs(rawArgs = []) {
  let projectName = '';
  let template = '';
  let platform = '';
  let lang = ''; // 'js' | 'ts'
  let withAi = false;

  for (let i = 0; i < rawArgs.length; i++) {
    const arg = rawArgs[i];
    if (arg === '--ts' || arg === '--typescript') {
      lang = 'ts';
    } else if (arg === '--js' || arg === '--javascript') {
      lang = 'js';
    } else if (arg === '--ai' || arg === '--with-ai') {
      withAi = true;
    } else if (arg.startsWith('--template=')) {
      template = arg.split('=')[1];
    } else if (arg === '-t' || arg === '--template') {
      template = rawArgs[++i] || '';
    } else if (arg.startsWith('--platform=')) {
      platform = arg.split('=')[1];
    } else if (arg === '-p' || arg === '--platform') {
      platform = rawArgs[++i] || '';
    } else if (!arg.startsWith('-') && !projectName) {
      projectName = arg;
    }
  }

  // Normalize template name/alias to option number '1'-'10'
  const tMap = {
    1: '1',
    html: '1',
    sass: '1',
    html5: '1',
    2: '2',
    vite: '2',
    vanilla: '2',
    3: '3',
    next: '3',
    nextjs: '3',
    react: '3',
    4: '4',
    electron: '4',
    desktop: '4',
    5: '5',
    angular: '5',
    ng: '5',
    6: '6',
    cordova: '6',
    phonegap: '6',
    7: '7',
    meteor: '7',
    meteorjs: '7',
    8: '8',
    photon: '8',
    9: '9',
    rnw: '9',
    'react-native-web': '9',
    10: '10',
    expo: '10',
    rn: '10',
    'react-native': '10',
    mobile: '10',
    11: '11',
    admin: '11',
    dashboard: '11',
    'react-admin': '11',
    'admin-dashboard': '11',
    12: '12',
    'vite-react': '12',
    'react-spa': '12',
    13: '13',
    vue: '13',
    vue3: '13',
    'vite-vue': '13',
    14: '14',
    svelte: '14',
    'vite-svelte': '14',
    15: '15',
    solid: '15',
    solidjs: '15',
    'vite-solid': '15',
    16: '16',
    astro: '16',
    17: '17',
    sveltekit: '17',
    18: '18',
    tauri: '18',
    19: '19',
    capacitor: '19',
    20: '20',
    'chrome-extension': '20',
    extension: '20',
  };

  const normalizedTemplate = template ? tMap[template.toLowerCase()] || template : '';

  return {
    projectName,
    template: normalizedTemplate,
    platform: platform.toLowerCase(),
    lang,
    withAi,
    isTs: lang === 'ts' ? true : lang === 'js' ? false : null,
  };
}

export function loadTemplateCatalog() {
  const catalogPath = path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    '../templates/index.json'
  );
  if (!fs.existsSync(catalogPath)) return { categories: [], templates: [] };
  return JSON.parse(fs.readFileSync(catalogPath, 'utf8'));
}

export function scaffoldUiTemplate({ targetDir, templateId, platform = 'html' }) {
  const catalog = loadTemplateCatalog();
  const entry = catalog.templates.find((t) => t.id === templateId);
  if (!entry) {
    throw new Error(`UI template "${templateId}" not found.`);
  }
  const normalizedPlatform = (platform || 'html').toLowerCase();
  if (!entry.platforms.includes(normalizedPlatform)) {
    throw new Error(
      `Platform "${normalizedPlatform}" is not supported for "${templateId}". Available: ${entry.platforms.join(', ')}`
    );
  }

  const templatesRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../templates');
  const srcDir = path.join(templatesRoot, entry.path, normalizedPlatform);
  if (!fs.existsSync(srcDir)) {
    throw new Error(`Template source directory not found: ${srcDir}`);
  }

  fs.mkdirSync(targetDir, { recursive: true });
  fs.cpSync(srcDir, targetDir, { recursive: true });

  const metaSrc = path.join(templatesRoot, entry.path, 'template.json');
  if (fs.existsSync(metaSrc)) {
    fs.copyFileSync(metaSrc, path.join(targetDir, 'template.json'));
  }

  return { template: entry, platform: normalizedPlatform, targetDir };
}

export function scaffoldProject({
  targetDir,
  projectName,
  choice = '1',
  isTs = false,
  withAi = false,
}) {
  fs.mkdirSync(targetDir, { recursive: true });

  if (withAi) {
    const aiMdc = `# Boodoo AI Developer Rules

Framework: boodoo (mobile-first, responsive CSS, vanilla JS, React/Vue/React Native adapters, design tokens)
Version: ${BOODOO_VERSION}

## Core Rules:
1. Wrap text strings in semantic elements (<p>, <span>, <h1>-<h6>, <label>), never naked inside layout <div> containers.
2. Every form input, select, or textarea must include an id or name attribute.
3. Use dynamic tokens via var(--boodoo-*) rather than hardcoded hex colors.
4. Programmatically managed components (Modals, Toasts, Dropzones) must call .dispose() when destroyed.
5. In React Native, use StyleSheet.create() exclusively and never pass inline style objects (style={{...}}).
`;
    fs.mkdirSync(path.join(targetDir, '.cursor', 'rules'), { recursive: true });
    fs.writeFileSync(path.join(targetDir, '.cursor', 'rules', 'boodoo.mdc'), aiMdc);
    fs.writeFileSync(path.join(targetDir, 'CLAUDE.md'), aiMdc);
  }

  let templateName = 'HTML5 + Sass Starter';
  let startCmd = 'npm start';

  if (choice === '2') {
    // 2) Vite + Vanilla
    templateName = 'Vite + Vanilla';
    startCmd = 'npm run dev';

    const pkg = {
      name: projectName,
      private: true,
      version: '0.0.0',
      type: 'module',
      scripts: {
        dev: 'vite',
        build: isTs ? 'tsc && vite build' : 'vite build',
        preview: 'vite preview',
      },
      dependencies: {
        boodoo: `^${BOODOO_VERSION}`,
      },
      devDependencies: {
        vite: '^5.0.0',
        ...(isTs ? { typescript: '^5.4.2' } : {}),
      },
    };
    fs.writeFileSync(path.join(targetDir, 'package.json'), JSON.stringify(pkg, null, 2));

    if (isTs) {
      fs.mkdirSync(path.join(targetDir, 'src'), { recursive: true });

      const tsconfig = {
        compilerOptions: {
          target: 'ES2022',
          useDefineForClassFields: true,
          module: 'ESNext',
          lib: ['ES2022', 'DOM', 'DOM.Iterable'],
          skipLibCheck: true,
          moduleResolution: 'bundler',
          resolveJsonModule: true,
          isolatedModules: true,
          noEmit: true,
          strict: true,
          noUnusedLocals: true,
          noUnusedParameters: true,
          noFallthroughCasesInSwitch: true,
        },
        include: ['src'],
      };
      fs.writeFileSync(path.join(targetDir, 'tsconfig.json'), JSON.stringify(tsconfig, null, 2));

      fs.writeFileSync(
        path.join(targetDir, 'src', 'vite-env.d.ts'),
        `/// <reference types="vite/client" />\n`
      );

      const mainTs = `import 'boodoo/css';
import boodoo from 'boodoo';

document.getElementById('btn-demo')?.addEventListener('click', () => {
  boodoo.toast('Hello from boodoo TypeScript!', { title: 'Notification', variant: 'primary' });
});
`;
      fs.writeFileSync(path.join(targetDir, 'src', 'main.ts'), mainTs);

      const html = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${projectName}</title>
  </head>
  <body>
    <div class="container py-5">
      <div class="card p-4 shadow-sm text-center">
        <h1 class="text-primary mb-3">Welcome to ${projectName}!</h1>
        <p class="text-muted">Built with boodoo design system, Vite &amp; TypeScript.</p>
        <div class="d-flex justify-content-center gap-2 mt-3">
          <button type="button" class="btn btn-primary" id="btn-demo">Click Me</button>
          <a href="https://boodooframework.com" target="_blank" rel="noopener" class="btn btn-outline-secondary">Documentation</a>
        </div>
      </div>
    </div>
    <script type="module" src="/src/main.ts"></script>
  </body>
</html>`;
      fs.writeFileSync(path.join(targetDir, 'index.html'), html);
    } else {
      // JavaScript
      const html = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${projectName}</title>
  </head>
  <body>
    <div class="container py-5">
      <div class="card p-4 shadow-sm text-center">
        <h1 class="text-primary mb-3">Welcome to ${projectName}!</h1>
        <p class="text-muted">Built with boodoo design system and Vite.</p>
        <div class="d-flex justify-content-center gap-2 mt-3">
          <button type="button" class="btn btn-primary" id="btn-demo">Click Me</button>
          <a href="https://boodooframework.com" target="_blank" rel="noopener" class="btn btn-outline-secondary">Documentation</a>
        </div>
      </div>
    </div>
    <script type="module" src="/main.js"></script>
  </body>
</html>`;
      fs.writeFileSync(path.join(targetDir, 'index.html'), html);

      const mainJs = `import 'boodoo/css';
import boodoo from 'boodoo';

document.getElementById('btn-demo')?.addEventListener('click', () => {
  boodoo.toast('Hello from boodoo!', { title: 'Notification', variant: 'primary' });
});
`;
      fs.writeFileSync(path.join(targetDir, 'main.js'), mainJs);
    }
  } else if (choice === '3') {
    // 3) Next.js / React
    templateName = 'Next.js / React';
    startCmd = 'npm run dev';

    const pkg = {
      name: projectName,
      version: '0.1.0',
      private: true,
      scripts: {
        dev: 'next dev',
        build: 'next build',
        start: 'next start',
      },
      dependencies: {
        boodoo: `^${BOODOO_VERSION}`,
        next: '^14.2.0',
        react: '^18.3.0',
        'react-dom': '^18.3.0',
      },
      ...(isTs
        ? {
            devDependencies: {
              typescript: '^5.4.2',
              '@types/node': '^20.0.0',
              '@types/react': '^18.3.0',
              '@types/react-dom': '^18.3.0',
            },
          }
        : {}),
    };
    fs.writeFileSync(path.join(targetDir, 'package.json'), JSON.stringify(pkg, null, 2));
    fs.mkdirSync(path.join(targetDir, 'app'), { recursive: true });

    if (isTs) {
      const tsconfig = {
        compilerOptions: {
          lib: ['dom', 'dom.iterable', 'esnext'],
          allowJs: true,
          skipLibCheck: true,
          strict: true,
          noEmit: true,
          esModuleInterop: true,
          module: 'esnext',
          moduleResolution: 'bundler',
          resolveJsonModule: true,
          isolatedModules: true,
          jsx: 'preserve',
          incremental: true,
          plugins: [{ name: 'next' }],
          paths: {
            '@/*': ['./*'],
          },
        },
        include: ['next-env.d.ts', '**/*.ts', '**/*.tsx', '.next/types/**/*.ts'],
        exclude: ['node_modules'],
      };
      fs.writeFileSync(path.join(targetDir, 'tsconfig.json'), JSON.stringify(tsconfig, null, 2));

      fs.writeFileSync(
        path.join(targetDir, 'next-env.d.ts'),
        '/// <reference types="next" />\n/// <reference types="next/image-types/global" />\n'
      );

      const layout = `import 'boodoo/css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: '${projectName}',
  description: 'Built with boodoo framework and TypeScript',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
`;
      fs.writeFileSync(path.join(targetDir, 'app', 'layout.tsx'), layout);

      const page = `export default function Home() {
  return (
    <main className="container py-5">
      <div className="card p-5 text-center shadow-sm">
        <h1 className="text-primary mb-3">${projectName}</h1>
        <p className="text-muted">Next.js + TypeScript + boodoo UI framework</p>
      </div>
    </main>
  );
}
`;
      fs.writeFileSync(path.join(targetDir, 'app', 'page.tsx'), page);
    } else {
      // JavaScript
      const jsconfig = {
        compilerOptions: {
          paths: {
            '@/*': ['./*'],
          },
        },
      };
      fs.writeFileSync(path.join(targetDir, 'jsconfig.json'), JSON.stringify(jsconfig, null, 2));

      const layout = `import 'boodoo/css';

export const metadata = {
  title: '${projectName}',
  description: 'Built with boodoo framework',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
`;
      fs.writeFileSync(path.join(targetDir, 'app', 'layout.jsx'), layout);

      const page = `export default function Home() {
  return (
    <main className="container py-5">
      <div className="card p-5 text-center shadow-sm">
        <h1 className="text-primary mb-3">${projectName}</h1>
        <p className="text-muted">Next.js + boodoo UI framework</p>
      </div>
    </main>
  );
}
`;
      fs.writeFileSync(path.join(targetDir, 'app', 'page.jsx'), page);
    }
  } else if (choice === '4') {
    // 4) Electron Desktop App
    templateName = 'Electron Desktop App';
    startCmd = isTs ? 'npm run build && npm start' : 'npm start';

    const pkg = {
      name: projectName,
      version: '1.0.0',
      description: 'Cross-platform Electron desktop app powered by Boodoo design framework',
      main: isTs ? 'dist/main.js' : 'main.js',
      scripts: isTs
        ? {
            build: 'tsc',
            start: 'tsc && electron .',
            dev: 'tsc && electron .',
            watch: 'tsc -w',
          }
        : {
            start: 'electron .',
            dev: 'electron .',
          },
      dependencies: {
        boodoo: `^${BOODOO_VERSION}`,
      },
      devDependencies: {
        electron: '^32.0.0',
        ...(isTs
          ? {
              typescript: '^5.4.2',
              '@types/node': '^20.0.0',
            }
          : {}),
      },
    };
    fs.writeFileSync(path.join(targetDir, 'package.json'), JSON.stringify(pkg, null, 2));

    if (isTs) {
      fs.mkdirSync(path.join(targetDir, 'src'), { recursive: true });

      const tsconfig = {
        compilerOptions: {
          target: 'ES2022',
          module: 'CommonJS',
          lib: ['ES2022', 'DOM'],
          outDir: './dist',
          rootDir: './src',
          strict: true,
          esModuleInterop: true,
          skipLibCheck: true,
          forceConsistentCasingInFileNames: true,
        },
        include: ['src/**/*'],
      };
      fs.writeFileSync(path.join(targetDir, 'tsconfig.json'), JSON.stringify(tsconfig, null, 2));

      const mainTs = `import { app, BrowserWindow, ipcMain } from 'electron';
import path from 'node:path';

function createWindow(): void {
  const win = new BrowserWindow({
    width: 1040,
    height: 720,
    minWidth: 800,
    minHeight: 500,
    titleBarStyle: 'hidden',
    titleBarOverlay: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
    },
  });

  win.loadFile(path.join(__dirname, '../index.html'));

  ipcMain.on('window-minimize', () => win.minimize());
  ipcMain.on('window-maximize', () => {
    if (win.isMaximized()) {
      win.unmaximize();
    } else {
      win.maximize();
    }
  });
  ipcMain.on('window-close', () => win.close());
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
`;
      fs.writeFileSync(path.join(targetDir, 'src', 'main.ts'), mainTs);

      const preloadTs = `import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('electronAPI', {
  minimize: () => ipcRenderer.send('window-minimize'),
  maximize: () => ipcRenderer.send('window-maximize'),
  close: () => ipcRenderer.send('window-close'),
  platform: process.platform,
});
`;
      fs.writeFileSync(path.join(targetDir, 'src', 'preload.ts'), preloadTs);

      const rendererTs = `declare global {
  interface Window {
    electronAPI?: {
      minimize: () => void;
      maximize: () => void;
      close: () => void;
      platform: string;
    };
    boodoo?: any;
  }
}

document.addEventListener('DOMContentLoaded', () => {
  if (window.electronAPI?.platform) {
    const platform = window.electronAPI.platform === 'darwin' ? 'macos' : (window.electronAPI.platform === 'win32' ? 'windows' : 'linux');
    document.getElementById('app-window')?.setAttribute('data-boodoo-platform', platform);
  }

  document.getElementById('btn-win-min')?.addEventListener('click', () => {
    window.electronAPI?.minimize();
  });
  document.getElementById('btn-win-max')?.addEventListener('click', () => {
    window.electronAPI?.maximize();
  });
  document.getElementById('btn-win-close')?.addEventListener('click', () => {
    window.electronAPI?.close();
  });

  document.getElementById('btn-toast')?.addEventListener('click', () => {
    window.boodoo?.toast?.success?.('Electron TypeScript desktop app connected to Boodoo UI!', { title: 'Desktop Event' });
  });
});
`;
      fs.writeFileSync(path.join(targetDir, 'src', 'renderer.ts'), rendererTs);
    } else {
      // JavaScript
      const mainJs = `const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('node:path');

function createWindow() {
  const win = new BrowserWindow({
    width: 1040,
    height: 720,
    minWidth: 800,
    minHeight: 500,
    titleBarStyle: 'hidden',
    titleBarOverlay: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
    },
  });

  win.loadFile('index.html');

  ipcMain.on('window-minimize', () => win.minimize());
  ipcMain.on('window-maximize', () => {
    if (win.isMaximized()) {
      win.unmaximize();
    } else {
      win.maximize();
    }
  });
  ipcMain.on('window-close', () => win.close());
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
`;
      fs.writeFileSync(path.join(targetDir, 'main.js'), mainJs);

      const preloadJs = `const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  minimize: () => ipcRenderer.send('window-minimize'),
  maximize: () => ipcRenderer.send('window-maximize'),
  close: () => ipcRenderer.send('window-close'),
  platform: process.platform,
});
`;
      fs.writeFileSync(path.join(targetDir, 'preload.js'), preloadJs);

      const rendererJs = `// Electron Desktop Renderer
document.addEventListener('DOMContentLoaded', () => {
  if (window.electronAPI?.platform) {
    const platform = window.electronAPI.platform === 'darwin' ? 'macos' : (window.electronAPI.platform === 'win32' ? 'windows' : 'linux');
    document.getElementById('app-window')?.setAttribute('data-boodoo-platform', platform);
  }

  document.getElementById('btn-win-min')?.addEventListener('click', () => {
    window.electronAPI?.minimize();
  });
  document.getElementById('btn-win-max')?.addEventListener('click', () => {
    window.electronAPI?.maximize();
  });
  document.getElementById('btn-win-close')?.addEventListener('click', () => {
    window.electronAPI?.close();
  });

  document.getElementById('btn-toast')?.addEventListener('click', () => {
    window.boodoo?.toast?.success?.('Electron desktop app connected to Boodoo UI!', { title: 'Desktop Event' });
  });
});
`;
      fs.writeFileSync(path.join(targetDir, 'renderer.js'), rendererJs);
    }

    const scriptSrc = isTs ? 'dist/renderer.js' : 'renderer.js';
    const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="Content-Security-Policy" content="default-src 'self'; style-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net; font-src 'self' https://cdn.jsdelivr.net; script-src 'self';">
  <title>${projectName}</title>
  <!-- Boodoo CSS -->
  <link rel="stylesheet" href="node_modules/boodoo/dist/css/boodoo.min.css">
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/haticons@1.0.7/dist/css/haticons.min.css">
</head>
<body class="bg-light">

  <div class="native-window" id="app-window" data-boodoo-platform="windows">
    <!-- Draggable Custom Titlebar -->
    <header class="native-titlebar bg-white border-bottom">
      <div class="d-flex align-items-center gap-2">
        <span class="avatar avatar-xs bg-primary text-white"><span>B</span></span>
        <span class="fw-semibold">${projectName}</span>
      </div>
      <div class="native-titlebar-controls" id="titlebar-controls">
        <button type="button" class="native-titlebar-btn" id="btn-win-min" title="Minimize">—</button>
        <button type="button" class="native-titlebar-btn" id="btn-win-max" title="Maximize">▢</button>
        <button type="button" class="native-titlebar-btn native-titlebar-close" id="btn-win-close" title="Close">✕</button>
      </div>
    </header>

    <!-- Main Workspace Content -->
    <div class="native-window-content d-flex flex-grow-1">
      <!-- Boodoo Desktop Sidebar -->
      <aside class="sidebar" data-boodoo="sidebar" style="width: 240px; min-width: 240px;">
        <div class="sidebar-header">
          <span class="fw-bold">Desktop Navigation</span>
        </div>
        <ul class="sidebar-nav">
          <li class="sidebar-heading"><span>Overview</span></li>
          <li class="sidebar-item">
            <a href="#" class="sidebar-link active">
              <span class="sidebar-icon"><i class="hi-chart" aria-hidden="true"></i></span>
              <span class="sidebar-text">Dashboard</span>
            </a>
          </li>
          <li class="sidebar-item">
            <a href="#" class="sidebar-link">
              <span class="sidebar-icon"><i class="hi-folder" aria-hidden="true"></i></span>
              <span class="sidebar-text">Projects</span>
            </a>
          </li>
          <li class="sidebar-heading"><span>Preferences</span></li>
          <li class="sidebar-item">
            <a href="#" class="sidebar-link">
              <span class="sidebar-icon"><i class="hi-settings" aria-hidden="true"></i></span>
              <span class="sidebar-text">Settings</span>
            </a>
          </li>
        </ul>
      </aside>

      <!-- Main Panel -->
      <main class="flex-grow-1 p-2 bg-light overflow-auto">
        <div class="container-fluid">
          <div class="d-flex align-items-center justify-content-between mb-4">
            <div>
              <h1 class="h4 fw-bold mb-1">Welcome to ${projectName}</h1>
              <p class="text-muted mb-0">Cross-platform desktop application built with Electron, ${isTs ? 'TypeScript' : 'JavaScript'} &amp; Boodoo UI.</p>
            </div>
            <div class="d-flex gap-2">
              <button type="button" class="btn btn-sm btn-outline-secondary" data-boodoo-theme-toggle>Toggle Theme</button>
            </div>
          </div>

          <div class="row g-3 mb-4">
            <div class="col-md-4">
              <div class="card p-3 shadow-sm">
                <span class="text-muted">Active Engine</span>
                <h5 class="fw-bold mt-1 mb-0">Electron + Chromium</h5>
              </div>
            </div>
            <div class="col-md-4">
              <div class="card p-3 shadow-sm">
                <span class="text-muted">UI Framework</span>
                <h5 class="fw-bold mt-1 mb-0">Boodoo v${BOODOO_VERSION}</h5>
              </div>
            </div>
            <div class="col-md-4">
              <div class="card p-3 shadow-sm">
                <span class="text-muted">Language Stack</span>
                <h5 class="fw-bold mt-1 mb-0">${isTs ? 'TypeScript ~5.4' : 'Modern JavaScript'}</h5>
              </div>
            </div>
          </div>

          <div class="card p-4 shadow-sm mb-4">
            <h5 class="fw-bold mb-3">Interactive Components</h5>
            <p class="text-muted">Test Boodoo's pure vanilla JS components directly inside your Electron renderer.</p>
            <div class="d-flex gap-2">
              <button type="button" class="btn btn-primary" id="btn-toast">Trigger Toast Notification</button>
              <a href="https://boodooframework.com" target="_blank" rel="noopener" class="btn btn-outline-primary">Online Documentation</a>
            </div>
          </div>
        </div>
      </main>
    </div>
  </div>

  <!-- Boodoo JS -->
  <script src="node_modules/boodoo/dist/js/boodoo.js"></script>
  <script src="${scriptSrc}"></script>
</body>
</html>`;
    fs.writeFileSync(path.join(targetDir, 'index.html'), html);
  } else if (choice === '5') {
    // 5) Angular Starter
    templateName = 'Angular Starter';
    startCmd = 'npm start';

    const pkg = {
      name: projectName,
      version: '0.0.0',
      scripts: {
        ng: 'ng',
        start: 'ng serve',
        build: 'ng build',
        watch: 'ng build --watch --configuration development',
      },
      dependencies: {
        '@angular/animations': '^18.0.0',
        '@angular/common': '^18.0.0',
        '@angular/compiler': '^18.0.0',
        '@angular/core': '^18.0.0',
        '@angular/forms': '^18.0.0',
        '@angular/platform-browser': '^18.0.0',
        '@angular/platform-browser-dynamic': '^18.0.0',
        '@angular/router': '^18.0.0',
        boodoo: `^${BOODOO_VERSION}`,
        rxjs: '~7.8.0',
        tslib: '^2.3.0',
        'zone.js': '~0.14.3',
      },
      devDependencies: {
        '@angular-devkit/build-angular': '^18.0.0',
        '@angular/cli': '^18.0.0',
        '@angular/compiler-cli': '^18.0.0',
        typescript: '~5.4.2',
      },
    };
    fs.writeFileSync(path.join(targetDir, 'package.json'), JSON.stringify(pkg, null, 2));
    fs.mkdirSync(path.join(targetDir, 'src', 'app'), { recursive: true });

    const mainFile = isTs ? 'src/main.ts' : 'src/main.js';
    const angularJson = {
      $schema: './node_modules/@angular/cli/lib/config/schema.json',
      version: 1,
      newProjectRoot: 'projects',
      projects: {
        [projectName]: {
          projectType: 'application',
          root: '',
          sourceRoot: 'src',
          prefix: 'app',
          architect: {
            build: {
              builder: '@angular-devkit/build-angular:application',
              options: {
                outputPath: 'dist',
                index: 'src/index.html',
                browser: mainFile,
                styles: ['node_modules/boodoo/dist/css/boodoo.min.css', 'src/styles.css'],
                scripts: ['node_modules/boodoo/dist/js/boodoo.js'],
              },
            },
            serve: {
              builder: '@angular-devkit/build-angular:dev-server',
              configurations: {
                development: {
                  buildTarget: `${projectName}:build:development`,
                },
              },
              defaultConfiguration: 'development',
            },
          },
        },
      },
    };
    fs.writeFileSync(path.join(targetDir, 'angular.json'), JSON.stringify(angularJson, null, 2));

    const tsconfig = {
      compileOnSave: false,
      compilerOptions: {
        outDir: './dist/out-tsc',
        strict: isTs,
        allowJs: !isTs,
        checkJs: false,
        noImplicitOverride: isTs,
        noPropertyAccessFromIndexSignature: isTs,
        noImplicitReturns: isTs,
        noFallthroughCasesInSwitch: true,
        skipLibCheck: true,
        isolatedModules: true,
        esModuleInterop: true,
        experimentalDecorators: true,
        moduleResolution: 'bundler',
        importHelpers: true,
        target: 'ES2022',
        module: 'ES2022',
      },
      angularCompilerOptions: {
        enableI18nLegacyMessageIdFormat: false,
        strictInjectionParameters: true,
        strictInputAccessModifiers: isTs,
        strictTemplates: isTs,
      },
    };
    fs.writeFileSync(path.join(targetDir, 'tsconfig.json'), JSON.stringify(tsconfig, null, 2));

    const indexHtml = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>${projectName}</title>
  <base href="/">
  <meta name="viewport" content="width=device-width, initial-scale=1">
</head>
<body class="bg-light">
  <app-root></app-root>
</body>
</html>`;
    fs.writeFileSync(path.join(targetDir, 'src', 'index.html'), indexHtml);

    if (isTs) {
      const mainTs = `import { bootstrapApplication } from '@angular/platform-browser';
import { Component } from '@angular/core';

declare const boodoo: any;

@Component({
  selector: 'app-root',
  standalone: true,
  template: \`
    <div class="container py-5">
      <div class="card p-5 text-center shadow-sm">
        <h1 class="text-primary mb-3">{{ title }}</h1>
        <p class="text-muted">Angular Standalone Component (TypeScript) + boodoo design framework.</p>
        <div class="d-flex justify-content-center gap-2 mt-3">
          <button type="button" class="btn btn-primary" (click)="triggerToast()">Trigger Toast</button>
          <a href="https://boodooframework.com" target="_blank" rel="noopener" class="btn btn-outline-secondary">Docs</a>
        </div>
      </div>
    </div>
  \`,
})
export class AppComponent {
  title = '${projectName}';

  triggerToast() {
    if (typeof boodoo !== 'undefined') {
      boodoo.toast('Hello from Angular & boodoo!', { title: 'Angular App', variant: 'primary' });
    } else {
      alert('Hello from Angular & boodoo!');
    }
  }
}

bootstrapApplication(AppComponent).catch((err) => console.error(err));
`;
      fs.writeFileSync(path.join(targetDir, 'src', 'main.ts'), mainTs);
    } else {
      const mainJs = `import { bootstrapApplication } from '@angular/platform-browser';
import { Component } from '@angular/core';

@Component({
  selector: 'app-root',
  standalone: true,
  template: \`
    <div class="container py-5">
      <div class="card p-5 text-center shadow-sm">
        <h1 class="text-primary mb-3">{{ title }}</h1>
        <p class="text-muted">Angular Standalone Component (JavaScript) + boodoo design framework.</p>
        <div class="d-flex justify-content-center gap-2 mt-3">
          <button type="button" class="btn btn-primary" (click)="triggerToast()">Trigger Toast</button>
          <a href="https://boodooframework.com" target="_blank" rel="noopener" class="btn btn-outline-secondary">Docs</a>
        </div>
      </div>
    </div>
  \`,
})
export class AppComponent {
  title = '${projectName}';

  triggerToast() {
    if (typeof window !== 'undefined' && window.boodoo) {
      window.boodoo.toast('Hello from Angular JavaScript & boodoo!', { title: 'Angular App', variant: 'primary' });
    } else {
      alert('Hello from Angular JavaScript & boodoo!');
    }
  }
}

bootstrapApplication(AppComponent).catch((err) => console.error(err));
`;
      fs.writeFileSync(path.join(targetDir, 'src', 'main.js'), mainJs);
    }

    fs.writeFileSync(path.join(targetDir, 'src', 'styles.css'), `/* App styles */\n`);
  } else if (choice === '6') {
    // 6) Cordova & PhoneGap Hybrid Mobile App
    templateName = 'Cordova & PhoneGap Mobile';
    startCmd = isTs ? 'npm run build && npm start' : 'npm start';

    const pkg = {
      name: projectName,
      version: '1.0.0',
      description: 'Hybrid mobile app for Cordova & PhoneGap powered by boodoo',
      main: 'index.js',
      scripts: isTs
        ? {
            build: 'tsc',
            start: 'tsc && npx serve www',
            'build:android': 'tsc && cordova build android',
            'build:ios': 'tsc && cordova build ios',
          }
        : {
            start: 'npx serve www',
            'build:android': 'cordova build android',
            'build:ios': 'cordova build ios',
          },
      dependencies: {
        boodoo: `^${BOODOO_VERSION}`,
      },
      devDependencies: {
        sass: '^1.77.0',
        ...(isTs ? { typescript: '^5.4.2' } : {}),
      },
    };
    fs.writeFileSync(path.join(targetDir, 'package.json'), JSON.stringify(pkg, null, 2));

    const configXml = `<?xml version='1.0' encoding='utf-8'?>
<widget id="com.boodoo.${projectName.replace(/[^a-zA-Z0-9]/g, '')}" version="1.0.0" xmlns="http://www.w3.org/ns/widgets" xmlns:cdv="http://cordova.apache.org/ns/1.0">
    <name>${projectName}</name>
    <description>boodoo Cordova / PhoneGap Hybrid Mobile App (${isTs ? 'TypeScript' : 'JavaScript'})</description>
    <author email="boodoo@pebblebenders.com" href="https://boodooframework.com">boodoo Team</author>
    <content src="index.html" />
    <access origin="*" />
    <allow-intent href="http://*/*" />
    <allow-intent href="https://*/*" />
    <preference name="DisallowOverscroll" value="true" />
    <preference name="Orientation" value="portrait" />
</widget>`;
    fs.writeFileSync(path.join(targetDir, 'config.xml'), configXml);

    fs.mkdirSync(path.join(targetDir, 'www', 'css'), { recursive: true });
    fs.mkdirSync(path.join(targetDir, 'www', 'js'), { recursive: true });

    if (isTs) {
      fs.mkdirSync(path.join(targetDir, 'src'), { recursive: true });

      const tsconfig = {
        compilerOptions: {
          target: 'ES2022',
          module: 'ESNext',
          outDir: './www/js',
          rootDir: './src',
          strict: true,
          skipLibCheck: true,
        },
        include: ['src/**/*'],
      };
      fs.writeFileSync(path.join(targetDir, 'tsconfig.json'), JSON.stringify(tsconfig, null, 2));

      const srcTs = `declare global {
  interface Window {
    boodoo?: any;
  }
}

document.addEventListener('deviceready', onDeviceReady, false);

function onDeviceReady(): void {
  const statusEl = document.getElementById('device-status');
  if (statusEl) statusEl.textContent = 'Device Ready (TS)';

  document.getElementById('btn-notify')?.addEventListener('click', () => {
    window.boodoo?.toast?.success?.('Cordova TypeScript device bridges ready!', { title: 'Mobile Event' });
  });

  document.getElementById('btn-vibrate')?.addEventListener('click', () => {
    if (navigator.vibrate) {
      navigator.vibrate([100, 50, 100]);
    }
    window.boodoo?.toast?.('Haptic pulse sent!', { variant: 'info' });
  });
}
`;
      fs.writeFileSync(path.join(targetDir, 'src', 'index.ts'), srcTs);
    }

    const cordovaHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="initial-scale=1, width=device-width, viewport-fit=cover">
  <title>${projectName}</title>
  <link rel="stylesheet" href="../node_modules/boodoo/dist/css/boodoo.min.css">
  <style>
    body {
      padding-top: env(safe-area-inset-top);
      padding-bottom: env(safe-area-inset-bottom);
    }
  </style>
</head>
<body class="native-ios bg-light">
  <div class="native-navbar">
    <span class="fs-6 fw-bold">${projectName}</span>
    <span class="badge bg-primary" id="device-status">Ready</span>
  </div>

  <div class="container py-4">
    <div class="card p-3 shadow-sm mb-3">
      <h5 class="fw-semibold mb-1">Cordova &amp; PhoneGap Hybrid (${isTs ? 'TypeScript' : 'JavaScript'})</h5>
      <p class="text-muted small">Cross-platform mobile web app running inside WebViews with Boodoo UI styling.</p>
      <button type="button" class="btn btn-primary w-100 rounded-pill mb-2" id="btn-notify">Show Native Toast</button>
      <button type="button" class="btn btn-outline-secondary w-100 rounded-pill" id="btn-vibrate">Haptic Feedback</button>
    </div>
  </div>

  <script src="cordova.js"></script>
  <script src="../node_modules/boodoo/dist/js/boodoo.js"></script>
  <script src="js/index.js"></script>
</body>
</html>`;
    fs.writeFileSync(path.join(targetDir, 'www', 'index.html'), cordovaHtml);

    if (!isTs) {
      const cordovaJs = `document.addEventListener('deviceready', onDeviceReady, false);

function onDeviceReady() {
  const statusEl = document.getElementById('device-status');
  if (statusEl) statusEl.textContent = 'Device Ready';

  document.getElementById('btn-notify')?.addEventListener('click', () => {
    window.boodoo?.toast?.success?.('Cordova & PhoneGap device bridges ready!', { title: 'Mobile Event' });
  });

  document.getElementById('btn-vibrate')?.addEventListener('click', () => {
    if (navigator.vibrate) {
      navigator.vibrate([100, 50, 100]);
    }
    window.boodoo?.toast?.('Haptic pulse sent!', { variant: 'info' });
  });
}
`;
      fs.writeFileSync(path.join(targetDir, 'www', 'js', 'index.js'), cordovaJs);
    }
  } else if (choice === '7') {
    // 7) Meteor.js Full-Stack App
    templateName = 'Meteor.js Full-Stack App';
    startCmd = 'npm start';

    const pkg = {
      name: projectName,
      private: true,
      scripts: {
        start: 'meteor run',
      },
      dependencies: {
        '@babel/runtime': '^7.24.0',
        meteor: '^2.0.0',
        boodoo: `^${BOODOO_VERSION}`,
      },
      ...(isTs
        ? {
            devDependencies: {
              typescript: '^5.4.2',
              '@types/meteor': '^2.9.0',
            },
          }
        : {}),
    };
    fs.writeFileSync(path.join(targetDir, 'package.json'), JSON.stringify(pkg, null, 2));

    fs.mkdirSync(path.join(targetDir, 'client'), { recursive: true });
    fs.mkdirSync(path.join(targetDir, 'server'), { recursive: true });

    if (isTs) {
      const tsconfig = {
        compilerOptions: {
          target: 'ES2022',
          module: 'ESNext',
          moduleResolution: 'bundler',
          strict: true,
          skipLibCheck: true,
        },
      };
      fs.writeFileSync(path.join(targetDir, 'tsconfig.json'), JSON.stringify(tsconfig, null, 2));
    }

    const meteorHtml = `<head>
  <title>${projectName}</title>
  <meta name="viewport" content="width=device-width, initial-scale=1">
</head>

<body class="bg-light">
  {{> app}}
</body>

<template name="app">
  <div class="container py-5">
    <div class="card p-4 shadow-sm text-center">
      <h1 class="text-primary mb-3">${projectName}</h1>
      <p class="text-muted">Meteor Full-Stack Reactive App (${isTs ? 'TypeScript' : 'JavaScript'}) + boodoo UI framework</p>
      <div class="d-flex justify-content-center align-items-center gap-3 my-3">
        <button type="button" class="btn btn-primary" id="counter-btn">Clicks: {{counter}}</button>
        <button type="button" class="btn btn-outline-secondary" id="toast-btn">Trigger Toast</button>
      </div>
    </div>
  </div>
</template>`;
    fs.writeFileSync(path.join(targetDir, 'client', 'main.html'), meteorHtml);

    const clientCode = `import { Template } from 'meteor/templating';
import { ReactiveVar } from 'meteor/reactive-var';
import 'boodoo/css';
import boodoo from 'boodoo';

import './main.html';

Template.app.onCreated(function helloOnCreated() {
  this.counter = new ReactiveVar(0);
});

Template.app.helpers({
  counter() {
    return Template.instance().counter.get();
  },
});

Template.app.events({
  'click #counter-btn'(event, instance) {
    instance.counter.set(instance.counter.get() + 1);
  },
  'click #toast-btn'() {
    boodoo.toast('Reactive Meteor + Boodoo integration!', { title: 'Meteor Notification', variant: 'success' });
  },
});
`;
    const clientFileName = isTs ? 'client/main.ts' : 'client/main.js';
    fs.writeFileSync(path.join(targetDir, clientFileName), clientCode);

    const serverCode = `import { Meteor } from 'meteor/meteor';

Meteor.startup(() => {
  console.log('${projectName} started with Boodoo framework.');
});
`;
    const serverFileName = isTs ? 'server/main.ts' : 'server/main.js';
    fs.writeFileSync(path.join(targetDir, serverFileName), serverCode);
  } else if (choice === '8') {
    // 8) Photon Desktop UI
    templateName = 'Photon Desktop UI';
    startCmd = isTs ? 'npm run build && npm start' : 'npm start';

    const pkg = {
      name: projectName,
      version: '1.0.0',
      description: 'Desktop application with Photon UI & Boodoo framework',
      main: isTs ? 'dist/main.js' : 'main.js',
      scripts: isTs
        ? {
            build: 'tsc',
            start: 'tsc && electron .',
            dev: 'tsc && electron .',
          }
        : {
            start: 'electron .',
            dev: 'electron .',
          },
      dependencies: {
        boodoo: `^${BOODOO_VERSION}`,
      },
      devDependencies: {
        electron: '^32.0.0',
        ...(isTs
          ? {
              typescript: '^5.4.2',
              '@types/node': '^20.0.0',
            }
          : {}),
      },
    };
    fs.writeFileSync(path.join(targetDir, 'package.json'), JSON.stringify(pkg, null, 2));

    if (isTs) {
      fs.mkdirSync(path.join(targetDir, 'src'), { recursive: true });

      const tsconfig = {
        compilerOptions: {
          target: 'ES2022',
          module: 'CommonJS',
          lib: ['ES2022', 'DOM'],
          outDir: './dist',
          rootDir: './src',
          strict: true,
          esModuleInterop: true,
          skipLibCheck: true,
        },
        include: ['src/**/*'],
      };
      fs.writeFileSync(path.join(targetDir, 'tsconfig.json'), JSON.stringify(tsconfig, null, 2));

      const photonMainTs = `import { app, BrowserWindow } from 'electron';
import path from 'node:path';

function createWindow(): void {
  const win = new BrowserWindow({
    width: 960,
    height: 600,
    minWidth: 700,
    minHeight: 400,
    titleBarStyle: 'hiddenInset',
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
    },
  });

  win.loadFile(path.join(__dirname, '../index.html'));
}

app.whenReady().then(createWindow);
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
`;
      fs.writeFileSync(path.join(targetDir, 'src', 'main.ts'), photonMainTs);
    } else {
      const photonMainJs = `const { app, BrowserWindow } = require('electron');
const path = require('node:path');

function createWindow() {
  const win = new BrowserWindow({
    width: 960,
    height: 600,
    minWidth: 700,
    minHeight: 400,
    titleBarStyle: 'hiddenInset',
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
    },
  });

  win.loadFile('index.html');
}

app.whenReady().then(createWindow);
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
`;
      fs.writeFileSync(path.join(targetDir, 'main.js'), photonMainJs);
    }

    const photonHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>${projectName}</title>
  <link rel="stylesheet" href="node_modules/boodoo/dist/css/boodoo.min.css">
  <style>
    html, body { height: 100%; margin: 0; overflow: hidden; }
    .window { display: flex; flex-direction: column; height: 100vh; }
  </style>
</head>
<body class="native-photon">
  <div class="window">
    <header class="toolbar-header">
      <div class="toolbar-actions">
        <div class="btn-group">
          <button type="button" class="btn" title="Back"><span>◀</span></button>
          <button type="button" class="btn" title="Forward"><span>▶</span></button>
        </div>
      </div>
      <span class="title">${projectName} (${isTs ? 'TS' : 'JS'})</span>
      <div class="toolbar-actions">
        <button type="button" class="btn btn-primary" id="btn-save"><span>Save</span></button>
      </div>
    </header>

    <div class="window-content">
      <div class="pane-group">
        <div class="pane pane-sidebar">
          <nav class="nav-group">
            <h6 class="nav-group-title">Navigation</h6>
            <a href="#" class="nav-group-item active"><i class="hi-home" aria-hidden="true"></i><span>Dashboard</span></a>
            <a href="#" class="nav-group-item"><i class="hi-folder" aria-hidden="true"></i><span>Projects</span></a>
            <a href="#" class="nav-group-item"><i class="hi-settings" aria-hidden="true"></i><span>Preferences</span></a>
          </nav>
        </div>
        <div class="pane p-3">
          <div class="tab-group mb-3">
            <div class="tab-item active">
              <span>Overview</span>
              <span class="icon-close-tab"><i class="hi-close" aria-hidden="true"></i></span>
            </div>
            <div class="tab-item">
              <span>Inspector</span>
            </div>
          </div>
          <h5 class="fw-semibold mb-2">Photon Desktop Pane</h5>
          <p class="text-muted small">Classic Electron &amp; macOS desktop interface powered by Boodoo Photon styles in ${isTs ? 'TypeScript' : 'JavaScript'}.</p>
          <div class="btn-group mt-2">
            <button type="button" class="btn btn-positive" id="btn-commit">Commit</button>
            <button type="button" class="btn btn-negative" id="btn-revert">Revert</button>
          </div>
        </div>
      </div>
    </div>

    <footer class="toolbar-footer">
      <span>Ready — Photon Desktop initialized</span>
    </footer>
  </div>

  <script src="node_modules/boodoo/dist/js/boodoo.js"></script>
  <script>
    document.getElementById('btn-save')?.addEventListener('click', () => {
      window.boodoo?.toast?.success?.('Workspace saved in Photon UI!', { title: 'Desktop Save' });
    });
    document.getElementById('btn-commit')?.addEventListener('click', () => {
      window.boodoo?.toast?.('Changes committed successfully.', { variant: 'info' });
    });
  </script>
</body>
</html>`;
    fs.writeFileSync(path.join(targetDir, 'index.html'), photonHtml);
  } else if (choice === '9') {
    // 9) React Native Web
    templateName = 'React Native Web';
    startCmd = 'npm run dev';

    const pkg = {
      name: projectName,
      version: '0.1.0',
      private: true,
      scripts: {
        start: 'expo start --web',
        dev: 'vite',
        build: isTs ? 'tsc && vite build' : 'vite build',
      },
      dependencies: {
        react: '^18.3.0',
        'react-dom': '^18.3.0',
        'react-native-web': '^0.19.0',
        boodoo: `^${BOODOO_VERSION}`,
      },
      devDependencies: {
        '@vitejs/plugin-react': '^4.3.0',
        vite: '^5.0.0',
        ...(isTs
          ? {
              typescript: '^5.4.2',
              '@types/react': '^18.3.0',
              '@types/react-dom': '^18.3.0',
            }
          : {}),
      },
    };
    fs.writeFileSync(path.join(targetDir, 'package.json'), JSON.stringify(pkg, null, 2));

    const viteConfigFile = isTs ? 'vite.config.ts' : 'vite.config.js';
    const viteConfig = `import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      'react-native': 'react-native-web',
    },
  },
});
`;
    fs.writeFileSync(path.join(targetDir, viteConfigFile), viteConfig);

    fs.mkdirSync(path.join(targetDir, 'src'), { recursive: true });

    if (isTs) {
      const tsconfig = {
        compilerOptions: {
          target: 'ES2022',
          useDefineForClassFields: true,
          module: 'ESNext',
          lib: ['ES2022', 'DOM', 'DOM.Iterable'],
          skipLibCheck: true,
          moduleResolution: 'bundler',
          resolveJsonModule: true,
          isolatedModules: true,
          noEmit: true,
          jsx: 'react-jsx',
          strict: true,
        },
        include: ['src'],
      };
      fs.writeFileSync(path.join(targetDir, 'tsconfig.json'), JSON.stringify(tsconfig, null, 2));

      const appTsx = `import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import 'boodoo/css';
import boodoo from 'boodoo';

export default function App(): React.JSX.Element {
  const [count, setCount] = useState<number>(0);

  const handlePress = () => {
    setCount(count + 1);
    boodoo.toast(\`Universal click count: \${count + 1}\`, { title: 'React Native Web (TS)', variant: 'primary' });
  };

  return (
    <View style={styles.container}>
      <div className="card p-5 text-center shadow-sm" style={{ maxWidth: 480, width: '100%' }}>
        <h1 className="text-primary mb-2">${projectName}</h1>
        <p className="text-muted mb-4">React Native Web with TypeScript &amp; Boodoo Design System.</p>
        <TouchableOpacity style={styles.button} onPress={handlePress}>
          <Text style={styles.buttonText}>Increment Count: {count}</Text>
        </TouchableOpacity>
      </div>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    minHeight: '100vh',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    backgroundColor: '#f8fafc',
  },
  button: {
    backgroundColor: '#7c3aed',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 24,
    alignItems: 'center',
  },
  buttonText: {
    color: '#ffffff',
    fontWeight: '600',
    fontSize: 16,
  },
});
`;
      fs.writeFileSync(path.join(targetDir, 'src/App.tsx'), appTsx);

      const mainTsx = `import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

const rootEl = document.getElementById('root');
if (rootEl) {
  ReactDOM.createRoot(rootEl).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
}
`;
      fs.writeFileSync(path.join(targetDir, 'src/main.tsx'), mainTsx);

      const rnIndexHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${projectName}</title>
</head>
<body class="bg-light">
  <div id="root"></div>
  <script type="module" src="/src/main.tsx"></script>
</body>
</html>`;
      fs.writeFileSync(path.join(targetDir, 'index.html'), rnIndexHtml);
    } else {
      // JavaScript
      const appJsx = `import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import 'boodoo/css';
import boodoo from 'boodoo';

export default function App() {
  const [count, setCount] = useState(0);

  const handlePress = () => {
    setCount(count + 1);
    boodoo.toast(\`Universal click count: \${count + 1}\`, { title: 'React Native Web', variant: 'primary' });
  };

  return (
    <View style={styles.container}>
      <div className="card p-5 text-center shadow-sm" style={{ maxWidth: 480, width: '100%' }}>
        <h1 className="text-primary mb-2">${projectName}</h1>
        <p className="text-muted mb-4">React Native Web with Boodoo Design System styling.</p>
        <TouchableOpacity style={styles.button} onPress={handlePress}>
          <Text style={styles.buttonText}>Increment Count: {count}</Text>
        </TouchableOpacity>
      </div>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    minHeight: '100vh',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    backgroundColor: '#f8fafc',
  },
  button: {
    backgroundColor: '#7c3aed',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 24,
    alignItems: 'center',
  },
  buttonText: {
    color: '#ffffff',
    fontWeight: '600',
    fontSize: 16,
  },
});
`;
      fs.writeFileSync(path.join(targetDir, 'src/App.jsx'), appJsx);

      const mainJsx = `import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
`;
      fs.writeFileSync(path.join(targetDir, 'src/main.jsx'), mainJsx);

      const rnIndexHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${projectName}</title>
</head>
<body class="bg-light">
  <div id="root"></div>
  <script type="module" src="/src/main.jsx"></script>
</body>
</html>`;
      fs.writeFileSync(path.join(targetDir, 'index.html'), rnIndexHtml);
    }
  } else if (choice === '10') {
    // 10) React Native Mobile (Expo + Boodoo UI)
    templateName = 'React Native Mobile (Expo)';
    startCmd = 'npx expo start';

    const pkg = {
      name: projectName,
      version: '1.0.0',
      main: 'node_modules/expo/AppEntry.js',
      scripts: {
        start: 'expo start',
        android: 'expo start --android',
        ios: 'expo start --ios',
        web: 'expo start --web',
      },
      dependencies: {
        expo: '~51.0.0',
        'expo-status-bar': '~1.12.1',
        react: '18.2.0',
        'react-native': '0.74.5',
        boodoo: `^${BOODOO_VERSION}`,
      },
      devDependencies: {
        '@babel/core': '^7.20.0',
        ...(isTs
          ? {
              typescript: '^5.3.0',
              '@types/react': '~18.2.79',
            }
          : {}),
      },
      private: true,
    };
    fs.writeFileSync(path.join(targetDir, 'package.json'), JSON.stringify(pkg, null, 2));

    const appJson = {
      expo: {
        name: projectName,
        slug: projectName,
        version: '1.0.0',
        orientation: 'portrait',
        userInterfaceStyle: 'automatic',
        splash: {
          backgroundColor: '#0f172a',
        },
        ios: {
          supportsTablet: true,
        },
        android: {
          adaptiveIcon: {
            backgroundColor: '#0f172a',
          },
        },
      },
    };
    fs.writeFileSync(path.join(targetDir, 'app.json'), JSON.stringify(appJson, null, 2));

    if (isTs) {
      const tsconfig = {
        extends: 'expo/tsconfig.base',
        compilerOptions: {
          strict: true,
        },
      };
      fs.writeFileSync(path.join(targetDir, 'tsconfig.json'), JSON.stringify(tsconfig, null, 2));

      const appTsx = `import React, { useState } from 'react';
import { StyleSheet, View, SafeAreaView, ScrollView } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import {
  BoodooProvider,
  Card,
  Button,
  Badge,
  Text,
  TextInput,
  useTheme,
} from 'boodoo/react-native';

function HomeScreen(): React.JSX.Element {
  const [name, setName] = useState<string>('');
  const [likes, setLikes] = useState<number>(0);
  const theme = useTheme();

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.colors.background }]}>
      <StatusBar style="auto" />
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.header}>
          <Badge variant="soft" style={styles.badge}>
            boodoo v${BOODOO_VERSION} Native (TS)
          </Badge>
          <Text variant="h2" style={styles.title}>
            Mobile Design System
          </Text>
          <Text variant="lead" style={styles.subtitle}>
            Lightweight, native components for iOS & Android without Material Design 3 bloat.
          </Text>
        </View>

        <Card variant="elevated" style={styles.card}>
          <Card.Title
            title="Interactive Component Demo"
            subtitle="Drop-in replacement & alternative to RN Paper"
          />
          <Card.Content>
            <TextInput
              label="Developer Name"
              placeholder="e.g. Satoshi"
              value={name}
              onChangeText={setName}
            />
            <View style={styles.badgeRow}>
              <Badge variant="primary">iOS & Android</Badge>
              <Badge variant="success">Zero Bloat</Badge>
              <Badge variant="secondary">Likes: {likes}</Badge>
            </View>
          </Card.Content>
          <Card.Actions>
            <Button
              variant="outline"
              size="sm"
              onPress={() => setLikes(0)}
            >
              Reset
            </Button>
            <Button
              variant="primary"
              size="sm"
              onPress={() => setLikes(likes + 1)}
            >
              Like App 👍
            </Button>
          </Card.Actions>
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}

export default function App(): React.JSX.Element {
  return (
    <BoodooProvider theme="light">
      <HomeScreen />
    </BoodooProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    padding: 20,
  },
  header: {
    marginBottom: 24,
    alignItems: 'center',
    textAlign: 'center',
  },
  badge: {
    marginBottom: 12,
  },
  title: {
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    textAlign: 'center',
  },
  card: {
    marginBottom: 16,
  },
  badgeRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
    flexWrap: 'wrap',
  },
});
`;
      fs.writeFileSync(path.join(targetDir, 'App.tsx'), appTsx);
    } else {
      // JavaScript
      const appJs = `import React, { useState } from 'react';
import { StyleSheet, View, SafeAreaView, ScrollView } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import {
  BoodooProvider,
  Card,
  Button,
  Badge,
  Text,
  TextInput,
  useTheme,
} from 'boodoo/react-native';

function HomeScreen() {
  const [name, setName] = useState('');
  const [likes, setLikes] = useState(0);
  const theme = useTheme();

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.colors.background }]}>
      <StatusBar style="auto" />
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.header}>
          <Badge variant="soft" style={styles.badge}>
            boodoo v${BOODOO_VERSION} Native
          </Badge>
          <Text variant="h2" style={styles.title}>
            Mobile Design System
          </Text>
          <Text variant="lead" style={styles.subtitle}>
            Lightweight, native components for iOS & Android without Material Design 3 bloat.
          </Text>
        </View>

        <Card variant="elevated" style={styles.card}>
          <Card.Title
            title="Interactive Component Demo"
            subtitle="Drop-in replacement & alternative to RN Paper"
          />
          <Card.Content>
            <TextInput
              label="Developer Name"
              placeholder="e.g. Satoshi"
              value={name}
              onChangeText={setName}
            />
            <View style={styles.badgeRow}>
              <Badge variant="primary">iOS & Android</Badge>
              <Badge variant="success">Zero Bloat</Badge>
              <Badge variant="secondary">Likes: {likes}</Badge>
            </View>
          </Card.Content>
          <Card.Actions>
            <Button
              variant="outline"
              size="sm"
              onPress={() => setLikes(0)}
            >
              Reset
            </Button>
            <Button
              variant="primary"
              size="sm"
              onPress={() => setLikes(likes + 1)}
            >
              Like App 👍
            </Button>
          </Card.Actions>
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <BoodooProvider theme="light">
      <HomeScreen />
    </BoodooProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    padding: 20,
  },
  header: {
    marginBottom: 24,
    alignItems: 'center',
    textAlign: 'center',
  },
  badge: {
    marginBottom: 12,
  },
  title: {
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    textAlign: 'center',
  },
  card: {
    marginBottom: 16,
  },
  badgeRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
    flexWrap: 'wrap',
  },
});
`;
      fs.writeFileSync(path.join(targetDir, 'App.js'), appJs);
    }
  } else if (choice === '11') {
    // 11) React + Vite Admin Dashboard (Boodoo DOM Kit MVP)
    templateName = 'React Admin Dashboard (Boodoo DOM Kit)';
    startCmd = 'npm run dev';

    const pkg = {
      name: projectName,
      version: '0.1.0',
      private: true,
      type: 'module',
      scripts: {
        dev: 'vite',
        build: isTs ? 'tsc && vite build' : 'vite build',
        preview: 'vite preview',
      },
      dependencies: {
        boodoo: `^${BOODOO_VERSION}`,
        react: '^18.3.0',
        'react-dom': '^18.3.0',
      },
      devDependencies: {
        '@vitejs/plugin-react': '^4.3.0',
        vite: '^5.4.0',
        ...(isTs
          ? {
              typescript: '^5.4.0',
              '@types/react': '^18.3.0',
              '@types/react-dom': '^18.3.0',
            }
          : {}),
      },
    };
    fs.writeFileSync(path.join(targetDir, 'package.json'), JSON.stringify(pkg, null, 2));

    const viteConfig = `import { defineConfig } from 'vite';\nimport react from '@vitejs/plugin-react';\n\nexport default defineConfig({\n  plugins: [react()],\n});\n`;
    fs.writeFileSync(path.join(targetDir, isTs ? 'vite.config.ts' : 'vite.config.js'), viteConfig);

    const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${projectName} · Boodoo React Admin</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.${isTs ? 'tsx' : 'jsx'}"></script>
  </body>
</html>`;
    fs.writeFileSync(path.join(targetDir, 'index.html'), html);

    fs.mkdirSync(path.join(targetDir, 'src'), { recursive: true });

    if (isTs) {
      const tsconfig = {
        compilerOptions: {
          target: 'ES2020',
          useDefineForClassFields: true,
          lib: ['ES2020', 'DOM', 'DOM.Iterable'],
          module: 'ESNext',
          skipLibCheck: true,
          moduleResolution: 'bundler',
          resolveJsonModule: true,
          isolatedModules: true,
          noEmit: true,
          jsx: 'react-jsx',
          strict: true,
        },
        include: ['src'],
      };
      fs.writeFileSync(path.join(targetDir, 'tsconfig.json'), JSON.stringify(tsconfig, null, 2));

      const mainTsx = `import React from 'react';\nimport ReactDOM from 'react-dom/client';\nimport 'boodoo/css';\nimport 'boodoo/css/react';\nimport App from './App.tsx';\n\nReactDOM.createRoot(document.getElementById('root')!).render(\n  <React.StrictMode>\n    <App />\n  </React.StrictMode>\n);\n`;
      fs.writeFileSync(path.join(targetDir, 'src', 'main.tsx'), mainTsx);

      const appTsx = `import React, { useState } from 'react';
import {
  BoodooProvider,
  Button,
  Badge,
  Card,
  Table,
  Combobox,
  StatWidget,
  StickyHeader,
  ConfirmDialog,
} from 'boodoo/react';

interface MetricItem {
  id: string;
  name: string;
  role: string;
  status: 'active' | 'pending';
  requests: number;
}

const initialData: MetricItem[] = [
  { id: '1', name: 'Auth Gateway', role: 'Security', status: 'active', requests: 142000 },
  { id: '2', name: 'Billing Worker', role: 'Payments', status: 'active', requests: 58400 },
  { id: '3', name: 'Notification Hub', role: 'Messaging', status: 'pending', requests: 12890 },
  { id: '4', name: 'Telemetry Collector', role: 'Observability', status: 'active', requests: 890400 },
];

export default function App(): React.JSX.Element {
  const [data, setData] = useState<MetricItem[]>(initialData);
  const [density, setDensity] = useState<'normal' | 'compact'>('normal');
  const [sortCol, setSortCol] = useState<string>('name');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [isConfirmOpen, setIsConfirmOpen] = useState<boolean>(false);

  return (
    <BoodooProvider density={density}>
      <div className="min-vh-100 bg-light">
        <StickyHeader
          title="${projectName}"
          subtitle="Boodoo React DOM Component Kit Admin Dashboard"
          actions={
            <div className="d-flex align-items-center gap-2">
              <Button
                variant={density === 'compact' ? 'primary' : 'outline-secondary'}
                size="sm"
                onClick={() => setDensity((d) => (d === 'compact' ? 'normal' : 'compact'))}
              >
                {density === 'compact' ? 'Compact Mode' : 'Normal Density'}
              </Button>
              <Button variant="danger" size="sm" onClick={() => setIsConfirmOpen(true)}>
                Purge Cache
              </Button>
            </div>
          }
        />

        <div className="container py-4">
          <div className="row g-3 mb-4">
            <div className="col-md-4">
              <StatWidget
                title="Total Requests"
                value="1,103,690"
                change="+14.2% this week"
                trend="up"
              />
            </div>
            <div className="col-md-4">
              <StatWidget
                title="Active Microservices"
                value="4 Clusters"
                change="99.99% uptime SLA"
                trend="neutral"
              />
            </div>
            <div className="col-md-4">
              <StatWidget
                title="Security Verification"
                value="Zero Violations"
                change="Checked 2m ago"
                trend="up"
              />
            </div>
          </div>

          <Card className="mb-4">
            <Card.Header className="d-flex justify-content-between align-items-center">
              <div>
                <h5 className="mb-0"><span>Cluster Services Overview</span></h5>
                <small className="text-muted"><span>Live microservices running under Boodoo DOM Kit</span></small>
              </div>
              <div style={{ width: 260 }}>
                <Combobox
                  items={[
                    { label: 'All Clusters', value: 'all' },
                    { label: 'Security & Auth', value: 'auth' },
                    { label: 'Payments', value: 'payments' },
                    { label: 'Observability', value: 'telemetry' },
                  ]}
                  placeholder="Filter service type..."
                  onChange={(val) => console.log('Selected:', val)}
                />
              </div>
            </Card.Header>

            <Card.Body>
              <Table<MetricItem>
                keyField="id"
                columns={[
                  { key: 'name', title: 'Service Name', sortable: true },
                  { key: 'role', title: 'Category', sortable: true },
                  {
                    key: 'status',
                    title: 'Status',
                    render: (val: string) => (
                      <Badge variant={val === 'active' ? 'success' : 'warning'}>
                        {val}
                      </Badge>
                    ),
                  },
                  {
                    key: 'requests',
                    title: 'Requests / 24h',
                    sortable: true,
                    render: (val: number) => val.toLocaleString(),
                  },
                ]}
                data={data}
                sortColumn={sortCol}
                sortDirection={sortDir}
                onSort={(col, dir) => {
                  setSortCol(col);
                  setSortDir(dir);
                  setData((prev) =>
                    [...prev].sort((a: any, b: any) =>
                      dir === 'asc'
                        ? a[col] > b[col] ? 1 : -1
                        : a[col] < b[col] ? 1 : -1
                    )
                  );
                }}
                expandedRowRender={(row) => (
                  <div className="p-3 bg-light rounded text-muted">
                    <strong>Service Diagnostic:</strong> {row.name} operates in category {row.role} with zero anomalies recorded.
                  </div>
                )}
              />
            </Card.Body>
          </Card>
        </div>

        <ConfirmDialog
          isOpen={isConfirmOpen}
          onClose={() => setIsConfirmOpen(false)}
          onConfirm={() => {
            setIsConfirmOpen(false);
          }}
          title="Purge Telemetry Cache"
          message="This operation clears warm in-memory cache buffers across all active clusters."
          mustMatch="PURGE CACHE"
          confirmLabel="Purge Everything"
        />
      </div>
    </BoodooProvider>
  );
}
`;
      fs.writeFileSync(path.join(targetDir, 'src', 'App.tsx'), appTsx);
    } else {
      // JavaScript
      const jsconfig = {
        compilerOptions: {
          target: 'ES2020',
          module: 'ESNext',
          moduleResolution: 'bundler',
          jsx: 'react-jsx',
        },
        include: ['src'],
      };
      fs.writeFileSync(path.join(targetDir, 'jsconfig.json'), JSON.stringify(jsconfig, null, 2));

      const mainJsx = `import React from 'react';\nimport ReactDOM from 'react-dom/client';\nimport 'boodoo/css';\nimport 'boodoo/css/react';\nimport App from './App.jsx';\n\nReactDOM.createRoot(document.getElementById('root')).render(\n  <React.StrictMode>\n    <App />\n  </React.StrictMode>\n);\n`;
      fs.writeFileSync(path.join(targetDir, 'src', 'main.jsx'), mainJsx);

      const appJsx = `import React, { useState } from 'react';
import {
  BoodooProvider,
  Button,
  Badge,
  Card,
  Table,
  Combobox,
  StatWidget,
  StickyHeader,
  ConfirmDialog,
} from 'boodoo/react';

const initialData = [
  { id: '1', name: 'Auth Gateway', role: 'Security', status: 'active', requests: 142000 },
  { id: '2', name: 'Billing Worker', role: 'Payments', status: 'active', requests: 58400 },
  { id: '3', name: 'Notification Hub', role: 'Messaging', status: 'pending', requests: 12890 },
  { id: '4', name: 'Telemetry Collector', role: 'Observability', status: 'active', requests: 890400 },
];

export default function App() {
  const [data, setData] = useState(initialData);
  const [density, setDensity] = useState('normal');
  const [sortCol, setSortCol] = useState('name');
  const [sortDir, setSortDir] = useState('asc');
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);

  return (
    <BoodooProvider density={density}>
      <div className="min-vh-100 bg-light">
        <StickyHeader
          title="${projectName}"
          subtitle="Boodoo React DOM Component Kit Admin Dashboard"
          actions={
            <div className="d-flex align-items-center gap-2">
              <Button
                variant={density === 'compact' ? 'primary' : 'outline-secondary'}
                size="sm"
                onClick={() => setDensity((d) => (d === 'compact' ? 'normal' : 'compact'))}
              >
                {density === 'compact' ? 'Compact Mode' : 'Normal Density'}
              </Button>
              <Button variant="danger" size="sm" onClick={() => setIsConfirmOpen(true)}>
                Purge Cache
              </Button>
            </div>
          }
        />

        <div className="container py-4">
          <div className="row g-3 mb-4">
            <div className="col-md-4">
              <StatWidget
                title="Total Requests"
                value="1,103,690"
                change="+14.2% this week"
                trend="up"
              />
            </div>
            <div className="col-md-4">
              <StatWidget
                title="Active Microservices"
                value="4 Clusters"
                change="99.99% uptime SLA"
                trend="neutral"
              />
            </div>
            <div className="col-md-4">
              <StatWidget
                title="Security Verification"
                value="Zero Violations"
                change="Checked 2m ago"
                trend="up"
              />
            </div>
          </div>

          <Card className="mb-4">
            <Card.Header className="d-flex justify-content-between align-items-center">
              <div>
                <h5 className="mb-0"><span>Cluster Services Overview</span></h5>
                <small className="text-muted"><span>Live microservices running under Boodoo DOM Kit</span></small>
              </div>
              <div style={{ width: 260 }}>
                <Combobox
                  items={[
                    { label: 'All Clusters', value: 'all' },
                    { label: 'Security & Auth', value: 'auth' },
                    { label: 'Payments', value: 'payments' },
                    { label: 'Observability', value: 'telemetry' },
                  ]}
                  placeholder="Filter service type..."
                  onChange={(val) => console.log('Selected:', val)}
                />
              </div>
            </Card.Header>

            <Card.Body>
              <Table
                keyField="id"
                columns={[
                  { key: 'name', title: 'Service Name', sortable: true },
                  { key: 'role', title: 'Category', sortable: true },
                  {
                    key: 'status',
                    title: 'Status',
                    render: (val) => (
                      <Badge variant={val === 'active' ? 'success' : 'warning'}>
                        {val}
                      </Badge>
                    ),
                  },
                  {
                    key: 'requests',
                    title: 'Requests / 24h',
                    sortable: true,
                    render: (val) => val.toLocaleString(),
                  },
                ]}
                data={data}
                sortColumn={sortCol}
                sortDirection={sortDir}
                onSort={(col, dir) => {
                  setSortCol(col);
                  setSortDir(dir);
                  setData((prev) =>
                    [...prev].sort((a, b) =>
                      dir === 'asc'
                        ? a[col] > b[col] ? 1 : -1
                        : a[col] < b[col] ? 1 : -1
                    )
                  );
                }}
                expandedRowRender={(row) => (
                  <div className="p-3 bg-light rounded text-muted">
                    <strong>Service Diagnostic:</strong> {row.name} operates in category {row.role} with zero anomalies recorded.
                  </div>
                )}
              />
            </Card.Body>
          </Card>
        </div>

        <ConfirmDialog
          isOpen={isConfirmOpen}
          onClose={() => setIsConfirmOpen(false)}
          onConfirm={() => {
            setIsConfirmOpen(false);
          }}
          title="Purge Telemetry Cache"
          message="This operation clears warm in-memory cache buffers across all active clusters."
          mustMatch="PURGE CACHE"
          confirmLabel="Purge Everything"
        />
      </div>
    </BoodooProvider>
  );
}
`;
      fs.writeFileSync(path.join(targetDir, 'src', 'App.jsx'), appJsx);
    }
  } else if (choice === '11') {
    // 11) React + Vite Admin Dashboard (Boodoo DOM Kit MVP)
    templateName = 'React Admin Dashboard (Boodoo DOM Kit)';
    startCmd = 'npm run dev';

    const pkg = {
      name: projectName,
      version: '0.1.0',
      private: true,
      type: 'module',
      scripts: {
        dev: 'vite',
        build: isTs ? 'tsc && vite build' : 'vite build',
        preview: 'vite preview',
      },
      dependencies: {
        boodoo: `^${BOODOO_VERSION}`,
        react: '^18.3.0',
        'react-dom': '^18.3.0',
      },
      devDependencies: {
        '@vitejs/plugin-react': '^4.3.0',
        vite: '^5.4.0',
        ...(isTs
          ? {
              typescript: '^5.4.0',
              '@types/react': '^18.3.0',
              '@types/react-dom': '^18.3.0',
            }
          : {}),
      },
    };
    fs.writeFileSync(path.join(targetDir, 'package.json'), JSON.stringify(pkg, null, 2));

    const viteConfig = `import { defineConfig } from 'vite';\nimport react from '@vitejs/plugin-react';\n\nexport default defineConfig({\n  plugins: [react()],\n});\n`;
    fs.writeFileSync(path.join(targetDir, isTs ? 'vite.config.ts' : 'vite.config.js'), viteConfig);

    const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${projectName} · Boodoo React Admin</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.${isTs ? 'tsx' : 'jsx'}"></script>
  </body>
</html>`;
    fs.writeFileSync(path.join(targetDir, 'index.html'), html);

    fs.mkdirSync(path.join(targetDir, 'src'), { recursive: true });

    if (isTs) {
      const tsconfig = {
        compilerOptions: {
          target: 'ES2020',
          useDefineForClassFields: true,
          lib: ['ES2020', 'DOM', 'DOM.Iterable'],
          module: 'ESNext',
          skipLibCheck: true,
          moduleResolution: 'bundler',
          resolveJsonModule: true,
          isolatedModules: true,
          noEmit: true,
          jsx: 'react-jsx',
          strict: true,
        },
        include: ['src'],
      };
      fs.writeFileSync(path.join(targetDir, 'tsconfig.json'), JSON.stringify(tsconfig, null, 2));

      const mainTsx = `import React from 'react';\nimport ReactDOM from 'react-dom/client';\nimport 'boodoo/css';\nimport 'boodoo/css/react';\nimport App from './App.tsx';\n\nReactDOM.createRoot(document.getElementById('root')!).render(\n  <React.StrictMode>\n    <App />\n  </React.StrictMode>\n);\n`;
      fs.writeFileSync(path.join(targetDir, 'src', 'main.tsx'), mainTsx);

      const appTsx = `import React, { useState } from 'react';
import {
  BoodooProvider,
  Button,
  Badge,
  Card,
  Table,
  Combobox,
  StatWidget,
  StickyHeader,
  ConfirmDialog,
} from 'boodoo/react';

interface MetricItem {
  id: string;
  name: string;
  role: string;
  status: 'active' | 'pending';
  requests: number;
}

const initialData: MetricItem[] = [
  { id: '1', name: 'Auth Gateway', role: 'Security', status: 'active', requests: 142000 },
  { id: '2', name: 'Billing Worker', role: 'Payments', status: 'active', requests: 58400 },
  { id: '3', name: 'Notification Hub', role: 'Messaging', status: 'pending', requests: 12890 },
  { id: '4', name: 'Telemetry Collector', role: 'Observability', status: 'active', requests: 890400 },
];

export default function App(): React.JSX.Element {
  const [data, setData] = useState<MetricItem[]>(initialData);
  const [density, setDensity] = useState<'normal' | 'compact'>('normal');
  const [sortCol, setSortCol] = useState<string>('name');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [isConfirmOpen, setIsConfirmOpen] = useState<boolean>(false);

  return (
    <BoodooProvider density={density}>
      <div className="min-vh-100 bg-light">
        <StickyHeader
          title="${projectName}"
          subtitle="Boodoo React DOM Component Kit Admin Dashboard"
          actions={
            <div className="d-flex align-items-center gap-2">
              <Button
                variant={density === 'compact' ? 'primary' : 'outline-secondary'}
                size="sm"
                onClick={() => setDensity((d) => (d === 'compact' ? 'normal' : 'compact'))}
              >
                {density === 'compact' ? 'Compact Mode' : 'Normal Density'}
              </Button>
              <Button variant="danger" size="sm" onClick={() => setIsConfirmOpen(true)}>
                Purge Cache
              </Button>
            </div>
          }
        />

        <div className="container py-4">
          <div className="row g-3 mb-4">
            <div className="col-md-4">
              <StatWidget
                title="Total Requests"
                value="1,103,690"
                change="+14.2% this week"
                trend="up"
              />
            </div>
            <div className="col-md-4">
              <StatWidget
                title="Active Microservices"
                value="4 Clusters"
                change="99.99% uptime SLA"
                trend="neutral"
              />
            </div>
            <div className="col-md-4">
              <StatWidget
                title="Security Verification"
                value="Zero Violations"
                change="Checked 2m ago"
                trend="up"
              />
            </div>
          </div>

          <Card className="mb-4">
            <Card.Header className="d-flex justify-content-between align-items-center">
              <div>
                <h5 className="mb-0"><span>Cluster Services Overview</span></h5>
                <small className="text-muted"><span>Live microservices running under Boodoo DOM Kit</span></small>
              </div>
              <div style={{ width: 260 }}>
                <Combobox
                  items={[
                    { label: 'All Clusters', value: 'all' },
                    { label: 'Security & Auth', value: 'auth' },
                    { label: 'Payments', value: 'payments' },
                    { label: 'Observability', value: 'telemetry' },
                  ]}
                  placeholder="Filter service type..."
                  onChange={(val) => console.log('Selected:', val)}
                />
              </div>
            </Card.Header>

            <Card.Body>
              <Table<MetricItem>
                keyField="id"
                columns={[
                  { key: 'name', title: 'Service Name', sortable: true },
                  { key: 'role', title: 'Category', sortable: true },
                  {
                    key: 'status',
                    title: 'Status',
                    render: (val: string) => (
                      <Badge variant={val === 'active' ? 'success' : 'warning'}>
                        {val}
                      </Badge>
                    ),
                  },
                  {
                    key: 'requests',
                    title: 'Requests / 24h',
                    sortable: true,
                    render: (val: number) => val.toLocaleString(),
                  },
                ]}
                data={data}
                sortColumn={sortCol}
                sortDirection={sortDir}
                onSort={(col, dir) => {
                  setSortCol(col);
                  setSortDir(dir);
                  setData((prev) =>
                    [...prev].sort((a: any, b: any) =>
                      dir === 'asc'
                        ? a[col] > b[col] ? 1 : -1
                        : a[col] < b[col] ? 1 : -1
                    )
                  );
                }}
                expandedRowRender={(row) => (
                  <div className="p-3 bg-light rounded text-muted">
                    <strong>Service Diagnostic:</strong> {row.name} operates in category {row.role} with zero anomalies recorded.
                  </div>
                )}
              />
            </Card.Body>
          </Card>
        </div>

        <ConfirmDialog
          isOpen={isConfirmOpen}
          onClose={() => setIsConfirmOpen(false)}
          onConfirm={() => {
            setIsConfirmOpen(false);
          }}
          title="Purge Telemetry Cache"
          message="This operation clears warm in-memory cache buffers across all active clusters."
          mustMatch="PURGE CACHE"
          confirmLabel="Purge Everything"
        />
      </div>
    </BoodooProvider>
  );
}
`;
      fs.writeFileSync(path.join(targetDir, 'src', 'App.tsx'), appTsx);
    } else {
      // JavaScript
      const jsconfig = {
        compilerOptions: {
          target: 'ES2020',
          module: 'ESNext',
          moduleResolution: 'bundler',
          jsx: 'react-jsx',
        },
        include: ['src'],
      };
      fs.writeFileSync(path.join(targetDir, 'jsconfig.json'), JSON.stringify(jsconfig, null, 2));

      const mainJsx = `import React from 'react';\nimport ReactDOM from 'react-dom/client';\nimport 'boodoo/css';\nimport 'boodoo/css/react';\nimport App from './App.jsx';\n\nReactDOM.createRoot(document.getElementById('root')).render(\n  <React.StrictMode>\n    <App />\n  </React.StrictMode>\n);\n`;
      fs.writeFileSync(path.join(targetDir, 'src', 'main.jsx'), mainJsx);

      const appJsx = `import React, { useState } from 'react';
import {
  BoodooProvider,
  Button,
  Badge,
  Card,
  Table,
  Combobox,
  StatWidget,
  StickyHeader,
  ConfirmDialog,
} from 'boodoo/react';

const initialData = [
  { id: '1', name: 'Auth Gateway', role: 'Security', status: 'active', requests: 142000 },
  { id: '2', name: 'Billing Worker', role: 'Payments', status: 'active', requests: 58400 },
  { id: '3', name: 'Notification Hub', role: 'Messaging', status: 'pending', requests: 12890 },
  { id: '4', name: 'Telemetry Collector', role: 'Observability', status: 'active', requests: 890400 },
];

export default function App() {
  const [data, setData] = useState(initialData);
  const [density, setDensity] = useState('normal');
  const [sortCol, setSortCol] = useState('name');
  const [sortDir, setSortDir] = useState('asc');
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);

  return (
    <BoodooProvider density={density}>
      <div className="min-vh-100 bg-light">
        <StickyHeader
          title="${projectName}"
          subtitle="Boodoo React DOM Component Kit Admin Dashboard"
          actions={
            <div className="d-flex align-items-center gap-2">
              <Button
                variant={density === 'compact' ? 'primary' : 'outline-secondary'}
                size="sm"
                onClick={() => setDensity((d) => (d === 'compact' ? 'normal' : 'compact'))}
              >
                {density === 'compact' ? 'Compact Mode' : 'Normal Density'}
              </Button>
              <Button variant="danger" size="sm" onClick={() => setIsConfirmOpen(true)}>
                Purge Cache
              </Button>
            </div>
          }
        />

        <div className="container py-4">
          <div className="row g-3 mb-4">
            <div className="col-md-4">
              <StatWidget
                title="Total Requests"
                value="1,103,690"
                change="+14.2% this week"
                trend="up"
              />
            </div>
            <div className="col-md-4">
              <StatWidget
                title="Active Microservices"
                value="4 Clusters"
                change="99.99% uptime SLA"
                trend="neutral"
              />
            </div>
            <div className="col-md-4">
              <StatWidget
                title="Security Verification"
                value="Zero Violations"
                change="Checked 2m ago"
                trend="up"
              />
            </div>
          </div>

          <Card className="mb-4">
            <Card.Header className="d-flex justify-content-between align-items-center">
              <div>
                <h5 className="mb-0"><span>Cluster Services Overview</span></h5>
                <small className="text-muted"><span>Live microservices running under Boodoo DOM Kit</span></small>
              </div>
              <div style={{ width: 260 }}>
                <Combobox
                  items={[
                    { label: 'All Clusters', value: 'all' },
                    { label: 'Security & Auth', value: 'auth' },
                    { label: 'Payments', value: 'payments' },
                    { label: 'Observability', value: 'telemetry' },
                  ]}
                  placeholder="Filter service type..."
                  onChange={(val) => console.log('Selected:', val)}
                />
              </div>
            </Card.Header>

            <Card.Body>
              <Table
                keyField="id"
                columns={[
                  { key: 'name', title: 'Service Name', sortable: true },
                  { key: 'role', title: 'Category', sortable: true },
                  {
                    key: 'status',
                    title: 'Status',
                    render: (val) => (
                      <Badge variant={val === 'active' ? 'success' : 'warning'}>
                        {val}
                      </Badge>
                    ),
                  },
                  {
                    key: 'requests',
                    title: 'Requests / 24h',
                    sortable: true,
                    render: (val) => val.toLocaleString(),
                  },
                ]}
                data={data}
                sortColumn={sortCol}
                sortDirection={sortDir}
                onSort={(col, dir) => {
                  setSortCol(col);
                  setSortDir(dir);
                  setData((prev) =>
                    [...prev].sort((a, b) =>
                      dir === 'asc'
                        ? a[col] > b[col] ? 1 : -1
                        : a[col] < b[col] ? 1 : -1
                    )
                  );
                }}
                expandedRowRender={(row) => (
                  <div className="p-3 bg-light rounded text-muted">
                    <strong>Service Diagnostic:</strong> {row.name} operates in category {row.role} with zero anomalies recorded.
                  </div>
                )}
              />
            </Card.Body>
          </Card>
        </div>

        <ConfirmDialog
          isOpen={isConfirmOpen}
          onClose={() => setIsConfirmOpen(false)}
          onConfirm={() => {
            setIsConfirmOpen(false);
          }}
          title="Purge Telemetry Cache"
          message="This operation clears warm in-memory cache buffers across all active clusters."
          mustMatch="PURGE CACHE"
          confirmLabel="Purge Everything"
        />
      </div>
    </BoodooProvider>
  );
}
`;
      fs.writeFileSync(path.join(targetDir, 'src', 'App.jsx'), appJsx);
    }
  } else if (choice === '12') {
    // 12) Vite + React
    templateName = 'Vite + React';
    startCmd = 'npm run dev';

    const pkg = {
      name: projectName,
      private: true,
      version: '0.1.0',
      type: 'module',
      scripts: {
        dev: 'vite',
        build: isTs ? 'tsc && vite build' : 'vite build',
        preview: 'vite preview',
      },
      dependencies: {
        boodoo: `^${BOODOO_VERSION}`,
        react: '^18.3.0',
        'react-dom': '^18.3.0',
      },
      devDependencies: {
        '@vitejs/plugin-react': '^4.3.0',
        vite: '^5.4.0',
        ...(isTs
          ? {
              typescript: '^5.5.0',
              '@types/react': '^18.3.0',
              '@types/react-dom': '^18.3.0',
            }
          : {}),
      },
    };
    fs.writeFileSync(path.join(targetDir, 'package.json'), JSON.stringify(pkg, null, 2));

    fs.writeFileSync(
      path.join(targetDir, 'vite.config.js'),
      `import { defineConfig } from 'vite';\nimport react from '@vitejs/plugin-react';\n\nexport default defineConfig({\n  plugins: [react()],\n});\n`
    );

    if (isTs) {
      fs.writeFileSync(
        path.join(targetDir, 'tsconfig.json'),
        JSON.stringify(
          {
            compilerOptions: {
              target: 'ES2020',
              useDefineForClassFields: true,
              lib: ['ES2020', 'DOM', 'DOM.Iterable'],
              module: 'ESNext',
              skipLibCheck: true,
              moduleResolution: 'bundler',
              allowImportingTsExtensions: true,
              resolveJsonModule: true,
              isolatedModules: true,
              noEmit: true,
              jsx: 'react-jsx',
              strict: true,
            },
            include: ['src'],
          },
          null,
          2
        )
      );
    }

    const ext = isTs ? 'tsx' : 'jsx';
    fs.writeFileSync(
      path.join(targetDir, 'index.html'),
      `<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="UTF-8" />\n  <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n  <title>${projectName} — Boodoo + React</title>\n</head>\n<body>\n  <div id="root"></div>\n  <script type="module" src="/src/main.${ext}"></script>\n</body>\n</html>\n`
    );

    fs.mkdirSync(path.join(targetDir, 'src'), { recursive: true });
    fs.writeFileSync(
      path.join(targetDir, 'src', `main.${ext}`),
      `import React from 'react';\nimport ReactDOM from 'react-dom/client';\nimport 'boodoo/css';\nimport App from './App.${ext}';\n\nReactDOM.createRoot(document.getElementById('root')${isTs ? '!' : ''}).render(\n  <React.StrictMode>\n    <App />\n  </React.StrictMode>\n);\n`
    );

    fs.writeFileSync(
      path.join(targetDir, 'src', `App.${ext}`),
      `import { BoodooProvider, Button, Card, Badge, useDisclosure } from 'boodoo/react';\n\nexport default function App() {\n  const { isOpen, toggle } = useDisclosure(false);\n\n  return (\n    <BoodooProvider>\n      <main className="container py-5">\n        <div className="d-flex align-items-center gap-2 mb-3">\n          <h1 className="h2 mb-0">${projectName}</h1>\n          <Badge variant="primary">v${BOODOO_VERSION}</Badge>\n        </div>\n        <Card className="p-4">\n          <p className="text-muted mb-3">Vite + React starter powered by Boodoo React adapters.</p>\n          <Button variant="primary" onClick={toggle}>\n            {isOpen ? 'Hide Details' : 'Show Details'}\n          </Button>\n          {isOpen && (\n            <p className="mt-3 mb-0">Accessible disclosure state managed by <code>useDisclosure()</code>.</p>\n          )}\n        </Card>\n      </main>\n    </BoodooProvider>\n  );\n}\n`
    );
  } else if (choice === '13') {
    // 13) Vite + Vue 3
    templateName = 'Vite + Vue 3';
    startCmd = 'npm run dev';

    const pkg = {
      name: projectName,
      private: true,
      version: '0.1.0',
      type: 'module',
      scripts: {
        dev: 'vite',
        build: isTs ? 'vue-tsc && vite build' : 'vite build',
        preview: 'vite preview',
      },
      dependencies: {
        boodoo: `^${BOODOO_VERSION}`,
        vue: '^3.4.0',
      },
      devDependencies: {
        '@vitejs/plugin-vue': '^5.1.0',
        vite: '^5.4.0',
        ...(isTs
          ? {
              typescript: '^5.5.0',
              'vue-tsc': '^2.0.0',
            }
          : {}),
      },
    };
    fs.writeFileSync(path.join(targetDir, 'package.json'), JSON.stringify(pkg, null, 2));

    fs.writeFileSync(
      path.join(targetDir, 'vite.config.js'),
      `import { defineConfig } from 'vite';\nimport vue from '@vitejs/plugin-vue';\n\nexport default defineConfig({\n  plugins: [vue()],\n});\n`
    );

    if (isTs) {
      fs.writeFileSync(
        path.join(targetDir, 'tsconfig.json'),
        JSON.stringify(
          {
            compilerOptions: {
              target: 'ES2020',
              useDefineForClassFields: true,
              module: 'ESNext',
              lib: ['ES2020', 'DOM', 'DOM.Iterable'],
              skipLibCheck: true,
              moduleResolution: 'bundler',
              allowImportingTsExtensions: true,
              resolveJsonModule: true,
              isolatedModules: true,
              noEmit: true,
              jsx: 'preserve',
              strict: true,
            },
            include: ['src/**/*.ts', 'src/**/*.vue'],
          },
          null,
          2
        )
      );
    }

    const mainExt = isTs ? 'ts' : 'js';
    fs.writeFileSync(
      path.join(targetDir, 'index.html'),
      `<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="UTF-8" />\n  <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n  <title>${projectName} — Boodoo + Vue 3</title>\n</head>\n<body>\n  <div id="app"></div>\n  <script type="module" src="/src/main.${mainExt}"></script>\n</body>\n</html>\n`
    );

    fs.mkdirSync(path.join(targetDir, 'src'), { recursive: true });
    fs.writeFileSync(
      path.join(targetDir, 'src', `main.${mainExt}`),
      `import { createApp } from 'vue';\nimport 'boodoo/css';\nimport App from './App.vue';\n\ncreateApp(App).mount('#app');\n`
    );

    fs.writeFileSync(
      path.join(targetDir, 'src', 'App.vue'),
      `<script setup${isTs ? ' lang="ts"' : ''}>\nimport { BoodooButton, BoodooCard, BoodooBadge, useDisclosure } from 'boodoo/vue';\n\nconst { isOpen, toggle } = useDisclosure(false);\n</script>\n\n<template>\n  <main class="container py-5">\n    <div class="d-flex align-items-center gap-2 mb-3">\n      <h1 class="h2 mb-0">${projectName}</h1>\n      <BoodooBadge variant="primary">v${BOODOO_VERSION}</BoodooBadge>\n    </div>\n    <BoodooCard class="p-4">\n      <p class="text-muted mb-3">Vite + Vue 3 starter powered by Boodoo Vue composables &amp; SFCs.</p>\n      <BoodooButton variant="primary" @click="toggle">\n        {{ isOpen ? 'Hide Details' : 'Show Details' }}\n      </BoodooButton>\n      <p v-if="isOpen" class="mt-3 mb-0">Reactive disclosure state managed by <code>useDisclosure()</code>.</p>\n    </BoodooCard>\n  </main>\n</template>\n`
    );
  } else if (choice === '14') {
    // 14) Vite + Svelte
    templateName = 'Vite + Svelte';
    startCmd = 'npm run dev';

    const pkg = {
      name: projectName,
      private: true,
      version: '0.1.0',
      type: 'module',
      scripts: {
        dev: 'vite',
        build: 'vite build',
        preview: 'vite preview',
      },
      dependencies: {
        boodoo: `^${BOODOO_VERSION}`,
      },
      devDependencies: {
        '@sveltejs/vite-plugin-svelte': '^4.0.0',
        svelte: '^5.0.0',
        vite: '^5.4.0',
        ...(isTs
          ? {
              typescript: '^5.5.0',
              'svelte-check': '^4.0.0',
            }
          : {}),
      },
    };
    fs.writeFileSync(path.join(targetDir, 'package.json'), JSON.stringify(pkg, null, 2));

    fs.writeFileSync(
      path.join(targetDir, 'vite.config.js'),
      `import { defineConfig } from 'vite';\nimport { svelte } from '@sveltejs/vite-plugin-svelte';\n\nexport default defineConfig({\n  plugins: [svelte()],\n});\n`
    );

    const mainExt = isTs ? 'ts' : 'js';
    fs.writeFileSync(
      path.join(targetDir, 'index.html'),
      `<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="UTF-8" />\n  <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n  <title>${projectName} — Boodoo + Svelte</title>\n</head>\n<body>\n  <div id="app"></div>\n  <script type="module" src="/src/main.${mainExt}"></script>\n</body>\n</html>\n`
    );

    fs.mkdirSync(path.join(targetDir, 'src'), { recursive: true });
    fs.writeFileSync(
      path.join(targetDir, 'src', `main.${mainExt}`),
      `import { mount } from 'svelte';\nimport 'boodoo/css';\nimport App from './App.svelte';\n\nmount(App, { target: document.getElementById('app')${isTs ? '!' : ''} });\n`
    );

    fs.writeFileSync(
      path.join(targetDir, 'src', 'App.svelte'),
      `<script${isTs ? ' lang="ts"' : ''}>\n  import { createDisclosure } from 'boodoo/svelte';\n\n  const disclosure = createDisclosure(false);\n</script>\n\n<main class="container py-5">\n  <div class="d-flex align-items-center gap-2 mb-3">\n    <h1 class="h2 mb-0">${projectName}</h1>\n    <span class="badge bg-primary">v${BOODOO_VERSION}</span>\n  </div>\n  <div class="card p-4">\n    <p class="text-muted mb-3">Vite + Svelte starter powered by Boodoo Svelte primitives.</p>\n    <button type="button" class="btn btn-primary" onclick={disclosure.toggle}>\n      {$disclosure ? 'Hide Details' : 'Show Details'}\n    </button>\n    {#if $disclosure}\n      <p class="mt-3 mb-0">Reactive store state managed by <code>createDisclosure()</code>.</p>\n    {/if}\n  </div>\n</main>\n`
    );
  } else if (choice === '15') {
    // 15) Vite + SolidJS
    templateName = 'Vite + SolidJS';
    startCmd = 'npm run dev';

    const pkg = {
      name: projectName,
      private: true,
      version: '0.1.0',
      type: 'module',
      scripts: {
        dev: 'vite',
        build: isTs ? 'tsc && vite build' : 'vite build',
        preview: 'vite preview',
      },
      dependencies: {
        boodoo: `^${BOODOO_VERSION}`,
        'solid-js': '^1.8.0',
      },
      devDependencies: {
        'vite-plugin-solid': '^2.10.0',
        vite: '^5.4.0',
        ...(isTs
          ? {
              typescript: '^5.5.0',
            }
          : {}),
      },
    };
    fs.writeFileSync(path.join(targetDir, 'package.json'), JSON.stringify(pkg, null, 2));

    fs.writeFileSync(
      path.join(targetDir, 'vite.config.js'),
      `import { defineConfig } from 'vite';\nimport solidPlugin from 'vite-plugin-solid';\n\nexport default defineConfig({\n  plugins: [solidPlugin()],\n});\n`
    );

    if (isTs) {
      fs.writeFileSync(
        path.join(targetDir, 'tsconfig.json'),
        JSON.stringify(
          {
            compilerOptions: {
              target: 'ESNext',
              module: 'ESNext',
              moduleResolution: 'bundler',
              allowSyntheticDefaultImports: true,
              esModuleInterop: true,
              jsx: 'preserve',
              jsxImportSource: 'solid-js',
              types: ['vite/client'],
              noEmit: true,
              isolatedModules: true,
            },
            include: ['src'],
          },
          null,
          2
        )
      );
    }

    const ext = isTs ? 'tsx' : 'jsx';
    fs.writeFileSync(
      path.join(targetDir, 'index.html'),
      `<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="UTF-8" />\n  <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n  <title>${projectName} — Boodoo + SolidJS</title>\n</head>\n<body>\n  <div id="root"></div>\n  <script type="module" src="/src/main.${ext}"></script>\n</body>\n</html>\n`
    );

    fs.mkdirSync(path.join(targetDir, 'src'), { recursive: true });
    fs.writeFileSync(
      path.join(targetDir, 'src', `main.${ext}`),
      `import { render } from 'solid-js/web';\nimport 'boodoo/css';\nimport App from './App.${ext}';\n\nrender(() => <App />, document.getElementById('root')${isTs ? '!' : ''});\n`
    );

    fs.writeFileSync(
      path.join(targetDir, 'src', `App.${ext}`),
      `import { createDisclosure } from 'boodoo/solid';\n\nexport default function App() {\n  const { isOpen, toggle } = createDisclosure(false);\n\n  return (\n    <main class="container py-5">\n      <div class="d-flex align-items-center gap-2 mb-3">\n        <h1 class="h2 mb-0">${projectName}</h1>\n        <span class="badge bg-primary">v${BOODOO_VERSION}</span>\n      </div>\n      <div class="card p-4">\n        <p class="text-muted mb-3">Vite + SolidJS starter powered by Boodoo Solid primitives.</p>\n        <button type="button" class="btn btn-primary" onClick={toggle}>\n          {isOpen() ? 'Hide Details' : 'Show Details'}\n        </button>\n        {isOpen() && (\n          <p class="mt-3 mb-0">Fine-grained signal state managed by <code>createDisclosure()</code>.</p>\n        )}\n      </div>\n    </main>\n  );\n}\n`
    );
  } else if (choice === '16') {
    // 16) Astro
    templateName = 'Astro';
    startCmd = 'npm run dev';
    fs.writeFileSync(
      path.join(targetDir, 'package.json'),
      JSON.stringify(
        {
          name: projectName,
          version: '0.0.0',
          private: true,
          scripts: { dev: 'astro dev', build: 'astro build', preview: 'astro preview' },
          dependencies: { astro: '^5.0.0', boodoo: `^${BOODOO_VERSION}` },
        },
        null,
        2
      )
    );
    fs.mkdirSync(path.join(targetDir, 'src', 'pages'), { recursive: true });
    fs.writeFileSync(
      path.join(targetDir, 'src', 'pages', 'index.astro'),
      `---\nimport 'boodoo/css';\n---\n<!doctype html>\n<html lang="en">\n<head><meta charset="UTF-8" /><meta name="viewport" content="width=device-width, initial-scale=1.0" /><title>${projectName}</title></head>\n<body><main class="container py-3"><div class="card p-2"><h1 class="fs-2xl mb-1"><span>${projectName}</span></h1><p class="text-muted"><span>Astro + Boodoo v${BOODOO_VERSION}</span></p></div></main></body>\n</html>\n`
    );
  } else if (choice === '17') {
    // 17) SvelteKit
    templateName = 'SvelteKit';
    startCmd = 'npm run dev';
    fs.writeFileSync(
      path.join(targetDir, 'package.json'),
      JSON.stringify(
        {
          name: projectName,
          version: '0.0.0',
          private: true,
          type: 'module',
          scripts: { dev: 'vite dev', build: 'vite build', preview: 'vite preview' },
          dependencies: { boodoo: `^${BOODOO_VERSION}` },
          devDependencies: {
            '@sveltejs/adapter-auto': '^3.0.0',
            '@sveltejs/kit': '^2.0.0',
            '@sveltejs/vite-plugin-svelte': '^4.0.0',
            svelte: '^5.0.0',
            vite: '^6.0.0',
          },
        },
        null,
        2
      )
    );
    fs.mkdirSync(path.join(targetDir, 'src', 'routes'), { recursive: true });
    fs.writeFileSync(
      path.join(targetDir, 'src', 'routes', '+page.svelte'),
      `<script>\n  import 'boodoo/css';\n</script>\n<main class="container py-3"><div class="card p-2"><h1 class="fs-2xl mb-1"><span>${projectName}</span></h1><p class="text-muted"><span>SvelteKit + Boodoo v${BOODOO_VERSION}</span></p></div></main>\n`
    );
  } else if (choice === '18') {
    // 18) Tauri Desktop
    templateName = 'Tauri Desktop';
    startCmd = 'npm run tauri dev';
    fs.writeFileSync(
      path.join(targetDir, 'package.json'),
      JSON.stringify(
        {
          name: projectName,
          version: '0.0.0',
          private: true,
          type: 'module',
          scripts: { dev: 'vite', build: 'vite build', tauri: 'tauri' },
          dependencies: { boodoo: `^${BOODOO_VERSION}` },
          devDependencies: { '@tauri-apps/cli': '^2.0.0', vite: '^6.0.0' },
        },
        null,
        2
      )
    );
    fs.writeFileSync(
      path.join(targetDir, 'index.html'),
      `<!doctype html>\n<html lang="en">\n<head><meta charset="UTF-8" /><meta name="viewport" content="width=device-width, initial-scale=1.0" /><title>${projectName}</title><link rel="stylesheet" href="/node_modules/boodoo/dist/css/boodoo.min.css" /></head>\n<body><main class="container py-3"><div class="card p-2"><h1 class="fs-2xl mb-1"><span>${projectName}</span></h1><p class="text-muted"><span>Tauri + Boodoo v${BOODOO_VERSION}</span></p></div></main></body>\n</html>\n`
    );
  } else if (choice === '19') {
    // 19) Capacitor Mobile
    templateName = 'Capacitor Mobile';
    startCmd = 'npx cap sync';
    fs.writeFileSync(
      path.join(targetDir, 'package.json'),
      JSON.stringify(
        {
          name: projectName,
          version: '0.0.0',
          private: true,
          scripts: { build: 'echo "Static assets ready in www/"', sync: 'npx cap sync' },
          dependencies: { '@capacitor/core': '^6.0.0', boodoo: `^${BOODOO_VERSION}` },
          devDependencies: { '@capacitor/cli': '^6.0.0' },
        },
        null,
        2
      )
    );
    fs.mkdirSync(path.join(targetDir, 'www'), { recursive: true });
    fs.writeFileSync(
      path.join(targetDir, 'www', 'index.html'),
      `<!doctype html>\n<html lang="en">\n<head><meta charset="UTF-8" /><meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" /><title>${projectName}</title><link rel="stylesheet" href="../node_modules/boodoo/dist/css/boodoo.min.css" /></head>\n<body><main class="container py-2"><div class="card p-2"><h1 class="fs-xl mb-1"><span>${projectName}</span></h1><p class="text-muted"><span>Capacitor + Boodoo v${BOODOO_VERSION}</span></p></div></main></body>\n</html>\n`
    );
  } else if (choice === '20') {
    // 20) Chrome Extension (MV3)
    templateName = 'Chrome Extension (MV3)';
    startCmd = 'npm install';
    fs.writeFileSync(
      path.join(targetDir, 'package.json'),
      JSON.stringify(
        {
          name: projectName,
          version: '0.0.0',
          private: true,
          dependencies: { boodoo: `^${BOODOO_VERSION}` },
        },
        null,
        2
      )
    );
    fs.writeFileSync(
      path.join(targetDir, 'manifest.json'),
      JSON.stringify(
        {
          manifest_version: 3,
          name: projectName,
          version: '1.0.0',
          action: { default_popup: 'popup.html' },
        },
        null,
        2
      )
    );
    fs.writeFileSync(
      path.join(targetDir, 'popup.html'),
      `<!doctype html>\n<html lang="en">\n<head><meta charset="UTF-8" /><meta name="viewport" content="width=device-width, initial-scale=1.0" /><title>${projectName}</title><link rel="stylesheet" href="node_modules/boodoo/dist/css/boodoo.min.css" /></head>\n<body><main class="p-1"><div class="card p-1"><h1 class="fs-lg mb-0.5"><span>${projectName}</span></h1><p class="fs-sm text-muted"><span>Chrome Extension + Boodoo v${BOODOO_VERSION}</span></p></div></main></body>\n</html>\n`
    );
  } else {
    // 1) HTML5 + Sass Starter / Default
    templateName = 'HTML5 + Sass Starter';
    startCmd = isTs ? 'npm run build && npm start' : 'npm start';

    const pkg = {
      name: projectName,
      version: '1.0.0',
      scripts: isTs
        ? {
            build: 'tsc',
            start: 'tsc && npx serve .',
            dev: 'tsc --watch',
          }
        : {
            start: 'npx serve .',
          },
      dependencies: {
        boodoo: `^${BOODOO_VERSION}`,
      },
      devDependencies: {
        sass: '^1.77.0',
        ...(isTs ? { typescript: '^5.4.2' } : {}),
      },
    };
    fs.writeFileSync(path.join(targetDir, 'package.json'), JSON.stringify(pkg, null, 2));

    if (isTs) {
      fs.mkdirSync(path.join(targetDir, 'src'), { recursive: true });

      const tsconfig = {
        compilerOptions: {
          target: 'ES2022',
          module: 'ESNext',
          moduleResolution: 'bundler',
          strict: true,
          skipLibCheck: true,
          outDir: './dist-ts',
        },
        include: ['src/**/*'],
      };
      fs.writeFileSync(path.join(targetDir, 'tsconfig.json'), JSON.stringify(tsconfig, null, 2));

      const mainTs = `import 'boodoo/css';
import boodoo from 'boodoo';

document.getElementById('toast-trigger')?.addEventListener('click', () => {
  boodoo.toast?.('Welcome to your new boodoo TypeScript application!', { title: 'Success', variant: 'success' });
});
`;
      fs.writeFileSync(path.join(targetDir, 'src', 'main.ts'), mainTs);

      const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${projectName}</title>
  <!-- boodoo CSS -->
  <link rel="stylesheet" href="node_modules/boodoo/dist/css/boodoo.min.css">
</head>
<body class="bg-light">
  <div class="container py-5">
    <header class="text-center mb-5">
      <h1 class="display-4 fw-bold text-primary">${projectName}</h1>
      <p class="lead text-muted">A clean, responsive web application powered by boodoo &amp; TypeScript.</p>
    </header>

    <div class="row justify-content-center">
      <div class="col-md-6">
        <div class="card shadow-sm p-4">
          <h2 class="h5 mb-3">Quick Component Test</h2>
          <div class="mb-2">
            <label class="form-label" for="sample-input">Sample Input</label>
            <input type="text" class="form-control" id="sample-input" name="sample-input" placeholder="Type something...">
          </div>
          <div class="d-flex gap-2">
            <button type="button" class="btn btn-primary" id="toast-trigger">Trigger Toast</button>
            <button type="button" class="btn btn-outline-secondary" data-boodoo-theme-toggle>Toggle Theme</button>
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- boodoo JS -->
  <script src="node_modules/boodoo/dist/js/boodoo.js"></script>
  <script type="module" src="dist-ts/main.js"></script>
</body>
</html>`;
      fs.writeFileSync(path.join(targetDir, 'index.html'), html);
    } else {
      // JavaScript
      const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${projectName}</title>
  <!-- boodoo CSS -->
  <link rel="stylesheet" href="node_modules/boodoo/dist/css/boodoo.min.css">
</head>
<body class="bg-light">
  <div class="container py-5">
    <header class="text-center mb-5">
      <h1 class="display-4 fw-bold text-primary">${projectName}</h1>
      <p class="lead text-muted">A clean, responsive web application powered by boodoo.</p>
    </header>

    <div class="row justify-content-center">
      <div class="col-md-6">
        <div class="card shadow-sm p-4">
          <h2 class="h5 mb-3">Quick Component Test</h2>
          <div class="mb-2">
            <label class="form-label" for="sample-input">Sample Input</label>
            <input type="text" class="form-control" id="sample-input" name="sample-input" placeholder="Type something...">
          </div>
          <div class="d-flex gap-2">
            <button type="button" class="btn btn-primary" id="toast-trigger">Trigger Toast</button>
            <button type="button" class="btn btn-outline-secondary" data-boodoo-theme-toggle>Toggle Theme</button>
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- boodoo JS -->
  <script src="node_modules/boodoo/dist/js/boodoo.js"></script>
  <script>
    document.getElementById('toast-trigger')?.addEventListener('click', () => {
      window.boodoo?.toast?.('Welcome to your new boodoo application!', { title: 'Success', variant: 'success' });
    });
  </script>
</body>
</html>`;
      fs.writeFileSync(path.join(targetDir, 'index.html'), html);
    }
  }

  // Create README.md
  const readme = `# ${projectName}

Powered by **boodoo v${BOODOO_VERSION}** (${templateName} - ${isTs ? 'TypeScript' : 'JavaScript'}).

## Getting Started

\`\`\`bash
cd ${projectName}
npm install
${startCmd}
\`\`\`

## Documentation
Visit [https://boodooframework.com](https://boodooframework.com) for components, utility classes, and theming guide.
`;
  fs.writeFileSync(path.join(targetDir, 'README.md'), readme);

  return {
    templateName,
    startCmd,
    isTs,
  };
}

export async function main() {
  const rawArgs = process.argv.slice(2);
  const registryCmds = new Set([
    'register',
    'login',
    'logout',
    'forgot-password',
    'reset-password',
    'whoami',
    'init',
    'validate',
    'publish',
    'unpublish',
    'delete',
    'info',
    'view',
    'add',
    'search',
    'list',
    'ls',
    'help',
  ]);
  if (rawArgs[0] && registryCmds.has(rawArgs[0])) {
    try {
      await handleRegistryCommand(rawArgs[0], rawArgs.slice(1));
    } catch (err) {
      console.error(`\x1b[31mError: ${err.message}\x1b[0m`);
      process.exitCode = 1;
      return;
    }
    return;
  }

  console.log(
    `\n\x1b[35m✨ create-boodoo v${BOODOO_VERSION}\x1b[0m — Instant Boodoo Project Scaffolder\n`
  );

  const parsed = parseArgs(rawArgs);

  let projectName = parsed.projectName;
  if (!projectName) {
    projectName = await prompt('Project name', 'my-boodoo-app');
  }

  const targetDir = path.resolve(process.cwd(), projectName);

  if (fs.existsSync(targetDir) && fs.readdirSync(targetDir).length > 0) {
    console.error(
      `\x1b[31mError: Target directory '${projectName}' already exists and is not empty.\x1b[0m`
    );
    process.exit(1);
  }

  let choice = parsed.template;
  const uiCatalog = loadTemplateCatalog();
  const uiMatch = choice && uiCatalog.templates.find((t) => t.id === choice.toLowerCase());
  if (uiMatch) {
    const res = scaffoldUiTemplate({
      targetDir,
      templateId: uiMatch.id,
      platform: parsed.platform || 'html',
    });
    console.log(
      `\x1b[32m✔ Scaffolded UI template '${res.template.name}' (${res.platform}) into ${projectName}/\x1b[0m`
    );
    return;
  }

  if (!choice) {
    console.log('\nSelect a template:');
    console.log(
      '  1) HTML5 + Sass Starter        \x1b[90m(HTML5, Sass ^1.77.0, Boodoo v' +
        BOODOO_VERSION +
        ')\x1b[0m'
    );
    console.log(
      '  2) Vite + Vanilla              \x1b[90m(Vite ^5.0.0, JS / TS, Boodoo v' +
        BOODOO_VERSION +
        ')\x1b[0m'
    );
    console.log(
      '  3) Next.js / React             \x1b[90m(Next.js ^14.2.0, React ^18.3.0, JS / TS, Boodoo v' +
        BOODOO_VERSION +
        ')\x1b[0m'
    );
    console.log(
      '  4) Electron Desktop App        \x1b[90m(Electron ^32.0.0, JS / TS, Boodoo v' +
        BOODOO_VERSION +
        ')\x1b[0m'
    );
    console.log(
      '  5) Angular Starter             \x1b[90m(Angular ^18.0.0, TS / JS, Boodoo v' +
        BOODOO_VERSION +
        ')\x1b[0m'
    );
    console.log(
      '  6) Cordova & PhoneGap Mobile   \x1b[90m(Cordova Hybrid, Mobile WebView, JS / TS, Boodoo v' +
        BOODOO_VERSION +
        ')\x1b[0m'
    );
    console.log(
      '  7) Meteor.js Full-Stack App    \x1b[90m(Meteor.js ^2.0.0, JS / TS, Boodoo v' +
        BOODOO_VERSION +
        ')\x1b[0m'
    );
    console.log(
      '  8) Photon Desktop UI           \x1b[90m(Electron ^32.0.0, Photon UI CSS, JS / TS, Boodoo v' +
        BOODOO_VERSION +
        ')\x1b[0m'
    );
    console.log(
      '  9) React Native Web            \x1b[90m(React ^18.3.0, RN Web ^0.19.0, Vite ^5.0.0, JS / TS, Boodoo v' +
        BOODOO_VERSION +
        ')\x1b[0m'
    );
    console.log(
      ' 10) React Native Mobile (Expo)  \x1b[90m(Expo SDK ^51.0.0, React Native ^0.74.0, JS / TS, Boodoo Native v' +
        BOODOO_VERSION +
        ')\x1b[0m'
    );
    console.log(
      ' 11) React Admin Dashboard       \x1b[90m(Vite ^5.4.0, React ^18.3.0, JS / TS, Boodoo DOM Kit v' +
        BOODOO_VERSION +
        ')\x1b[0m'
    );
    console.log(
      ' 12) Vite + React                \x1b[90m(Vite ^5.4.0, React ^18.3.0, JS / TS, Boodoo React v' +
        BOODOO_VERSION +
        ')\x1b[0m'
    );
    console.log(
      ' 13) Vite + Vue 3                \x1b[90m(Vite ^5.4.0, Vue ^3.4.0, JS / TS, Boodoo Vue v' +
        BOODOO_VERSION +
        ')\x1b[0m'
    );
    console.log(
      ' 14) Vite + Svelte               \x1b[90m(Vite ^5.4.0, Svelte ^5.0.0, JS / TS, Boodoo Svelte v' +
        BOODOO_VERSION +
        ')\x1b[0m'
    );
    console.log(
      ' 15) Vite + SolidJS              \x1b[90m(Vite ^5.4.0, SolidJS ^1.8.0, JS / TS, Boodoo Solid v' +
        BOODOO_VERSION +
        ')\x1b[0m'
    );
    console.log(
      ' 16) Astro                       \x1b[90m(Astro ^5.0.0, Zero-JS CSS, Boodoo v' +
        BOODOO_VERSION +
        ')\x1b[0m'
    );
    console.log(
      ' 17) SvelteKit                   \x1b[90m(SvelteKit ^2.0.0, Svelte ^5.0.0, Boodoo Svelte v' +
        BOODOO_VERSION +
        ')\x1b[0m'
    );
    console.log(
      ' 18) Tauri Desktop               \x1b[90m(Tauri ^2.0.0, Vite ^6.0.0, Boodoo v' +
        BOODOO_VERSION +
        ')\x1b[0m'
    );
    console.log(
      ' 19) Capacitor Mobile            \x1b[90m(Capacitor ^6.0.0, Hybrid Mobile, Boodoo v' +
        BOODOO_VERSION +
        ')\x1b[0m'
    );
    console.log(
      ' 20) Chrome Extension (MV3)      \x1b[90m(Manifest V3, CSP-Safe CSS, Boodoo v' +
        BOODOO_VERSION +
        ')\x1b[0m'
    );

    choice = await prompt('Choose template [1-20]', '1');
  }

  let isTs = parsed.isTs;
  if (isTs === null) {
    console.log('\nSelect language:');
    console.log('  1) JavaScript (JS)');
    console.log('  2) TypeScript (TS)');
    const defaultLang = choice === '5' ? '2' : '1';
    const langChoice = await prompt('Choose language [1-2]', defaultLang);
    isTs =
      langChoice === '2' ||
      langChoice.toLowerCase() === 'ts' ||
      langChoice.toLowerCase() === 'typescript';
  }

  let withAi = parsed.withAi;
  if (!withAi && process.stdin.isTTY) {
    const aiChoice = await prompt(
      'Include native AI developer rules (.cursor, CLAUDE.md)? [y/N]',
      'n'
    );
    withAi = aiChoice.toLowerCase() === 'y' || aiChoice.toLowerCase() === 'yes';
  }

  const result = scaffoldProject({ targetDir, projectName, choice, isTs, withAi });

  console.log(`\n\x1b[32m✔ Project successfully created at ${targetDir}\x1b[0m`);
  console.log(`Template: ${result.templateName} (${isTs ? 'TypeScript' : 'JavaScript'})`);
  console.log('\nNext steps:');
  console.log(`  cd ${projectName}`);
  console.log('  npm install');
  console.log(`  ${result.startCmd}`);
  console.log('');
}

// Only invoke main when run directly as CLI
/* node:coverage disable */
const isMain = (() => {
  if (!process.argv[1]) return false;
  try {
    return fs.realpathSync(fileURLToPath(import.meta.url)) === fs.realpathSync(process.argv[1]);
  } catch {
    return import.meta.url.endsWith(path.basename(process.argv[1]));
  }
})();
if (isMain) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
/* node:coverage enable */
