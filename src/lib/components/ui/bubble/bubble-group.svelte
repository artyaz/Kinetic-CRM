<script lang="ts" module>
  import type { Snippet } from 'svelte';
  import type { HTMLAttributes } from 'svelte/elements';

  export type BubbleGroupProps = HTMLAttributes<HTMLDivElement> & {
    align?: 'start' | 'end';
    children?: Snippet;
  };
</script>

<script lang="ts">
  import { cn } from '$lib/utils';

  let {
    class: className,
    align = 'start',
    children,
    ...restProps
  }: BubbleGroupProps = $props();
</script>

<div
  class={cn(
    'flex flex-col gap-1',
    align === 'end' ? 'items-end' : 'items-start',
    className,
  )}
  {...restProps}
>
  {@render children?.()}
</div>
