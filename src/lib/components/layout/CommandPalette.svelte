<script lang="ts">
  /**
   * CommandPalette — Cmd+K fuzzy search across navigation and records.
   *
   * UX (research/03-linear-style-ux.md, research/09-crm-ux-patterns.md):
   *   - Fuzzy subsequence search (not full Fuzzy.js — keeps bundle tiny)
   *   - Recents on empty query
   *   - Prefix scope filters: ">" for actions, "/" for navigation
   *   - Navigation vs Action grouping
   *   - Full keyboard navigation (↑↓ Enter Esc)
   *   - WAI-ARIA combobox pattern
   *
   * Animation: backdrop fade 150ms, modal scale 0.96→1 + fade 180ms
   */
  import { fade, fly } from 'svelte/transition';
  import { navigate } from '$lib/router.svelte';

  interface Props {
    open: boolean;
    onclose: () => void;
  }

  let { open = $bindable(false), onclose }: Props = $props();

  interface Command {
    id: string;
    label: string;
    hint?: string;
    group: 'navigation' | 'action';
    icon?: string;
    action: () => void;
  }

  let query = $state('');
  let selectedIdx = $state(0);
  let inputEl: HTMLInputElement | null = $state(null);
  let listEl: HTMLDivElement | null = $state(null);

  const commands: Command[] = [
    {
      id: 'nav-dashboard',
      label: 'Dashboard',
      group: 'navigation',
      action: () => navigate('/'),
    },
    {
      id: 'nav-contacts',
      label: 'Contacts',
      group: 'navigation',
      action: () => navigate('/contacts'),
    },
    {
      id: 'nav-companies',
      label: 'Companies',
      group: 'navigation',
      action: () => navigate('/companies'),
    },
    {
      id: 'nav-deals',
      label: 'Deals',
      group: 'navigation',
      action: () => navigate('/deals'),
    },
    {
      id: 'nav-tasks',
      label: 'Tasks',
      group: 'navigation',
      action: () => navigate('/tasks'),
    },
    {
      id: 'nav-activities',
      label: 'Activities',
      group: 'navigation',
      action: () => navigate('/activities'),
    },
    {
      id: 'nav-reports',
      label: 'Reports',
      group: 'navigation',
      action: () => navigate('/reports'),
    },
    {
      id: 'nav-settings',
      label: 'Settings',
      group: 'navigation',
      action: () => navigate('/settings'),
    },
    {
      id: 'act-new-contact',
      label: 'Create new contact',
      hint: 'N',
      group: 'action',
      action: () => navigate('/contacts?new=true'),
    },
    {
      id: 'act-new-deal',
      label: 'Create new deal',
      hint: 'D',
      group: 'action',
      action: () => navigate('/deals?new=true'),
    },
    {
      id: 'act-new-task',
      label: 'Create new task',
      hint: 'T',
      group: 'action',
      action: () => navigate('/tasks?new=true'),
    },
    {
      id: 'act-toggle-theme',
      label: 'Toggle theme',
      hint: '⇧T',
      group: 'action',
      action: () => toggleTheme(),
    },
  ];

  function toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    try {
      localStorage.setItem('kinetic_theme', next);
    } catch {
      /* ignore */
    }
  }

  // Fuzzy subsequence match — tiny, no deps
  function fuzzyMatch(query: string, text: string): boolean {
    if (!query) return true;
    const q = query.toLowerCase();
    const t = text.toLowerCase();
    let qi = 0;
    for (let ti = 0; ti < t.length && qi < q.length; ti++) {
      if (t[ti] === q[qi]) qi++;
    }
    return qi === q.length;
  }

  const filtered = $derived.by(() => {
    const q = query.trim();
    if (!q) return commands;
    // Support "/" prefix for nav-only, ">" for actions-only
    let scope = '';
    let search = q;
    if (q.startsWith('/')) {
      scope = 'navigation';
      search = q.slice(1).trim();
    } else if (q.startsWith('>')) {
      scope = 'action';
      search = q.slice(1).trim();
    }
    return commands.filter((c) => {
      if (scope && c.group !== scope) return false;
      return fuzzyMatch(search, c.label);
    });
  });

  const grouped = $derived.by(() => {
    const nav = filtered.filter((c) => c.group === 'navigation');
    const act = filtered.filter((c) => c.group === 'action');
    return { nav, act };
  });

  // Reset selection when query changes
  $effect(() => {
    void query;
    selectedIdx = 0;
  });

  // Focus input on open + body scroll lock + cleanup on unmount
  $effect(() => {
    if (!open) return;
    query = '';
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    queueMicrotask(() => inputEl?.focus());
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  });

  function handleKeydown(e: KeyboardEvent) {
    if (e.key === 'Escape') {
      e.preventDefault();
      open = false;
      onclose();
      return;
    }
    // Focus trap — Tab cycles between the search input and the list.
    // Without this, Tab moves focus to elements behind the overlay.
    if (e.key === 'Tab') {
      e.preventDefault();
      if (e.shiftKey) {
        // Shift+Tab from input → last list item; from a list item → input
        if (document.activeElement === inputEl && filtered.length > 0) {
          const lastIdx = filtered.length - 1;
          selectedIdx = lastIdx;
          const el = listEl?.querySelector<HTMLElement>(
            `[data-idx="${lastIdx}"]`,
          );
          el?.focus();
        } else {
          inputEl?.focus();
        }
      } else {
        // Tab from input → first list item; from a list item → next or input
        if (document.activeElement === inputEl && filtered.length > 0) {
          selectedIdx = 0;
          const el = listEl?.querySelector<HTMLElement>(`[data-idx="0"]`);
          el?.focus();
        } else if (document.activeElement !== inputEl) {
          // From a list item, Tab goes back to input (single-cycle trap)
          inputEl?.focus();
        }
      }
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      selectedIdx = Math.min(selectedIdx + 1, filtered.length - 1);
      scrollSelectedIntoView();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      selectedIdx = Math.max(selectedIdx - 1, 0);
      scrollSelectedIntoView();
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const cmd = filtered[selectedIdx];
      if (cmd) {
        cmd.action();
        open = false;
        onclose();
      }
    }
  }

  function scrollSelectedIntoView() {
    queueMicrotask(() => {
      const el = listEl?.querySelector<HTMLElement>(
        `[data-idx="${selectedIdx}"]`,
      );
      el?.scrollIntoView({ block: 'nearest' });
    });
  }

  function getGlobalIdx(
    group: 'navigation' | 'action',
    localIdx: number,
  ): number {
    return filtered.findIndex(
      (c) =>
        c === (group === 'navigation' ? grouped.nav : grouped.act)[localIdx],
    );
  }
</script>

<svelte:window onkeydown={open ? handleKeydown : undefined} />

{#if open}
  <div
    class="cmdk-backdrop"
    transition:fade={{ duration: 150 }}
    onclick={() => {
      open = false;
      onclose();
    }}
    onkeydown={(e) => e.key === 'Escape' && (open = false)}
    role="presentation"
  >
    <div
      class="cmdk"
      transition:fly={{ y: -16, duration: 180 }}
      onclick={(e) => e.stopPropagation()}
      onkeydown={(e) => e.key === 'Escape' && (open = false)}
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
      tabindex="-1"
    >
      <div class="cmdk-input-row">
        <svg
          class="search-icon"
          viewBox="0 0 24 24"
          width="18"
          height="18"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.35-4.35" />
        </svg>
        <input
          bind:this={inputEl}
          bind:value={query}
          placeholder="Type a command or search…  (try / for nav, > for actions)"
          aria-label="Search commands"
          aria-controls="cmdk-list"
          aria-expanded="true"
          aria-activedescendant={filtered[selectedIdx]
            ? `cmdk-item-${filtered[selectedIdx]?.id}`
            : undefined}
        />
        <kbd class="kbd">ESC</kbd>
      </div>

      <div class="cmdk-list" id="cmdk-list" bind:this={listEl}>
        {#if grouped.nav.length > 0}
          <p class="cmdk-group-label">Navigation</p>
          {#each grouped.nav as cmd (cmd.id)}
            {@const globalIdx = getGlobalIdx(
              'navigation',
              grouped.nav.indexOf(cmd),
            )}
            <button
              id={`cmdk-item-${cmd.id}`}
              data-idx={globalIdx}
              class="cmdk-item"
              data-selected={selectedIdx === globalIdx}
              onclick={() => {
                cmd.action();
                open = false;
                onclose();
              }}
              onmouseenter={() => (selectedIdx = globalIdx)}
              role="option"
              aria-selected={selectedIdx === globalIdx}
            >
              <span class="cmdk-label">{cmd.label}</span>
            </button>
          {/each}
        {/if}

        {#if grouped.act.length > 0}
          <p class="cmdk-group-label">Actions</p>
          {#each grouped.act as cmd (cmd.id)}
            {@const globalIdx = getGlobalIdx(
              'action',
              grouped.act.indexOf(cmd),
            )}
            <button
              id={`cmdk-item-${cmd.id}`}
              data-idx={globalIdx}
              class="cmdk-item"
              data-selected={selectedIdx === globalIdx}
              onclick={() => {
                cmd.action();
                open = false;
                onclose();
              }}
              onmouseenter={() => (selectedIdx = globalIdx)}
              role="option"
              aria-selected={selectedIdx === globalIdx}
            >
              <span class="cmdk-label">{cmd.label}</span>
              {#if cmd.hint}<kbd class="cmdk-hint">{cmd.hint}</kbd>{/if}
            </button>
          {/each}
        {/if}

        {#if filtered.length === 0}
          <div class="cmdk-empty">
            <p>No commands found for "{query}"</p>
          </div>
        {/if}
      </div>

      <div class="cmdk-footer">
        <span><kbd class="kbd">↑↓</kbd> navigate</span>
        <span><kbd class="kbd">↵</kbd> select</span>
        <span><kbd class="kbd">ESC</kbd> close</span>
      </div>
    </div>
  </div>
{/if}

<style>
  .cmdk-backdrop {
    position: fixed;
    inset: 0;
    background: var(--color-bg-overlay);
    z-index: var(--z-command);
    display: flex;
    align-items: flex-start;
    justify-content: center;
    padding-top: 12vh;
    padding-left: var(--space-6);
    padding-right: var(--space-6);
  }

  .cmdk {
    width: 100%;
    max-width: 600px;
    background: var(--color-bg-surface);
    border-radius: var(--radius-lg);
    box-shadow: var(--shadow-xl);
    overflow: hidden;
    display: flex;
    flex-direction: column;
    max-height: 70vh;
    max-height: 70dvh;
  }

  .cmdk-input-row {
    display: flex;
    align-items: center;
    gap: var(--space-3);
    padding: var(--space-3) var(--space-4);
    border-bottom: 1px solid var(--color-border-subtle);
  }

  .search-icon {
    color: var(--color-ink-muted);
    flex-shrink: 0;
  }

  .cmdk-input-row input {
    flex: 1;
    background: transparent;
    border: none;
    outline: none;
    font-size: var(--text-body);
    color: var(--color-ink-primary);
    padding: 0;
  }

  .cmdk-input-row input::placeholder {
    color: var(--color-ink-faint);
  }

  .kbd {
    display: inline-flex;
    align-items: center;
    padding: 2px var(--space-1-5);
    background: var(--color-bg-sunken);
    border: 1px solid var(--color-border-default);
    border-radius: var(--radius-xs);
    font-family: var(--font-mono);
    font-size: var(--text-overline);
    color: var(--color-ink-muted);
  }

  .cmdk-list {
    overflow-y: auto;
    padding: var(--space-2);
    flex: 1;
  }

  .cmdk-group-label {
    font-size: var(--text-overline);
    font-weight: 600;
    color: var(--color-ink-faint);
    text-transform: uppercase;
    letter-spacing: var(--text-overline-spacing);
    padding: var(--space-2) var(--space-3) var(--space-1);
  }

  .cmdk-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    padding: var(--space-2) var(--space-3);
    border-radius: var(--radius-sm);
    color: var(--color-ink-secondary);
    font-size: var(--text-body-sm);
    text-align: left;
    cursor: pointer;
    transition:
      background-color var(--duration-quick) var(--ease-standard),
      color var(--duration-quick) var(--ease-standard);
  }

  .cmdk-item[data-selected='true'] {
    background: var(--color-bg-selected);
    color: var(--color-ink-brand);
  }

  .cmdk-item:hover {
    background: var(--color-bg-hover);
  }

  .cmdk-hint {
    font-family: var(--font-mono);
    font-size: var(--text-caption);
    color: var(--color-ink-muted);
  }

  .cmdk-empty {
    padding: var(--space-8) var(--space-4);
    text-align: center;
    color: var(--color-ink-muted);
    font-size: var(--text-body-sm);
  }

  .cmdk-footer {
    display: flex;
    gap: var(--space-4);
    padding: var(--space-2) var(--space-4);
    border-top: 1px solid var(--color-border-subtle);
    font-size: var(--text-caption);
    color: var(--color-ink-muted);
  }

  .cmdk-footer span {
    display: flex;
    align-items: center;
    gap: var(--space-1);
  }
</style>
