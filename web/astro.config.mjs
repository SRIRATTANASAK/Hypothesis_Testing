// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';

// GitHub Pages project site: https://srirattanasak.github.io/Hypothesis_Testing/
// `base` is used by lib/urls.ts so every internal link keeps working under the sub-path.
export default defineConfig({
  site: 'https://srirattanasak.github.io',
  base: '/Hypothesis_Testing',
  output: 'static',
  integrations: [react()],
  vite: { plugins: [tailwindcss()] },
  build: { inlineStylesheets: 'auto' },
});
