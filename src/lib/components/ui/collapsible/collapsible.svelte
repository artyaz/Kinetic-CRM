<script lang="ts" module>
  import type { Snippet } from 'svelte';
  import type { HTMLAttributes } from 'svelte/elements';
  export type CollapsibleProps = HTMLAttributes<HTMLDivElement> & {
    open?: boolean;
    trigger?: Snippet;
    children?: Snippet;
  };
</script>

<script lang="ts">
  import { cn } from '$lib/utils';
  let {
    class: className,
    open = $bindable(false),
    trigger,
    children,
    ...rest
  }: CollapsibleProps = $props();
</script>

<div class={cn('flex flex-col', className)} {...rest}>
  {#if trigger}
    <button type="button" onclick={() => (open = !open)}
      >{@render trigger()}</button
    >
  {/if}
  {#if open}{@render children?.()}{/if}
</div>
