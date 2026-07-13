<script lang="ts" module>
  import type { HTMLAttributes } from 'svelte/elements';

  export type SwitchProps = HTMLAttributes<HTMLButtonElement> & {
    checked?: boolean;
    onCheckedChange?: (checked: boolean) => void;
  };
</script>

<script lang="ts">
  import { cn } from '$lib/utils';

  let {
    class: className,
    checked = $bindable(false),
    onCheckedChange,
    ...restProps
  }: SwitchProps = $props();

  function toggle() {
    checked = !checked;
    onCheckedChange?.(checked);
  }
</script>

<button
  type="button"
  role="switch"
  aria-checked={checked}
  data-state={checked ? 'checked' : 'unchecked'}
  class={cn(
    'peer inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors',
    checked ? 'bg-primary' : 'bg-border',
    className,
  )}
  onclick={toggle}
  {...restProps}
>
  <span
    class={cn(
      'pointer-events-none block h-4 w-4 rounded-full bg-card shadow-sm transition-transform',
      checked ? 'translate-x-4' : 'translate-x-0',
    )}
  />
</button>
