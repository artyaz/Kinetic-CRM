<script lang="ts">
  /**
   * ContactDetailPage — three-pane layout: sub-nav + main + key-fields sidebar.
   *
   * UX (research/09-crm-ux-patterns.md):
   *   - Activity timeline (reverse-chronological)
   *   - Sidebar with key fields + quick edit
   *   - Tabs for related records (deals, tasks, files)
   *   - Back to list
   */
  import Link from '$lib/components/layout/Link.svelte';
  import { navigate } from '$lib/router.svelte';
  import Avatar from '$lib/components/feedback/Avatar.svelte';
  import Badge from '$lib/components/feedback/Badge.svelte';
  import Button from '$lib/components/buttons/Button.svelte';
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
    <Link href="/contacts">
      <Button variant="secondary">Back to contacts</Button>
    </Link>
  </div>
{:else}
  <section class="page">
    <header class="page-header">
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
        Contacts
      </button>

      <div class="header-actions">
        <Button variant="ghost" size="sm">Delete</Button>
        <Button variant="primary" size="sm">Edit</Button>
      </div>
    </header>

    <div class="layout">
      <!-- Main column -->
      <div class="main-col">
        <div class="identity">
          <Avatar name={contact.fullName} size="lg" />
          <div class="identity-info">
            <h1>{contact.fullName}</h1>
            {#if contact.title}
              <p class="muted">
                {contact.title}{#if company}
                  · {company.name}{/if}
              </p>
            {/if}
            <div class="badges">
              {#if contact.lastActivityAt}
                <Badge variant="success" dot>
                  Active {formatRelativeTime(contact.lastActivityAt)}
                </Badge>
              {:else}
                <Badge variant="default" dot>No recent activity</Badge>
              {/if}
            </div>
          </div>
        </div>

        <!-- Activity timeline (mock) -->
        <div class="card">
          <h2 class="card-title">Activity</h2>
          <ul class="timeline">
            <li class="timeline-item">
              <div class="timeline-dot email" aria-hidden="true">
                <svg
                  viewBox="0 0 24 24"
                  width="12"
                  height="12"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <rect x="2" y="4" width="20" height="16" rx="2" />
                  <path d="m22 7-10 5L2 7" />
                </svg>
              </div>
              <div class="timeline-content">
                <p class="timeline-title">Email sent</p>
                <p class="timeline-desc">
                  Re: Q4 platform proposal — following up on pricing.
                </p>
                <p class="timeline-time">
                  {formatRelativeTime(contact.lastActivityAt ?? Date.now())}
                </p>
              </div>
            </li>
            <li class="timeline-item">
              <div class="timeline-dot call" aria-hidden="true">
                <svg
                  viewBox="0 0 24 24"
                  width="12"
                  height="12"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <path
                    d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"
                  />
                </svg>
              </div>
              <div class="timeline-content">
                <p class="timeline-title">Call logged</p>
                <p class="timeline-desc">
                  Discovery call — 24 min. Discussed use cases and timeline.
                </p>
                <p class="timeline-time">3 days ago</p>
              </div>
            </li>
            <li class="timeline-item">
              <div class="timeline-dot note" aria-hidden="true">
                <svg
                  viewBox="0 0 24 24"
                  width="12"
                  height="12"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <path
                    d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"
                  />
                  <path d="M14 2v6h6M16 13H8M16 17H8M10 9H8" />
                </svg>
              </div>
              <div class="timeline-content">
                <p class="timeline-title">Note added</p>
                <p class="timeline-desc">
                  Interested in enterprise tier. Needs SSO + audit logs.
                </p>
                <p class="timeline-time">1 week ago</p>
              </div>
            </li>
          </ul>
        </div>

        <!-- Related deals -->
        {#if contactDeals.length > 0}
          <div class="card">
            <h2 class="card-title">Deals ({contactDeals.length})</h2>
            <ul class="deals-list">
              {#each contactDeals as deal (deal._id)}
                <li>
                  <Link href={`/deals/${deal._id}`} class="deal-row">
                    <span class="deal-name">{deal.name}</span>
                    <span class="deal-amount"
                      >${(deal.amount / 100).toLocaleString()}</span
                    >
                  </Link>
                </li>
              {/each}
            </ul>
          </div>
        {/if}
      </div>

      <!-- Sidebar: key fields -->
      <aside class="sidebar-col">
        <div class="card">
          <h2 class="card-title">Details</h2>
          <dl class="fields">
            <div class="field">
              <dt>Email</dt>
              <dd>
                {#if contact.email}<a
                    href={`mailto:${contact.email}`}
                    class="field-link">{contact.email}</a
                  >{:else}<span class="muted">—</span>{/if}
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
                  >{:else}<span class="muted">—</span>{/if}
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
      </aside>
    </div>
  </section>
{/if}

<style>
  .page {
    display: flex;
    flex-direction: column;
    gap: var(--space-5);
  }

  .page-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-4);
  }

  .back-btn {
    display: flex;
    align-items: center;
    gap: var(--space-1-5);
    color: var(--color-ink-muted);
    font-size: var(--text-body-sm);
    font-weight: 500;
    padding: var(--space-1) var(--space-2);
    margin-left: calc(-1 * var(--space-2));
    border-radius: var(--radius-sm);
    transition:
      color var(--duration-quick) var(--ease-standard),
      background-color var(--duration-quick) var(--ease-standard);
  }

  .back-btn:hover {
    color: var(--color-ink-primary);
    background: var(--color-bg-hover);
  }

  .header-actions {
    display: flex;
    gap: var(--space-2);
  }

  .layout {
    display: grid;
    grid-template-columns: 1fr 320px;
    gap: var(--space-5);
    align-items: start;
  }

  @media (max-width: 900px) {
    .layout {
      grid-template-columns: 1fr;
    }
  }

  .main-col {
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
  }

  .identity {
    display: flex;
    align-items: center;
    gap: var(--space-4);
    padding: var(--space-2) 0;
  }

  .identity-info h1 {
    font-size: var(--text-display-sm);
    margin: 0 0 var(--space-1);
  }

  .muted {
    color: var(--color-ink-muted);
    font-size: var(--text-body-sm);
    margin: 0;
  }

  .badges {
    display: flex;
    gap: var(--space-2);
    margin-top: var(--space-2);
  }

  .card {
    background: var(--color-bg-surface);
    border: 1px solid var(--color-border-subtle);
    border-radius: var(--radius-md);
    padding: var(--space-5);
  }

  .card-title {
    font-size: var(--text-title);
    font-weight: 600;
    margin: 0 0 var(--space-4);
  }

  .timeline {
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
  }

  .timeline-item {
    display: flex;
    gap: var(--space-3);
  }

  .timeline-dot {
    flex-shrink: 0;
    width: 28px;
    height: 28px;
    border-radius: var(--radius-full);
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--color-ink-inverse);
  }

  .timeline-dot.email {
    background: var(--color-info);
  }
  .timeline-dot.call {
    background: var(--color-brand);
  }
  .timeline-dot.note {
    background: var(--color-warning);
  }

  .timeline-content {
    flex: 1;
  }

  .timeline-title {
    font-size: var(--text-body-sm);
    font-weight: 600;
    color: var(--color-ink-primary);
    margin: 0 0 2px;
  }

  .timeline-desc {
    font-size: var(--text-body-sm);
    color: var(--color-ink-secondary);
    margin: 0 0 var(--space-1);
  }

  .timeline-time {
    font-size: var(--text-caption);
    color: var(--color-ink-faint);
    margin: 0;
  }

  .deals-list {
    display: flex;
    flex-direction: column;
    gap: var(--space-1);
  }

  :global(.deal-row) {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: var(--space-2) var(--space-3);
    border-radius: var(--radius-sm);
    transition: background-color var(--duration-quick) var(--ease-standard);
  }

  :global(.deal-row:hover) {
    background: var(--color-bg-hover);
  }

  .deal-name {
    color: var(--color-ink-primary);
    font-size: var(--text-body-sm);
    font-weight: 500;
  }

  .deal-amount {
    color: var(--color-ink-secondary);
    font-size: var(--text-body-sm);
    font-variant-numeric: tabular-nums;
  }

  .sidebar-col {
    position: sticky;
    top: calc(var(--topbar-height) + var(--space-4));
  }

  .fields {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
  }

  .field {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .field dt {
    font-size: var(--text-overline);
    font-weight: 600;
    color: var(--color-ink-faint);
    text-transform: uppercase;
    letter-spacing: var(--text-overline-spacing);
  }

  .field dd {
    font-size: var(--text-body-sm);
    color: var(--color-ink-primary);
    margin: 0;
    word-break: break-word;
  }

  .field-link {
    color: var(--color-ink-brand);
  }

  .not-found {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
    padding: var(--space-12);
    gap: var(--space-2);
  }
</style>
