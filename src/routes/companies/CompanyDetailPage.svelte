<script lang="ts">
  /**
   * CompanyDetailPage — tabbed detail with Overview, Contacts, Deals, Activity.
   */
  import Link from '$lib/components/layout/Link.svelte';
  import { navigate } from '$lib/router.svelte';

  import { Badge } from '$lib/components/ui/badge';
  import { Avatar } from '$lib/components/ui/avatar';
  import { Button } from '$lib/components/ui/button';
  import { ScrollArea } from '$lib/components/ui/scroll-area';

  import { ArrowLeft, MoreHorizontal, Building2 } from '@lucide/svelte';
  import {
    getCompany,
    getContactsForCompany,
    getDealsForCompany,
    formatCurrency,
  } from '$lib/stores/data';

  interface Props {
    id: string;
  }
  let { id }: Props = $props();

  const company = $derived(getCompany(id));
  const companyContacts = $derived(getContactsForCompany(id));
  const companyDeals = $derived(getDealsForCompany(id));
  let activeTab = $state<'overview' | 'contacts' | 'deals' | 'activity'>(
    'overview',
  );
</script>

<svelte:head
  ><title
    >{company
      ? `${company.name} · Kinetic-CRM`
      : 'Company · Kinetic-CRM'}</title
  ></svelte:head
>

{#if !company}
  <div class="not-found">
    <h1>Company not found</h1>
    <Button variant="outline" onclick={() => navigate('/companies')}
      >Back to companies</Button
    >
  </div>
{:else}
  <div class="detail">
    <header class="header">
      <div class="header-left">
        <button
          class="back-btn"
          onclick={() => navigate('/companies')}
          aria-label="Back"
        >
          <ArrowLeft size={15} strokeWidth={1.75} />
        </button>
        <div class="company-icon">
          <Building2 size={18} strokeWidth={1.75} />
        </div>
        <div class="identity">
          <h1 class="name">{company.name}</h1>
          <p class="meta">
            {company.industry ?? '—'} · {company.size ?? '—'} employees
          </p>
        </div>
      </div>
      <div class="actions">
        <Button variant="ghost" size="icon"
          ><MoreHorizontal size={15} strokeWidth={1.75} /></Button
        >
        <Button variant="outline" size="sm">Edit</Button>
      </div>
    </header>

    <div class="tabs-bar">
      {#each [['overview', 'Overview'], ['contacts', `Contacts (${companyContacts.length})`], ['deals', `Deals (${companyDeals.length})`], ['activity', 'Activity']] as [key, label]}
        <button
          class="tab"
          data-active={activeTab === key}
          onclick={() => (activeTab = key as typeof activeTab)}
        >
          {label}
        </button>
      {/each}
    </div>

    <ScrollArea class="content-area">
      <div class="content">
        {#if activeTab === 'overview'}
          <div class="fields-grid">
            <div class="field">
              <p class="field-label">Website</p>
              <p class="field-value">
                {#if company.website}<a
                    href={company.website}
                    target="_blank"
                    rel="noopener"
                    class="link">{company.website}</a
                  >{:else}—{/if}
              </p>
            </div>
            <div class="field">
              <p class="field-label">Domain</p>
              <p class="field-value">{company.domain ?? '—'}</p>
            </div>
            <div class="field">
              <p class="field-label">Industry</p>
              <p class="field-value">{company.industry ?? '—'}</p>
            </div>
            <div class="field">
              <p class="field-label">Company size</p>
              <p class="field-value">{company.size ?? '—'}</p>
            </div>
            <div class="field">
              <p class="field-label">Founded</p>
              <p class="field-value">{company.foundedYear ?? '—'}</p>
            </div>
            <div class="field">
              <p class="field-label">Location</p>
              <p class="field-value">
                {[company.city, company.state, company.country]
                  .filter(Boolean)
                  .join(', ') || '—'}
              </p>
            </div>
          </div>
        {:else if activeTab === 'contacts'}
          <div class="contacts-list">
            {#each companyContacts as contact (contact._id)}
              <Link href={`/contacts/${contact._id}`} class="contact-row">
                <Avatar name={contact.fullName} size="sm" />
                <div class="row-info">
                  <span class="row-name">{contact.fullName}</span>
                  <span class="row-title">{contact.title ?? '—'}</span>
                </div>
                <span class="row-email">{contact.email ?? '—'}</span>
              </Link>
            {/each}
            {#if companyContacts.length === 0}
              <p class="empty">No contacts at this company yet.</p>
            {/if}
          </div>
        {:else if activeTab === 'deals'}
          <div class="deals-list">
            {#each companyDeals as deal (deal._id)}
              <Link href={`/deals/${deal._id}`} class="deal-row">
                <span class="deal-name">{deal.name}</span>
                <Badge variant="secondary">{formatCurrency(deal.amount)}</Badge>
              </Link>
            {/each}
            {#if companyDeals.length === 0}
              <p class="empty">No deals for this company yet.</p>
            {/if}
          </div>
        {:else if activeTab === 'activity'}
          <p class="empty">Activity timeline coming soon.</p>
        {/if}
      </div>
    </ScrollArea>
  </div>
{/if}

<style>
  .detail {
    display: flex;
    flex-direction: column;
    height: 100%;
    overflow: hidden;
  }
  .header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 10px 16px;
    border-bottom: 1px solid hsl(var(--border));
  }
  .header-left {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .back-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 28px;
    height: 28px;
    border-radius: 5px;
    color: hsl(var(--muted-foreground));
    transition: background-color 90ms;
  }
  .back-btn:hover {
    background: hsl(var(--secondary));
    color: hsl(var(--foreground));
  }
  .company-icon {
    width: 32px;
    height: 32px;
    border-radius: 6px;
    background: hsl(var(--muted));
    display: flex;
    align-items: center;
    justify-content: center;
    color: hsl(var(--foreground));
  }
  .identity {
    flex: 1;
    min-width: 0;
  }
  .name {
    font-size: 15px;
    font-weight: 600;
    margin: 0;
  }
  .meta {
    font-size: 12px;
    color: hsl(var(--muted-foreground));
    margin: 0;
  }
  .actions {
    display: flex;
    gap: 4px;
  }
  .tabs-bar {
    display: flex;
    gap: 0;
    padding: 0 16px;
    border-bottom: 1px solid hsl(var(--border));
  }
  .tab {
    padding: 8px 12px;
    font-size: 12px;
    font-weight: 500;
    color: hsl(var(--muted-foreground));
    border-bottom: 2px solid transparent;
    transition: color 90ms;
  }
  .tab[data-active='true'] {
    color: hsl(var(--foreground));
    border-bottom-color: hsl(var(--primary));
  }
  .tab:hover:not([data-active='true']) {
    color: hsl(var(--foreground));
  }
  .content-area {
    flex: 1;
    min-height: 0;
  }
  .content {
    padding: 16px;
  }
  .fields-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 16px;
    max-width: 600px;
  }
  .field {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  .field-label {
    font-size: 11px;
    font-weight: 500;
    color: hsl(var(--muted-foreground));
    margin: 0;
  }
  .field-value {
    font-size: 13px;
    margin: 0;
  }
  :global(.link) {
    color: hsl(var(--primary));
    text-decoration: none;
  }
  :global(.link:hover) {
    text-decoration: underline;
  }
  .contacts-list {
    display: flex;
    flex-direction: column;
    gap: 2px;
    max-width: 700px;
  }
  :global(.contact-row) {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 7px 8px;
    border-radius: 5px;
    text-decoration: none;
    color: inherit;
    transition: background-color 90ms;
  }
  :global(.contact-row:hover) {
    background: hsl(var(--secondary));
  }
  .row-info {
    display: flex;
    flex-direction: column;
    flex: 1;
    min-width: 0;
  }
  .row-name {
    font-size: 13px;
    font-weight: 500;
  }
  .row-title {
    font-size: 11px;
    color: hsl(var(--muted-foreground));
  }
  .row-email {
    font-size: 12px;
    color: hsl(var(--muted-foreground));
  }
  .deals-list {
    display: flex;
    flex-direction: column;
    gap: 2px;
    max-width: 700px;
  }
  :global(.deal-row) {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 8px 10px;
    border-radius: 5px;
    text-decoration: none;
    color: inherit;
    transition: background-color 90ms;
  }
  :global(.deal-row:hover) {
    background: hsl(var(--secondary));
  }
  .deal-name {
    font-size: 13px;
    font-weight: 500;
  }
  .empty {
    font-size: 13px;
    color: hsl(var(--muted-foreground));
    padding: 24px 0;
    text-align: center;
  }
  .not-found {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    height: 100%;
    gap: 12px;
  }
  .not-found h1 {
    font-size: 15px;
    margin: 0;
  }
</style>
