<script lang="ts">
  /**
   * Sidebar — left navigation rail.
   *
   * Animation spec (research/04-subtle-animations.md):
   *   - Collapse/expand: critically-damped spring
   *   - Active indicator: tweened slide via CSS var on ::before (Linear signature)
   *   - Section reveal: 30ms stagger
   *   - Hover: subtle background slide
   *
   * UX (research/09-crm-ux-patterns.md):
   *   - 240px expanded, 48px collapsed (rail with icons only)
   *   - Sections: Workspace switcher, primary nav, secondary nav
   *   - Cmd+[ / Cmd+] to collapse/expand (future)
   */
  import Link from '$lib/components/layout/Link.svelte';
  import { router } from '$lib/router.svelte';

  interface Props {
    collapsed?: boolean;
  }

  let { collapsed = $bindable(false) }: Props = $props();

  interface NavItem {
    label: string;
    href: string;
    icon: string; // SVG path data (Lucide-style)
    badge?: number | undefined;
  }

  const primaryNav: NavItem[] = [
    {
      label: 'Dashboard',
      href: '/',
      icon: 'M3 13h8V3H3v10zm0 8h8v-6H3v6zm10 0h8V3h-8v18zm0-8h8v-6h-8v6z',
    },
    {
      label: 'Contacts',
      href: '/contacts',
      icon: 'M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2',
      badge: undefined,
    },
    {
      label: 'Companies',
      href: '/companies',
      icon: 'M3 21V7l9-4 9 4v14M3 21h18M9 21v-6h6v6',
    },
    {
      label: 'Deals',
      href: '/deals',
      icon: 'M3 3v18h18M7 16l4-4 4 4 6-6',
      badge: 12,
    },
    {
      label: 'Tasks',
      href: '/tasks',
      icon: 'M9 11l3 3L22 4M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11',
      badge: 5,
    },
    {
      label: 'Activities',
      href: '/activities',
      icon: 'M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4',
    },
  ];

  const secondaryNav: NavItem[] = [
    {
      label: 'Reports',
      href: '/reports',
      icon: 'M3 3v18h18M7 16V8M12 16v-5M17 16v-3',
    },
    {
      label: 'Settings',
      href: '/settings',
      icon: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h0a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h0a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v0a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z',
    },
  ];

  const currentPath = $derived(router.path);
</script>

<aside class="sidebar" data-collapsed={collapsed}>
  <div class="workspace-switcher">
    <div class="ws-avatar">K</div>
    {#if !collapsed}
      <div class="ws-info">
        <p class="ws-name">Kinetic</p>
        <p class="ws-plan">Free plan</p>
      </div>
    {/if}
  </div>

  <nav class="nav-section">
    {#if !collapsed}<p class="section-label">Workspace</p>{/if}
    {#each primaryNav as item, i (item.href)}
      <Link href={item.href} class="nav-item" activeClassName="is-active">
        <svg
          class="icon"
          viewBox="0 0 24 24"
          width="18"
          height="18"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
          style="animation-delay: {i * 30}ms"
        >
          <path d={item.icon} />
        </svg>
        {#if !collapsed}
          <span class="label">{item.label}</span>
          {#if item.badge}
            <span class="badge">{item.badge}</span>
          {/if}
        {/if}
      </Link>
    {/each}
  </nav>

  <div class="nav-section secondary">
    {#each secondaryNav as item (item.href)}
      <Link href={item.href} class="nav-item" activeClassName="is-active">
        <svg
          class="icon"
          viewBox="0 0 24 24"
          width="18"
          height="18"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <path d={item.icon} />
        </svg>
        {#if !collapsed}
          <span class="label">{item.label}</span>
        {/if}
      </Link>
    {/each}
  </div>

  <button
    class="collapse-btn"
    onclick={() => (collapsed = !collapsed)}
    aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
    title={collapsed ? 'Expand (Cmd+\\)' : 'Collapse (Cmd+\\)'}
  >
    <svg
      viewBox="0 0 24 24"
      width="16"
      height="16"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
      style="transform: {collapsed ? 'rotate(0deg)' : 'rotate(180deg)'}"
    >
      <path d="M15 18l-6-6 6-6" />
    </svg>
  </button>

  <!-- Hidden: current path tracking for active state -->
  <span class="sr-only">Current: {currentPath}</span>
</aside>

<style>
  .sidebar {
    position: sticky;
    top: 0;
    width: var(--sidebar-width);
    height: 100vh;
    height: 100dvh;
    background: var(--color-bg-surface);
    border-right: 1px solid var(--color-border-subtle);
    display: flex;
    flex-direction: column;
    padding: var(--space-3) var(--space-2);
    transition: width var(--duration-medium) var(--ease-standard);
    z-index: var(--z-sidebar);
    flex-shrink: 0;
  }

  .sidebar[data-collapsed='true'] {
    width: var(--sidebar-width-collapsed);
    padding: var(--space-3) var(--space-1);
  }

  .workspace-switcher {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    padding: var(--space-2) var(--space-1-5);
    margin-bottom: var(--space-4);
    border-radius: var(--radius-md);
    cursor: pointer;
    transition: background-color var(--duration-quick) var(--ease-standard);
  }

  .workspace-switcher:hover {
    background: var(--color-bg-hover);
  }

  .ws-avatar {
    width: 28px;
    height: 28px;
    border-radius: var(--radius-sm);
    background: linear-gradient(135deg, var(--color-brand), var(--color-ai));
    color: var(--color-ink-inverse);
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: 700;
    font-size: var(--text-caption);
    flex-shrink: 0;
  }

  .ws-info {
    flex: 1;
    min-width: 0;
    overflow: hidden;
  }

  .ws-name {
    font-size: var(--text-body-sm);
    font-weight: 600;
    color: var(--color-ink-primary);
    line-height: 1.2;
  }

  .ws-plan {
    font-size: var(--text-caption);
    color: var(--color-ink-muted);
    line-height: 1.2;
  }

  .nav-section {
    display: flex;
    flex-direction: column;
    gap: 2px;
    margin-bottom: var(--space-4);
  }

  .nav-section.secondary {
    margin-top: auto;
    margin-bottom: var(--space-2);
  }

  .section-label {
    font-size: var(--text-overline);
    font-weight: 600;
    color: var(--color-ink-faint);
    text-transform: uppercase;
    letter-spacing: var(--text-overline-spacing);
    padding: var(--space-2) var(--space-2) var(--space-1);
  }

  :global(.nav-item) {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    padding: var(--space-2);
    border-radius: var(--radius-sm);
    color: var(--color-ink-secondary);
    font-size: var(--text-body-sm);
    font-weight: 500;
    position: relative;
    transition:
      background-color var(--duration-quick) var(--ease-standard),
      color var(--duration-quick) var(--ease-standard);
    text-decoration: none;
    cursor: pointer;
  }

  :global(.nav-item:hover) {
    background: var(--color-bg-hover);
    color: var(--color-ink-primary);
  }

  :global(.nav-item.is-active) {
    background: var(--color-bg-selected);
    color: var(--color-ink-brand);
  }

  /* Linear-style active indicator (left bar) */
  :global(.nav-item.is-active)::before {
    content: '';
    position: absolute;
    left: -2px;
    top: 50%;
    transform: translateY(-50%);
    width: 3px;
    height: 16px;
    background: var(--color-brand);
    border-radius: var(--radius-full);
    transition: height var(--duration-short) var(--ease-standard);
  }

  .icon {
    flex-shrink: 0;
    color: currentColor;
  }

  .label {
    flex: 1;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .badge {
    background: var(--color-brand);
    color: var(--color-ink-inverse);
    font-size: var(--text-overline);
    font-weight: 600;
    padding: 1px 6px;
    border-radius: var(--radius-full);
    min-width: 18px;
    text-align: center;
  }

  .collapse-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 28px;
    height: 28px;
    margin: 0 auto;
    border-radius: var(--radius-sm);
    color: var(--color-ink-muted);
    transition:
      background-color var(--duration-quick) var(--ease-standard),
      color var(--duration-quick) var(--ease-standard);
  }

  .collapse-btn:hover {
    background: var(--color-bg-hover);
    color: var(--color-ink-primary);
  }

  .collapse-btn svg {
    transition: transform var(--duration-short) var(--ease-standard);
  }

  @media (prefers-reduced-motion: reduce) {
    .sidebar,
    :global(.nav-item),
    .collapse-btn svg {
      transition: none;
    }
  }
</style>
