<script lang="ts">
  /**
   * App — root component. Intercom-style 4-panel island layout.
   *
   * Layout:
   *   ┌────────────────────────────────────────────────────┐
   *   │ Topbar (search + actions, 52px, full width)          │
   *   ├──────┬───────────┬────────────────────┬────────────┤
   *   │ Side │ List panel │ Content panel       │ Context    │
   *   │ bar  │ (records)  │ (detail / editor)   │ (attrs)    │
   *   │ 200px│ 360px      │ flex                │ 300px      │
   *   └──────┴───────────┴────────────────────┴────────────┘
   *     All panels are floating rounded cards (12px radius,
   *     subtle shadow, 10px gaps) on a neutral canvas.
   *
   * Source: research/05-design-system.md, research/09-crm-ux-patterns.md,
   *         research/shadcn-13-sidebar.md, uploaded Intercom design images
   */
  import { onMount } from 'svelte';
  import { fade, fly } from 'svelte/transition';
  import {
    registerRoutes,
    initRouter,
    router,
    type RouteDef,
  } from '$lib/router.svelte';
  import AppShell from '$lib/components/layout/AppShell.svelte';
  import Sidebar from '$lib/components/layout/Sidebar.svelte';
  import Topbar from '$lib/components/layout/Topbar.svelte';
  import { Toaster } from '$lib/components/ui/sonner';

  const routes: RouteDef[] = [
    {
      pattern: '/',
      loader: () => import('$routes/dashboard/DashboardPage.svelte'),
    },
    {
      pattern: '/assistant',
      loader: () => import('$routes/assistant/AssistantPage.svelte'),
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

  let sidebarCollapsed = $state(false);
  let commandOpen = $state(false);

  // Lazy-load the CommandPalette only when first opened
  let CommandPalette:
    import('svelte').Component<{ open: boolean; onclose: () => void }> | null =
    $state(null);

  $effect(() => {
    if (commandOpen && !CommandPalette) {
      void import('$lib/components/layout/CommandPalette.svelte').then(
        (mod) => (CommandPalette = mod.default),
      );
    }
  });

  // Race-condition-free route loader (per-navigation token)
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
        if (myToken !== loadToken) return;
        routeComponent = mod.default;
        isLoaded = true;
      })
      .catch((err: unknown) => {
        if (myToken !== loadToken) return;
        routeError = err instanceof Error ? err : new Error(String(err));
        isLoaded = true;
      });
  });

  // Cmd+K → command palette, Cmd+\ → toggle sidebar
  function handleKeydown(e: KeyboardEvent) {
    if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
      e.preventDefault();
      commandOpen = true;
    }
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

  const routeKey = $derived(router.path);
</script>

<AppShell>
  {#snippet topbar()}
    <Topbar onOpenCommand={() => (commandOpen = true)} />
  {/snippet}

  {#snippet sidebar()}
    <Sidebar bind:collapsed={sidebarCollapsed} />
  {/snippet}

  {#snippet content()}
    {#if routeError}
      <div class="route-error">
        <p>Failed to load page.</p>
        <pre>{routeError.message}</pre>
      </div>
    {:else if !isLoaded || !routeComponent}
      <div class="route-skeleton" aria-label="Loading">
        <div
          class="shimmer"
          style="height: 20px; width: 50%; border-radius: 4px; margin-bottom: 16px;"
        ></div>
        <div
          class="shimmer"
          style="height: 14px; width: 90%; margin-bottom: 8px;"
        ></div>
        <div
          class="shimmer"
          style="height: 14px; width: 80%; margin-bottom: 8px;"
        ></div>
        <div class="shimmer" style="height: 14px; width: 85%;"></div>
      </div>
    {:else}
      {#key routeKey}
        <div
          class="route-transition"
          in:fly={{ y: 6, duration: 140, delay: 40 }}
          out:fade={{ duration: 0 }}
        >
          {#if routeComponent}
            {@const Component = routeComponent}
            <Component {...router.params} />
          {/if}
        </div>
      {/key}
    {/if}
  {/snippet}
</AppShell>

{#if CommandPalette}
  {@const Cmd = CommandPalette}
  <Cmd bind:open={commandOpen} onclose={() => (commandOpen = false)} />
{/if}

<Toaster />

<style>
  .route-skeleton {
    padding: 24px;
  }

  .route-error {
    padding: 24px;
    color: hsl(var(--destructive));
  }
  .route-error pre {
    margin-top: 8px;
    font-family: var(--font-mono);
    font-size: 12px;
    color: hsl(var(--muted-foreground));
    white-space: pre-wrap;
  }
</style>
