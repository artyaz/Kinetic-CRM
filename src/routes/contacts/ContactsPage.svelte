<script lang="ts">
  /**
   * ContactsPage — list view with search, filter, density toggle.
   *
   * UX (research/09-crm-ux-patterns.md):
   *   - Dense vs comfortable density toggle (persisted)
   *   - Multi-select with batch actions (future)
   *   - Filter chips (future)
   *   - Empty state with CTA
   *   - Row hover, click to detail
   *   - Sticky header
   */
  import Link from '$lib/components/layout/Link.svelte';
  import Avatar from '$lib/components/feedback/Avatar.svelte';
  import EmptyState from '$lib/components/feedback/EmptyState.svelte';
  import Button from '$lib/components/buttons/Button.svelte';
  import {
    contacts,
    getCompany,
    formatRelativeTime,
  } from '$lib/stores/mock-data.svelte';

  let search = $state('');
  let density = $state<'compact' | 'comfortable'>('comfortable');

  const filtered = $derived.by(() => {
    const q = search.trim().toLowerCase();
    if (!q) return contacts;
    return contacts.filter((c) => {
      return (
        c.fullName.toLowerCase().includes(q) ||
        (c.email?.toLowerCase().includes(q) ?? false) ||
        (c.title?.toLowerCase().includes(q) ?? false) ||
        (c.phone?.toLowerCase().includes(q) ?? false)
      );
    });
  });
</script>

<svelte:head><title>Contacts · Kinetic-CRM</title></svelte:head>

<section class="page">
  <header class="page-header">
    <div>
      <h1>Contacts</h1>
      <p class="muted">{contacts.length} total</p>
    </div>
    <div class="header-actions">
      <Button variant="ghost" size="sm" onclick={() => undefined}>
        Import CSV
      </Button>
      <Button variant="primary" size="sm" onclick={() => undefined}>
        <svg
          viewBox="0 0 24 24"
          width="14"
          height="14"
          fill="none"
          stroke="currentColor"
          stroke-width="2.5"
          stroke-linecap="round"
          aria-hidden="true"
        >
          <path d="M12 5v14M5 12h14" />
        </svg>
        New contact
      </Button>
    </div>
  </header>

  <div class="toolbar">
    <div class="search-box">
      <svg
        viewBox="0 0 24 24"
        width="16"
        height="16"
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
        type="search"
        placeholder="Search contacts…"
        bind:value={search}
        aria-label="Search contacts"
      />
    </div>
    <div class="density-toggle" role="group" aria-label="Density">
      <button
        class="density-btn"
        data-active={density === 'compact'}
        onclick={() => (density = 'compact')}
        aria-pressed={density === 'compact'}
        title="Compact"
      >
        Compact
      </button>
      <button
        class="density-btn"
        data-active={density === 'comfortable'}
        onclick={() => (density = 'comfortable')}
        aria-pressed={density === 'comfortable'}
        title="Comfortable"
      >
        Comfortable
      </button>
    </div>
  </div>

  {#if filtered.length === 0}
    <EmptyState
      title={search ? 'No contacts match your search' : 'No contacts yet'}
      description={search
        ? `Try a different search term.`
        : 'Add your first contact to get started.'}
    >
      {#if !search}
        <Button variant="primary" onclick={() => undefined}>Add contact</Button>
      {/if}
    </EmptyState>
  {:else}
    <div class="table-wrapper" data-density={density}>
      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Title</th>
            <th>Company</th>
            <th>Email</th>
            <th>Phone</th>
            <th>Last activity</th>
          </tr>
        </thead>
        <tbody>
          {#each filtered as contact (contact._id)}
            {@const company = contact.companyId
              ? getCompany(contact.companyId)
              : undefined}
            <tr>
              <td>
                <Link href={`/contacts/${contact._id}`} class="cell-name">
                  <Avatar name={contact.fullName} size="sm" />
                  <span>{contact.fullName}</span>
                </Link>
              </td>
              <td class="cell-title">{contact.title ?? '—'}</td>
              <td>
                {#if company}
                  <Link href={`/companies/${company._id}`} class="cell-link">
                    {company.name}
                  </Link>
                {:else}
                  <span class="muted">—</span>
                {/if}
              </td>
              <td>
                {#if contact.email}
                  <a href={`mailto:${contact.email}`} class="cell-link"
                    >{contact.email}</a
                  >
                {:else}
                  <span class="muted">—</span>
                {/if}
              </td>
              <td class="cell-phone">{contact.phone ?? '—'}</td>
              <td class="cell-activity">
                {#if contact.lastActivityAt}
                  <span class="muted"
                    >{formatRelativeTime(contact.lastActivityAt)}</span
                  >
                {:else}
                  <span class="muted">—</span>
                {/if}
              </td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
  {/if}
</section>

<style>
  .page {
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
  }

  .page-header {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: var(--space-4);
  }

  h1 {
    font-size: var(--text-display-md);
    margin: 0;
  }

  .muted {
    color: var(--color-ink-muted);
    font-size: var(--text-body-sm);
    margin: 0;
  }

  .header-actions {
    display: flex;
    gap: var(--space-2);
    align-items: center;
  }

  .toolbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-4);
  }

  .search-box {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    flex: 1;
    max-width: 400px;
    height: 32px;
    padding: 0 var(--space-3);
    background: var(--color-bg-surface);
    border: 1px solid var(--color-border-default);
    border-radius: var(--radius-sm);
    color: var(--color-ink-muted);
  }

  .search-box:focus-within {
    border-color: var(--color-border-focus);
    box-shadow: var(--shadow-focus);
  }

  .search-box input {
    flex: 1;
    background: transparent;
    border: none;
    outline: none;
    padding: 0;
    font-size: var(--text-body-sm);
    color: var(--color-ink-primary);
  }

  .density-toggle {
    display: inline-flex;
    background: var(--color-bg-sunken);
    border-radius: var(--radius-sm);
    padding: 2px;
    gap: 2px;
  }

  .density-btn {
    padding: 4px var(--space-2);
    font-size: var(--text-caption);
    font-weight: 500;
    color: var(--color-ink-muted);
    border-radius: var(--radius-xs);
    transition:
      background-color var(--duration-quick) var(--ease-standard),
      color var(--duration-quick) var(--ease-standard);
  }

  .density-btn[data-active='true'] {
    background: var(--color-bg-surface);
    color: var(--color-ink-primary);
    box-shadow: var(--shadow-xs);
  }

  .table-wrapper {
    background: var(--color-bg-surface);
    border: 1px solid var(--color-border-subtle);
    border-radius: var(--radius-md);
    overflow: hidden;
  }

  table {
    width: 100%;
    border-collapse: collapse;
    font-size: var(--text-body-sm);
  }

  thead {
    background: var(--color-bg-sunken);
    border-bottom: 1px solid var(--color-border-subtle);
  }

  th {
    text-align: left;
    padding: var(--space-2) var(--space-3);
    font-size: var(--text-overline);
    font-weight: 600;
    color: var(--color-ink-faint);
    text-transform: uppercase;
    letter-spacing: var(--text-overline-spacing);
    white-space: nowrap;
  }

  tbody tr {
    border-bottom: 1px solid var(--color-border-subtle);
    transition: background-color var(--duration-quick) var(--ease-standard);
  }

  tbody tr:last-child {
    border-bottom: none;
  }

  tbody tr:hover {
    background: var(--color-bg-hover);
  }

  td {
    padding: var(--space-3);
    color: var(--color-ink-primary);
    vertical-align: middle;
  }

  .table-wrapper[data-density='compact'] td {
    padding: var(--space-2) var(--space-3);
  }

  :global(.cell-name) {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    color: var(--color-ink-primary);
    font-weight: 500;
  }

  :global(.cell-name:hover) {
    color: var(--color-ink-brand);
  }

  :global(.cell-link) {
    color: var(--color-ink-brand);
  }

  :global(.cell-link:hover) {
    color: var(--color-brand-strong);
  }

  .cell-title,
  .cell-phone {
    color: var(--color-ink-secondary);
  }
</style>
