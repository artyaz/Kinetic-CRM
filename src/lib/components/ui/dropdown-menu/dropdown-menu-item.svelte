<script lang="ts" module>
  import type { Snippet } from 'svelte';
  import type { HTMLAttributes } from 'svelte/elements';

  export type DropdownMenuItemProps = HTMLAttributes<HTMLButtonElement> & {
    children?: Snippet;
    destructive?: boolean;
  };
</script>

<script lang="ts">
  import { cn } from '$lib/utils';
  let {
    class: className,
    children,
    destructive = false,
    onclick,
    ...rest
  }: DropdownMenuItemProps = $props();
</script>

<button
  type="button"
  class={cn(
    'flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm text-popover-foreground transition-colors hover:bg-accent hover:text-accent-foreground text-left',
    destructive &&
      'text-destructive hover:bg-destructive/10 hover:text-destructive',
    className,
  )}
  {onclick}
  {...rest}
>
  {@render children?.()}
</button>
