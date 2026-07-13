<script lang="ts">
  /**
   * Sidebar — slim, sophisticated nav. Hairline borders, Lucide icons.
   * Inspired by Twenty CRM's sidebar pattern.
   */
  import Link from '$lib/components/layout/Link.svelte';
  import { router } from '$lib/router.svelte';
  import type { Component } from 'svelte';
  import {
    LayoutDashboard,
    Users,
    Building2,
    Target,
    CheckSquare,
    Activity,
    BarChart3,
    Settings,
    ChevronsLeft,
    Sparkles,
  } from '@lucide/svelte';

  interface Props {
    collapsed?: boolean;
    onToggle?: () => void;
  }

  let { collapsed = $bindable(false), onToggle }: Props = $props();

  interface NavItem {
    label: string;
    href: string;
    icon: Component<{ size?: number; strokeWidth?: number; class?: string }>;
    badge?: number;
  }

  const navItems: NavItem[] = [
    { label: 'Dashboard', href: '/', icon: LayoutDashboard },
    { label: 'AI Assistant', href: '/assistant', icon: Sparkles },
    { label: 'Contacts', href: '/contacts', icon: Users },
    { label: 'Companies', href: '/companies', icon: Building2 },
    { label: 'Deals', href: '/deals', icon: Target, badge: 8 },
    { label: 'Tasks', href: '/tasks', icon: CheckSquare, badge: 5 },
    { label: 'Activities', href: '/activities', icon: Activity },
    { label: 'Reports', href: '/reports', icon: BarChart3 },
    { label: 'Settings', href: '/settings', icon: Settings },
  ];

  // Keep router import for future use (active state via Link component)
  void router;

  // Active state is handled by Link's activeClassName prop
</script>

<nav class="sidebar" data-collapsed={collapsed} aria-label="Main navigation">
  <div class="ws-switcher">
    <div class="ws-avatar">K</div>
    {#if !collapsed}
      <div class="ws-info">
        <p class="ws-name">Kinetic</p>
        <p class="ws-plan">Free</p>
      </div>
    {/if}
  </div>

  <div class="nav-list">
    {#each navItems as item (item.href)}
      <Link href={item.href} class="nav-item" activeClassName="is-active">
        <item.icon size={16} strokeWidth={1.75} class="nav-icon" />
        {#if !collapsed}
          <span class="nav-label">{item.label}</span>
          {#if item.badge}
            <span class="nav-badge">{item.badge}</span>
          {/if}
        {/if}
      </Link>
    {/each}
  </div>

  <button
    class="collapse-btn"
    onclick={() => {
      collapsed = !collapsed;
      onToggle?.();
    }}
    aria-label={collapsed ? 'Expand' : 'Collapse'}
  >
    <ChevronsLeft size={14} strokeWidth={1.75} />
    {#if !collapsed}<span>Collapse</span>{/if}
  </button>
</nav>

<style>
  .sidebar {
    display: flex;
    flex-direction: column;
    height: 100%;
    overflow: hidden;
  }

  .sidebar[data-collapsed='true'] {
    width: 52px;
  }

  .ws-switcher {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 8px 10px;
    margin: 8px;
    border-radius: 6px;
    cursor: pointer;
    transition: background-color 90ms;
  }

  .ws-switcher:hover {
    background: hsl(var(--secondary));
  }

  .ws-avatar {
    width: 24px;
    height: 24px;
    border-radius: 5px;
    background: hsl(var(--primary));
    color: white;
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: 700;
    font-size: 11px;
    flex-shrink: 0;
  }

  .ws-info {
    flex: 1;
    min-width: 0;
  }

  .ws-name {
    font-size: 12px;
    font-weight: 600;
    margin: 0;
    line-height: 1.2;
  }

  .ws-plan {
    font-size: 10px;
    color: hsl(var(--muted-foreground));
    margin: 0;
    line-height: 1.2;
  }

  .nav-list {
    flex: 1;
    overflow-y: auto;
    padding: 4px 6px;
  }

  :global(.nav-item) {
    position: relative;
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 6px 8px;
    border-radius: 5px;
    color: hsl(var(--muted-foreground));
    font-size: 13px;
    font-weight: 500;
    text-decoration: none;
    transition:
      background-color 90ms,
      color 90ms;
    margin-bottom: 1px;
  }

  .sidebar[data-collapsed='true'] :global(.nav-item) {
    justify-content: center;
    padding: 6px;
  }

  :global(.nav-item:hover) {
    background: hsl(var(--secondary));
    color: hsl(var(--foreground));
  }

  :global(.nav-item.is-active) {
    background: hsl(var(--accent));
    color: hsl(var(--accent-foreground));
  }

  :global(.nav-item.is-active)::before {
    content: '';
    position: absolute;
    left: -6px;
    top: 50%;
    transform: translateY(-50%);
    width: 2px;
    height: 14px;
    background: hsl(var(--primary));
    border-radius: 9999px;
  }

  :global(.nav-icon) {
    flex-shrink: 0;
  }

  .nav-label {
    flex: 1;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .nav-badge {
    font-size: 10px;
    font-weight: 600;
    color: hsl(var(--muted-foreground));
    background: hsl(var(--secondary));
    padding: 0 5px;
    height: 16px;
    min-width: 16px;
    border-radius: 9999px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }

  .collapse-btn {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 6px 10px;
    margin: 4px 6px 6px;
    border-radius: 5px;
    color: hsl(var(--muted-foreground));
    font-size: 11px;
    font-weight: 500;
    transition: background-color 90ms;
  }

  .collapse-btn:hover {
    background: hsl(var(--secondary));
    color: hsl(var(--foreground));
  }

  @media (prefers-reduced-motion: reduce) {
    .ws-switcher,
    :global(.nav-item),
    .collapse-btn {
      transition: none;
    }
  }
</style>
