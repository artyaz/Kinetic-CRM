<script lang="ts">
  /**
   * Topbar — sticky top bar with search, notifications, user menu.
   */
  import Avatar from '$lib/components/feedback/Avatar.svelte';

  interface Props {
    onOpenCommand?: () => void;
  }

  let { onOpenCommand }: Props = $props();
</script>

<header class="topbar">
  <button
    class="search-trigger"
    onclick={onOpenCommand}
    aria-label="Open command palette"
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
    >
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.35-4.35" />
    </svg>
    <span class="search-placeholder">Search or jump to…</span>
    <kbd class="kbd">⌘K</kbd>
  </button>

  <div class="topbar-actions">
    <button class="icon-btn" aria-label="Notifications" title="Notifications">
      <svg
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
        <path
          d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.94 1.94 0 0 0 3.4 0"
        />
      </svg>
      <span class="dot" aria-hidden="true"></span>
    </button>

    <button class="icon-btn" aria-label="Help" title="Help">
      <svg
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
        <circle cx="12" cy="12" r="10" />
        <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3M12 17h.01" />
      </svg>
    </button>

    <div class="divider" aria-hidden="true"></div>

    <button class="user-btn" aria-label="User menu">
      <Avatar name="Artem Azmiev" size="sm" />
    </button>
  </div>
</header>

<style>
  .topbar {
    position: sticky;
    top: 0;
    z-index: var(--z-topbar);
    height: var(--topbar-height);
    background: var(--color-bg-surface);
    border-bottom: 1px solid var(--color-border-subtle);
    display: flex;
    align-items: center;
    gap: var(--space-4);
    padding: 0 var(--space-5);
    backdrop-filter: blur(8px);
    -webkit-backdrop-filter: blur(8px);
  }

  .search-trigger {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    flex: 1;
    max-width: 480px;
    height: 32px;
    padding: 0 var(--space-3);
    background: var(--color-bg-sunken);
    border: 1px solid transparent;
    border-radius: var(--radius-md);
    color: var(--color-ink-muted);
    font-size: var(--text-body-sm);
    cursor: pointer;
    transition:
      background-color var(--duration-quick) var(--ease-standard),
      border-color var(--duration-quick) var(--ease-standard);
  }

  .search-trigger:hover {
    background: var(--color-bg-hover);
    border-color: var(--color-border-default);
  }

  .search-placeholder {
    flex: 1;
    text-align: left;
  }

  .kbd {
    display: inline-flex;
    align-items: center;
    padding: 2px var(--space-1-5);
    background: var(--color-bg-surface);
    border: 1px solid var(--color-border-default);
    border-radius: var(--radius-xs);
    font-family: var(--font-mono);
    font-size: var(--text-overline);
    color: var(--color-ink-muted);
  }

  .topbar-actions {
    display: flex;
    align-items: center;
    gap: var(--space-1);
  }

  .icon-btn {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 32px;
    height: 32px;
    border-radius: var(--radius-sm);
    color: var(--color-ink-muted);
    transition:
      background-color var(--duration-quick) var(--ease-standard),
      color var(--duration-quick) var(--ease-standard);
  }

  .icon-btn:hover {
    background: var(--color-bg-hover);
    color: var(--color-ink-primary);
  }

  .dot {
    position: absolute;
    top: 7px;
    right: 7px;
    width: 6px;
    height: 6px;
    background: var(--color-error);
    border-radius: 50%;
    border: 1.5px solid var(--color-bg-surface);
  }

  .divider {
    width: 1px;
    height: 20px;
    background: var(--color-border-subtle);
    margin: 0 var(--space-1);
  }

  .user-btn {
    display: flex;
    align-items: center;
    padding: 2px;
    border-radius: var(--radius-full);
    transition: box-shadow var(--duration-quick) var(--ease-standard);
  }

  .user-btn:hover {
    box-shadow: var(--shadow-focus);
  }
</style>
