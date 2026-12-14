import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { createServer as createViteServer } from 'vite';
import { createBookApp } from './book-api.ts';

const ROOT_DIR = process.cwd();

async function startServer() {
  const app = createBookApp();
  const distPath = path.resolve(ROOT_DIR, 'dist');
  const distIndexHtml = path.join(distPath, 'index.html');
  const wantsProd =
    process.env.NODE_ENV === 'production' ||
    process.env.npm_lifecycle_event === 'start';
  const useStaticDist = wantsProd && fs.existsSync(distIndexHtml);

  if (!useStaticDist) {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        ws: false,
        watch: {
          ignored: ['**/Chapters/**', '**/.playwright-cli/**', '**/dist/**'],
        },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(distPath));
    app.use((req, res, next) => {
      if (
        req.method !== 'GET' ||
        req.path.startsWith('/api/') ||
        req.path.startsWith('/Chapters/')
      ) {
        next();
        return;
      }
      res.sendFile(distIndexHtml);
    });
  }

  const portFlagIdx = process.argv.indexOf('--port');
  const cliPort =
    portFlagIdx !== -1 && process.argv[portFlagIdx + 1]
      ? Number(process.argv[portFlagIdx + 1])
      : NaN;
  const envPort = process.env.PORT ? Number(process.env.PORT) : NaN;
  const port =
    Number.isFinite(cliPort) && cliPort > 0
      ? cliPort
      : Number.isFinite(envPort) && envPort > 0
      ? envPort
      : 3000;

  app.listen(port, () => {
    console.log(`Server listening on http://localhost:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
