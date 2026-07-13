<script lang="ts">
  /**
   * AppShell — slim, sophisticated layout. Hairline borders, no heavy shadows.
   * Inspired by Twenty CRM's clean UI patterns.
   *
   * Layout: topbar (48px) + body (sidebar 200px + content)
   * Panels separated by hairline borders, not shadows.
   */
  import type { Snippet } from 'svelte';

  interface Props {
    sidebar?: Snippet;
    content?: Snippet;
    topbar?: Snippet;
  }

  let { sidebar, content, topbar }: Props = $props();
</script>

<div class="shell">
  {#if topbar}
    <header class="topbar-bar">
      {@render topbar()}
    </header>
  {/if}

  <div class="body">
    {#if sidebar}
      <aside class="sidebar-panel">
        {@render sidebar()}
      </aside>
    {/if}
    {#if content}
      <main class="content-panel">
        {@render content()}
      </main>
    {/if}
  </div>
</div>

<style>
  .shell {
    display: flex;
    flex-direction: column;
    height: 100vh;
    height: 100dvh;
    background: hsl(var(--background));
    overflow: hidden;
  }

  .topbar-bar {
    flex-shrink: 0;
    height: 48px;
    background: hsl(var(--card));
    border-bottom: 1px solid hsl(var(--border));
    display: flex;
    align-items: center;
  }

  .body {
    flex: 1;
    display: flex;
    min-height: 0;
  }

  .sidebar-panel {
    width: 200px;
    flex-shrink: 0;
    background: hsl(var(--card));
    border-right: 1px solid hsl(var(--border));
    overflow: hidden;
    transition: width 200ms cubic-bezier(0.2, 0, 0, 1);
  }

  .content-panel {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    background: hsl(var(--background));
    display: flex;
    flex-direction: column;
  }

  @media (max-width: 768px) {
    .sidebar-panel {
      display: none;
    }
  }
</style>
