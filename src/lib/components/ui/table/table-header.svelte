<script lang="ts" module>
  import type { Snippet } from 'svelte';
  import type { HTMLAttributes } from 'svelte/elements';
  export type TableHeaderProps = HTMLAttributes<HTMLTableSectionElement> & {
    children?: Snippet;
  };
</script>

<script lang="ts">
  import { cn } from '$lib/utils';
  let { class: className, children, ...rest }: TableHeaderProps = $props();
</script>

<thead class={cn('[&_tr]:border-b', className)} {...rest}
  >{@render children?.()}</thead
>
