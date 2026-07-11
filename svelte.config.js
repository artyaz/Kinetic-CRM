import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';

export default {
  // Svelte 5 — runes mode enabled by default in Svelte 5; no special opt-in needed.
  preprocess: vitePreprocess(),
  compilerOptions: {
    // Force runes mode across the codebase for consistency.
    runes: true,
  },
};
