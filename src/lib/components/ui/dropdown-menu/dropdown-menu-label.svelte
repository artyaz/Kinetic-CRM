<script lang="ts" module>
  import type { Snippet } from 'svelte';
  import type { HTMLAttributes } from 'svelte/elements';
  export type DropdownMenuLabelProps = HTMLAttributes<HTMLDivElement> & {
    children?: Snippet;
  };
</script>

<script lang="ts">
  import { cn } from '$lib/utils';
  let {
    class: className,
    children,
    ...rest
  }: DropdownMenuLabelProps = $props();
</script>

<div
  class={cn(
    'px-2 py-1.5 text-xs font-semibold text-muted-foreground uppercase tracking-wide',
    className,
  )}
  {...rest}
>
  {@render children?.()}
</div>
