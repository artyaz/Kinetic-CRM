<script lang="ts">
  /**
   * Badge — small label/pill for status, tags, counts.
   */
  interface Props {
    variant?:
      'default' | 'brand' | 'success' | 'warning' | 'error' | 'info' | 'ai';
    size?: 'sm' | 'md';
    dot?: boolean;
    children: import('svelte').Snippet;
  }

  let {
    variant = 'default',
    size = 'md',
    dot = false,
    children,
  }: Props = $props();
</script>

<span class="badge" data-variant={variant} data-size={size}>
  {#if dot}<span class="dot" aria-hidden="true"></span>{/if}
  {@render children()}
</span>

<style>
  .badge {
    display: inline-flex;
    align-items: center;
    gap: var(--space-1);
    font-size: var(--text-caption);
    font-weight: 500;
    line-height: 1;
    padding: var(--space-1) var(--space-2);
    border-radius: var(--radius-full);
    white-space: nowrap;
  }

  .badge[data-size='sm'] {
    font-size: var(--text-overline);
    padding: 2px var(--space-1-5);
  }

  .badge[data-variant='default'] {
    background: var(--color-bg-sunken);
    color: var(--color-ink-secondary);
  }

  .badge[data-variant='brand'] {
    background: var(--color-brand-tint);
    color: var(--color-ink-brand);
  }

  .badge[data-variant='success'] {
    background: var(--color-success-tint);
    color: var(--color-success);
  }

  .badge[data-variant='warning'] {
    background: var(--color-warning-tint);
    color: var(--color-warning);
  }

  .badge[data-variant='error'] {
    background: var(--color-error-tint);
    color: var(--color-error);
  }

  .badge[data-variant='info'] {
    background: var(--color-info-tint);
    color: var(--color-info);
  }

  .badge[data-variant='ai'] {
    background: var(--color-ai-tint);
    color: var(--color-ai-strong);
  }

  .dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: currentColor;
  }
</style>
