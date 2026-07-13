<script lang="ts" module>
  import type { Snippet } from 'svelte';
  import type { HTMLAttributes } from 'svelte/elements';

  export type AttachmentActionsProps = HTMLAttributes<HTMLDivElement> & {
    children?: Snippet;
  };
</script>

<script lang="ts">
  import { cn } from '$lib/utils';

  let {
    class: className,
    children,
    ...restProps
  }: AttachmentActionsProps = $props();
</script>

<div
  class={cn('flex items-center gap-1 flex-shrink-0', className)}
  {...restProps}
>
  {@render children?.()}
</div>
