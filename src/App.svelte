<script lang="ts">
  /**
   * App — root component. Sets up:
   *   - Theme (light/dark/auto) with FOUC prevention (done in index.html)
   *   - Router with all routes registered
   *   - App shell (sidebar + topbar + command palette) wrapping route content
   *   - Route transitions (fade + slight slide, 120ms)
   *
   * Source: research/03-linear-style-ux.md, research/07-svelte-vite-14kb.md,
   *         research/10-svelte-architecture.md, research/11-convex-architecture.md
   */
  import { onMount } from 'svelte';
  import { fade, fly } from 'svelte/transition';
  import {
    registerRoutes,
    initRouter,
    router,
    type RouteDef,
  } from '$lib/router.svelte';
  import Sidebar from '$lib/components/layout/Sidebar.svelte';
  import Topbar from '$lib/components/layout/Topbar.svelte';

  // CommandPalette is lazy-loaded — only fetched when first opened
  // (keeps the initial shell chunk small)
  let CommandPalette:
    import('svelte').Component<{ open: boolean; onclose: () => void }> | null =
    $state(null);
  let commandOpen = $state(false);

  $effect(() => {
    if (commandOpen && !CommandPalette) {
      void import('$lib/components/layout/CommandPalette.svelte').then(
        (mod) => (CommandPalette = mod.default),
      );
    }
  });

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

  // App shell state
  let sidebarCollapsed = $state(false);

  // Reactive: load the route component whenever router.current changes.
  // Uses a per-navigation token so a stale (slow) loader cannot overwrite
  // the component for a newer navigation — fixes the race condition where
  // rapid nav would let an earlier promise clobber the current route.
  let lastPattern = '';
  let loadToken = 0;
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
    const myToken = ++loadToken;
    route
      .loader()
      .then((mod) => {
        if (myToken !== loadToken) return; // a newer navigation won — discard
        routeComponent = mod.default;
        isLoaded = true;
      })
      .catch((err: unknown) => {
        if (myToken !== loadToken) return; // a newer navigation won — discard
        routeError = err instanceof Error ? err : new Error(String(err));
        isLoaded = true;
      });
  });

  // Cmd+K to open command palette
  function handleKeydown(e: KeyboardEvent) {
    if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
      e.preventDefault();
      commandOpen = true;
    }
    // Cmd+\ to toggle sidebar
    if ((e.metaKey || e.ctrlKey) && e.key === '\\') {
      e.preventDefault();
      sidebarCollapsed = !sidebarCollapsed;
    }
  }

  onMount(() => {
    registerRoutes(routes);
    const cleanup = initRouter();
    window.addEventListener('keydown', handleKeydown);
    return () => {
      cleanup();
      window.removeEventListener('keydown', handleKeydown);
    };
  });

  // Key route changes for transition
  const routeKey = $derived(router.path);
</script>

<div class="app-shell">
  <Sidebar bind:collapsed={sidebarCollapsed} />

  <div class="app-content">
    <Topbar onOpenCommand={() => (commandOpen = true)} />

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
      {:else}
        {#key routeKey}
          <div
            in:fly={{ y: 8, duration: 140, delay: 60 }}
            out:fade={{ duration: 0 }}
          >
            {#if routeComponent}
              {@const Component = routeComponent}
              <Component {...router.params} />
            {/if}
          </div>
        {/key}
      {/if}
    </main>
  </div>
</div>

{#if CommandPalette}
  {@const Cmd = CommandPalette}
  <Cmd bind:open={commandOpen} onclose={() => (commandOpen = false)} />
{/if}

<style>
  .app-shell {
    display: flex;
    min-height: 100vh;
    min-height: 100dvh;
    background: var(--color-bg-canvas);
  }

  .app-content {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
  }

  .app-main {
    flex: 1;
    padding: var(--space-6) var(--content-gutter);
    max-width: var(--content-max);
    width: 100%;
    margin: 0 auto;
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

  @media (prefers-reduced-motion: reduce) {
    :global(.app-shell *) {
      transition: none !important;
      animation: none !important;
    }
  }
</style>
