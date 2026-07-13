<script lang="ts" module>
  import type { Snippet } from 'svelte';
  import type { HTMLAttributes } from 'svelte/elements';

  export type BubbleContentProps = HTMLAttributes<HTMLDivElement> & {
    children?: Snippet;
  };
</script>

<script lang="ts">
  import { cn } from '$lib/utils';

  let {
    class: className,
    children,
    ...restProps
  }: BubbleContentProps = $props();
</script>

<div
  data-bubble-content
  class={cn('px-3 py-2 leading-relaxed', className)}
  {...restProps}
>
  {@render children?.()}
</div>
