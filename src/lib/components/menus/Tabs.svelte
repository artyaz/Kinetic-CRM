<script lang="ts">
  /**
   * Tabs — underline slide between tabs, content fade + slide.
   * Animation: 180ms underline slide via tweened offset.
   */
  import { fade } from 'svelte/transition';
  import type { Snippet } from 'svelte';

  interface Tab {
    id: string;
    label: string;
    content: Snippet;
  }

  interface Props {
    tabs: Tab[];
    active?: string;
  }

  let { tabs, active = $bindable(tabs[0]?.id ?? '') }: Props = $props();

  let indicatorEl: HTMLSpanElement | null = $state(null);
  let tabEls: HTMLElement[] = $state([]);

  $effect(() => {
    // Move indicator on tab change
    if (indicatorEl) {
      const idx = tabs.findIndex((t) => t.id === active);
      const el = tabEls[idx];
      if (el) {
        indicatorEl.style.width = `${el.offsetWidth}px`;
        indicatorEl.style.transform = `translateX(${el.offsetLeft}px)`;
      }
    }
  });
</script>

<div class="tabs">
  <div class="tab-list" role="tablist">
    {#each tabs as tab, i (tab.id)}
      <button
        class="tab"
        role="tab"
        aria-selected={active === tab.id}
        bind:this={tabEls[i]}
        onclick={() => (active = tab.id)}
      >
        {tab.label}
      </button>
    {/each}
    <span class="indicator" bind:this={indicatorEl}></span>
  </div>
  <div class="tab-content">
    {#each tabs as tab (tab.id)}
      {#if tab.id === active}
        <div transition:fade={{ duration: 140 }}>
          {@render tab.content()}
        </div>
      {/if}
    {/each}
  </div>
</div>

<style>
  .tabs {
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
  }

  .tab-list {
    position: relative;
    display: flex;
    gap: var(--space-4);
    border-bottom: 1px solid var(--color-border-subtle);
  }

  .tab {
    position: relative;
    padding: var(--space-2) 0;
    font-size: var(--text-body-sm);
    font-weight: 500;
    color: var(--color-ink-muted);
    transition: color var(--duration-quick) var(--ease-standard);
  }

  .tab:hover {
    color: var(--color-ink-primary);
  }

  .tab[aria-selected='true'] {
    color: var(--color-brand-strong);
  }

  .indicator {
    position: absolute;
    bottom: -1px;
    left: 0;
    height: 2px;
    background: var(--color-brand);
    transition:
      transform var(--duration-medium) var(--ease-standard),
      width var(--duration-medium) var(--ease-standard);
    will-change: transform;
  }
</style>
