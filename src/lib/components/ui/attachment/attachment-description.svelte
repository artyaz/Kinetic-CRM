<script lang="ts" module>
  import type { Snippet } from 'svelte';
  import type { HTMLAttributes } from 'svelte/elements';

  export type AttachmentDescriptionProps =
    HTMLAttributes<HTMLParagraphElement> & {
      children?: Snippet;
    };
</script>

<script lang="ts">
  import { cn } from '$lib/utils';

  let {
    class: className,
    children,
    ...restProps
  }: AttachmentDescriptionProps = $props();
</script>

<p
  class={cn('text-xs text-muted-foreground truncate', className)}
  {...restProps}
>
  {@render children?.()}
</p>
