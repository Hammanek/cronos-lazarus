import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { siteMetadataPlugin } from './scripts/site-metadata.mjs';

export default defineConfig(({ mode }) => {
  const { VITE_SITE_URL } = loadEnv(mode, process.cwd(), 'VITE_');

  return {
    base: './',
    plugins: [react(), siteMetadataPlugin(VITE_SITE_URL?.trim())],
    server: {
      host: '127.0.0.1',
    },
    preview: {
      host: '127.0.0.1',
      port: 4173,
      strictPort: true,
    },
  };
});
