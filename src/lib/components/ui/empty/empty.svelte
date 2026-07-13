<script lang="ts" module>
  import type { Snippet } from 'svelte';
  import type { HTMLAttributes } from 'svelte/elements';

  export type EmptyProps = HTMLAttributes<HTMLDivElement> & {
    title?: string;
    description?: string;
    children?: Snippet;
  };
</script>

<script lang="ts">
  import { cn } from '$lib/utils';

  let {
    class: className,
    title,
    description,
    children,
    ...rest
  }: EmptyProps = $props();
</script>

<div
  class={cn(
    'flex flex-col items-center justify-center py-12 px-4 text-center',
    className,
  )}
  {...rest}
>
  {#if title}<p class="text-sm font-semibold text-foreground mb-1">
      {title}
    </p>{/if}
  {#if description}<p class="text-xs text-muted-foreground mb-3">
      {description}
    </p>{/if}
  {@render children?.()}
</div>
