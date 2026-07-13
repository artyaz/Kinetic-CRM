<script lang="ts" module>
  import type { Snippet } from 'svelte';
  import type { HTMLAttributes } from 'svelte/elements';
  export type TableBodyProps = HTMLAttributes<HTMLTableSectionElement> & {
    children?: Snippet;
  };
</script>

<script lang="ts">
  import { cn } from '$lib/utils';
  let { class: className, children, ...rest }: TableBodyProps = $props();
</script>

<tbody class={cn('[&_tr:last-child]:border-0', className)} {...rest}
  >{@render children?.()}</tbody
>
