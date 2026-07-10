<script lang="ts">
  /**
   * App — root component. Sets up:
   *   - Convex client (reactive queries)
   *   - Theme (light/dark/auto) with FOUC prevention
   *   - Router with all routes registered
   *   - App shell (sidebar + topbar) wrapping route content
   *
   * Source: research/03-linear-style-ux.md, research/07-svelte-vite-14kb.md,
   *         research/10-svelte-architecture.md, research/11-convex-architecture.md
   */
  import { onMount } from 'svelte';
  import {
    registerRoutes,
    initRouter,
    router,
    type RouteDef,
  } from '$lib/router.svelte';

  // Route components — lazy-loaded for code-splitting
  const routes: RouteDef[] = [
    {
      pattern: '/',
      loader: () => import('$routes/dashboard/DashboardPage.svelte'),
    },
    {
      pattern: '/contacts',
      loader: () => import('$routes/contacts/ContactsPage.svelte'),
    },
    {
      pattern: '/contacts/:id',
      loader: () => import('$routes/contacts/ContactDetailPage.svelte'),
    },
    {
      pattern: '/companies',
      loader: () => import('$routes/companies/CompaniesPage.svelte'),
    },
    {
      pattern: '/companies/:id',
      loader: () => import('$routes/companies/CompanyDetailPage.svelte'),
    },
    {
      pattern: '/deals',
      loader: () => import('$routes/deals/DealsPage.svelte'),
    },
    {
      pattern: '/deals/:id',
      loader: () => import('$routes/deals/DealDetailPage.svelte'),
    },
    {
      pattern: '/tasks',
      loader: () => import('$routes/tasks/TasksPage.svelte'),
    },
    {
      pattern: '/activities',
      loader: () => import('$routes/activities/ActivitiesPage.svelte'),
    },
    {
      pattern: '/reports',
      loader: () => import('$routes/reports/ReportsPage.svelte'),
    },
    {
      pattern: '/settings',
      loader: () => import('$routes/settings/SettingsPage.svelte'),
    },
    {
      pattern: '/auth/login',
      loader: () => import('$routes/auth/LoginPage.svelte'),
    },
  ];

  let routeComponent:
    import('svelte').Component<Record<string, unknown>> | null = $state(null);
  let routeError: Error | null = $state(null);
  let isLoaded = $state(false);

  // Reactive: load the route component whenever router.current changes
  let lastPattern = '';
  $effect(() => {
    const match = router.current;
    if (!match || match.pattern === lastPattern) return;
    lastPattern = match.pattern;
    routeError = null;
    const route = routes.find((r) => r.pattern === match.pattern);
    if (!route) {
      routeComponent = null;
      return;
    }
    isLoaded = false;
    route
      .loader()
      .then((mod) => {
        routeComponent = mod.default;
        isLoaded = true;
      })
      .catch((err: unknown) => {
        routeError = err instanceof Error ? err : new Error(String(err));
        isLoaded = true;
      });
  });

  onMount(() => {
    registerRoutes(routes);
    const cleanup = initRouter();
    return cleanup;
  });
</script>

<div class="app-shell">
  <!-- App chrome (sidebar + topbar) mounts once, only route content transitions -->
  <main class="app-main">
    {#if routeError}
      <div class="route-error">
        <p>Failed to load page.</p>
        <pre>{routeError.message}</pre>
      </div>
    {:else if !isLoaded || !routeComponent}
      <div class="route-skeleton" aria-label="Loading">
        <div
          class="shimmer"
          style="height: 24px; width: 60%; border-radius: 4px;"
        ></div>
        <div
          class="shimmer"
          style="height: 16px; width: 90%; margin-top: 12px;"
        ></div>
        <div
          class="shimmer"
          style="height: 16px; width: 80%; margin-top: 8px;"
        ></div>
      </div>
    {:else if routeComponent}
      {@const Component = routeComponent}
      <Component {...router.params} />
    {/if}
  </main>
</div>

<style>
  .app-shell {
    min-height: 100vh;
    min-height: 100dvh;
    display: flex;
    flex-direction: column;
    background: var(--color-bg-canvas);
  }

  .app-main {
    flex: 1;
    width: 100%;
    max-width: var(--content-max);
    margin: 0 auto;
    padding: var(--space-6) var(--content-gutter);
  }

  .route-skeleton {
    padding: var(--space-6) 0;
    max-width: 600px;
  }

  .route-error {
    padding: var(--space-6);
    color: var(--color-error);
  }
  .route-error pre {
    margin-top: var(--space-2);
    font-family: var(--font-mono);
    font-size: var(--text-caption);
    color: var(--color-ink-muted);
    white-space: pre-wrap;
  }
</style>
