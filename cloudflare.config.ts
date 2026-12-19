import { defineConfig } from 'cf/config';

export default defineConfig({
  worker: {
    name: 'national-gallery-explorer',
    compatibilityDate: '2026-12-19',
    entrypoint: './worker/index.js',
    assets: {
      notFoundHandling: 'single-page-application',
      runWorkerFirst: ['/api/*'],
    },
    observability: {
      enabled: true,
      traces: {
        enabled: true,
      },
    },
  },
});
