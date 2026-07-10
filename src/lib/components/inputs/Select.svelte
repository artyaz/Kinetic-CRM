<script lang="ts">
  /**
   * Select — native select styled to match Input.
   * For searchable/combobox behavior, use Combobox.svelte (future).
   */
  import type { Snippet } from 'svelte';

  interface Option {
    value: string;
    label: string;
    disabled?: boolean;
  }

  interface Props {
    value?: string;
    options: Option[];
    label?: string;
    error?: string;
    disabled?: boolean;
    required?: boolean;
    name?: string;
    id?: string;
    placeholder?: string;
    onChange?: (value: string) => void;
    children?: Snippet;
  }

  let {
    value = $bindable(''),
    options,
    label,
    error,
    disabled = false,
    required = false,
    name,
    id,
    placeholder = '',
    onChange,
  }: Props = $props();

  const selectId = $derived(
    id ?? `select-${Math.random().toString(36).slice(2, 9)}`,
  );
  const hasError = $derived(!!error);
  function handleChange() {
    onChange?.(value);
  }
</script>

<div class="select-wrapper" data-error={hasError}>
  {#if label}
    <label for={selectId} class="label">
      {label}
      {#if required}<span class="required" aria-hidden="true">*</span>{/if}
    </label>
  {/if}
  <div class="select-box">
    <select
      id={selectId}
      {name}
      {disabled}
      {required}
      bind:value
      onchange={handleChange}
      aria-invalid={hasError}
      aria-describedby={hasError ? `${selectId}-error` : undefined}
    >
      {#if placeholder}
        <option value="" disabled>{placeholder}</option>
      {/if}
      {#each options as opt (opt.value)}
        <option value={opt.value} disabled={opt.disabled}>{opt.label}</option>
      {/each}
    </select>
    <svg
      class="chevron"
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
      <path d="M4 6l4 4 4-4" />
    </svg>
  </div>
  {#if hasError}
    <p id={`${selectId}-error`} class="error">{error}</p>
  {/if}
</div>

<style>
  .select-wrapper {
    display: flex;
    flex-direction: column;
    gap: var(--space-1-5);
  }

  .label {
    font-size: var(--text-caption);
    font-weight: 500;
    color: var(--color-ink-secondary);
  }

  .required {
    color: var(--color-error);
    margin-left: 2px;
  }

  .select-box {
    position: relative;
    display: flex;
    align-items: center;
  }

  select {
    appearance: none;
    -webkit-appearance: none;
    background: var(--color-bg-surface);
    border: 1px solid var(--color-border-default);
    border-radius: var(--radius-sm);
    padding: 0 var(--space-8) 0 var(--space-3);
    font-size: var(--text-body-sm);
    color: var(--color-ink-primary);
    font-family: var(--font-body);
    min-height: 32px;
    width: 100%;
    cursor: pointer;
    transition:
      border-color var(--duration-quick) var(--ease-standard),
      box-shadow var(--duration-quick) var(--ease-standard);
  }

  select:focus {
    outline: none;
    border-color: var(--color-border-focus);
    box-shadow: var(--shadow-focus);
  }

  .select-wrapper[data-error='true'] select {
    border-color: var(--color-error);
  }

  .select-wrapper[data-error='true'] select:focus {
    box-shadow: var(--shadow-focus-error);
  }

  select:disabled {
    cursor: not-allowed;
    opacity: 0.6;
  }

  .chevron {
    position: absolute;
    right: var(--space-3);
    color: var(--color-ink-muted);
    pointer-events: none;
    transition: transform var(--duration-quick) var(--ease-standard);
  }

  .select-box:hover .chevron {
    color: var(--color-ink-secondary);
  }

  .error {
    font-size: var(--text-caption);
    color: var(--color-error);
  }

  @media (prefers-reduced-motion: reduce) {
    select,
    .chevron {
      transition: none;
    }
  }
</style>
