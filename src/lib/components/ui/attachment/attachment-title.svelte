<script lang="ts" module>
  import type { Snippet } from 'svelte';
  import type { HTMLAttributes } from 'svelte/elements';

  export type AttachmentTitleProps = HTMLAttributes<HTMLParagraphElement> & {
    children?: Snippet;
  };
</script>

<script lang="ts">
  import { cn } from '$lib/utils';

  let {
    class: className,
    children,
    ...restProps
  }: AttachmentTitleProps = $props();
</script>

<p class={cn('text-sm font-medium truncate', className)} {...restProps}>
  {@render children?.()}
</p>
