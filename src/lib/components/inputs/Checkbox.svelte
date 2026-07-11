<script lang="ts">
  /**
   * Checkbox — check draw animation, indeterminate dash.
   */
  interface Props {
    checked?: boolean;
    indeterminate?: boolean;
    disabled?: boolean;
    label?: string;
    name?: string;
    id?: string;
    onChecked?: (checked: boolean) => void;
  }

  let {
    checked = $bindable(false),
    indeterminate = false,
    disabled = false,
    label,
    name,
    id,
    onChecked,
  }: Props = $props();

  const checkId = $derived(
    id ?? `check-${Math.random().toString(36).slice(2, 9)}`,
  );
  let el: HTMLInputElement | null = $state(null);

  $effect(() => {
    if (el) el.indeterminate = indeterminate;
  });

  function handleChange() {
    onChecked?.(checked);
  }
</script>

<label
  class="checkbox"
  data-checked={checked}
  data-indeterminate={indeterminate}
  data-disabled={disabled}
>
  <input
    type="checkbox"
    id={checkId}
    {name}
    {disabled}
    bind:checked
    bind:this={el}
    onchange={handleChange}
  />
  <span class="box">
    {#if indeterminate}
      <svg
        viewBox="0 0 16 16"
        width="12"
        height="12"
        fill="none"
        stroke="currentColor"
        stroke-width="2.5"
        stroke-linecap="round"
        aria-hidden="true"
      >
        <path d="M4 8h8" class="dash" />
      </svg>
    {:else if checked}
      <svg
        viewBox="0 0 16 16"
        width="12"
        height="12"
        fill="none"
        stroke="currentColor"
        stroke-width="2.5"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <path d="M3 8l3.5 3.5L13 5" class="check" />
      </svg>
    {/if}
  </span>
  {#if label}<span class="label">{label}</span>{/if}
</label>

<style>
  .checkbox {
    display: inline-flex;
    align-items: center;
    gap: var(--space-2);
    cursor: pointer;
    user-select: none;
  }

  .checkbox[data-disabled='true'] {
    cursor: not-allowed;
    opacity: 0.5;
  }

  input {
    position: absolute;
    opacity: 0;
    width: 0;
    height: 0;
  }

  .box {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 16px;
    height: 16px;
    background: var(--color-bg-surface);
    border: 1.5px solid var(--color-border-default);
    border-radius: var(--radius-xs);
    color: var(--color-ink-inverse);
    transition:
      background-color var(--duration-quick) var(--ease-standard),
      border-color var(--duration-quick) var(--ease-standard);
  }

  .checkbox[data-checked='true'] .box,
  .checkbox[data-indeterminate='true'] .box {
    background: var(--color-brand);
    border-color: var(--color-brand);
  }

  /* The <label> isn't focusable — the visually-hidden <input> is.
   * Use :focus-within so the ring appears when the input receives focus. */
  .checkbox:focus-within .box {
    box-shadow: var(--focus-ring);
  }

  .check {
    stroke-dasharray: 14;
    stroke-dashoffset: 14;
    animation: draw 0.2s var(--ease-decelerate) forwards;
  }

  .dash {
    stroke-dasharray: 8;
    stroke-dashoffset: 8;
    animation: draw 0.15s var(--ease-decelerate) forwards;
  }

  .label {
    font-size: var(--text-body-sm);
    color: var(--color-ink-primary);
  }

  @keyframes draw {
    to {
      stroke-dashoffset: 0;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .check,
    .dash {
      animation: none;
      stroke-dashoffset: 0;
    }
    .box {
      transition: none;
    }
  }
</style>
