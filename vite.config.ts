import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import type { Plugin } from 'vite';
import { defineConfig } from 'vite';

function apiPreviewUnavailablePlugin(): Plugin {
  return {
    name: 'api-preview-unavailable-guard',
    configureServer(server) {
      if (process.env.VITE_DEV_API_TARGET) {
        return;
      }
      server.middlewares.use('/api', (_req, res) => {
        res.statusCode = 503;
        res.setHeader('Content-Type', 'application/json');
        res.end(
          JSON.stringify({
            status: 503,
            error: 'Backend Unavailable',
            message:
              'Spring Boot + PostgreSQL backend is not running in this preview container. Run "docker compose up --build" or "mvn spring-boot:run" locally to connect live data.',
          })
        );
      });
    },
  };
}

export default defineConfig(() => {
  const apiTarget = process.env.VITE_DEV_API_TARGET;
  return {
    plugins: [
      react(),
      tailwindcss(),
      apiPreviewUnavailablePlugin(),
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, { recursive: true, force: true });
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
      ...(apiTarget
        ? {
            proxy: {
              '/api': {
                target: apiTarget,
                changeOrigin: true,
              },
            },
          }
        : {}),
    },
  };
});
