<script lang="ts">
  /**
   * ContactsPage — slim list view. Lucide icons, hairline borders.
   */
  import Link from '$lib/components/layout/Link.svelte';
  import { Avatar } from '$lib/components/ui/avatar';
  import { Button } from '$lib/components/ui/button';
  import { Input } from '$lib/components/ui/input';
  import { ScrollArea } from '$lib/components/ui/scroll-area';
  import { Separator } from '$lib/components/ui/separator';
  import { Search, Plus, Upload, MoreHorizontal } from '@lucide/svelte';
  import {
    contacts,
    getCompany,
    formatRelativeTime,
  } from '$lib/stores/mock-data.svelte';

  let search = $state('');

  const filtered = $derived.by(() => {
    const q = search.trim().toLowerCase();
    if (!q) return contacts;
    return contacts.filter(
      (c) =>
        c.fullName.toLowerCase().includes(q) ||
        (c.email?.toLowerCase().includes(q) ?? false) ||
        (c.title?.toLowerCase().includes(q) ?? false),
    );
  });
</script>

<div class="page">
  <header class="header">
    <div class="header-left">
      <h1 class="title">Contacts</h1>
      <span class="count">{contacts.length}</span>
    </div>
    <div class="actions">
      <Button variant="outline" size="sm">
        <Upload size={13} strokeWidth={1.75} />
        Import
      </Button>
      <Button variant="default" size="sm">
        <Plus size={13} strokeWidth={2} />
        New
      </Button>
    </div>
  </header>

  <div class="toolbar">
    <div class="search-wrap">
      <Search size={13} strokeWidth={1.75} class="search-icon" />
      <Input
        type="search"
        placeholder="Search contacts…"
        value={search}
        oninput={(e) => (search = (e.target as HTMLInputElement).value)}
        class="search-input"
      />
    </div>
    <Button variant="ghost" size="sm" class="filter-btn">
      <MoreHorizontal size={14} strokeWidth={1.75} />
    </Button>
  </div>

  <Separator />

  <ScrollArea class="list-area">
    <div class="list">
      <div class="list-header">
        <div class="col-name">Name</div>
        <div class="col-title">Title</div>
        <div class="col-company">Company</div>
        <div class="col-email">Email</div>
        <div class="col-activity">Last activity</div>
      </div>
      {#each filtered as contact (contact._id)}
        {@const company = contact.companyId
          ? getCompany(contact.companyId)
          : undefined}
        <Link
          href={`/contacts/${contact._id}`}
          class="row"
          activeClassName="is-selected"
        >
          <div class="col-name cell">
            <Avatar name={contact.fullName} size="sm" />
            <span class="name-text">{contact.fullName}</span>
          </div>
          <div class="col-title cell muted">{contact.title ?? '—'}</div>
          <div class="col-company cell">{company?.name ?? '—'}</div>
          <div class="col-email cell">{contact.email ?? '—'}</div>
          <div class="col-activity cell muted">
            {contact.lastActivityAt
              ? formatRelativeTime(contact.lastActivityAt)
              : '—'}
          </div>
        </Link>
      {/each}
      {#if filtered.length === 0}
        <div class="empty">
          <p class="empty-title">{search ? 'No matches' : 'No contacts'}</p>
          <p class="empty-desc">
            {search ? 'Try a different search.' : 'Add your first contact.'}
          </p>
        </div>
      {/if}
    </div>
  </ScrollArea>
</div>

<style>
  .page {
    display: flex;
    flex-direction: column;
    height: 100%;
    overflow: hidden;
  }

  .header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 12px 16px 8px;
  }

  .header-left {
    display: flex;
    align-items: center;
    gap: 6px;
  }

  .title {
    font-size: 15px;
    font-weight: 600;
    margin: 0;
  }

  .count {
    font-size: 12px;
    color: hsl(var(--muted-foreground));
  }

  .actions {
    display: flex;
    gap: 4px;
  }

  .toolbar {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 0 16px 8px;
  }

  .search-wrap {
    position: relative;
    display: flex;
    align-items: center;
    flex: 1;
    max-width: 280px;
  }

  :global(.search-icon) {
    position: absolute;
    left: 8px;
    color: hsl(var(--muted-foreground));
    pointer-events: none;
    z-index: 1;
  }

  :global(.search-input) {
    padding-left: 28px;
    height: 28px;
    width: 100%;
  }

  .list-area {
    flex: 1;
    min-height: 0;
  }

  .list {
    padding: 0 8px 8px;
  }

  .list-header {
    display: grid;
    grid-template-columns: 1.5fr 1fr 1fr 1.5fr 0.8fr;
    gap: 8px;
    padding: 6px 8px;
    font-size: 11px;
    font-weight: 600;
    color: hsl(var(--muted-foreground));
    text-transform: uppercase;
    letter-spacing: 0.04em;
    border-bottom: 1px solid hsl(var(--border));
    margin-bottom: 2px;
  }

  :global(.row) {
    display: grid;
    grid-template-columns: 1.5fr 1fr 1fr 1.5fr 0.8fr;
    gap: 8px;
    padding: 7px 8px;
    border-radius: 5px;
    text-decoration: none;
    color: inherit;
    transition: background-color 90ms;
    cursor: pointer;
    align-items: center;
  }

  :global(.row:hover) {
    background: hsl(var(--secondary));
  }

  :global(.row.is-selected) {
    background: hsl(var(--accent));
  }

  .cell {
    font-size: 12px;
    color: hsl(var(--foreground));
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .col-name.cell {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .name-text {
    font-weight: 500;
  }

  .muted {
    color: hsl(var(--muted-foreground));
  }

  .empty {
    padding: 40px 20px;
    text-align: center;
  }

  .empty-title {
    font-size: 13px;
    font-weight: 600;
    margin: 0 0 2px;
  }

  .empty-desc {
    font-size: 12px;
    color: hsl(var(--muted-foreground));
    margin: 0;
  }
</style>
