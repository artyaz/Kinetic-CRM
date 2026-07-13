<script lang="ts" module>
  import type { Snippet } from 'svelte';
  import type { HTMLAttributes } from 'svelte/elements';
  export type ToggleGroupProps = HTMLAttributes<HTMLDivElement> & {
    value?: string;
    onValueChange?: (v: string) => void;
    options: { value: string; label: string; icon?: Snippet }[];
    type?: 'single' | 'multiple';
  };
</script>

<script lang="ts">
  import { cn } from '$lib/utils';
  let {
    class: className,
    value = $bindable(''),
    onValueChange,
    options,
    ...rest
  }: ToggleGroupProps = $props();
</script>

<div
  class={cn(
    'inline-flex items-center gap-0.5 rounded-lg bg-muted p-0.5',
    className,
  )}
  {...rest}
>
  {#each options as opt (opt.value)}
    <button
      type="button"
      data-state={value === opt.value ? 'on' : 'off'}
      class={cn(
        'inline-flex items-center justify-center rounded-md h-7 px-2.5 text-xs font-medium transition-colors',
        value === opt.value
          ? 'bg-background text-foreground shadow-sm'
          : 'text-muted-foreground hover:text-foreground',
      )}
      onclick={() => {
        value = opt.value;
        onValueChange?.(opt.value);
      }}
    >
      {#if opt.icon}{@render opt.icon()}{/if}
      {opt.label}
    </button>
  {/each}
</div>
