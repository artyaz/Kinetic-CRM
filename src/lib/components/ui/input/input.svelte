<script lang="ts" module>
  import type { HTMLInputAttributes } from 'svelte/elements';

  export type InputProps = HTMLInputAttributes;
</script>

<script lang="ts">
  import { cn } from '$lib/utils';

  let { class: className, type = 'text', ...restProps }: InputProps = $props();
</script>

<input
  {type}
  class={cn(
    'flex h-8 w-full rounded-md border border-input bg-background px-3 py-1 text-[13px] shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50',
    className,
  )}
  {...restProps}
/>
