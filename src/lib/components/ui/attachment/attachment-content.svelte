<script lang="ts" module>
  import type { Snippet } from 'svelte';
  import type { HTMLAttributes } from 'svelte/elements';

  export type AttachmentContentProps = HTMLAttributes<HTMLDivElement> & {
    children?: Snippet;
  };
</script>

<script lang="ts">
  import { cn } from '$lib/utils';

  let {
    class: className,
    children,
    ...restProps
  }: AttachmentContentProps = $props();
</script>

<div
  class={cn('flex-1 min-w-0 flex flex-col gap-0.5', className)}
  {...restProps}
>
  {@render children?.()}
</div>
