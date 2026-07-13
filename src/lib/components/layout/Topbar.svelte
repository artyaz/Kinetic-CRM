<script lang="ts">
  /**
   * Topbar — slim 48px bar. Lucide icons, hairline border.
   */
  import { Avatar } from '$lib/components/ui/avatar';
  import { Search, Bell, HelpCircle } from '@lucide/svelte';

  interface Props {
    onOpenCommand?: () => void;
    title?: string;
  }

  let { onOpenCommand, title }: Props = $props();
</script>

<div class="topbar-inner">
  <div class="left">
    {#if title}
      <h1 class="title">{title}</h1>
    {:else}
      <div class="ws-pill">
        <span class="dot"></span>
        Kinetic
      </div>
    {/if}
  </div>

  <button class="search-trigger" onclick={onOpenCommand} aria-label="Search">
    <Search size={13} strokeWidth={1.75} />
    <span class="placeholder">Search…</span>
    <kbd class="kbd">⌘K</kbd>
  </button>

  <div class="actions">
    <button class="icon-btn" aria-label="Notifications">
      <Bell size={15} strokeWidth={1.75} />
      <span class="dot-notif"></span>
    </button>
    <button class="icon-btn" aria-label="Help">
      <HelpCircle size={15} strokeWidth={1.75} />
    </button>
    <div class="divider"></div>
    <button class="user-btn" aria-label="User menu">
      <Avatar name="Artem Azmiev" size="sm" />
    </button>
  </div>
</div>

<style>
  .topbar-inner {
    display: flex;
    align-items: center;
    gap: 12px;
    width: 100%;
    height: 100%;
    padding: 0 16px;
  }

  .left {
    display: flex;
    align-items: center;
    min-width: 0;
  }

  .title {
    font-size: 14px;
    font-weight: 600;
    margin: 0;
  }

  .ws-pill {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 2px 8px;
    background: hsl(var(--secondary));
    border-radius: 9999px;
    font-size: 11px;
    font-weight: 500;
  }

  .dot {
    width: 5px;
    height: 5px;
    border-radius: 50%;
    background: hsl(var(--primary));
  }

  .search-trigger {
    display: flex;
    align-items: center;
    gap: 6px;
    flex: 1;
    max-width: 320px;
    height: 28px;
    padding: 0 8px;
    background: hsl(var(--secondary));
    border: 1px solid transparent;
    border-radius: 5px;
    color: hsl(var(--muted-foreground));
    font-size: 12px;
    cursor: pointer;
    transition: border-color 90ms;
  }

  .search-trigger:hover {
    border-color: hsl(var(--border));
  }

  .placeholder {
    flex: 1;
    text-align: left;
  }

  .kbd {
    font-family: var(--font-mono);
    font-size: 10px;
    padding: 1px 4px;
    background: hsl(var(--card));
    border: 1px solid hsl(var(--border));
    border-radius: 3px;
  }

  .actions {
    display: flex;
    align-items: center;
    gap: 2px;
  }

  .icon-btn {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 28px;
    height: 28px;
    border-radius: 5px;
    color: hsl(var(--muted-foreground));
    transition:
      background-color 90ms,
      color 90ms;
  }

  .icon-btn:hover {
    background: hsl(var(--secondary));
    color: hsl(var(--foreground));
  }

  .dot-notif {
    position: absolute;
    top: 5px;
    right: 5px;
    width: 5px;
    height: 5px;
    background: hsl(var(--destructive));
    border-radius: 50%;
    border: 1.5px solid hsl(var(--card));
  }

  .divider {
    width: 1px;
    height: 16px;
    background: hsl(var(--border));
    margin: 0 4px;
  }

  .user-btn {
    display: flex;
    padding: 1px;
    border-radius: 9999px;
    transition: box-shadow 90ms;
  }

  .user-btn:hover {
    box-shadow: 0 0 0 1px hsl(var(--border));
  }
</style>
