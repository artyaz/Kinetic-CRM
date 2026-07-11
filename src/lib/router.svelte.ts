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

/**
 * Reactive router state. Read-only access to the current route match
 * (pattern, path, params, query, scroll). Use `navigate()` to change
 * the current route, or `registerRoutes()` at boot to wire up patterns.
 */
export const router = {
  /** The current `RouteMatch`, or `null` before the first navigation. */
  get current() {
    return _state.current;
  },
  /** The pending navigation path, or `null` when idle. */
  get pending() {
    return _state.pending;
  },
  /** Shortcut for `router.current?.path ?? '/'`. */
  get path() {
    return _state.current?.path ?? '/';
  },
  /** Shortcut for `router.current?.params ?? {}`. */
  get params() {
    return _state.current?.params ?? {};
  },
  /** Shortcut for `router.current?.query ?? {}`. */
  get query() {
    return _state.current?.query ?? {};
  },
};

/**
 * Register all routes for the application. Call once at boot (typically in
 * `App.svelte`'s `onMount`). Handles the initial URL immediately.
 *
 * @param routes - Array of `{ pattern, loader }` route definitions.
 */
export function registerRoutes(routes: RouteDef[]): void {
  _routes = routes;
  // Handle the initial URL
  handleLocation();
}

/**
 * Navigate to a new path. Updates the URL via `history.pushState` (or
 * `replaceState` if `opts.replace` is true) and triggers a route change.
 * Saves scroll position for the current path before leaving so back/forward
 * can restore it.
 *
 * @param path - The destination path (e.g. `/contacts/123`).
 * @param opts.replace - If true, replace the current history entry instead
 *   of pushing a new one (useful for redirects).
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
 * Triggers the dynamic `import()` for the route's loader so the browser
 * caches the chunk — subsequent navigation to that route is instant.
 * Safe to call multiple times; results are cached per pattern.
 *
 * @param path - The path to prefetch (e.g. `/contacts/123`).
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

/**
 * Convert a route pattern like "/contacts/:id" into a regex like
 * /^\/contacts\/([^/]+)$/. Param placeholders (`:name`) are replaced with
 * a capture group; everything else is escaped literally.
 *
 * Bug history: the previous implementation escaped metacharacters from the
 * set `[.+*?^${}()|[\]\\]` but `:` was NOT in that set, so `:id` stayed
 * unescaped. The second `replace` then looked for `\\:` (literal backslash +
 * colon), which never matched — so param routes never worked. The fix below
 * escapes `:` explicitly and uses a single `replace` pass with a callback
 * that knows whether each match is a param placeholder or a literal colon.
 */
function buildMatcher(pattern: string): RegExp {
  // Tokenize: split on `:name` segments while keeping everything else intact.
  // `:name` → capture group `([^/]+)`, anything else → regex-escaped literal.
  const tokens: string[] = [];
  let i = 0;
  while (i < pattern.length) {
    const colonIdx = pattern.indexOf(':', i);
    if (colonIdx === -1) {
      tokens.push(escapeRegex(pattern.slice(i)));
      break;
    }
    // Literal segment before the colon
    tokens.push(escapeRegex(pattern.slice(i, colonIdx)));
    // Try to read a param name (`[a-zA-Z_][a-zA-Z0-9_]*`)
    const nameMatch = pattern
      .slice(colonIdx + 1)
      .match(/^[a-zA-Z_][a-zA-Z0-9_]*/);
    if (nameMatch) {
      tokens.push('([^/]+)');
      i = colonIdx + 1 + nameMatch[0].length;
    } else {
      // Lone colon — escape it literally
      tokens.push(':');
      i = colonIdx + 1;
    }
  }
  return new RegExp(`^${tokens.join('')}$`);
}

function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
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

/**
 * Returns true if a link's href is internal (same-origin, navigable via
 * pushState). Catches `http://`, `https://`, `//` (protocol-relative),
 * `mailto:`, `tel:`, `data:`, `javascript:`, and any other non-path scheme.
 */
function isExternalHref(href: string): boolean {
  // Protocol-relative URLs (//cdn.example.com) are cross-origin
  if (href.startsWith('//')) return true;
  // Anything with a scheme before the first `/` or `#` is external
  const colonIdx = href.indexOf(':');
  if (colonIdx === -1) return false;
  const slashIdx = href.indexOf('/');
  const hashIdx = href.indexOf('#');
  const firstSep = Math.min(
    slashIdx === -1 ? Infinity : slashIdx,
    hashIdx === -1 ? Infinity : hashIdx,
  );
  // A colon before any `/` or `#` means it's a scheme like `mailto:` or `http:`
  return colonIdx < firstSep;
}

function handleClick(e: MouseEvent): void {
  // If another handler already prevented default (e.g. the Link component),
  // bail — otherwise we'd double-navigate and push duplicate history entries.
  if (e.defaultPrevented) return;
  // Only handle left-clicks without modifiers
  if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)
    return;
  const target = (e.target as HTMLElement)?.closest('a');
  if (!target) return;
  const href = target.getAttribute('href');
  if (!href) return;
  // Only handle internal links
  if (isExternalHref(href) || target.target === '_blank') return;
  if (target.hasAttribute('data-no-route')) return;
  e.preventDefault();
  navigate(href);
}

function handleMouseOver(e: MouseEvent): void {
  const target = (e.target as HTMLElement)?.closest('a');
  if (!target) return;
  const href = target.getAttribute('href');
  if (!href || isExternalHref(href)) return;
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
 * Initialize the router's global event listeners. Call once at boot
 * (typically in `App.svelte`'s `onMount`). Registers:
 *   - A delegated `click` handler on `document` that intercepts internal
 *     `<a>` clicks and calls `navigate()` (bails if `defaultPrevented`).
 *   - A delegated `mouseover` handler that hover-prefetches route chunks.
 *   - A `popstate` handler on `window` for back/forward navigation.
 *
 * @returns A cleanup function that removes all listeners. Return it from
 *   `onMount` so Svelte calls it on component destroy.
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
