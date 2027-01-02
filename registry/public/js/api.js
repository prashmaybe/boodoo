// API client & registry item normalization
import { API_BASE } from './dom.js';

const VALID_LAYERS = new Set([
  'atom',
  'molecule',
  'organism',
  'page-template',
  'multi-page-template',
  'email-template',
  'other',
]);

export function normalizeRegistryItem(doc, versionDocs) {
  if (!doc) return null;
  const versions = Array.isArray(versionDocs)
    ? versionDocs.map((v) => (typeof v === 'string' ? v : v.version)).filter(Boolean)
    : [];
  const latestVerDoc = Array.isArray(versionDocs) && versionDocs.length > 0 ? versionDocs[0] : null;
  const creator = doc.creatorId && typeof doc.creatorId === 'object' ? doc.creatorId : null;
  const minVer = doc.minBoodooVersion || latestVerDoc?.minBoodooVersion || '';
  const maxVer = doc.maxBoodooVersion || latestVerDoc?.maxBoodooVersion || '';
  const boodooVersion =
    doc.boodooVersion ||
    (minVer && maxVer
      ? `${minVer} – ${maxVer}`
      : minVer
        ? `>= ${minVer}`
        : maxVer
          ? `<= ${maxVer}`
          : '');

  let rawFiles = [];
  let fileContents = null;
  if (Array.isArray(doc.files) && doc.files.length > 0) {
    rawFiles = doc.files;
  } else if (latestVerDoc?.files && typeof latestVerDoc.files === 'object') {
    if (Array.isArray(latestVerDoc.files)) {
      rawFiles = latestVerDoc.files;
    } else {
      rawFiles = Object.keys(latestVerDoc.files);
      fileContents = latestVerDoc.files;
    }
  }

  const normalizedFiles = rawFiles.map((f) => {
    if (typeof f === 'string') {
      const seg = f.includes('/') ? f.split('/')[0] : '';
      return { path: f, stack: seg || '—', target: '' };
    }
    return {
      path: f.path || '',
      stack: f.stack || (f.path && f.path.includes('/') ? f.path.split('/')[0] : '—'),
      target: f.target || '',
    };
  });

  const rawLayer = String(doc.layer || doc.category || '')
    .trim()
    .toLowerCase();
  const normalizedLayer = VALID_LAYERS.has(rawLayer) ? rawLayer : 'other';

  return {
    ...doc,
    fileContents,
    name: doc.name || doc.slug,
    layer: normalizedLayer,
    stacks: doc.stacks || doc.platforms || [],
    version: doc.version || doc.latestVersion || '0.0.0',
    downloads:
      typeof doc.installs === 'number'
        ? doc.installs
        : typeof doc.downloads === 'number'
          ? doc.downloads
          : 0,
    installs: typeof doc.installs === 'number' ? doc.installs : 0,
    weeklyInstalls: typeof doc.weeklyInstalls === 'number' ? doc.weeklyInstalls : 0,
    ratingAvg: typeof doc.ratingAvg === 'number' ? doc.ratingAvg : 0,
    ratingCount: typeof doc.ratingCount === 'number' ? doc.ratingCount : 0,
    dependencies: Array.isArray(doc.dependencies) ? doc.dependencies : [],
    repository: doc.repository || doc.repoUrl || '',
    boodooVersion,
    author:
      doc.author ||
      (creator
        ? {
            name: creator.displayName || creator.handle || 'Unknown',
            github: creator.handle || '',
            handle: creator.handle || '',
            verified: Boolean(creator.verified),
          }
        : { name: 'Unknown', github: '', handle: '', verified: false }),
    files: normalizedFiles,
    versions,
  };
}

export function getUnifiedItems(apiItems) {
  const byName = new Map();
  for (const item of apiItems || []) {
    byName.set(item.name, { ...item, source: 'registry' });
  }
  const coreItems = Array.isArray(window.BOODOO_CORE_CATALOG) ? window.BOODOO_CORE_CATALOG : [];
  return [...byName.values(), ...coreItems.map((c) => ({ ...c, source: 'core' }))];
}

export function findLocalComponent(name) {
  const coreItems = Array.isArray(window.BOODOO_CORE_CATALOG) ? window.BOODOO_CORE_CATALOG : [];
  const core = coreItems.find((c) => c.name === name);
  if (core) {
    return {
      ...core,
      version: 'core',
      boodooVersion: '>=1.5.0',
      downloads: 0,
      author: { name: 'Boodoo Framework', github: 'prashmaybe' },
      files: [],
      versions: [],
    };
  }
  return null;
}

export async function checkHealth(statStatus) {
  if (!statStatus) return;
  try {
    const res = await fetch(`${API_BASE}/health`);
    if (!res.ok) throw new Error('unhealthy');
    statStatus.textContent = 'Online';
  } catch {
    statStatus.textContent = 'Offline';
  }
}

export async function fetchRegistryList() {
  const res = await fetch(`${API_BASE}/api/registry`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  const components = (data.components || []).map((c) => normalizeRegistryItem(c));
  return { components, count: data.count ?? components.length };
}

export async function fetchComponentDetail(name) {
  const res = await fetch(`${API_BASE}/api/registry/${encodeURIComponent(name)}`);
  if (!res.ok) return null;
  const data = await res.json();
  if (!data.component) return null;
  return normalizeRegistryItem(data.component, data.versions);
}

export async function fetchCoreDownloads() {
  try {
    const res = await fetch(`${API_BASE}/api/registry/core/downloads`);
    if (!res.ok) return {};
    const data = await res.json();
    return data && typeof data.downloads === 'object' ? data.downloads : {};
  } catch {
    return {};
  }
}

export async function fetchMyOrganisations(token) {
  const res = await fetch(`${API_BASE}/api/organisations/me`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  return Array.isArray(data.organisations) ? data.organisations : [];
}

export async function fetchOrganisation(handle) {
  const res = await fetch(`${API_BASE}/api/organisations/${encodeURIComponent(handle)}`);
  if (!res.ok) return null;
  return res.json();
}

export async function createOrganisation(token, payload) {
  const res = await fetch(`${API_BASE}/api/organisations`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
  return data.organisation;
}

export async function linkComponentToOrganisation(token, orgHandle, slug) {
  const res = await fetch(
    `${API_BASE}/api/organisations/${encodeURIComponent(orgHandle)}/components/${encodeURIComponent(slug)}`,
    {
      method: 'PUT',
      headers: { Authorization: `Bearer ${token}` },
    }
  );
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
  return data;
}

export async function unlinkComponentFromOrganisation(token, orgHandle, slug) {
  const res = await fetch(
    `${API_BASE}/api/organisations/${encodeURIComponent(orgHandle)}/components/${encodeURIComponent(slug)}`,
    {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    }
  );
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
  return data;
}
