<script lang="ts">
  /**
   * Skeleton — shimmer placeholder for loading states.
   * Use to prevent layout shift while data loads.
   *
   * Per animation spec: min hold 200ms to avoid flash.
   */
  interface Props {
    width?: string;
    height?: string;
    rounded?: 'sm' | 'md' | 'lg' | 'full';
    count?: number;
  }

  let {
    width = '100%',
    height = '14px',
    rounded = 'sm',
    count = 1,
  }: Props = $props();

  const radius = {
    sm: 'var(--radius-sm)',
    md: 'var(--radius-md)',
    lg: 'var(--radius-lg)',
    full: 'var(--radius-full)',
  };
</script>

{#each Array.from({ length: count }, (_, i) => i) as i (i)}
  <div
    class="skeleton"
    style="width: {width}; height: {height}; border-radius: {radius[rounded]};"
    aria-hidden="true"
  ></div>
{/each}

<style>
  .skeleton {
    background: linear-gradient(
      90deg,
      var(--color-bg-sunken) 25%,
      var(--color-bg-hover) 50%,
      var(--color-bg-sunken) 75%
    );
    background-size: 200% 100%;
    animation: shimmer 1.5s ease-in-out infinite;
  }

  @keyframes shimmer {
    0% {
      background-position: -200% 0;
    }
    100% {
      background-position: 200% 0;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .skeleton {
      animation: none;
      background: var(--color-bg-sunken);
    }
  }
</style>
