<script lang="ts" module>
  import type { Snippet } from 'svelte';
  import type { HTMLAttributes } from 'svelte/elements';

  export type CardFooterProps = HTMLAttributes<HTMLDivElement> & {
    children?: Snippet;
  };
</script>

<script lang="ts">
  import { cn } from '$lib/utils';

  let { class: className, children, ...restProps }: CardFooterProps = $props();
</script>

<div class={cn('flex items-center p-5 pt-0', className)} {...restProps}>
  {@render children?.()}
</div>
