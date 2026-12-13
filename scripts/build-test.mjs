import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const vite = fileURLToPath(new URL('../node_modules/vite/bin/vite.js', import.meta.url));

execFileSync(process.execPath, [vite, 'build'], {
  cwd: root,
  stdio: 'inherit',
  env: {
    ...process.env,
    VITE_PREVIEW_MODE: 'false',
    VITE_GITHUB_OWNER: 'cronos-test',
    VITE_GITHUB_REPO: 'cronos-test-lazarus',
    VITE_SITE_URL: 'https://cronos-test.github.io/cronos-test-lazarus/',
  },
});
