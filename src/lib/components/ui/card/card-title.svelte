<script lang="ts" module>
  import type { Snippet } from 'svelte';
  import type { HTMLAttributes } from 'svelte/elements';

  export type CardTitleProps = HTMLAttributes<HTMLHeadingElement> & {
    children?: Snippet;
  };
</script>

<script lang="ts">
  import { cn } from '$lib/utils';

  let { class: className, children, ...restProps }: CardTitleProps = $props();
</script>

<h3
  class={cn('font-semibold leading-none tracking-tight text-[15px]', className)}
  {...restProps}
>
  {@render children?.()}
</h3>
