// @ts-check
import { defineConfig } from 'astro/config';

import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
  // Production URL (docs/workflow.md#environments), for absolute Open Graph URLs.
  site: 'https://memory-game.afonso.dev',
  vite: {
    plugins: [tailwindcss()],
  },
});
