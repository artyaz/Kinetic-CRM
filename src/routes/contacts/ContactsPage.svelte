<script lang="ts">
  /**
   * ContactsPage — list view using the island layout.
   * Left: filterable contact list (Card with rows)
   * This page renders IN the content panel of AppShell.
   *
   * Source: research/twenty-01-contacts.md, research/09-crm-ux-patterns.md
   */
  import Link from '$lib/components/layout/Link.svelte';
  import { Avatar } from '$lib/components/ui/avatar';
  import { Badge } from '$lib/components/ui/badge';
  import { Button } from '$lib/components/ui/button';
  import { Input } from '$lib/components/ui/input';
  import { ScrollArea } from '$lib/components/ui/scroll-area';
  import { Separator } from '$lib/components/ui/separator';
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

<div class="contacts-page">
  <!-- Header -->
  <header class="page-header">
    <div class="header-left">
      <h1 class="page-title">Contacts</h1>
      <Badge variant="secondary">{contacts.length}</Badge>
    </div>
    <div class="header-actions">
      <Button variant="outline" size="sm">
        <svg
          viewBox="0 0 24 24"
          width="14"
          height="14"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          aria-hidden="true"
        >
          <path
            d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"
          />
        </svg>
        Import
      </Button>
      <Button variant="default" size="sm">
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

  <!-- Toolbar: search + filters -->
  <div class="toolbar">
    <div class="search-box">
      <svg
        viewBox="0 0 24 24"
        width="14"
        height="14"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
        class="search-icon"
      >
        <circle cx="11" cy="11" r="8" />
        <path d="m21 21-4.35-4.35" />
      </svg>
      <Input
        type="search"
        placeholder="Search contacts…"
        value={search}
        oninput={(e) => (search = (e.target as HTMLInputElement).value)}
        aria-label="Search contacts"
        class="search-input"
      />
    </div>
    <div class="filter-pills">
      <Badge variant="outline" class="filter-pill">All</Badge>
      <Badge variant="outline" class="filter-pill">My contacts</Badge>
      <Badge variant="outline" class="filter-pill">Recent</Badge>
    </div>
  </div>

  <Separator />

  <!-- List -->
  <ScrollArea class="list-scroll">
    <div class="contact-list">
      {#each filtered as contact (contact._id)}
        {@const company = contact.companyId
          ? getCompany(contact.companyId)
          : undefined}
        <Link
          href={`/contacts/${contact._id}`}
          class="contact-row"
          activeClassName="is-selected"
        >
          <Avatar name={contact.fullName} size="sm" />
          <div class="row-main">
            <div class="row-top">
              <span class="row-name">{contact.fullName}</span>
              {#if contact.lastActivityAt}
                <span class="row-time"
                  >{formatRelativeTime(contact.lastActivityAt)}</span
                >
              {/if}
            </div>
            <div class="row-bottom">
              {#if contact.title}
                <span class="row-title">{contact.title}</span>
              {/if}
              {#if company}
                <span class="row-dot">·</span>
                <span class="row-company">{company.name}</span>
              {/if}
            </div>
          </div>
        </Link>
      {/each}

      {#if filtered.length === 0}
        <div class="empty-state">
          <p class="empty-title">{search ? 'No matches' : 'No contacts yet'}</p>
          <p class="empty-desc">
            {search
              ? 'Try a different search term.'
              : 'Add your first contact to get started.'}
          </p>
        </div>
      {/if}
    </div>
  </ScrollArea>
</div>

<style>
  .contacts-page {
    display: flex;
    flex-direction: column;
    height: 100%;
    overflow: hidden;
  }

  .page-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 16px 20px 12px;
    flex-shrink: 0;
  }

  .header-left {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .page-title {
    font-size: 18px;
    font-weight: 600;
    color: hsl(var(--foreground));
    margin: 0;
  }

  .header-actions {
    display: flex;
    gap: 6px;
  }

  .toolbar {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 0 20px 12px;
    flex-shrink: 0;
  }

  .search-box {
    position: relative;
    display: flex;
    align-items: center;
    flex: 1;
    max-width: 320px;
  }

  .search-icon {
    position: absolute;
    left: 10px;
    color: hsl(var(--muted-foreground));
    pointer-events: none;
    z-index: 1;
  }

  :global(.search-input) {
    padding-left: 32px;
    height: 30px;
  }

  .filter-pills {
    display: flex;
    gap: 4px;
  }

  :global(.filter-pill) {
    cursor: pointer;
    user-select: none;
  }

  .list-scroll {
    flex: 1;
    min-height: 0;
  }

  .contact-list {
    padding: 4px 8px 8px;
  }

  :global(.contact-row) {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 8px 10px;
    border-radius: 8px;
    text-decoration: none;
    color: inherit;
    transition: background-color 90ms cubic-bezier(0.2, 0, 0, 1);
    cursor: pointer;
  }

  :global(.contact-row:hover) {
    background: hsl(var(--secondary));
  }

  :global(.contact-row.is-selected) {
    background: hsl(var(--accent));
  }

  .row-main {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 1px;
  }

  .row-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }

  .row-name {
    font-size: 13px;
    font-weight: 600;
    color: hsl(var(--foreground));
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .row-time {
    font-size: 11px;
    color: hsl(var(--muted-foreground));
    flex-shrink: 0;
  }

  .row-bottom {
    display: flex;
    align-items: center;
    gap: 4px;
    font-size: 12px;
    color: hsl(var(--muted-foreground));
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .row-title {
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .row-dot {
    opacity: 0.5;
  }

  .row-company {
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .empty-state {
    padding: 48px 20px;
    text-align: center;
  }

  .empty-title {
    font-size: 14px;
    font-weight: 600;
    color: hsl(var(--foreground));
    margin: 0 0 4px;
  }

  .empty-desc {
    font-size: 13px;
    color: hsl(var(--muted-foreground));
    margin: 0;
  }
</style>
