<script lang="ts">
  /**
   * Switch — toggle with spring-animated thumb.
   * Animation: thumb slides via spring, color crossfades.
   */
  import { spring } from 'svelte/motion';

  interface Props {
    checked?: boolean;
    disabled?: boolean;
    label?: string;
    name?: string;
    id?: string;
    onChecked?: (checked: boolean) => void;
  }

  let {
    checked = $bindable(false),
    disabled = false,
    label,
    name,
    id,
    onChecked,
  }: Props = $props();

  const switchId = $derived(
    id ?? `switch-${Math.random().toString(36).slice(2, 9)}`,
  );
  // Spring-animated thumb position (0 = off, 1 = on)
  const thumbX = spring(0, { stiffness: 0.3, damping: 0.6 });

  // Keep spring in sync with checked state
  $effect(() => {
    void thumbX.set(checked ? 1 : 0);
  });

  function handleChange() {
    onChecked?.(checked);
  }
</script>

<label class="switch" data-checked={checked} data-disabled={disabled}>
  <input
    type="checkbox"
    id={switchId}
    {name}
    {disabled}
    bind:checked
    onchange={handleChange}
    role="switch"
    aria-checked={checked}
  />
  <span class="track">
    <span class="thumb" style="transform: translateX({$thumbX * 16}px)"></span>
  </span>
  {#if label}<span class="label">{label}</span>{/if}
</label>

<style>
  .switch {
    display: inline-flex;
    align-items: center;
    gap: var(--space-2);
    cursor: pointer;
    user-select: none;
  }

  .switch[data-disabled='true'] {
    cursor: not-allowed;
    opacity: 0.5;
  }

  input {
    position: absolute;
    opacity: 0;
    width: 0;
    height: 0;
  }

  .track {
    position: relative;
    width: 32px;
    height: 18px;
    background: var(--color-border-default);
    border-radius: var(--radius-full);
    transition: background-color var(--duration-short) var(--ease-standard);
  }

  .switch[data-checked='true'] .track {
    background: var(--color-brand);
  }

  /* The <label> isn't focusable — the visually-hidden <input> is.
   * Use :focus-within so the ring appears when the input receives focus. */
  .switch:focus-within .track {
    box-shadow: var(--focus-ring);
  }

  .thumb {
    position: absolute;
    top: 2px;
    left: 2px;
    width: 14px;
    height: 14px;
    background: var(--color-bg-surface);
    border-radius: 50%;
    box-shadow: var(--shadow-sm);
    will-change: transform;
  }

  .label {
    font-size: var(--text-body-sm);
    color: var(--color-ink-primary);
  }

  @media (prefers-reduced-motion: reduce) {
    .thumb {
      transition: transform 0.001ms !important;
    }
  }
</style>
