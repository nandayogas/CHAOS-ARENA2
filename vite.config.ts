import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Di GitHub Actions, base mengikuti nama repo supaya GitHub Pages bisa memuat aset.
// Saat dev lokal, base tetap '/'.
const repoName = 'CHAOS-ARENA2';
const isCI = process.env.GITHUB_ACTIONS === 'true';

export default defineConfig({
  base: isCI ? `/${repoName}/` : '/',
  plugins: [react()],
  build: {
    chunkSizeWarningLimit: 2000,
  },
});
