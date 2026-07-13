<script lang="ts">
  /**
   * CompaniesPage — table list view. Lucide icons, slim design.
   */
  import Link from '$lib/components/layout/Link.svelte';

  import { Button } from '$lib/components/ui/button';
  import { Input } from '$lib/components/ui/input';
  import { ScrollArea } from '$lib/components/ui/scroll-area';
  import { Separator } from '$lib/components/ui/separator';
  import { Search, Plus, Building2 } from '@lucide/svelte';
  import {
    companies,
    contacts,
    deals,
    formatRelativeTime,
  } from '$lib/stores/data';

  let search = $state('');

  const filtered = $derived.by(() => {
    const q = search.trim().toLowerCase();
    if (!q) return companies;
    return companies.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        (c.industry?.toLowerCase().includes(q) ?? false),
    );
  });

  function contactCount(companyId: string): number {
    return contacts.filter((c) => c.companyId === companyId).length;
  }
  function dealCount(companyId: string): number {
    return deals.filter((d) => d.companyId === companyId).length;
  }
</script>

<div class="page">
  <header class="header">
    <div class="header-left">
      <h1 class="title">Companies</h1>
      <span class="count">{companies.length}</span>
    </div>
    <div class="actions">
      <Button variant="outline" size="sm">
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
        placeholder="Search companies…"
        value={search}
        oninput={(e) => (search = (e.target as HTMLInputElement).value)}
        class="search-input"
      />
    </div>
  </div>

  <Separator />

  <ScrollArea class="list-area">
    <div class="list">
      <div class="list-header">
        <div class="col-name">Company</div>
        <div class="col-industry">Industry</div>
        <div class="col-size">Size</div>
        <div class="col-contacts">Contacts</div>
        <div class="col-deals">Deals</div>
        <div class="col-updated">Updated</div>
      </div>
      {#each filtered as company (company._id)}
        <Link
          href={`/companies/${company._id}`}
          class="row"
          activeClassName="is-selected"
        >
          <div class="col-name cell">
            <div class="company-icon">
              <Building2 size={14} strokeWidth={1.75} />
            </div>
            <span class="name-text">{company.name}</span>
          </div>
          <div class="col-industry cell muted">{company.industry ?? '—'}</div>
          <div class="col-size cell muted">{company.size ?? '—'}</div>
          <div class="col-contacts cell">{contactCount(company._id)}</div>
          <div class="col-deals cell">{dealCount(company._id)}</div>
          <div class="col-updated cell muted">
            {formatRelativeTime(company.updatedAt)}
          </div>
        </Link>
      {/each}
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
    grid-template-columns: 2fr 1fr 0.8fr 0.6fr 0.6fr 0.8fr;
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
    grid-template-columns: 2fr 1fr 0.8fr 0.6fr 0.6fr 0.8fr;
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
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .col-name.cell {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .company-icon {
    width: 24px;
    height: 24px;
    border-radius: 4px;
    background: hsl(var(--muted));
    display: flex;
    align-items: center;
    justify-content: center;
    color: hsl(var(--muted-foreground));
    flex-shrink: 0;
  }
  .name-text {
    font-weight: 500;
  }
  .muted {
    color: hsl(var(--muted-foreground));
  }
</style>
