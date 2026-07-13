<script lang="ts" module>
  import type { Snippet } from 'svelte';
  import type { HTMLAttributes } from 'svelte/elements';
  export type TableHeadProps = HTMLAttributes<HTMLTableCellElement> & {
    children?: Snippet;
  };
</script>

<script lang="ts">
  import { cn } from '$lib/utils';
  let { class: className, children, ...rest }: TableHeadProps = $props();
</script>

<th
  class={cn(
    'h-8 px-3 text-left align-middle text-xs font-semibold text-muted-foreground tracking-wide',
    className,
  )}
  {...rest}>{@render children?.()}</th
>
