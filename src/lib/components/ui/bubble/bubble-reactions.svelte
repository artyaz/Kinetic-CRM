<script lang="ts" module>
  import type { Snippet } from 'svelte';
  import type { HTMLAttributes } from 'svelte/elements';

  export type BubbleReactionsProps = HTMLAttributes<HTMLDivElement> & {
    side?: 'top' | 'bottom';
    align?: 'start' | 'end';
    children?: Snippet;
  };
</script>

<script lang="ts">
  import { cn } from '$lib/utils';

  let {
    class: className,
    side = 'bottom',
    align = 'end',
    children,
    ...restProps
  }: BubbleReactionsProps = $props();
</script>

<div
  class={cn(
    'flex items-center gap-0.5',
    side === 'top' ? 'order-first' : 'order-last',
    align === 'end' ? 'self-end' : 'self-start',
    className,
  )}
  {...restProps}
>
  {@render children?.()}
</div>
