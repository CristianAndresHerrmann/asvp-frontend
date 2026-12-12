import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import laravel from 'laravel-vite-plugin';
import { defineConfig } from 'vite';

const publicDirectory = process.env.VITE_PUBLIC_DIR ?? 'dist';
const buildDirectory = process.env.VITE_BUILD_DIR ?? 'build';
const hotFile = process.env.VITE_HOT_FILE ?? 'dist/hot';
const devServerUrl = process.env.VITE_DEV_SERVER_URL ?? 'http://127.0.0.1:5173';
const parsedDevUrl = new URL(devServerUrl);
const isHttps = parsedDevUrl.protocol === 'https:';
const appUrl = process.env.APP_URL ?? 'http://127.0.0.1:8888';
const usePolling = process.env.VITE_USE_POLLING === 'true';

export default defineConfig({
  plugins: [
    laravel({
      input: ['src/app.tsx'],
      publicDirectory,
      buildDirectory,
      hotFile,
      refresh: ['src/**'],
    }),
    react(),
    tailwindcss(),
  ],
  server: {
    host: '0.0.0.0',
    port: 5173,
    strictPort: true,
    origin: devServerUrl,
    allowedHosts: [parsedDevUrl.hostname, 'localhost', '127.0.0.1'],
    cors: {
      origin: [appUrl, 'http://127.0.0.1:8888'],
    },
    hmr: {
      protocol: isHttps ? 'wss' : 'ws',
      host: parsedDevUrl.hostname,
      clientPort: parsedDevUrl.port ? Number(parsedDevUrl.port) : isHttps ? 443 : 80,
    },
    watch: {
      usePolling,
      interval: 300,
    },
  },
  build: {
    emptyOutDir: true,
    manifest: 'manifest.json',
  },
});
