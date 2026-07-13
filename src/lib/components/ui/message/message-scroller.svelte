<script lang="ts" module>
  import type { Snippet } from 'svelte';
  import type { HTMLAttributes } from 'svelte/elements';

  export type MessageScrollerProps = HTMLAttributes<HTMLDivElement> & {
    children?: Snippet;
    autoScroll?: boolean;
  };
</script>

<script lang="ts">
  import { cn } from '$lib/utils';
  import { onMount } from 'svelte';

  let {
    class: className,
    children,
    autoScroll = true,
    ...restProps
  }: MessageScrollerProps = $props();

  let el: HTMLDivElement | null = $state(null);

  onMount(() => {
    if (autoScroll && el) {
      el.scrollTop = el.scrollHeight;
    }
  });
</script>

<div
  bind:this={el}
  class={cn('flex flex-col gap-3 overflow-y-auto p-4', className)}
  {...restProps}
>
  {@render children?.()}
</div>
