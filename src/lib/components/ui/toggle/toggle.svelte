<script lang="ts" module>
  import type { Snippet } from 'svelte';
  import type { HTMLAttributes } from 'svelte/elements';
  export type ToggleProps = HTMLAttributes<HTMLButtonElement> & {
    pressed?: boolean;
    onPressedChange?: (v: boolean) => void;
    children?: Snippet;
  };
</script>

<script lang="ts">
  import { cn } from '$lib/utils';
  let {
    class: className,
    pressed = $bindable(false),
    onPressedChange,
    children,
    ...rest
  }: ToggleProps = $props();
</script>

<button
  type="button"
  aria-pressed={pressed}
  data-state={pressed ? 'on' : 'off'}
  class={cn(
    'inline-flex items-center justify-center rounded-md h-8 px-2.5 text-xs font-medium transition-colors',
    pressed
      ? 'bg-accent text-accent-foreground'
      : 'text-muted-foreground hover:bg-accent hover:text-foreground',
    className,
  )}
  onclick={() => {
    pressed = !pressed;
    onPressedChange?.(pressed);
  }}
  {...rest}
>
  {@render children?.()}
</button>
