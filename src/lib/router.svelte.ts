/**
 * Kinetic-CRM Router — a tiny (~1KB gzipped) reactive router.
 *
 * Design goals (research/03-linear-style-ux.md, research/07-svelte-vite-14kb.md):
 *   - No framework dependency (SvelteKit is ~18KB — blows our 14KB/page budget)
 *   - History API + reactive store; route components lazy-loaded via import()
 *   - Delegated <a> click handler — just add data-route to anchors
 *   - Hover-prefetch on internal links (Linear-style "instant" feel)
 *   - Scroll position restoration on back/forward
 *   - Route params extracted via pattern matching
 *
 * Usage in App.svelte:
 *   import { router, navigate, Link } from '$lib/router.svelte';
 *   <Link href="/contacts/123">Contact</Link>
 *   {#if router.current.path === '/contacts/:id'}
 *     <ContactDetail id={router.current.params.id} />
 *   {/if}
 */

import type { Component } from 'svelte';

export type RouteParams = Record<string, string>;
export type RouteQuery = Record<string, string>;

export interface RouteMatch {
  /** The matched route pattern, e.g. "/contacts/:id" */
  pattern: string;
  /** The actual path, e.g. "/contacts/123" */
  path: string;
  /** Extracted params, e.g. { id: "123" } */
  params: RouteParams;
  /** Parsed query string */
  query: RouteQuery;
  /** Restored scroll position if any */
  scroll: number;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyComponent = Component<any>;

export interface RouteDef {
  pattern: string;
  /** Lazy-loaded route component */
  loader: () => Promise<{ default: AnyComponent }>;
  /** Pre-fetch this route when any internal link is hovered */
  prefetch?: boolean;
}

// ---------------------------------------------------------------------------
// Reactive state — Svelte 5 runes module
// ---------------------------------------------------------------------------

const _state = $state<{ current: RouteMatch | null; pending: string | null }>({
  current: null,
  pending: null,
});

const _scrollMap = new Map<string, number>();

// Routes are registered at module load via registerRoutes()
let _routes: RouteDef[] = [];
const _cache = new Map<string, AnyComponent>();

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

export const router = {
  get current() {
    return _state.current;
  },
  get pending() {
    return _state.pending;
  },
  get path() {
    return _state.current?.path ?? '/';
  },
  get params() {
    return _state.current?.params ?? {};
  },
  get query() {
    return _state.current?.query ?? {};
  },
};

/**
 * Register all routes for the application. Call once at boot.
 */
export function registerRoutes(routes: RouteDef[]): void {
  _routes = routes;
  // Handle the initial URL
  handleLocation();
}

/**
 * Navigate to a new path. Optionally replace instead of push.
 */
export function navigate(path: string, opts: { replace?: boolean } = {}): void {
  if (opts.replace) {
    history.replaceState({}, '', path);
  } else {
    // Save scroll position for the current path before leaving
    if (_state.current) {
      _scrollMap.set(_state.current.path, window.scrollY);
    }
    history.pushState({}, '', path);
  }
  handleLocation();
}

/**
 * Prefetch a route's component chunk (Linear-style hover prefetch).
 * Safe to call multiple times — caches.
 */
export function prefetch(path: string): void {
  const route = matchRoute(path);
  if (!route) return;
  const key = route.pattern;
  if (_cache.has(key)) return;
  // Fire and forget — the import will warm the browser cache
  void route.loader().then((mod) => {
    _cache.set(key, mod.default);
  });
}

// ---------------------------------------------------------------------------
// Internal — pattern matching & history
// ---------------------------------------------------------------------------

function matchRoute(path: string): RouteDef | null {
  // Strip query/hash
  const cleanPath = (path.split('?')[0] ?? path).split('#')[0] ?? path;
  for (const route of _routes) {
    if (patternMatches(route.pattern, cleanPath)) return route;
  }
  return null;
}

function patternMatches(pattern: string, path: string): boolean {
  return buildMatcher(pattern).test(path);
}

function buildMatcher(pattern: string): RegExp {
  // Convert "/contacts/:id" → /^\/contacts\/([^/]+)$/
  const escaped = pattern
    .replace(/[.+*?^${}()|[\]\\]/g, '\\$&')
    .replace(/\\:([a-zA-Z_][a-zA-Z0-9_]*)/g, '([^/]+)');
  return new RegExp(`^${escaped}$`);
}

function extractParams(pattern: string, path: string): RouteParams {
  const paramNames = [...pattern.matchAll(/:([a-zA-Z_][a-zA-Z0-9_]*)/g)].map(
    (m) => m[1] ?? '',
  );
  const matcher = buildMatcher(pattern);
  const match = path.match(matcher);
  if (!match) return {};
  const params: RouteParams = {};
  paramNames.forEach((name, i) => {
    const value = match[i + 1];
    if (value) params[name] = decodeURIComponent(value);
  });
  return params;
}

function parseQuery(search: string): RouteQuery {
  const params = new URLSearchParams(search);
  const query: RouteQuery = {};
  for (const [k, v] of params.entries()) {
    query[k] = v;
  }
  return query;
}

function handleLocation(): void {
  const { pathname, search } = window.location;
  const route = matchRoute(pathname);
  if (!route) {
    // Fall back to a 404 — caller can register a "*" route
    _state.current = {
      pattern: '*',
      path: pathname,
      params: {},
      query: parseQuery(search),
      scroll: 0,
    };
    return;
  }
  const params = extractParams(route.pattern, pathname);
  const restoredScroll = _scrollMap.get(pathname) ?? 0;
  _state.current = {
    pattern: route.pattern,
    path: pathname,
    params,
    query: parseQuery(search),
    scroll: restoredScroll,
  };
  // Restore scroll on next tick (after render)
  queueMicrotask(() => {
    window.scrollTo(0, restoredScroll);
  });
}

// ---------------------------------------------------------------------------
// Link prefetch — delegated click + hover handlers
// ---------------------------------------------------------------------------

let _prefetchTimer: ReturnType<typeof setTimeout> | null = null;

function handleClick(e: MouseEvent): void {
  // Only handle left-clicks without modifiers
  if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)
    return;
  const target = (e.target as HTMLElement)?.closest('a');
  if (!target) return;
  const href = target.getAttribute('href');
  if (!href) return;
  // Only handle internal links (no protocol, no target=_blank)
  if (href.startsWith('http') || target.target === '_blank') return;
  if (target.hasAttribute('data-no-route')) return;
  e.preventDefault();
  navigate(href);
}

function handleMouseOver(e: MouseEvent): void {
  const target = (e.target as HTMLElement)?.closest('a');
  if (!target) return;
  const href = target.getAttribute('href');
  if (!href || href.startsWith('http')) return;
  // Debounce prefetch — only prefetch if hovering for >100ms
  if (_prefetchTimer) clearTimeout(_prefetchTimer);
  _prefetchTimer = setTimeout(() => {
    prefetch(href);
  }, 100);
}

function handlePopState(): void {
  handleLocation();
}

/**
 * Initialize the router's global event listeners. Call once at boot.
 */
export function initRouter(): () => void {
  document.addEventListener('click', handleClick, { passive: false });
  document.addEventListener('mouseover', handleMouseOver, { passive: true });
  window.addEventListener('popstate', handlePopState);
  return () => {
    document.removeEventListener('click', handleClick);
    document.removeEventListener('mouseover', handleMouseOver);
    window.removeEventListener('popstate', handlePopState);
  };
}

// ---------------------------------------------------------------------------
// Link component — uses navigate() from this module.
// The actual <Link> Svelte component lives in
// src/lib/components/layout/Link.svelte.
// This keeps the router itself framework-agnostic at the JS level.
