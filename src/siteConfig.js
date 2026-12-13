export const PREVIEW_MODES = Object.freeze(['quiet', 'portal', 'signal']);

export function normalizeMotion(value) {
  return PREVIEW_MODES.includes(value) ? value : 'quiet';
}

export const SITE_CONFIG = {
  pakAssetName: 'Cronos-Windows_P.pak',
  preview: import.meta.env?.VITE_PREVIEW_MODE !== 'false',
  github: {
    owner: import.meta.env?.VITE_GITHUB_OWNER || '',
    repo: import.meta.env?.VITE_GITHUB_REPO || '',
  },
};
