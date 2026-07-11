<script lang="ts" module>
  import type { Snippet } from 'svelte';
  import type { HTMLAttributes } from 'svelte/elements';

  export type CardProps = HTMLAttributes<HTMLDivElement> & {
    children?: Snippet;
  };
</script>

<script lang="ts">
  import { cn } from '$lib/utils';

  let { class: className, children, ...restProps }: CardProps = $props();
</script>

<div
  class={cn(
    'rounded-xl border border-border bg-card text-card-foreground island-shadow',
    className,
  )}
  {...restProps}
>
  {@render children?.()}
</div>
