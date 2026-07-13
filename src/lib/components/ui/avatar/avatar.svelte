<script lang="ts" module>
  import type { Snippet } from 'svelte';
  import type { HTMLAttributes } from 'svelte/elements';

  export type AvatarProps = HTMLAttributes<HTMLSpanElement> & {
    src?: string | undefined;
    name: string;
    size?: 'xs' | 'sm' | 'md' | 'lg';
    children?: Snippet;
  };
</script>

<script lang="ts">
  import { cn } from '$lib/utils';

  let {
    class: className,
    src,
    name,
    size = 'md',
    children,
    ...restProps
  }: AvatarProps = $props();

  const initials = $derived(
    name
      .split(' ')
      .map((n: string) => n[0])
      .filter(Boolean)
      .slice(0, 2)
      .join('')
      .toUpperCase(),
  );

  const sizeClasses: Record<string, string> = {
    xs: 'h-5 w-5 text-[9px]',
    sm: 'h-6 w-6 text-[10px]',
    md: 'h-8 w-8 text-xs',
    lg: 'h-12 w-12 text-base',
  };

  const colors = [
    'bg-chart-1',
    'bg-chart-2',
    'bg-chart-3',
    'bg-chart-4',
    'bg-chart-5',
    'bg-chart-6',
  ];

  const colorIdx = $derived.by(() => {
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
      hash = (hash << 5) - hash + name.charCodeAt(i);
      hash |= 0;
    }
    return Math.abs(hash) % colors.length;
  });
</script>

<span
  class={cn(
    'relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full font-semibold text-white',
    sizeClasses[size],
    !src && colors[colorIdx],
    className,
  )}
  {...restProps}
>
  {#if src}
    <img {src} alt={name} class="h-full w-full object-cover" loading="lazy" />
  {:else}
    {initials}
  {/if}
  {#if children}{@render children()}{/if}
</span>
