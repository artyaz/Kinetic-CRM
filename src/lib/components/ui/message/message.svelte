<script lang="ts" module>
  import type { Snippet } from 'svelte';
  import type { HTMLAttributes } from 'svelte/elements';

  export type MessageProps = HTMLAttributes<HTMLDivElement> & {
    align?: 'start' | 'end';
    name?: string;
    timestamp?: string;
    avatarName?: string;
    avatarSrc?: string | undefined;
    children?: Snippet;
    actions?: Snippet;
  };
</script>

<script lang="ts">
  import { cn } from '$lib/utils';
  import { Avatar } from '$lib/components/ui/avatar';

  let {
    class: className,
    align = 'start',
    name,
    timestamp,
    avatarName = '',
    avatarSrc,
    children,
    actions,
    ...restProps
  }: MessageProps = $props();
</script>

<div
  class={cn(
    'flex gap-2.5',
    align === 'end' ? 'flex-row-reverse' : 'flex-row',
    className,
  )}
  {...restProps}
>
  <Avatar
    name={avatarName || name || '?'}
    src={avatarSrc}
    size="sm"
    class="mt-5 flex-shrink-0"
  />

  <div
    class={cn(
      'flex flex-col gap-0.5 min-w-0 max-w-[80%]',
      align === 'end' ? 'items-end' : 'items-start',
    )}
  >
    {#if name || timestamp}
      <div
        class={cn(
          'flex items-center gap-2 text-xs',
          align === 'end' ? 'flex-row-reverse' : 'flex-row',
        )}
      >
        {#if name}<span class="font-medium text-foreground">{name}</span>{/if}
        {#if timestamp}<span class="text-muted-foreground">{timestamp}</span
          >{/if}
      </div>
    {/if}
    {@render children?.()}
    {#if actions}
      <div class="flex items-center gap-1 mt-0.5">
        {@render actions()}
      </div>
    {/if}
  </div>
</div>
