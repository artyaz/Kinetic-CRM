/**
 * Kinetic-CRM application entry point.
 *
 * Boot sequence (optimized for ≤14KB first paint):
 *   1. Inline critical CSS already applied (index.html)
 *   2. Import App.svelte (code-split route chunk fetched in parallel)
 *   3. Mount to #app
 *
 * Convex client is initialized inside App.svelte via setupConvex(),
 * so the convex client chunk loads in parallel with the route chunk.
 */
import { mount } from 'svelte';
import './app.css';
import App from './App.svelte';

const target = document.getElementById('app');
if (!target) {
  throw new Error('Root #app element not found');
}

const app = mount(App, { target });

export default app;
