<script lang="ts" module>
  import type { Snippet } from 'svelte';
  import type { HTMLAttributes } from 'svelte/elements';

  export type AttachmentGroupProps = HTMLAttributes<HTMLDivElement> & {
    children?: Snippet;
  };
</script>

<script lang="ts">
  import { cn } from '$lib/utils';

  let {
    class: className,
    children,
    ...restProps
  }: AttachmentGroupProps = $props();
</script>

<div
  class={cn('flex gap-2 overflow-x-auto snap-x snap-mandatory pb-1', className)}
  {...restProps}
>
  {@render children?.()}
</div>
