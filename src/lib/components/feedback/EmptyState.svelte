<script lang="ts">
  /**
   * EmptyState — friendly placeholder for empty lists/views.
   * Illustration subtle float, CTA pulse.
   */
  import type { Snippet } from 'svelte';

  interface Props {
    title: string;
    description?: string;
    icon?: Snippet;
    children?: Snippet;
  }

  let { title, description, icon, children }: Props = $props();
</script>

<div class="empty">
  {#if icon}
    <div class="icon">{@render icon()}</div>
  {/if}
  <h3 class="title">{title}</h3>
  {#if description}<p class="desc">{description}</p>{/if}
  {#if children}<div class="cta">{@render children()}</div>{/if}
</div>

<style>
  .empty {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
    padding: var(--space-12) var(--space-6);
    gap: var(--space-3);
  }

  .icon {
    width: 64px;
    height: 64px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--color-ink-faint);
    animation: float 3s ease-in-out infinite;
  }

  .title {
    font-size: var(--text-title);
    font-weight: 600;
    color: var(--color-ink-primary);
    margin: 0;
  }

  .desc {
    font-size: var(--text-body-sm);
    color: var(--color-ink-muted);
    max-width: 400px;
    margin: 0;
  }

  .cta {
    margin-top: var(--space-3);
  }

  @keyframes float {
    0%,
    100% {
      transform: translateY(0);
    }
    50% {
      transform: translateY(-4px);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .icon {
      animation: none;
    }
  }
</style>
