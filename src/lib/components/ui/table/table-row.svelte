<script lang="ts" module>
  import type { Snippet } from 'svelte';
  import type { HTMLAttributes } from 'svelte/elements';
  export type TableRowProps = HTMLAttributes<HTMLTableRowElement> & {
    children?: Snippet;
  };
</script>

<script lang="ts">
  import { cn } from '$lib/utils';
  let { class: className, children, ...rest }: TableRowProps = $props();
</script>

<tr
  class={cn(
    'border-b border-border transition-colors hover:bg-accent/50',
    className,
  )}
  {...rest}>{@render children?.()}</tr
>
