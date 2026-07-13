<script lang="ts" module>
  import type { Snippet } from 'svelte';
  import type { HTMLAttributes } from 'svelte/elements';

  export type ScrollAreaProps = HTMLAttributes<HTMLDivElement> & {
    orientation?: 'vertical' | 'horizontal' | 'both';
    children?: Snippet;
  };
</script>

<script lang="ts">
  import { cn } from '$lib/utils';

  let {
    class: className,
    orientation = 'vertical',
    children,
    ...restProps
  }: ScrollAreaProps = $props();
</script>

<div
  class={cn(
    'overflow-auto',
    orientation === 'vertical' && 'overflow-x-hidden',
    orientation === 'horizontal' && 'overflow-y-hidden',
    className,
  )}
  {...restProps}
>
  {@render children?.()}
</div>
