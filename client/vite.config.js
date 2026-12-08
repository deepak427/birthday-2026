import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import glsl from 'vite-plugin-glsl';

export default defineConfig({
  plugins: [glsl()],
  resolve: { alias: { '@': '/src' } },
  // The game server (server/) owns all state; in dev, forward /api to it.
  server: { proxy: { '/api': 'http://localhost:8787' } },
  preview: { proxy: { '/api': 'http://localhost:8787' } },
  build: {
    target: 'es2022',
    chunkSizeWarningLimit: 800,
    // the game (/) and the birthday letter page (/birthday)
    rollupOptions: {
      input: {
        main: fileURLToPath(new URL('./index.html', import.meta.url)),
        birthday: fileURLToPath(new URL('./birthday/index.html', import.meta.url)),
      },
    },
  },
});
