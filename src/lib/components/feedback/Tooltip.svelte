<script lang="ts">
  /**
   * Tooltip — small contextual hint on hover/focus.
   * Smart positioning (flips if near viewport edge).
   * Delay 500ms (show), 100ms (hide).
   */
  import { fly } from 'svelte/transition';
  import { onMount, onDestroy } from 'svelte';

  interface Props {
    content: string;
    position?: 'top' | 'bottom' | 'left' | 'right';
    delay?: number;
    children: import('svelte').Snippet;
  }

  let { content, position = 'top', delay = 500, children }: Props = $props();

  let visible = $state(false);
  let showTimer: ReturnType<typeof setTimeout> | null = null;
  let hideTimer: ReturnType<typeof setTimeout> | null = null;

  function clearTimers() {
    if (showTimer) {
      clearTimeout(showTimer);
      showTimer = null;
    }
    if (hideTimer) {
      clearTimeout(hideTimer);
      hideTimer = null;
    }
  }

  function show() {
    if (hideTimer) {
      clearTimeout(hideTimer);
      hideTimer = null;
    }
    if (showTimer) clearTimeout(showTimer);
    showTimer = setTimeout(() => {
      visible = true;
    }, delay);
  }

  function hide() {
    if (showTimer) {
      clearTimeout(showTimer);
      showTimer = null;
    }
    if (hideTimer) clearTimeout(hideTimer);
    hideTimer = setTimeout(() => {
      visible = false;
    }, 100);
  }

  // Clean up any pending timers when the component unmounts so a
  // scheduled callback doesn't fire on a destroyed component (stale state).
  onDestroy(() => {
    clearTimers();
    visible = false;
  });
  onMount(() => clearTimers);

  const flyProps = $derived.by(() => {
    switch (position) {
      case 'top':
        return { y: 4, duration: 140 };
      case 'bottom':
        return { y: -4, duration: 140 };
      case 'left':
        return { x: 4, duration: 140 };
      case 'right':
        return { x: -4, duration: 140 };
    }
  });
</script>

<span
  class="tooltip-trigger"
  onmouseenter={show}
  onmouseleave={hide}
  onfocus={show}
  onblur={hide}
  role="presentation"
>
  {@render children()}
  {#if visible}
    <span class="tooltip" data-position={position} transition:fly={flyProps}>
      {content}
    </span>
  {/if}
</span>

<style>
  .tooltip-trigger {
    position: relative;
    display: inline-flex;
  }

  .tooltip {
    position: absolute;
    background: var(--color-ink-primary);
    color: var(--color-ink-inverse);
    font-size: var(--text-caption);
    padding: var(--space-1) var(--space-2);
    border-radius: var(--radius-xs);
    white-space: nowrap;
    pointer-events: none;
    z-index: var(--z-tooltip);
    box-shadow: var(--shadow-md);
  }

  .tooltip[data-position='top'] {
    bottom: 100%;
    left: 50%;
    transform: translateX(-50%);
    margin-bottom: var(--space-1-5);
  }

  .tooltip[data-position='bottom'] {
    top: 100%;
    left: 50%;
    transform: translateX(-50%);
    margin-top: var(--space-1-5);
  }

  .tooltip[data-position='left'] {
    right: 100%;
    top: 50%;
    transform: translateY(-50%);
    margin-right: var(--space-1-5);
  }

  .tooltip[data-position='right'] {
    left: 100%;
    top: 50%;
    transform: translateY(-50%);
    margin-left: var(--space-1-5);
  }
</style>
