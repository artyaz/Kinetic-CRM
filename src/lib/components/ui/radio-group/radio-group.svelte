<script lang="ts" module>
  import type { HTMLAttributes } from 'svelte/elements';
  export type RadioGroupProps = HTMLAttributes<HTMLDivElement> & {
    value?: string;
    onValueChange?: (v: string) => void;
    options: { value: string; label: string; description?: string }[];
  };
</script>

<script lang="ts">
  import { cn } from '$lib/utils';
  let {
    class: className,
    value = $bindable(),
    onValueChange,
    options,
    ...rest
  }: RadioGroupProps = $props();
</script>

<div class={cn('flex flex-col gap-2', className)} role="radiogroup" {...rest}>
  {#each options as opt (opt.value)}
    <button
      type="button"
      role="radio"
      aria-checked={value === opt.value}
      class="flex items-start gap-2.5 text-left"
      onclick={() => {
        value = opt.value;
        onValueChange?.(opt.value);
      }}
    >
      <span
        class={cn(
          'mt-0.5 h-4 w-4 rounded-full border-2 flex items-center justify-center flex-shrink-0',
          value === opt.value ? 'border-primary' : 'border-border',
        )}
      >
        {#if value === opt.value}<span class="h-2 w-2 rounded-full bg-primary"
          ></span>{/if}
      </span>
      <span class="flex flex-col">
        <span class="text-sm font-medium text-foreground">{opt.label}</span>
        {#if opt.description}<span class="text-xs text-muted-foreground"
            >{opt.description}</span
          >{/if}
      </span>
    </button>
  {/each}
</div>
