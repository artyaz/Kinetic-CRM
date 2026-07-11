<script lang="ts" module>
  /**
   * Toast — global toast notification system.
   * Usage:
   *   import { toasts, toast } from '$lib/components/feedback/Toast.svelte';
   *   toast({ title: 'Saved', type: 'success' });
   *   toast({ title: 'Failed to save', type: 'error' });
   */

  export type ToastType = 'success' | 'error' | 'warning' | 'info';

  export interface ToastItem {
    id: string;
    type: ToastType;
    title: string;
    description?: string;
    duration?: number;
  }

  // Global toast store — Svelte 5 runes module
  const _toasts = $state<ToastItem[]>([]);

  export const toasts = {
    get items() {
      return _toasts;
    },
  };

  export function toast(opts: Omit<ToastItem, 'id'>): string {
    const id = Math.random().toString(36).slice(2, 9);
    _toasts.push({ id, duration: 4000, ...opts });
    if (opts.duration !== 0) {
      setTimeout(() => dismiss(id), opts.duration ?? 4000);
    }
    return id;
  }

  export function dismiss(id: string) {
    const idx = _toasts.findIndex((t) => t.id === id);
    if (idx >= 0) _toasts.splice(idx, 1);
  }
</script>

<script lang="ts">
  import { fly, fade } from 'svelte/transition';
  import { flip } from 'svelte/animate';

  const icons = {
    success: 'M3 8l3.5 3.5L13 5',
    error: 'M4 4l8 8M12 4l-8 8',
    warning: 'M8 3v6M8 13h.01',
    info: 'M8 3v.01M8 7v6',
  };
</script>

<div
  class="toast-container"
  role="region"
  aria-label="Notifications"
  aria-live="polite"
>
  {#each _toasts as t (t.id)}
    <div
      class="toast"
      data-type={t.type}
      in:fly={{ y: -20, duration: 200 }}
      out:fade={{ duration: 150 }}
      animate:flip={{ duration: 200 }}
    >
      <svg
        class="icon"
        viewBox="0 0 16 16"
        width="16"
        height="16"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <path d={icons[t.type]} />
      </svg>
      <div class="content">
        <p class="title">{t.title}</p>
        {#if t.description}<p class="desc">{t.description}</p>{/if}
      </div>
      <button class="close" onclick={() => dismiss(t.id)} aria-label="Dismiss">
        <svg
          viewBox="0 0 16 16"
          width="12"
          height="12"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          aria-hidden="true"
        >
          <path d="M4 4l8 8M12 4l-8 8" />
        </svg>
      </button>
    </div>
  {/each}
</div>

<style>
  .toast-container {
    position: fixed;
    top: var(--space-4);
    right: var(--space-4);
    z-index: var(--z-toast);
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
    pointer-events: none;
    max-width: 360px;
  }

  .toast {
    display: flex;
    align-items: flex-start;
    gap: var(--space-3);
    padding: var(--space-3) var(--space-4);
    background: var(--color-bg-surface);
    border: 1px solid var(--color-border-subtle);
    border-radius: var(--radius-md);
    box-shadow: var(--shadow-lg);
    pointer-events: auto;
    min-width: 280px;
  }

  .toast[data-type='success'] {
    border-left: 3px solid var(--color-success);
  }
  .toast[data-type='error'] {
    border-left: 3px solid var(--color-error);
  }
  .toast[data-type='warning'] {
    border-left: 3px solid var(--color-warning);
  }
  .toast[data-type='info'] {
    border-left: 3px solid var(--color-info);
  }

  .toast[data-type='success'] .icon {
    color: var(--color-success);
  }
  .toast[data-type='error'] .icon {
    color: var(--color-error);
  }
  .toast[data-type='warning'] .icon {
    color: var(--color-warning);
  }
  .toast[data-type='info'] .icon {
    color: var(--color-info);
  }

  .content {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .title {
    font-size: var(--text-body-sm);
    font-weight: 600;
    color: var(--color-ink-primary);
  }

  .desc {
    font-size: var(--text-caption);
    color: var(--color-ink-muted);
  }

  .close {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 20px;
    height: 20px;
    border-radius: var(--radius-xs);
    color: var(--color-ink-muted);
    transition:
      background-color var(--duration-quick) var(--ease-standard),
      color var(--duration-quick) var(--ease-standard);
  }

  .close:hover {
    background: var(--color-bg-hover);
    color: var(--color-ink-primary);
  }
</style>
