<script lang="ts" module>
  import type { Snippet } from 'svelte';
  import type { HTMLAttributes } from 'svelte/elements';

  export type CardHeaderProps = HTMLAttributes<HTMLDivElement> & {
    children?: Snippet;
  };
</script>

<script lang="ts">
  import { cn } from '$lib/utils';

  let { class: className, children, ...restProps }: CardHeaderProps = $props();
</script>

<div class={cn('flex flex-col space-y-1.5 p-5', className)} {...restProps}>
  {@render children?.()}
</div>
