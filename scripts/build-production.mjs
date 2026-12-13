import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const vite = fileURLToPath(new URL('../node_modules/vite/bin/vite.js', import.meta.url));
const owner = process.env.VITE_GITHUB_OWNER || process.env.GITHUB_REPOSITORY_OWNER || 'Hammanek';
const repo = process.env.VITE_GITHUB_REPO || process.env.GITHUB_REPOSITORY?.split('/')[1] || 'cronos-lazarus';
const siteUrl = process.env.VITE_SITE_URL || `https://${owner.toLowerCase()}.github.io/${repo}/`;

execFileSync(process.execPath, [vite, 'build'], {
  cwd: root,
  stdio: 'inherit',
  env: {
    ...process.env,
    VITE_PREVIEW_MODE: 'false',
    VITE_GITHUB_OWNER: owner,
    VITE_GITHUB_REPO: repo,
    VITE_SITE_URL: siteUrl,
  },
});
