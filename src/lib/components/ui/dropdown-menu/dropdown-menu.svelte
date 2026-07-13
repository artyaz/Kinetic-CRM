<script lang="ts" module>
  import type { Snippet } from 'svelte';
  import type { HTMLAttributes } from 'svelte/elements';

  export type DropdownMenuProps = HTMLAttributes<HTMLDivElement> & {
    trigger?: Snippet;
    children?: Snippet;
    align?: 'start' | 'end';
  };

  export type DropdownMenuItemProps = HTMLAttributes<HTMLButtonElement> & {
    children?: Snippet;
    onclick?: () => void;
    destructive?: boolean;
  };

  export type DropdownMenuSeparatorProps = HTMLAttributes<HTMLDivElement>;
  export type DropdownMenuLabelProps = HTMLAttributes<HTMLDivElement> & {
    children?: Snippet;
  };
</script>

<script lang="ts">
  import { cn } from '$lib/utils';
  import { fly } from 'svelte/transition';

  let {
    class: className,
    trigger,
    children,
    align = 'start',
    ...rest
  }: DropdownMenuProps = $props();

  let open = $state(false);

  function toggle() {
    open = !open;
  }
  function close() {
    open = false;
  }

  function handleWindowClick(e: MouseEvent) {
    if (!open) return;
    const target = e.target as HTMLElement;
    if (!target.closest('[data-dropdown-root]')) close();
  }
</script>

<svelte:window onclick={handleWindowClick} />

<div data-dropdown-root class={cn('relative inline-flex', className)} {...rest}>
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
  {#if open}
    <div
      class={cn(
        'absolute z-50 mt-1 min-w-[180px] rounded-lg border border-border bg-popover p-1 shadow-md top-full',
        align === 'end' ? 'right-0' : 'left-0',
      )}
      transition:fly={{ y: -4, duration: 140 }}
      onclick={(e) => e.stopPropagation()}
    >
      {@render children?.()}
    </div>
  {/if}
</div>
