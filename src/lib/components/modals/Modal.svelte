<script lang="ts">
  /**
   * Modal — accessible dialog with backdrop, scale + fade enter, focus trap.
   *
   * Animation spec (research/04-subtle-animations.md):
   *   - Backdrop fade: 150ms
   *   - Modal scale 0.96→1 + fade: 180ms
   *   - ESC to dismiss (reverse animation)
   *   - Focus trap (Tab cycles within modal)
   *   - Click backdrop to dismiss
   */
  import { fade, scale } from 'svelte/transition';
  import type { Snippet } from 'svelte';

  interface Props {
    open: boolean;
    title?: string;
    size?: 'sm' | 'md' | 'lg' | 'xl';
    closeable?: boolean;
    onclose?: () => void;
    children: Snippet;
    footer?: Snippet;
  }

  let {
    open = $bindable(false),
    title,
    size = 'md',
    closeable = true,
    onclose,
    children,
    footer,
  }: Props = $props();

  let modalEl: HTMLDivElement | null = $state(null);

  /**
   * Query selector for focusable elements inside the modal.
   * Note: `:not([tabindex="-1"])` is applied to EACH branch via the
   * comma-separated selector — the previous form only filtered the last
   * `[tabindex]` branch. Also filters out disabled and hidden elements.
   */
  const FOCUSABLE_SELECTOR =
    'button:not([disabled]):not([tabindex="-1"]), ' +
    'a[href]:not([tabindex="-1"]), ' +
    'input:not([disabled]):not([tabindex="-1"]), ' +
    'select:not([disabled]):not([tabindex="-1"]), ' +
    'textarea:not([disabled]):not([tabindex="-1"]), ' +
    '[tabindex]:not([tabindex="-1"]):not([disabled])';

  function handleClose() {
    if (!closeable) return;
    open = false;
    onclose?.();
  }

  function handleKeydown(e: KeyboardEvent) {
    if (e.key === 'Escape' && closeable) {
      e.preventDefault();
      handleClose();
      return;
    }
    // Focus trap — cycle Tab within the modal
    if (e.key === 'Tab' && modalEl) {
      const focusable = Array.from(
        modalEl.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
      ).filter(
        (el) => el.offsetParent !== null || el === document.activeElement,
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!first || !last) return;
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  }

  // Lock body scroll while open and ALWAYS restore on unmount.
  // Returning the cleanup function from $effect guarantees restoration
  // even if the component unmounts while `open` is still true.
  $effect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    // Focus first focusable on next tick
    queueMicrotask(() => {
      modalEl?.querySelector<HTMLElement>(FOCUSABLE_SELECTOR)?.focus();
    });
    return () => {
      document.body.style.overflow = prev;
    };
  });
</script>

<svelte:window onkeydown={open ? handleKeydown : undefined} />

{#if open}
  <div
    class="modal-backdrop"
    onclick={handleClose}
    onkeydown={(e) => e.key === 'Enter' && handleClose()}
    role="presentation"
    transition:fade={{ duration: 150 }}
  >
    <div
      class="modal"
      data-size={size}
      bind:this={modalEl}
      tabindex="-1"
      transition:scale={{ duration: 180, start: 0.96, opacity: 1 }}
      onclick={(e) => e.stopPropagation()}
      onkeydown={(e) => e.key === 'Escape' && handleClose()}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      {#if title || closeable}
        <header class="modal-header">
          {#if title}<h2 class="modal-title">{title}</h2>{/if}
          {#if closeable}
            <button class="close-btn" onclick={handleClose} aria-label="Close">
              <svg
                viewBox="0 0 16 16"
                width="16"
                height="16"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                aria-hidden="true"
              >
                <path d="M4 4l8 8M12 4l-8 8" />
              </svg>
            </button>
          {/if}
        </header>
      {/if}
      <div class="modal-body">
        {@render children()}
      </div>
      {#if footer}
        <footer class="modal-footer">
          {@render footer()}
        </footer>
      {/if}
    </div>
  </div>
{/if}

<style>
  .modal-backdrop {
    position: fixed;
    inset: 0;
    background: var(--color-bg-overlay);
    z-index: var(--z-modal-backdrop);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: var(--space-6);
  }

  .modal {
    background: var(--color-bg-surface);
    border-radius: var(--radius-lg);
    box-shadow: var(--shadow-xl);
    z-index: var(--z-modal);
    max-height: 90vh;
    max-height: 90dvh;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }

  .modal[data-size='sm'] {
    width: 100%;
    max-width: 400px;
  }
  .modal[data-size='md'] {
    width: 100%;
    max-width: 540px;
  }
  .modal[data-size='lg'] {
    width: 100%;
    max-width: 720px;
  }
  .modal[data-size='xl'] {
    width: 100%;
    max-width: 960px;
  }

  .modal-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: var(--space-4) var(--space-5);
    border-bottom: 1px solid var(--color-border-subtle);
  }

  .modal-title {
    font-size: var(--text-display-sm);
    font-weight: 600;
    margin: 0;
  }

  .close-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 28px;
    height: 28px;
    border-radius: var(--radius-sm);
    color: var(--color-ink-muted);
    transition:
      background-color var(--duration-quick) var(--ease-standard),
      color var(--duration-quick) var(--ease-standard);
  }

  .close-btn:hover {
    background: var(--color-bg-hover);
    color: var(--color-ink-primary);
  }

  .modal-body {
    padding: var(--space-5);
    overflow-y: auto;
    flex: 1;
  }

  .modal-footer {
    padding: var(--space-4) var(--space-5);
    border-top: 1px solid var(--color-border-subtle);
    display: flex;
    justify-content: flex-end;
    gap: var(--space-2);
  }

  @media (prefers-reduced-motion: reduce) {
    :global(.modal-backdrop),
    :global(.modal) {
      transition: none !important;
    }
  }
</style>
