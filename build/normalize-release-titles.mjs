// Normalize all GitHub release titles to match their tag_name (e.g., v1.4.5).
// Usage:
//   GITHUB_TOKEN=<token> node build/normalize-release-titles.mjs --dry-run
//   GITHUB_TOKEN=<token> node build/normalize-release-titles.mjs
// Optional: --repo owner/repo (defaults to prashmaybe/boodoo)

const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const repoIdx = args.indexOf('--repo');
const repo = repoIdx !== -1 && args[repoIdx + 1] ? args[repoIdx + 1] : 'prashmaybe/boodoo';
const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;

if (!token) {
  console.error('Missing GITHUB_TOKEN (or GH_TOKEN) environment variable.');
  process.exit(1);
}

const headers = {
  Authorization: `Bearer ${token}`,
  Accept: 'application/vnd.github+json',
  'X-GitHub-Api-Version': '2022-11-28',
  'Content-Type': 'application/json',
};

const listRes = await fetch(`https://api.github.com/repos/${repo}/releases?per_page=100`, {
  headers,
});
if (!listRes.ok) {
  console.error(`Failed to list releases (${listRes.status}): ${await listRes.text()}`);
  process.exit(1);
}

const releases = await listRes.json();
let updated = 0;

for (const release of releases) {
  const expected = release.tag_name;
  if (release.name === expected) {
    console.log(`OK      ${release.tag_name}`);
    continue;
  }

  if (dryRun) {
    console.log(`DRY-RUN ${release.tag_name}: "${release.name}" -> "${expected}"`);
    updated++;
    continue;
  }

  const patchRes = await fetch(`https://api.github.com/repos/${repo}/releases/${release.id}`, {
    method: 'PATCH',
    headers,
    body: JSON.stringify({ name: expected }),
  });

  if (!patchRes.ok) {
    console.error(`FAILED  ${release.tag_name} (${patchRes.status}): ${await patchRes.text()}`);
    continue;
  }

  console.log(`UPDATED ${release.tag_name}: "${release.name}" -> "${expected}"`);
  updated++;
}

console.log(
  `Done (${dryRun ? 'dry-run' : 'live'}): ${updated} of ${releases.length} releases ${dryRun ? 'would be updated' : 'updated'}.`
);
