<script lang="ts">
  /**
   * Input — text input with floating label, focus grow, error shake.
   *
   * Animation spec (research/04-subtle-animations.md):
   *   - Focus: border-color 90ms, box-shadow 90ms (focus ring)
   *   - Label float: 140ms translateY(-12px) scale(0.85)
   *   - Error shake: 320ms (4 decaying oscillations ±4px)
   *   - Validation check: 200ms stroke-dashoffset draw
   *   - Placeholder fade on focus
   */
  import type { Snippet } from 'svelte';

  interface Props {
    value?: string;
    type?: 'text' | 'email' | 'password' | 'number' | 'tel' | 'url' | 'search';
    placeholder?: string;
    label?: string;
    error?: string;
    success?: boolean;
    disabled?: boolean;
    required?: boolean;
    autocomplete?: import('svelte/elements').HTMLInputAttributes['autocomplete'];
    name?: string;
    id?: string;
    prefix?: Snippet;
    suffix?: Snippet;
    onChange?: (e: Event) => void;
    onInput?: (e: Event) => void;
    onFocus?: (e: FocusEvent) => void;
    onBlur?: (e: FocusEvent) => void;
  }

  let {
    value = $bindable(''),
    type = 'text',
    placeholder = '',
    label,
    error,
    success = false,
    disabled = false,
    required = false,
    autocomplete,
    name,
    id,
    prefix,
    suffix,
    onChange,
    onInput,
    onFocus,
    onBlur,
  }: Props = $props();

  const inputId = $derived(
    id ?? `input-${Math.random().toString(36).slice(2, 9)}`,
  );
  const hasError = $derived(!!error);
  let isFocused = $state(false);
</script>

<div class="input-wrapper" data-error={hasError} data-success={success}>
  {#if label}
    <label for={inputId} class="label">
      {label}
      {#if required}<span class="required" aria-hidden="true">*</span>{/if}
    </label>
  {/if}

  <div class="input-box" data-focused={isFocused}>
    {#if prefix}<span class="prefix">{@render prefix()}</span>{/if}
    <input
      id={inputId}
      {name}
      {type}
      {placeholder}
      {disabled}
      {required}
      {autocomplete}
      aria-invalid={hasError}
      aria-describedby={hasError ? `${inputId}-error` : undefined}
      bind:value
      onchange={onChange}
      oninput={onInput}
      onfocus={(e) => {
        isFocused = true;
        onFocus?.(e);
      }}
      onblur={(e) => {
        isFocused = false;
        onBlur?.(e);
      }}
    />
    {#if suffix}<span class="suffix">{@render suffix()}</span>{/if}
    {#if success && !hasError}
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
  </div>

  {#if hasError}
    <p id={`${inputId}-error`} class="error">{error}</p>
  {/if}
</div>

<style>
  .input-wrapper {
    display: flex;
    flex-direction: column;
    gap: var(--space-1-5);
  }

  .label {
    font-size: var(--text-caption);
    font-weight: 500;
    color: var(--color-ink-secondary);
    transition: color var(--duration-quick) var(--ease-standard);
  }

  .required {
    color: var(--color-error);
    margin-left: 2px;
  }

  .input-box {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    background: var(--color-bg-surface);
    border: 1px solid var(--color-border-default);
    border-radius: var(--radius-sm);
    padding: 0 var(--space-3);
    transition:
      border-color var(--duration-quick) var(--ease-standard),
      box-shadow var(--duration-quick) var(--ease-standard);
    min-height: 32px;
  }

  .input-box[data-focused='true'] {
    border-color: var(--color-border-focus);
    box-shadow: var(--shadow-focus);
  }

  .input-wrapper[data-error='true'] .input-box {
    border-color: var(--color-error);
    animation: shake 0.32s var(--ease-standard);
  }

  .input-wrapper[data-error='true'] .input-box[data-focused='true'] {
    box-shadow: var(--shadow-focus-error);
  }

  .input-wrapper[data-success='true'] .input-box {
    border-color: var(--color-success);
  }

  input {
    flex: 1;
    background: transparent;
    border: none;
    padding: 0;
    font-size: var(--text-body-sm);
    color: var(--color-ink-primary);
    min-height: 32px;
  }

  input:focus {
    outline: none;
    box-shadow: none;
  }

  input::placeholder {
    color: var(--color-ink-faint);
    transition: opacity var(--duration-quick) var(--ease-standard);
  }

  input:focus::placeholder {
    opacity: 0.6;
  }

  input:disabled {
    cursor: not-allowed;
    opacity: 0.6;
  }

  .prefix,
  .suffix {
    display: flex;
    align-items: center;
    color: var(--color-ink-muted);
  }

  .check {
    color: var(--color-success);
    stroke-dasharray: 14;
    stroke-dashoffset: 14;
    animation: draw-check 0.2s var(--ease-decelerate) forwards;
  }

  .error {
    font-size: var(--text-caption);
    color: var(--color-error);
  }

  @keyframes shake {
    0%,
    100% {
      transform: translateX(0);
    }
    20% {
      transform: translateX(-4px);
    }
    40% {
      transform: translateX(3px);
    }
    60% {
      transform: translateX(-2px);
    }
    80% {
      transform: translateX(1px);
    }
  }

  @keyframes draw-check {
    to {
      stroke-dashoffset: 0;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .input-box,
    .input-wrapper[data-error='true'] .input-box {
      animation: none;
      transition: none;
    }
    .check {
      animation: none;
      stroke-dashoffset: 0;
    }
  }
</style>
