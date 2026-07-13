<script lang="ts" module>
  import type { Snippet } from 'svelte';
  import type { HTMLAttributes } from 'svelte/elements';
  export type FieldProps = HTMLAttributes<HTMLDivElement> & {
    label?: string;
    error?: string;
    description?: string;
    children?: Snippet;
  };
</script>

<script lang="ts">
  import { cn } from '$lib/utils';
  let {
    class: className,
    label,
    error,
    description,
    children,
    ...rest
  }: FieldProps = $props();
</script>

<div class={cn('flex flex-col gap-1.5', className)} {...rest}>
  {#if label}<label class="text-xs font-medium text-muted-foreground"
      >{label}</label
    >{/if}
  {@render children?.()}
  {#if description && !error}<p class="text-xs text-muted-foreground">
      {description}
    </p>{/if}
  {#if error}<p class="text-xs text-destructive">{error}</p>{/if}
</div>
