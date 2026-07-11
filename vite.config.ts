import { defineConfig } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { visualizer } from 'rollup-plugin-visualizer';
import tailwindcss from '@tailwindcss/vite';
import { resolve } from 'node:path';

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const isVisualize = mode === 'visualize';

  return {
    plugins: [
      tailwindcss(),
      svelte(),
      isVisualize &&
        visualizer({
          filename: 'dist/stats.html',
          gzipSize: true,
          brotliSize: true,
          template: 'treemap',
        }),
    ].filter(Boolean),
    resolve: {
      alias: {
        $lib: resolve(__dirname, 'src/lib'),
        $components: resolve(__dirname, 'src/lib/components'),
        $stores: resolve(__dirname, 'src/lib/stores'),
        $utils: resolve(__dirname, 'src/lib/utils'),
        $routes: resolve(__dirname, 'src/routes'),
        $styles: resolve(__dirname, 'src/lib/styles'),
      },
    },
    build: {
      target: 'es2022',
      cssCodeSplit: true,
      minify: 'esbuild',
      sourcemap: false,
      modulePreload: { polyfill: false },
      rollupOptions: {
        output: {
          // Each route chunk stays small. Split vendor code into its own chunk
          // so route chunks only contain route-specific code.
          manualChunks: {
            convex: ['convex'],
            svelte: ['svelte'],
          },
        },
      },
    },
    esbuild: {
      legalComments: 'none',
      drop: ['console', 'debugger'],
    },
    server: {
      port: 5173,
      strictPort: false,
    },
    test: {
      // vitest config (inline for simplicity)
      environment: 'jsdom',
      globals: true,
      include: [
        'src/**/*.{test,spec}.{js,ts}',
        'convex/**/*.{test,spec}.ts',
        'tests/**/*.{test,spec}.ts',
      ],
      setupFiles: ['./tests/setup.ts'],
      coverage: {
        provider: 'v8',
        reporter: ['text', 'html', 'lcov'],
        thresholds: {
          lines: 70,
          functions: 75,
          branches: 60,
          statements: 70,
        },
      },
    },
  };
});
