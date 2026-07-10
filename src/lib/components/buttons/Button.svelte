<script lang="ts">
  /**
   * Button — base component for all button-like affordances.
   *
   * Animation spec (research/04-subtle-animations.md):
   *   - Hover: 90ms lift 1px via translateY
   *   - Press: 60ms scale 0.98 (active state)
   *   - Focus: 200ms focus ring pulse
   *   - Disabled: opacity 0.5, cursor not-allowed
   *   - Loading: spinner replaces label (no layout shift)
   *   - Success: checkmark draws via stroke-dashoffset (200ms)
   *   - Reduced motion: all transforms collapse to near-zero
   *
   * Variants: primary | secondary | ghost | danger | ai
   * Sizes: sm | md | lg
   */
  import type { Snippet } from 'svelte';

  interface Props {
    variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'ai';
    size?: 'sm' | 'md' | 'lg';
    type?: 'button' | 'submit' | 'reset';
    disabled?: boolean;
    loading?: boolean;
    success?: boolean;
    full?: boolean;
    onclick?: (e: MouseEvent) => void;
    children: Snippet;
    title?: string;
    ariaLabel?: string;
  }

  let {
    variant = 'secondary',
    size = 'md',
    type = 'button',
    disabled = false,
    loading = false,
    success = false,
    full = false,
    onclick,
    children,
    title,
    ariaLabel,
  }: Props = $props();
</script>

<button
  {type}
  {title}
  disabled={disabled || loading}
  aria-label={ariaLabel}
  aria-busy={loading}
  data-variant={variant}
  data-size={size}
  data-full={full ? 'true' : 'false'}
  {onclick}
>
  {#if loading}
    <span class="spinner" aria-hidden="true"></span>
    <span class="sr-only">Loading…</span>
  {:else if success}
    <svg
      class="check"
      viewBox="0 0 16 16"
      width="14"
      height="14"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      <path d="M3 8l3.5 3.5L13 5" />
    </svg>
  {/if}
  <span class="label">{@render children()}</span>
</button>

<style>
  button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: var(--space-2);
    font-family: var(--font-body);
    font-weight: 500;
    border-radius: var(--radius-sm);
    cursor: pointer;
    user-select: none;
    white-space: nowrap;
    border: 1px solid transparent;
    transition:
      transform var(--duration-quick) var(--ease-standard),
      background-color var(--duration-quick) var(--ease-standard),
      border-color var(--duration-quick) var(--ease-standard),
      box-shadow var(--duration-quick) var(--ease-standard),
      opacity var(--duration-quick) var(--ease-standard);
    will-change: transform;
  }

  /* Sizes */
  button[data-size='sm'] {
    font-size: var(--text-caption);
    padding: var(--space-1) var(--space-2);
    min-height: 26px;
  }
  button[data-size='md'] {
    font-size: var(--text-body-sm);
    padding: var(--space-2) var(--space-3);
    min-height: 32px;
  }
  button[data-size='lg'] {
    font-size: var(--text-body);
    padding: var(--space-3) var(--space-4);
    min-height: 40px;
  }

  button[data-full='true'] {
    width: 100%;
  }

  /* Variants */
  button[data-variant='primary'] {
    background: var(--color-brand);
    color: var(--color-ink-inverse);
    box-shadow: var(--shadow-xs);
  }
  button[data-variant='primary']:hover:not(:disabled) {
    background: var(--color-brand-strong);
    transform: translateY(-1px);
    box-shadow: var(--shadow-sm);
  }
  button[data-variant='primary']:active:not(:disabled) {
    transform: translateY(0) scale(0.98);
    box-shadow: var(--shadow-xs);
  }

  button[data-variant='secondary'] {
    background: var(--color-bg-surface);
    color: var(--color-ink-primary);
    border-color: var(--color-border-default);
  }
  button[data-variant='secondary']:hover:not(:disabled) {
    background: var(--color-bg-hover);
    border-color: var(--color-border-strong);
    transform: translateY(-1px);
  }
  button[data-variant='secondary']:active:not(:disabled) {
    transform: translateY(0) scale(0.98);
    background: var(--color-bg-active);
  }

  button[data-variant='ghost'] {
    background: transparent;
    color: var(--color-ink-secondary);
  }
  button[data-variant='ghost']:hover:not(:disabled) {
    background: var(--color-bg-hover);
    color: var(--color-ink-primary);
  }
  button[data-variant='ghost']:active:not(:disabled) {
    transform: scale(0.98);
    background: var(--color-bg-active);
  }

  button[data-variant='danger'] {
    background: var(--color-error);
    color: var(--color-ink-inverse);
  }
  button[data-variant='danger']:hover:not(:disabled) {
    filter: brightness(0.92);
    transform: translateY(-1px);
    box-shadow: var(--shadow-sm);
  }
  button[data-variant='danger']:active:not(:disabled) {
    transform: scale(0.98);
  }

  button[data-variant='ai'] {
    background: var(--color-ai);
    color: var(--color-ink-inverse);
  }
  button[data-variant='ai']:hover:not(:disabled) {
    background: var(--color-ai-strong);
    transform: translateY(-1px);
    box-shadow: var(--shadow-sm);
  }
  button[data-variant='ai']:active:not(:disabled) {
    transform: scale(0.98);
  }

  button:disabled {
    opacity: 0.5;
    cursor: not-allowed;
    transform: none !important;
  }

  button:focus-visible {
    box-shadow: var(--focus-ring);
  }

  /* Spinner — 14px CSS-only, no animation lib */
  .spinner {
    width: 14px;
    height: 14px;
    border: 2px solid currentColor;
    border-right-color: transparent;
    border-radius: 50%;
    animation: spin 0.7s linear infinite;
  }
  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }

  /* Success checkmark — stroke-dashoffset draw animation */
  .check {
    stroke-dasharray: 14;
    stroke-dashoffset: 14;
    animation: draw-check 0.2s var(--ease-decelerate) forwards;
  }
  @keyframes draw-check {
    to {
      stroke-dashoffset: 0;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    button {
      transition: none !important;
    }
    button:hover:not(:disabled) {
      transform: none !important;
    }
    .spinner {
      animation-duration: 1.5s;
    }
    .check {
      animation: none;
      stroke-dashoffset: 0;
    }
  }
</style>
