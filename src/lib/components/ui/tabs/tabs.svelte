<script lang="ts" module>
  import type { Snippet } from 'svelte';
  import { type VariantProps, tv } from 'tailwind-variants';

  export const tabsListVariants = tv({
    base: 'inline-flex items-center gap-1 rounded-lg bg-muted p-1',
  });

  export const tabTriggerVariants = tv({
    base: 'inline-flex items-center justify-center whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50',
    variants: {
      variant: {
        pill: 'data-[active=true]:bg-background data-[active=true]:text-foreground data-[active=true]:shadow-sm text-muted-foreground hover:text-foreground',
        underline:
          'data-[active=true]:border-b-2 data-[active=true]:border-primary data-[active=true]:text-foreground text-muted-foreground hover:text-foreground border-b-2 border-transparent rounded-none',
      },
    },
    defaultVariants: { variant: 'pill' },
  });

  export type TabsVariant = VariantProps<typeof tabTriggerVariants>['variant'];

  export interface TabItem {
    value: string;
    label: string;
    badge?: number;
    content?: Snippet;
  }

  export interface TabsProps {
    value?: string;
    onValueChange?: (value: string) => void;
    tabs: TabItem[];
    variant?: TabsVariant;
    children?: Snippet;
  }
</script>

<script lang="ts">
  import { cn } from '$lib/utils';

  let {
    value = $bindable(),
    onValueChange,
    tabs,
    variant = 'pill',
    children,
  }: TabsProps = $props();

  function select(v: string) {
    value = v;
    onValueChange?.(v);
  }
</script>

<div class="flex flex-col gap-3">
  <div
    class={cn(
      tabsListVariants(),
      variant === 'underline' &&
        'bg-transparent rounded-none p-0 border-b border-border gap-0',
    )}
  >
    {#each tabs as tab (tab.value)}
      <button
        role="tab"
        aria-selected={value === tab.value}
        data-active={value === tab.value}
        class={cn(tabTriggerVariants({ variant }))}
        onclick={() => select(tab.value)}
      >
        {tab.label}
        {#if tab.badge !== undefined}
          <span
            class="ml-1.5 inline-flex items-center justify-center rounded-full bg-muted-foreground/15 px-1.5 text-[10px] font-semibold text-muted-foreground"
          >
            {tab.badge}
          </span>
        {/if}
      </button>
    {/each}
  </div>
  <div class="min-h-0">
    {#each tabs as tab (tab.value)}
      {#if value === tab.value && tab.content}
        {@render tab.content()}
      {/if}
    {/each}
    {#if children}{@render children()}{/if}
  </div>
</div>
