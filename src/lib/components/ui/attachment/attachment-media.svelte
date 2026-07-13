<script lang="ts" module>
  import type { Snippet } from 'svelte';
  import type { HTMLAttributes } from 'svelte/elements';

  export type AttachmentMediaProps = HTMLAttributes<HTMLDivElement> & {
    variant?: 'icon' | 'image';
    children?: Snippet;
  };
</script>

<script lang="ts">
  import { cn } from '$lib/utils';

  let {
    class: className,
    variant = 'icon',
    children,
    ...restProps
  }: AttachmentMediaProps = $props();
</script>

<div
  class={cn(
    'flex items-center justify-center text-muted-foreground flex-shrink-0',
    variant === 'icon' && 'h-10 w-10 rounded-md bg-muted',
    variant === 'image' && 'h-20 w-20 rounded-md overflow-hidden',
    className,
  )}
  {...restProps}
>
  {@render children?.()}
</div>
