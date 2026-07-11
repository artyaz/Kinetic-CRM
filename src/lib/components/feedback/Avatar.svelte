<script lang="ts">
  /**
   * Avatar — user/contact image or initials fallback.
   * Hover: subtle scale. Active: ring.
   */
  interface Props {
    src?: string;
    name: string;
    size?: 'xs' | 'sm' | 'md' | 'lg';
    ring?: boolean;
  }

  let { src, name, size = 'md', ring = false }: Props = $props();

  const initials = $derived(
    name
      .split(' ')
      .map((n) => n[0])
      .filter(Boolean)
      .slice(0, 2)
      .join('')
      .toUpperCase(),
  );

  // Hash name to pick a deterministic color from the data viz palette
  const bgColor = $derived.by(() => {
    const colors = [
      'var(--color-data-1)',
      'var(--color-data-2)',
      'var(--color-data-3)',
      'var(--color-data-4)',
      'var(--color-data-5)',
      'var(--color-data-6)',
    ];
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
      hash = (hash << 5) - hash + name.charCodeAt(i);
      hash |= 0;
    }
    const idx = Math.abs(hash) % colors.length;
    return colors[idx] ?? colors[0] ?? 'var(--color-data-1)';
  });
</script>

<div
  class="avatar"
  data-size={size}
  data-ring={ring}
  style="--avatar-bg: {bgColor};"
>
  {#if src}
    <img {src} alt={name} loading="lazy" />
  {:else}
    <span class="initials">{initials}</span>
  {/if}
</div>

<style>
  .avatar {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border-radius: 50%;
    background: var(--avatar-bg);
    color: white;
    font-weight: 600;
    overflow: hidden;
    flex-shrink: 0;
    transition: transform var(--duration-quick) var(--ease-standard);
  }

  .avatar[data-size='xs'] {
    width: 20px;
    height: 20px;
    font-size: 9px;
  }
  .avatar[data-size='sm'] {
    width: 24px;
    height: 24px;
    font-size: 10px;
  }
  .avatar[data-size='md'] {
    width: 32px;
    height: 32px;
    font-size: 12px;
  }
  .avatar[data-size='lg'] {
    width: 48px;
    height: 48px;
    font-size: 18px;
  }

  .avatar[data-ring='true'] {
    box-shadow:
      0 0 0 2px var(--color-bg-surface),
      0 0 0 4px var(--color-brand);
  }

  .avatar:hover {
    transform: scale(1.05);
  }

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .initials {
    line-height: 1;
  }

  @media (prefers-reduced-motion: reduce) {
    .avatar {
      transition: none;
    }
    .avatar:hover {
      transform: none;
    }
  }
</style>
