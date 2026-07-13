<script lang="ts" module>
  import type { Snippet } from 'svelte';
  import type { HTMLAttributes } from 'svelte/elements';

  export type SeparatorProps = HTMLAttributes<HTMLDivElement> & {
    orientation?: 'horizontal' | 'vertical';
    children?: Snippet;
  };
</script>

<script lang="ts">
  import { cn } from '$lib/utils';

  let {
    class: className,
    orientation = 'horizontal',
    children,
    ...restProps
  }: SeparatorProps = $props();
</script>

<div
  role="separator"
  aria-orientation={orientation}
  class={cn(
    'shrink-0 bg-border',
    orientation === 'horizontal' ? 'h-px w-full' : 'h-full w-px',
    className,
  )}
  {...restProps}
>
  {@render children?.()}
</div>
