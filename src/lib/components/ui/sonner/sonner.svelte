<script lang="ts" module>
  import type { HTMLAttributes } from 'svelte/elements';

  export type ToastType = 'success' | 'error' | 'warning' | 'info' | 'loading';
  export type ToastPosition =
    'top-right' | 'top-left' | 'bottom-right' | 'bottom-left';

  export interface ToastItem {
    id: string;
    type: ToastType;
    title: string;
    description?: string;
    duration?: number;
  }

  const _toasts = $state<ToastItem[]>([]);

  export function toast(opts: Omit<ToastItem, 'id'>) {
    const id = Math.random().toString(36).slice(2, 9);
    _toasts.push({ id, duration: 4000, ...opts });
    if (opts.duration !== 0)
      setTimeout(() => dismiss(id), opts.duration ?? 4000);
    return id;
  }

  export function dismiss(id: string) {
    const idx = _toasts.findIndex((t) => t.id === id);
    if (idx >= 0) _toasts.splice(idx, 1);
  }

  export type ToasterProps = HTMLAttributes<HTMLDivElement> & {
    position?: ToastPosition;
  };
</script>

<script lang="ts">
  import { cn } from '$lib/utils';
  import { fly, fade } from 'svelte/transition';
  import { flip } from 'svelte/animate';
  import {
    CheckCircle2,
    XCircle,
    AlertCircle,
    Info,
    Loader2,
    X,
  } from '@lucide/svelte';
  import type { Component } from 'svelte';

  let { class: className, position = 'top-right' }: ToasterProps = $props();

  const icons: Record<
    string,
    Component<{ size?: number; strokeWidth?: number; class?: string }>
  > = {
    success: CheckCircle2,
    error: XCircle,
    warning: AlertCircle,
    info: Info,
    loading: Loader2,
  };

  const colors = {
    success: 'text-success',
    error: 'text-destructive',
    warning: 'text-warning',
    info: 'text-info',
    loading: 'text-primary',
  };
</script>

<div
  class={cn(
    'fixed z-[100] flex flex-col gap-2 p-3 max-w-sm w-full pointer-events-none',
    position === 'top-right' && 'top-0 right-0',
    position === 'top-left' && 'top-0 left-0',
    position === 'bottom-right' && 'bottom-0 right-0',
    position === 'bottom-left' && 'bottom-0 left-0',
    className,
  )}
  role="region"
  aria-label="Notifications"
  aria-live="polite"
>
  {#each _toasts as t (t.id)}
    {@const Icon = icons[t.type] ?? Info}
    <div
      class="pointer-events-auto flex items-start gap-2.5 rounded-lg border border-border bg-popover p-3 shadow-md"
      in:fly={{ y: -10, duration: 200 }}
      out:fade={{ duration: 150 }}
      animate:flip={{ duration: 200 }}
    >
      <div class={cn('mt-0.5', colors[t.type])}>
        <Icon
          size={15}
          strokeWidth={2}
          class={t.type === 'loading' ? 'animate-spin' : ''}
        />
      </div>
      <div class="flex-1 min-w-0">
        <p class="text-sm font-medium text-foreground">{t.title}</p>
        {#if t.description}<p class="text-xs text-muted-foreground mt-0.5">
            {t.description}
          </p>{/if}
      </div>
      <button
        onclick={() => dismiss(t.id)}
        class="text-muted-foreground hover:text-foreground flex-shrink-0"
        aria-label="Dismiss"
      >
        <X size={14} strokeWidth={2} />
      </button>
    </div>
  {/each}
</div>
