export const SITE_CONFIG = {
  pakAssetName: 'Cronos-Windows_P.pak',
  preview: import.meta.env?.VITE_PREVIEW_MODE === 'true',
  github: {
    owner: import.meta.env?.VITE_GITHUB_OWNER || '',
    repo: import.meta.env?.VITE_GITHUB_REPO || '',
  },
};
