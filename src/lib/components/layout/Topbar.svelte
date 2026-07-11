<script lang="ts">
  /**
   * Topbar — compact 52px bar with search trigger, notifications, user.
   * Sits ABOVE the island panels (full width, no rounded corners).
   */
  import { Avatar } from '$lib/components/ui/avatar';

  interface Props {
    onOpenCommand?: () => void;
    title?: string;
  }

  let { onOpenCommand, title }: Props = $props();
</script>

<div class="topbar-inner">
  <!-- Left: page title or breadcrumb -->
  <div class="topbar-left">
    {#if title}
      <h1 class="page-title">{title}</h1>
    {:else}
      <div class="ws-pill">
        <div class="ws-dot"></div>
        <span>Kinetic</span>
      </div>
    {/if}
  </div>

  <!-- Center: search -->
  <button
    class="search-trigger"
    onclick={onOpenCommand}
    aria-label="Open command palette"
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
    >
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.35-4.35" />
    </svg>
    <span class="search-placeholder">Search or jump to…</span>
    <kbd class="kbd">⌘K</kbd>
  </button>

  <!-- Right: actions -->
  <div class="topbar-right">
    <button class="icon-btn" aria-label="Notifications" title="Notifications">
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
      >
        <path
          d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.94 1.94 0 0 0 3.4 0"
        />
      </svg>
      <span class="notif-dot" aria-hidden="true"></span>
    </button>
    <button class="icon-btn" aria-label="Help" title="Help">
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
      >
        <circle cx="12" cy="12" r="10" />
        <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3M12 17h.01" />
      </svg>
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
    gap: 16px;
    width: 100%;
    height: 100%;
  }

  .topbar-left {
    display: flex;
    align-items: center;
    gap: 8px;
    min-width: 0;
  }

  .page-title {
    font-size: 15px;
    font-weight: 600;
    color: hsl(var(--foreground));
    margin: 0;
    white-space: nowrap;
  }

  .ws-pill {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 3px 10px;
    background: hsl(var(--secondary));
    border-radius: 9999px;
    font-size: 12px;
    font-weight: 500;
    color: hsl(var(--foreground));
  }

  .ws-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: hsl(var(--primary));
  }

  /* Search */
  .search-trigger {
    display: flex;
    align-items: center;
    gap: 8px;
    flex: 1;
    max-width: 420px;
    height: 30px;
    padding: 0 10px;
    background: hsl(var(--muted));
    border: 1px solid transparent;
    border-radius: 6px;
    color: hsl(var(--muted-foreground));
    font-size: 13px;
    cursor: pointer;
    transition:
      background-color 90ms cubic-bezier(0.2, 0, 0, 1),
      border-color 90ms cubic-bezier(0.2, 0, 0, 1);
  }

  .search-trigger:hover {
    background: hsl(var(--secondary));
    border-color: hsl(var(--border));
  }

  .search-placeholder {
    flex: 1;
    text-align: left;
  }

  .kbd {
    display: inline-flex;
    align-items: center;
    padding: 1px 5px;
    background: hsl(var(--card));
    border: 1px solid hsl(var(--border));
    border-radius: 4px;
    font-family: var(--font-mono);
    font-size: 10px;
    color: hsl(var(--muted-foreground));
  }

  /* Right actions */
  .topbar-right {
    display: flex;
    align-items: center;
    gap: 4px;
  }

  .icon-btn {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 30px;
    height: 30px;
    border-radius: 6px;
    color: hsl(var(--muted-foreground));
    transition:
      background-color 90ms cubic-bezier(0.2, 0, 0, 1),
      color 90ms cubic-bezier(0.2, 0, 0, 1);
  }

  .icon-btn:hover {
    background: hsl(var(--secondary));
    color: hsl(var(--foreground));
  }

  .notif-dot {
    position: absolute;
    top: 6px;
    right: 6px;
    width: 6px;
    height: 6px;
    background: hsl(var(--destructive));
    border-radius: 50%;
    border: 1.5px solid hsl(var(--card));
  }

  .divider {
    width: 1px;
    height: 18px;
    background: hsl(var(--border));
    margin: 0 4px;
  }

  .user-btn {
    display: flex;
    padding: 1px;
    border-radius: 9999px;
    transition: box-shadow 90ms cubic-bezier(0.2, 0, 0, 1);
  }

  .user-btn:hover {
    box-shadow:
      0 0 0 2px hsl(var(--card)),
      0 0 0 4px hsl(var(--primary));
  }
</style>
