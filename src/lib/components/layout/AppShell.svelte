<script lang="ts">
  /**
   * AppShell — the Intercom-style 4-panel island layout.
   *
   * Visual reference (from uploaded design images):
   *   - Neutral canvas background (#fafafb)
   *   - All panels are floating rounded cards (border-radius: 12px) with
   *     subtle shadows, separated by ~12px gaps
   *   - Left sidebar (icon nav, ~56px collapsed / 200px expanded)
   *   - Center-left: list panel (contacts/deals/tasks list)
   *   - Center-right: content panel (detail view / editor)
   *   - Right: context panel (attributes, related records)
   *
   * On mobile: sidebar collapses to off-canvas, list+content stack vertically.
   *
   * Source: research/05-design-system.md, research/09-crm-ux-patterns.md,
   *         research/shadcn-13-sidebar.md
   */
  import type { Snippet } from 'svelte';

  interface Props {
    sidebar?: Snippet;
    list?: Snippet;
    content?: Snippet;
    context?: Snippet;
    topbar?: Snippet;
  }

  let { sidebar, list, content, context, topbar }: Props = $props();
</script>

<div class="island-shell">
  <!-- Optional top bar (search + actions) -->
  {#if topbar}
    <header class="island-topbar island-shadow">
      {@render topbar()}
    </header>
  {/if}

  <div class="island-body">
    <!-- Left: icon rail sidebar -->
    {#if sidebar}
      <aside class="island-sidebar island-shadow">
        {@render sidebar()}
      </aside>
    {/if}

    <!-- Center: list + content (resizable in future) -->
    <main class="island-center">
      {#if list}
        <section class="island-list island-shadow">
          {@render list()}
        </section>
      {/if}
      {#if content}
        <section class="island-content island-shadow">
          {@render content()}
        </section>
      {/if}
    </main>

    <!-- Right: context panel (attributes, related) -->
    {#if context}
      <aside class="island-context island-shadow">
        {@render context()}
      </aside>
    {/if}
  </div>
</div>

<style>
  .island-shell {
    display: flex;
    flex-direction: column;
    height: 100vh;
    height: 100dvh;
    background: hsl(var(--background));
    overflow: hidden;
  }

  .island-topbar {
    flex-shrink: 0;
    height: 52px;
    background: hsl(var(--card));
    border-radius: 0;
    border-bottom: 1px solid hsl(var(--border));
    display: flex;
    align-items: center;
    padding: 0 16px;
    gap: 12px;
    /* No rounded corners on top bar — it spans full width */
  }

  .island-body {
    flex: 1;
    display: grid;
    grid-template-columns: auto 1fr auto;
    gap: 10px;
    padding: 10px;
    min-height: 0;
    overflow: hidden;
  }

  .island-sidebar {
    background: hsl(var(--card));
    border-radius: 12px;
    border: 1px solid hsl(var(--border));
    overflow: hidden;
    width: 200px;
    transition: width 200ms var(--ease-standard, cubic-bezier(0.2, 0, 0, 1));
  }

  .island-center {
    display: flex;
    min-width: 0;
    gap: 10px;
    min-height: 0;
  }

  .island-list {
    background: hsl(var(--card));
    border-radius: 12px;
    border: 1px solid hsl(var(--border));
    width: 360px;
    flex-shrink: 0;
    overflow: hidden;
    display: flex;
    flex-direction: column;
  }

  .island-content {
    background: hsl(var(--card));
    border-radius: 12px;
    border: 1px solid hsl(var(--border));
    flex: 1;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    min-width: 0;
  }

  .island-context {
    background: hsl(var(--card));
    border-radius: 12px;
    border: 1px solid hsl(var(--border));
    width: 300px;
    flex-shrink: 0;
    overflow: hidden;
    display: flex;
    flex-direction: column;
  }

  /* Responsive: collapse to list + content on tablet, stack on mobile */
  @media (max-width: 1280px) {
    .island-context {
      display: none;
    }
  }

  @media (max-width: 900px) {
    .island-body {
      grid-template-columns: 1fr;
    }
    .island-sidebar {
      display: none;
    }
    .island-list {
      width: 100%;
    }
    .island-center {
      flex-direction: column;
    }
  }
</style>
