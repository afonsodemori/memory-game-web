import { defineConfig } from 'cf/config';

// Select the environment with `--mode` (docs/workflow.md#environments).
const environments = {
  staging: { name: 'memory-game-staging', domain: 'memory-game.staging.afonso.dev' },
  production: { name: 'memory-game', domain: 'memory-game.afonso.dev' },
} as const;

export default defineConfig(({ mode }) => {
  if (mode !== 'staging' && mode !== 'production') {
    throw new Error(`Unknown mode "${mode}": use --mode staging or --mode production.`);
  }
  const { name, domain } = environments[mode];

  return {
    worker: {
      name,
      compatibilityDate: '2026-12-09',
      // Assets-only Worker: no entrypoint.
      assets: { notFoundHandling: '404-page' },
      domains: [domain],
      // Serve only on the custom domain, so nothing bypasses Cloudflare Access on staging.
      workersDev: false,
      previewUrls: false,
    },
  };
});
