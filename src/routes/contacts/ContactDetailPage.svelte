<script lang="ts">
  /**
   * ContactDetailPage — 3-pane detail view (Intercom style).
   * Left: identity + activity timeline
   * Right: details sidebar (attributes, related deals)
   *
   * Source: research/twenty-01-contacts.md, research/09-crm-ux-patterns.md
   */
  import Link from '$lib/components/layout/Link.svelte';
  import { navigate } from '$lib/router.svelte';
  import { Avatar } from '$lib/components/ui/avatar';
  import { Badge } from '$lib/components/ui/badge';
  import { Button } from '$lib/components/ui/button';
  import { Separator } from '$lib/components/ui/separator';
  import { ScrollArea } from '$lib/components/ui/scroll-area';
  import {
    getContact,
    getCompany,
    deals,
    formatRelativeTime,
  } from '$lib/stores/mock-data.svelte';

  interface Props {
    id: string;
  }

  let { id }: Props = $props();

  const contact = $derived(getContact(id));
  const company = $derived(
    contact?.companyId ? getCompany(contact.companyId) : undefined,
  );
  const contactDeals = $derived(deals.filter((d) => d.primaryContactId === id));
</script>

<svelte:head>
  <title
    >{contact
      ? `${contact.fullName} · Kinetic-CRM`
      : 'Contact · Kinetic-CRM'}</title
  >
</svelte:head>

{#if !contact}
  <div class="not-found">
    <h1>Contact not found</h1>
    <p class="muted">This contact may have been deleted.</p>
    <Button variant="outline" onclick={() => navigate('/contacts')}
      >Back to contacts</Button
    >
  </div>
{:else}
  <div class="detail-page">
    <!-- Header -->
    <header class="detail-header">
      <button
        class="back-btn"
        onclick={() => navigate('/contacts')}
        aria-label="Back to contacts"
      >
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
          <path d="M19 12H5M12 19l-7-7 7-7" />
        </svg>
      </button>
      <Avatar name={contact.fullName} size="md" />
      <div class="identity">
        <h1 class="name">{contact.fullName}</h1>
        <p class="meta">
          {#if contact.title}{contact.title}{/if}
          {#if company}<span class="dot">·</span>{company.name}{/if}
        </p>
      </div>
      <div class="header-actions">
        <Button variant="ghost" size="sm">⋯</Button>
        <Button variant="outline" size="sm">Edit</Button>
      </div>
    </header>

    <div class="detail-body">
      <!-- Left: activity timeline -->
      <main class="timeline-col">
        <div class="composer">
          <div class="composer-tabs">
            <button class="tab is-active">Note</button>
            <button class="tab">Email</button>
            <button class="tab">Call</button>
            <button class="tab">Meeting</button>
            <button class="tab">Task</button>
          </div>
          <textarea
            class="composer-input"
            placeholder="Write a note…  Use @ to mention"
          ></textarea>
          <div class="composer-actions">
            <Button variant="ghost" size="sm">📎</Button>
            <Button variant="default" size="sm">Save note</Button>
          </div>
        </div>

        <div class="timeline">
          <p class="timeline-label">Activity</p>

          {#each [{ type: 'email', title: 'Email sent', desc: 'Re: Q4 platform proposal — following up on pricing.', time: contact.lastActivityAt ?? Date.now(), color: 'info' }, { type: 'call', title: 'Call logged', desc: 'Discovery call — 24 min. Discussed use cases and timeline.', time: (contact.lastActivityAt ?? Date.now()) - 86400000 * 2, color: 'primary' }, { type: 'note', title: 'Note added', desc: 'Interested in enterprise tier. Needs SSO + audit logs.', time: (contact.lastActivityAt ?? Date.now()) - 86400000 * 7, color: 'warning' }] as activity, i (i)}
            <div class="timeline-item">
              <div
                class="timeline-dot"
                style="background: hsl(var(--{activity.color}))"
                aria-hidden="true"
              >
                {#if activity.type === 'email'}
                  <svg
                    viewBox="0 0 24 24"
                    width="10"
                    height="10"
                    fill="none"
                    stroke="white"
                    stroke-width="2.5"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    ><rect x="2" y="4" width="20" height="16" rx="2" /><path
                      d="m22 7-10 5L2 7"
                    /></svg
                  >
                {:else if activity.type === 'call'}
                  <svg
                    viewBox="0 0 24 24"
                    width="10"
                    height="10"
                    fill="none"
                    stroke="white"
                    stroke-width="2.5"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    ><path
                      d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"
                    /></svg
                  >
                {:else}
                  <svg
                    viewBox="0 0 24 24"
                    width="10"
                    height="10"
                    fill="none"
                    stroke="white"
                    stroke-width="2.5"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    ><path
                      d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"
                    /><path d="M14 2v6h6" /></svg
                  >
                {/if}
              </div>
              <div class="timeline-content">
                <div class="timeline-top">
                  <span class="timeline-title">{activity.title}</span>
                  <span class="timeline-time"
                    >{formatRelativeTime(activity.time)}</span
                  >
                </div>
                <p class="timeline-desc">{activity.desc}</p>
              </div>
            </div>
          {/each}
        </div>
      </main>

      <Separator orientation="vertical" />

      <!-- Right: details sidebar -->
      <aside class="details-col">
        <ScrollArea class="details-scroll">
          <div class="details-section">
            <p class="section-label">Contact details</p>
            <dl class="fields">
              <div class="field">
                <dt>Email</dt>
                <dd>
                  {#if contact.email}<a
                      href={`mailto:${contact.email}`}
                      class="field-link">{contact.email}</a
                    >{:else}—{/if}
                </dd>
              </div>
              <div class="field">
                <dt>Phone</dt>
                <dd>{contact.phone ?? '—'}</dd>
              </div>
              <div class="field">
                <dt>Title</dt>
                <dd>{contact.title ?? '—'}</dd>
              </div>
              <div class="field">
                <dt>Company</dt>
                <dd>
                  {#if company}<Link
                      href={`/companies/${company._id}`}
                      class="field-link">{company.name}</Link
                    >{:else}—{/if}
                </dd>
              </div>
              <div class="field">
                <dt>Owner</dt>
                <dd>Artem Azmiev</dd>
              </div>
              <div class="field">
                <dt>Created</dt>
                <dd>{formatRelativeTime(contact.createdAt)}</dd>
              </div>
            </dl>
          </div>

          {#if contactDeals.length > 0}
            <Separator />
            <div class="details-section">
              <p class="section-label">Deals ({contactDeals.length})</p>
              <div class="deals-list">
                {#each contactDeals as deal (deal._id)}
                  <Link href={`/deals/${deal._id}`} class="deal-row">
                    <span class="deal-name">{deal.name}</span>
                    <span class="deal-amount"
                      >${(deal.amount / 100).toLocaleString()}</span
                    >
                  </Link>
                {/each}
              </div>
            </div>
          {/if}

          <Separator />
          <div class="details-section">
            <p class="section-label">Tags</p>
            <div class="tags">
              <Badge variant="secondary">enterprise</Badge>
              <Badge variant="secondary">decision-maker</Badge>
              <button class="add-tag">+ Add</button>
            </div>
          </div>
        </ScrollArea>
      </aside>
    </div>
  </div>
{/if}

<style>
  .detail-page {
    display: flex;
    flex-direction: column;
    height: 100%;
    overflow: hidden;
  }

  .detail-header {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 12px 20px;
    border-bottom: 1px solid hsl(var(--border));
    flex-shrink: 0;
  }

  .back-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 28px;
    height: 28px;
    border-radius: 6px;
    color: hsl(var(--muted-foreground));
    transition:
      background-color 90ms,
      color 90ms;
  }

  .back-btn:hover {
    background: hsl(var(--secondary));
    color: hsl(var(--foreground));
  }

  .identity {
    flex: 1;
    min-width: 0;
  }

  .name {
    font-size: 16px;
    font-weight: 600;
    color: hsl(var(--foreground));
    margin: 0;
    line-height: 1.2;
  }

  .meta {
    font-size: 13px;
    color: hsl(var(--muted-foreground));
    margin: 0;
    display: flex;
    align-items: center;
    gap: 4px;
  }

  .dot {
    opacity: 0.5;
  }

  .header-actions {
    display: flex;
    gap: 4px;
  }

  .detail-body {
    flex: 1;
    display: flex;
    min-height: 0;
  }

  .timeline-col {
    flex: 1;
    display: flex;
    flex-direction: column;
    min-width: 0;
    overflow: hidden;
  }

  .composer {
    padding: 12px 20px;
    border-bottom: 1px solid hsl(var(--border));
    flex-shrink: 0;
  }

  .composer-tabs {
    display: flex;
    gap: 2px;
    margin-bottom: 8px;
  }

  .tab {
    padding: 4px 10px;
    font-size: 12px;
    font-weight: 500;
    color: hsl(var(--muted-foreground));
    border-radius: 6px;
    transition:
      background-color 90ms,
      color 90ms;
  }

  .tab:hover {
    background: hsl(var(--secondary));
    color: hsl(var(--foreground));
  }

  .tab.is-active {
    background: hsl(var(--accent));
    color: hsl(var(--accent-foreground));
  }

  .composer-input {
    width: 100%;
    min-height: 60px;
    padding: 8px 10px;
    border: 1px solid hsl(var(--border));
    border-radius: 6px;
    background: hsl(var(--background));
    color: hsl(var(--foreground));
    font-size: 13px;
    font-family: inherit;
    resize: none;
    outline: none;
    transition: border-color 90ms;
  }

  .composer-input:focus {
    border-color: hsl(var(--ring));
  }

  .composer-actions {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-top: 6px;
  }

  .timeline {
    flex: 1;
    overflow-y: auto;
    padding: 16px 20px;
  }

  .timeline-label {
    font-size: 10px;
    font-weight: 600;
    color: hsl(var(--muted-foreground));
    text-transform: uppercase;
    letter-spacing: 0.06em;
    margin: 0 0 12px;
  }

  .timeline-item {
    display: flex;
    gap: 10px;
    padding-bottom: 16px;
  }

  .timeline-dot {
    flex-shrink: 0;
    width: 24px;
    height: 24px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .timeline-content {
    flex: 1;
    min-width: 0;
  }

  .timeline-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    margin-bottom: 2px;
  }

  .timeline-title {
    font-size: 13px;
    font-weight: 600;
    color: hsl(var(--foreground));
  }

  .timeline-time {
    font-size: 11px;
    color: hsl(var(--muted-foreground));
    flex-shrink: 0;
  }

  .timeline-desc {
    font-size: 13px;
    color: hsl(var(--muted-foreground));
    margin: 0;
    line-height: 1.4;
  }

  .details-col {
    width: 300px;
    flex-shrink: 0;
    overflow: hidden;
  }

  .details-scroll {
    height: 100%;
  }

  .details-section {
    padding: 16px 20px;
  }

  .section-label {
    font-size: 10px;
    font-weight: 600;
    color: hsl(var(--muted-foreground));
    text-transform: uppercase;
    letter-spacing: 0.06em;
    margin: 0 0 10px;
  }

  .fields {
    display: flex;
    flex-direction: column;
    gap: 10px;
    margin: 0;
  }

  .field {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .field dt {
    font-size: 11px;
    font-weight: 500;
    color: hsl(var(--muted-foreground));
  }

  .field dd {
    font-size: 13px;
    color: hsl(var(--foreground));
    margin: 0;
    word-break: break-word;
  }

  :global(.field-link) {
    color: hsl(var(--primary));
    text-decoration: none;
  }

  :global(.field-link:hover) {
    text-decoration: underline;
  }

  .deals-list {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  :global(.deal-row) {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 6px 8px;
    border-radius: 6px;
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
    color: hsl(var(--foreground));
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .deal-amount {
    font-size: 13px;
    font-weight: 600;
    color: hsl(var(--primary));
    flex-shrink: 0;
  }

  .tags {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
    align-items: center;
  }

  .add-tag {
    font-size: 11px;
    color: hsl(var(--muted-foreground));
    padding: 2px 6px;
    border-radius: 9999px;
    border: 1px dashed hsl(var(--border));
    transition:
      color 90ms,
      border-color 90ms;
  }

  .add-tag:hover {
    color: hsl(var(--foreground));
    border-color: hsl(var(--foreground));
  }

  .not-found {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    height: 100%;
    gap: 8px;
    padding: 48px;
  }

  .not-found h1 {
    font-size: 18px;
    margin: 0;
  }

  .muted {
    color: hsl(var(--muted-foreground));
    font-size: 13px;
    margin: 0;
  }
</style>
