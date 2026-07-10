<script lang="ts">
  /**
   * Accordion — collapsible sections with height auto-animate via CSS grid.
   * Chevron rotates 140ms.
   */
  import type { Snippet } from 'svelte';

  interface AccordionItem {
    id: string;
    title: string;
    content: Snippet;
  }

  interface Props {
    items: AccordionItem[];
    open?: string | null;
    multiple?: boolean;
  }

  let { items, open = $bindable(null), multiple = false }: Props = $props();

  // For multiple mode, track open items in a set
  let openSet = $state<Set<string>>(new Set());

  function toggle(id: string) {
    if (multiple) {
      if (openSet.has(id)) openSet.delete(id);
      else openSet.add(id);
      openSet = new Set(openSet); // trigger reactivity
    } else {
      open = open === id ? null : id;
    }
  }

  function isOpen(id: string) {
    return multiple ? openSet.has(id) : open === id;
  }
</script>

<div class="accordion">
  {#each items as item (item.id)}
    <div class="item" data-open={isOpen(item.id)}>
      <button
        class="header"
        onclick={() => toggle(item.id)}
        aria-expanded={isOpen(item.id)}
      >
        <span class="title">{item.title}</span>
        <svg
          class="chevron"
          viewBox="0 0 16 16"
          width="14"
          height="14"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <path d="M4 6l4 4 4-4" />
        </svg>
      </button>
      <div class="content">
        <div class="content-inner">
          {@render item.content()}
        </div>
      </div>
    </div>
  {/each}
</div>

<style>
  .accordion {
    border: 1px solid var(--color-border-subtle);
    border-radius: var(--radius-md);
    overflow: hidden;
  }

  .item + .item {
    border-top: 1px solid var(--color-border-subtle);
  }

  .header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    padding: var(--space-3) var(--space-4);
    font-size: var(--text-body-sm);
    font-weight: 500;
    color: var(--color-ink-primary);
    text-align: left;
    transition: background-color var(--duration-quick) var(--ease-standard);
  }

  .header:hover {
    background: var(--color-bg-hover);
  }

  .chevron {
    color: var(--color-ink-muted);
    transition: transform var(--duration-short) var(--ease-standard);
  }

  .item[data-open='true'] .chevron {
    transform: rotate(180deg);
  }

  /* CSS grid trick for height auto-animation (sanctioned exception per R-04) */
  .content {
    display: grid;
    grid-template-rows: 0fr;
    transition: grid-template-rows var(--duration-short) var(--ease-standard);
  }

  .item[data-open='true'] .content {
    grid-template-rows: 1fr;
  }

  .content-inner {
    overflow: hidden;
    padding: 0 var(--space-4);
  }

  .item[data-open='true'] .content-inner {
    padding: 0 var(--space-4) var(--space-3);
  }

  @media (prefers-reduced-motion: reduce) {
    .chevron,
    .content {
      transition: none;
    }
  }
</style>
