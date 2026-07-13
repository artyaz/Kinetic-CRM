<script lang="ts" module>
  import type { HTMLAttributes } from 'svelte/elements';
  export type SliderProps = HTMLAttributes<HTMLDivElement> & {
    value?: number;
    min?: number;
    max?: number;
    step?: number;
    onValueChange?: (v: number) => void;
  };
</script>

<script lang="ts">
  import { cn } from '$lib/utils';
  let {
    class: className,
    value = $bindable(0),
    min = 0,
    max = 100,
    step = 1,
    onValueChange,
    ...rest
  }: SliderProps = $props();
  const pct = $derived(((value - min) / (max - min)) * 100);
  function onInput(e: Event) {
    value = Number((e.target as HTMLInputElement).value);
    onValueChange?.(value);
  }
</script>

<div class={cn('relative flex items-center h-5 w-full', className)} {...rest}>
  <div class="h-1 w-full rounded-full bg-muted"></div>
  <div class="absolute h-1 rounded-full bg-primary" style="width: {pct}%"></div>
  <div
    class="absolute h-3.5 w-3.5 rounded-full border-2 border-primary bg-card shadow-sm"
    style="left: calc({pct}% - 7px)"
  ></div>
  <input
    type="range"
    {min}
    {max}
    {step}
    {value}
    oninput={onInput}
    class="absolute inset-0 w-full opacity-0 cursor-pointer"
  />
</div>
