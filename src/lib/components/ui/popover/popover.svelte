<script lang="ts" module>
  import type { Snippet } from 'svelte';
  import type { HTMLAttributes } from 'svelte/elements';

  export type PopoverProps = HTMLAttributes<HTMLDivElement> & {
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
    children?: Snippet;
    trigger?: Snippet;
    content?: Snippet;
  };
</script>

<script lang="ts">
  import { cn } from '$lib/utils';
  import { fly } from 'svelte/transition';

  let {
    class: className,
    open = $bindable(false),
    onOpenChange,
    children,
    trigger,
    content,
    ...restProps
  }: PopoverProps = $props();

  function toggle() {
    open = !open;
    onOpenChange?.(open);
  }

  function handleWindowClick(e: MouseEvent) {
    if (!open) return;
    const target = e.target as HTMLElement;
    if (!target.closest('[data-popover-root]')) {
      open = false;
      onOpenChange?.(false);
    }
  }
</script>

<svelte:window onclick={handleWindowClick} />

<div
  data-popover-root
  class={cn('relative inline-flex', className)}
  {...restProps}
>
  {#if trigger}
    <button
      type="button"
      onclick={(e) => {
        e.stopPropagation();
        toggle();
      }}
    >
      {@render trigger()}
    </button>
  {/if}
  {@render children?.()}
  {#if open && content}
    <div
      class="absolute z-50 mt-1 min-w-[200px] rounded-lg border border-border bg-popover p-3 text-popover-foreground shadow-md top-full left-0"
      transition:fly={{ y: -4, duration: 140 }}
      onclick={(e) => e.stopPropagation()}
    >
      {@render content()}
    </div>
  {/if}
</div>
