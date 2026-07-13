<script lang="ts" module>
  import type { Snippet } from 'svelte';
  import type { HTMLAttributes } from 'svelte/elements';
  export interface AccordionItem {
    value: string;
    label: string;
    content: Snippet;
  }
  export type AccordionProps = HTMLAttributes<HTMLDivElement> & {
    items: AccordionItem[];
    multiple?: boolean;
    defaultOpen?: string[];
  };
</script>

<script lang="ts">
  import { cn } from '$lib/utils';
  import { ChevronDown } from '@lucide/svelte';
  let {
    class: className,
    items,
    multiple = false,
    defaultOpen = [],
  }: AccordionProps = $props();
  let openSet = $state<Set<string>>(new Set(defaultOpen));
  function toggle(v: string) {
    if (multiple) {
      if (openSet.has(v)) openSet.delete(v);
      else openSet.add(v);
      openSet = new Set(openSet);
    } else {
      openSet = openSet.has(v) ? new Set() : new Set([v]);
    }
  }
</script>

<div class={cn('flex flex-col gap-0.5', className)}>
  {#each items as item (item.value)}
    <div class="border border-border rounded-lg overflow-hidden">
      <button
        class="flex w-full items-center justify-between px-3 py-2 text-sm font-medium text-foreground hover:bg-accent transition-colors"
        onclick={() => toggle(item.value)}
      >
        {item.label}
        <ChevronDown
          size={14}
          strokeWidth={1.75}
          class="transition-transform {openSet.has(item.value)
            ? 'rotate-180'
            : ''}"
        />
      </button>
      {#if openSet.has(item.value)}
        <div class="px-3 pb-3 pt-0 text-sm text-muted-foreground">
          {@render item.content()}
        </div>
      {/if}
    </div>
  {/each}
</div>
