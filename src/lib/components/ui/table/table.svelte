<script lang="ts" module>
  import type { Snippet } from 'svelte';
  import type { HTMLAttributes } from 'svelte/elements';
  export type TableProps = HTMLAttributes<HTMLTableElement> & {
    children?: Snippet;
  };
</script>

<script lang="ts">
  import { cn } from '$lib/utils';
  let { class: className, children, ...rest }: TableProps = $props();
</script>

<table
  class={cn('w-full caption-bottom text-sm border-collapse', className)}
  {...rest}
>
  {@render children?.()}
</table>
