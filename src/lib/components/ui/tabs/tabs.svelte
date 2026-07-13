<script lang="ts" module>
  import type { Snippet } from 'svelte';

  export interface TabsProps {
    value?: string;
    onValueChange?: (value: string) => void;
    tabs: { value: string; label: string; content?: Snippet }[];
    children?: Snippet;
  }
</script>

<script lang="ts">
  let {
    value = $bindable(),
    onValueChange,
    tabs,
    children,
  }: TabsProps = $props();

  function select(v: string) {
    value = v;
    onValueChange?.(v);
  }
</script>

<div class="tabs-wrap">
  <div class="tabs-list" role="tablist">
    {#each tabs as tab (tab.value)}
      <button
        role="tab"
        aria-selected={value === tab.value}
        data-state={value === tab.value ? 'active' : 'inactive'}
        class="tab-trigger"
        onclick={() => select(tab.value)}
      >
        {tab.label}
      </button>
    {/each}
  </div>
  <div class="tabs-content">
    {#each tabs as tab (tab.value)}
      {#if value === tab.value && tab.content}
        {@render tab.content()}
      {/if}
    {/each}
    {#if children}{@render children()}{/if}
  </div>
</div>

<style>
  .tabs-wrap {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .tabs-list {
    display: inline-flex;
    items-center: center;
    gap: 2px;
    background: hsl(var(--muted));
    border-radius: 6px;
    padding: 2px;
    width: fit-content;
  }

  .tab-trigger {
    padding: 4px 12px;
    font-size: 12px;
    font-weight: 500;
    color: hsl(var(--muted-foreground));
    border-radius: 4px;
    transition:
      background-color 90ms,
      color 90ms;
    white-space: nowrap;
  }

  .tab-trigger[data-state='active'] {
    background: hsl(var(--card));
    color: hsl(var(--foreground));
  }

  .tab-trigger:hover:not([data-state='active']) {
    color: hsl(var(--foreground));
  }

  .tabs-content {
    min-height: 0;
  }
</style>
