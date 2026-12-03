import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    // Three.js ist von Natur aus groß (~150 KB komprimiert). Es wird erst nach dem Text
    // nachgeladen, daher ist die Warnung hier nicht relevant.
    chunkSizeWarningLimit: 700,
  },
});
