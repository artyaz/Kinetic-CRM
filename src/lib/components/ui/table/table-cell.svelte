<script lang="ts" module>
  import type { Snippet } from 'svelte';
  import type { HTMLAttributes } from 'svelte/elements';
  export type TableCellProps = HTMLAttributes<HTMLTableCellElement> & {
    children?: Snippet;
  };
</script>

<script lang="ts">
  import { cn } from '$lib/utils';
  let { class: className, children, ...rest }: TableCellProps = $props();
</script>

<td class={cn('p-3 align-middle text-sm', className)} {...rest}
  >{@render children?.()}</td
>
