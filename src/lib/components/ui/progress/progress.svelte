<script lang="ts" module>
  import type { HTMLAttributes } from 'svelte/elements';

  export type ProgressProps = HTMLAttributes<HTMLDivElement> & {
    value?: number;
    max?: number;
  };
</script>

<script lang="ts">
  import { cn } from '$lib/utils';

  let {
    class: className,
    value = 0,
    max = 100,
    ...rest
  }: ProgressProps = $props();
  const pct = $derived(Math.min(100, Math.max(0, (value / max) * 100)));
</script>

<div
  class={cn('h-1.5 w-full overflow-hidden rounded-full bg-muted', className)}
  role="progressbar"
  aria-valuenow={value}
  aria-valuemax={max}
  {...rest}
>
  <div
    class="h-full rounded-full bg-primary transition-all duration-300 ease-out"
    style="width: {pct}%"
  ></div>
</div>
