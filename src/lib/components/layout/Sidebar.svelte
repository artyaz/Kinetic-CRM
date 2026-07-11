<script lang="ts">
  /**
   * Sidebar — compact icon-rail navigation, Intercom-style.
   * 200px expanded, 56px collapsed (icons only).
   * Floating card with rounded corners, subtle sections.
   */
  import Link from '$lib/components/layout/Link.svelte';
  import { Badge } from '$lib/components/ui/badge';
  import { router } from '$lib/router.svelte';

  interface Props {
    collapsed?: boolean;
    onToggle?: () => void;
  }

  let { collapsed = $bindable(false), onToggle }: Props = $props();

  interface NavItem {
    label: string;
    href: string;
    icon: string; // SVG path
    badge?: number;
  }

  interface NavSection {
    label?: string;
    items: NavItem[];
  }

  const sections: NavSection[] = [
    {
      items: [
        {
          label: 'Dashboard',
          href: '/',
          icon: 'M3 13h8V3H3v10zm0 8h8v-6H3v6zm10 0h8V3h-8v18zm0-8h8v-6h-8v6z',
        },
      ],
    },
    {
      label: 'Workspace',
      items: [
        {
          label: 'Contacts',
          href: '/contacts',
          icon: 'M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2',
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
          badge: 8,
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
      ],
    },
    {
      label: 'Insights',
      items: [
        {
          label: 'Reports',
          href: '/reports',
          icon: 'M3 3v18h18M7 16V8M12 16v-5M17 16v-3',
        },
      ],
    },
    {
      label: 'Account',
      items: [
        {
          label: 'Settings',
          href: '/settings',
          icon: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h0a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h0a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v0a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z',
        },
      ],
    },
  ];

  function isActive(href: string): boolean {
    if (href === '/') return router.path === '/';
    return router.path === href || router.path.startsWith(href + '/');
  }
</script>

<nav class="sidebar" data-collapsed={collapsed} aria-label="Main navigation">
  <!-- Workspace switcher -->
  <div class="ws-switcher">
    <div class="ws-avatar">K</div>
    {#if !collapsed}
      <div class="ws-info">
        <p class="ws-name">Kinetic</p>
        <p class="ws-plan">Free plan</p>
      </div>
      <svg
        class="ws-chev"
        viewBox="0 0 16 16"
        width="12"
        height="12"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        aria-hidden="true"
      >
        <path d="M4 6l4 4 4-4" />
      </svg>
    {/if}
  </div>

  <!-- Nav sections -->
  <div class="nav-scroll">
    {#each sections as section, sIdx (sIdx)}
      {#if section.label && !collapsed}
        <p class="section-label">{section.label}</p>
      {:else if section.label && collapsed && sIdx > 0}
        <div class="section-divider" aria-hidden="true"></div>
      {/if}
      {#each section.items as item (item.href)}
        <Link href={item.href} class="nav-item" activeClassName="is-active">
          <svg
            class="nav-icon"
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
            <span class="nav-label">{item.label}</span>
            {#if item.badge}
              <Badge variant="default" class="nav-badge">{item.badge}</Badge>
            {/if}
          {/if}
          <!-- Active indicator bar (Linear-style) -->
          {#if isActive(item.href)}
            <span class="active-bar" aria-hidden="true"></span>
          {/if}
        </Link>
      {/each}
    {/each}
  </div>

  <!-- Collapse toggle (bottom) -->
  <button
    class="collapse-btn"
    onclick={() => {
      collapsed = !collapsed;
      onToggle?.();
    }}
    aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
    title={collapsed ? 'Expand (Cmd+\\)' : 'Collapse (Cmd+\\)'}
  >
    <svg
      viewBox="0 0 24 24"
      width="14"
      height="14"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
      style="transform: {collapsed ? 'none' : 'rotate(180deg)'}"
    >
      <path d="M15 18l-6-6 6-6" />
    </svg>
    {#if !collapsed}<span class="collapse-label">Collapse</span>{/if}
  </button>
</nav>

<style>
  .sidebar {
    display: flex;
    flex-direction: column;
    height: 100%;
    background: hsl(var(--card));
    overflow: hidden;
  }

  .sidebar[data-collapsed='true'] {
    width: 56px;
  }

  /* Workspace switcher */
  .ws-switcher {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 10px 12px;
    margin: 6px;
    border-radius: 8px;
    cursor: pointer;
    transition: background-color 90ms cubic-bezier(0.2, 0, 0, 1);
  }

  .ws-switcher:hover {
    background: hsl(var(--secondary));
  }

  .ws-avatar {
    width: 28px;
    height: 28px;
    border-radius: 6px;
    background: linear-gradient(
      135deg,
      hsl(var(--primary)),
      hsl(var(--chart-2))
    );
    color: white;
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: 700;
    font-size: 12px;
    flex-shrink: 0;
  }

  .ws-info {
    flex: 1;
    min-width: 0;
    overflow: hidden;
  }

  .ws-name {
    font-size: 13px;
    font-weight: 600;
    color: hsl(var(--foreground));
    line-height: 1.2;
    margin: 0;
  }

  .ws-plan {
    font-size: 11px;
    color: hsl(var(--muted-foreground));
    line-height: 1.2;
    margin: 0;
  }

  .ws-chev {
    color: hsl(var(--muted-foreground));
    flex-shrink: 0;
  }

  /* Nav scroll area */
  .nav-scroll {
    flex: 1;
    overflow-y: auto;
    overflow-x: hidden;
    padding: 4px;
  }

  .section-label {
    font-size: 10px;
    font-weight: 600;
    color: hsl(var(--muted-foreground));
    text-transform: uppercase;
    letter-spacing: 0.06em;
    padding: 12px 10px 4px;
    margin: 0;
  }

  .section-divider {
    height: 1px;
    background: hsl(var(--border));
    margin: 8px 10px;
  }

  /* Nav items */
  :global(.nav-item) {
    position: relative;
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 7px 10px;
    border-radius: 6px;
    color: hsl(var(--muted-foreground));
    font-size: 13px;
    font-weight: 500;
    text-decoration: none;
    transition:
      background-color 90ms cubic-bezier(0.2, 0, 0, 1),
      color 90ms cubic-bezier(0.2, 0, 0, 1);
    margin: 1px 0;
  }

  :global(.sidebar[data-collapsed='true'] .nav-item) {
    justify-content: center;
    padding: 7px;
  }

  :global(.nav-item:hover) {
    background: hsl(var(--secondary));
    color: hsl(var(--foreground));
  }

  :global(.nav-item.is-active) {
    background: hsl(var(--accent));
    color: hsl(var(--accent-foreground));
  }

  /* Linear-style active indicator (left bar) */
  :global(.nav-item .active-bar) {
    position: absolute;
    left: -4px;
    top: 50%;
    transform: translateY(-50%);
    width: 3px;
    height: 16px;
    background: hsl(var(--primary));
    border-radius: 9999px;
  }

  .nav-icon {
    flex-shrink: 0;
    color: currentColor;
  }

  .nav-label {
    flex: 1;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  :global(.nav-badge) {
    height: 18px;
    min-width: 18px;
    padding: 0 5px;
    font-size: 10px;
    line-height: 1;
  }

  /* Collapse button */
  .collapse-btn {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 8px 12px;
    margin: 4px 6px 6px;
    border-radius: 6px;
    color: hsl(var(--muted-foreground));
    font-size: 12px;
    font-weight: 500;
    transition: background-color 90ms cubic-bezier(0.2, 0, 0, 1);
  }

  .collapse-btn:hover {
    background: hsl(var(--secondary));
    color: hsl(var(--foreground));
  }

  .collapse-btn svg {
    transition: transform 140ms cubic-bezier(0.2, 0, 0, 1);
  }

  .collapse-label {
    flex: 1;
    text-align: left;
  }

  @media (prefers-reduced-motion: reduce) {
    .ws-switcher,
    :global(.nav-item),
    .collapse-btn,
    .collapse-btn svg {
      transition: none;
    }
  }
</style>
