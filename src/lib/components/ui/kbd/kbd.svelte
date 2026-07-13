<script lang="ts" module>
  import type { HTMLAttributes } from 'svelte/elements';

  export type KbdProps = HTMLAttributes<HTMLElement>;
</script>

<script lang="ts">
  import { cn } from '$lib/utils';
  let { class: className, ...rest }: KbdProps = $props();
</script>

<kbd
  class={cn(
    'inline-flex items-center justify-center rounded border border-border bg-muted px-1.5 py-0.5 text-[10px] font-mono font-medium text-muted-foreground',
    className,
  )}
  {...rest}
></kbd>
