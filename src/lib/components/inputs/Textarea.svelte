<script lang="ts">
  /**
   * Textarea — multi-line input with auto-grow option.
   * Animations mirror Input.svelte (focus ring, error shake).
   */
  interface Props {
    value?: string;
    placeholder?: string;
    label?: string;
    error?: string;
    disabled?: boolean;
    required?: boolean;
    rows?: number;
    name?: string;
    id?: string;
    autogrow?: boolean;
    onInput?: (e: Event) => void;
  }

  let {
    value = $bindable(''),
    placeholder = '',
    label,
    error,
    disabled = false,
    required = false,
    rows = 4,
    name,
    id,
    autogrow = false,
    onInput,
  }: Props = $props();

  const textareaId = $derived(
    id ?? `textarea-${Math.random().toString(36).slice(2, 9)}`,
  );
  const hasError = $derived(!!error);
  let el: HTMLTextAreaElement | null = $state(null);

  function handleInput(e: Event) {
    if (autogrow && el) {
      el.style.height = 'auto';
      el.style.height = `${el.scrollHeight}px`;
    }
    onInput?.(e);
  }
</script>

<div class="textarea-wrapper" data-error={hasError}>
  {#if label}
    <label for={textareaId} class="label">
      {label}
      {#if required}<span class="required" aria-hidden="true">*</span>{/if}
    </label>
  {/if}
  <textarea
    id={textareaId}
    {name}
    {placeholder}
    {disabled}
    {required}
    {rows}
    bind:value
    bind:this={el}
    aria-invalid={hasError}
    aria-describedby={hasError ? `${textareaId}-error` : undefined}
    oninput={handleInput}
  ></textarea>
  {#if hasError}
    <p id={`${textareaId}-error`} class="error">{error}</p>
  {/if}
</div>

<style>
  .textarea-wrapper {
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

  textarea {
    background: var(--color-bg-surface);
    border: 1px solid var(--color-border-default);
    border-radius: var(--radius-sm);
    padding: var(--space-2) var(--space-3);
    font-size: var(--text-body-sm);
    color: var(--color-ink-primary);
    font-family: var(--font-body);
    line-height: var(--text-body-line);
    resize: vertical;
    min-height: 80px;
    transition:
      border-color var(--duration-quick) var(--ease-standard),
      box-shadow var(--duration-quick) var(--ease-standard);
  }

  textarea:focus {
    outline: none;
    border-color: var(--color-border-focus);
    box-shadow: var(--shadow-focus);
  }

  .textarea-wrapper[data-error='true'] textarea {
    border-color: var(--color-error);
    animation: shake 0.32s var(--ease-standard);
  }

  .textarea-wrapper[data-error='true'] textarea:focus {
    box-shadow: var(--shadow-focus-error);
  }

  textarea:disabled {
    cursor: not-allowed;
    opacity: 0.6;
  }

  textarea::placeholder {
    color: var(--color-ink-faint);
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

  @media (prefers-reduced-motion: reduce) {
    textarea,
    .textarea-wrapper[data-error='true'] textarea {
      animation: none;
      transition: none;
    }
  }
</style>
