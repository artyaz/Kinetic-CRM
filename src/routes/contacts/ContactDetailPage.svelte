<script lang="ts">
  /**
   * ContactDetailPage — tabbed detail. Lucide icons, slim design.
   * Tabs: Overview, Activity, Notes, Tasks, Deals.
   */
  import Link from '$lib/components/layout/Link.svelte';
  import { navigate } from '$lib/router.svelte';
  import { Avatar } from '$lib/components/ui/avatar';

  import { Button } from '$lib/components/ui/button';
  import { Badge } from '$lib/components/ui/badge';
  import { ScrollArea } from '$lib/components/ui/scroll-area';
  import {
    ArrowLeft,
    MoreHorizontal,
    Mail,
    Phone,
    MapPin,
    Check,
  } from '@lucide/svelte';
  import {
    getContact,
    getCompany,
    getDealsForContact,
    getActivities,
    getNotes,
    getTasks,
    formatRelativeTime,
    formatCurrency,
    formatDueDate,
  } from '$lib/stores/data';

  interface Props {
    id: string;
  }
  let { id }: Props = $props();

  const contact = $derived(getContact(id));
  const company = $derived(
    contact?.companyId ? getCompany(contact.companyId) : undefined,
  );
  const contactDeals = $derived(contact ? getDealsForContact(contact._id) : []);
  const contactActivities = $derived(
    contact ? getActivities('contact', contact._id) : [],
  );
  const contactNotes = $derived(
    contact ? getNotes('contact', contact._id) : [],
  );
  const contactTasks = $derived(
    contact ? getTasks('contact', contact._id) : [],
  );
  let activeTab = $state<'overview' | 'activity' | 'notes' | 'tasks' | 'deals'>(
    'overview',
  );

  const activityTypeConfig: Record<string, { color: string; label: string }> = {
    email: { color: '#2563eb', label: 'Email' },
    call: { color: '#0bbfc2', label: 'Call' },
    meeting: { color: '#7c5cff', label: 'Meeting' },
    note: { color: '#d97706', label: 'Note' },
    task: { color: '#16a34a', label: 'Task' },
    stage_change: { color: '#7c5cff', label: 'Stage' },
  };
</script>

<svelte:head
  ><title
    >{contact
      ? `${contact.fullName} · Kinetic-CRM`
      : 'Contact · Kinetic-CRM'}</title
  ></svelte:head
>

{#if !contact}
  <div class="not-found">
    <h1>Contact not found</h1>
    <Button variant="outline" onclick={() => navigate('/contacts')}
      >Back to contacts</Button
    >
  </div>
{:else}
  <div class="detail">
    <header class="header">
      <div class="header-left">
        <button
          class="back-btn"
          onclick={() => navigate('/contacts')}
          aria-label="Back"
        >
          <ArrowLeft size={15} strokeWidth={1.75} />
        </button>
        <Avatar name={contact.fullName} size="md" />
        <div class="identity">
          <h1 class="name">{contact.fullName}</h1>
          <p class="meta">
            {#if contact.title}{contact.title}{/if}
            {#if company}<span class="dot">·</span>{company.name}{/if}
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
      {#each [['overview', 'Overview'], ['activity', `Activity (${contactActivities.length})`], ['notes', `Notes (${contactNotes.length})`], ['tasks', `Tasks (${contactTasks.length})`], ['deals', `Deals (${contactDeals.length})`]] as [key, label]}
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
          <div class="info-cards">
            <div class="info-card">
              <p class="card-label">Contact</p>
              <div class="info-row">
                <Mail size={13} strokeWidth={1.75} class="info-icon" />
                <span>{contact.email ?? '—'}</span>
              </div>
              <div class="info-row">
                <Phone size={13} strokeWidth={1.75} class="info-icon" />
                <span>{contact.phone ?? '—'}</span>
              </div>
              <div class="info-row">
                <MapPin size={13} strokeWidth={1.75} class="info-icon" />
                <span
                  >{[contact.city, contact.state, contact.country]
                    .filter(Boolean)
                    .join(', ') || '—'}</span
                >
              </div>
            </div>
            <div class="info-card">
              <p class="card-label">Company</p>
              {#if company}
                <Link href={`/companies/${company._id}`} class="company-link">
                  {company.name}
                </Link>
                <p class="company-meta">{company.industry} · {company.size}</p>
              {:else}
                <span class="muted">No company linked</span>
              {/if}
            </div>
            <div class="info-card">
              <p class="card-label">Owner</p>
              <div class="owner-row">
                <Avatar name="Artem Azmiev" size="xs" />
                <span>Artem Azmiev</span>
              </div>
              <p class="muted">
                Created {formatRelativeTime(contact.createdAt)}
              </p>
            </div>
          </div>
        {:else if activeTab === 'activity'}
          <div class="timeline">
            {#each contactActivities as activity (activity._id)}
              {@const cfg = activityTypeConfig[activity.type] ?? {
                color: '#888',
                label: 'Activity',
              }}
              <div class="timeline-item">
                <div class="timeline-dot" style="background: {cfg.color}"></div>
                <div class="timeline-content">
                  <div class="timeline-top">
                    <span class="timeline-title"
                      >{activity.subject ?? cfg.label}</span
                    >
                    <span class="timeline-time"
                      >{formatRelativeTime(activity.occurredAt)}</span
                    >
                  </div>
                  <p class="timeline-desc">{activity.body}</p>
                  <span class="timeline-type">{cfg.label}</span>
                </div>
              </div>
            {/each}
            {#if contactActivities.length === 0}<p class="empty">
                No activity yet.
              </p>{/if}
          </div>
        {:else if activeTab === 'notes'}
          <div class="notes-list">
            {#each contactNotes as note (note._id)}
              <div class="note-card" data-pinned={note.pinned}>
                <p class="note-body">{note.body}</p>
                <p class="note-meta">{formatRelativeTime(note.createdAt)}</p>
              </div>
            {/each}
            {#if contactNotes.length === 0}<p class="empty">
                No notes yet.
              </p>{/if}
          </div>
        {:else if activeTab === 'tasks'}
          <div class="tasks-list">
            {#each contactTasks as task (task._id)}
              <div class="task-item">
                <button class="check" data-done={task.status === 'done'}>
                  {#if task.status === 'done'}<Check
                      size={11}
                      strokeWidth={2.5}
                    />{/if}
                </button>
                <span class="task-title" data-done={task.status === 'done'}
                  >{task.title}</span
                >
                {#if task.dueDate}<span class="task-due"
                    >{formatDueDate(task.dueDate)}</span
                  >{/if}
                <Badge
                  variant={task.priority === 'urgent'
                    ? 'destructive'
                    : task.priority === 'high'
                      ? 'warning'
                      : 'secondary'}>{task.priority}</Badge
                >
              </div>
            {/each}
            {#if contactTasks.length === 0}<p class="empty">
                No tasks yet.
              </p>{/if}
          </div>
        {:else if activeTab === 'deals'}
          <div class="deals-list">
            {#each contactDeals as deal (deal._id)}
              <Link href={`/deals/${deal._id}`} class="deal-row">
                <span class="deal-name">{deal.name}</span>
                <span class="deal-amount">{formatCurrency(deal.amount)}</span>
              </Link>
            {/each}
            {#if contactDeals.length === 0}<p class="empty">
                No deals yet.
              </p>{/if}
          </div>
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
    display: flex;
    align-items: center;
    gap: 4px;
  }
  .dot {
    opacity: 0.5;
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
    overflow-x: auto;
  }
  .tab {
    padding: 8px 12px;
    font-size: 12px;
    font-weight: 500;
    color: hsl(var(--muted-foreground));
    border-bottom: 2px solid transparent;
    transition: color 90ms;
    white-space: nowrap;
  }
  .tab[data-active='true'] {
    color: hsl(var(--foreground));
    border-bottom-color: hsl(var(--primary));
  }
  .content-area {
    flex: 1;
    min-height: 0;
  }
  .content {
    padding: 16px;
  }
  .info-cards {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 12px;
    max-width: 800px;
  }
  @media (max-width: 700px) {
    .info-cards {
      grid-template-columns: 1fr;
    }
  }
  .info-card {
    padding: 12px;
    border: 1px solid hsl(var(--border));
    border-radius: 6px;
  }
  .card-label {
    font-size: 11px;
    font-weight: 600;
    color: hsl(var(--muted-foreground));
    text-transform: uppercase;
    letter-spacing: 0.04em;
    margin: 0 0 8px;
  }
  .info-row {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 12px;
    margin-bottom: 4px;
  }
  :global(.info-icon) {
    color: hsl(var(--muted-foreground));
    flex-shrink: 0;
  }
  :global(.company-link) {
    font-size: 13px;
    font-weight: 500;
    color: hsl(var(--primary));
    text-decoration: none;
    display: block;
    margin-bottom: 2px;
  }
  .company-meta {
    font-size: 11px;
    color: hsl(var(--muted-foreground));
    margin: 0;
  }
  .muted {
    font-size: 12px;
    color: hsl(var(--muted-foreground));
  }
  .owner-row {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 13px;
    margin-bottom: 4px;
  }
  .timeline {
    display: flex;
    flex-direction: column;
    gap: 0;
    max-width: 700px;
  }
  .timeline-item {
    display: flex;
    gap: 12px;
    padding-bottom: 16px;
    position: relative;
  }
  .timeline-item:not(:last-child)::before {
    content: '';
    position: absolute;
    left: 5px;
    top: 16px;
    bottom: 0;
    width: 1px;
    background: hsl(var(--border));
  }
  .timeline-dot {
    flex-shrink: 0;
    width: 11px;
    height: 11px;
    border-radius: 50%;
    margin-top: 3px;
    z-index: 1;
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
    font-weight: 500;
  }
  .timeline-time {
    font-size: 11px;
    color: hsl(var(--muted-foreground));
    flex-shrink: 0;
  }
  .timeline-desc {
    font-size: 12px;
    color: hsl(var(--muted-foreground));
    margin: 0 0 2px;
  }
  .timeline-type {
    font-size: 10px;
    color: hsl(var(--muted-foreground));
    text-transform: uppercase;
    letter-spacing: 0.04em;
  }
  .notes-list {
    display: flex;
    flex-direction: column;
    gap: 8px;
    max-width: 700px;
  }
  .note-card {
    padding: 12px;
    border: 1px solid hsl(var(--border));
    border-radius: 6px;
  }
  .note-card[data-pinned='true'] {
    border-color: hsl(var(--primary));
    background: hsl(var(--accent));
  }
  .note-body {
    font-size: 13px;
    margin: 0 0 4px;
  }
  .note-meta {
    font-size: 11px;
    color: hsl(var(--muted-foreground));
    margin: 0;
  }
  .tasks-list {
    display: flex;
    flex-direction: column;
    gap: 4px;
    max-width: 700px;
  }
  .task-item {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 8px;
    border-radius: 5px;
  }
  .task-item:hover {
    background: hsl(var(--secondary));
  }
  .check {
    width: 14px;
    height: 14px;
    border: 1.5px solid hsl(var(--border));
    border-radius: 3px;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    color: white;
  }
  .check[data-done='true'] {
    background: hsl(var(--primary));
    border-color: hsl(var(--primary));
  }
  .task-title {
    flex: 1;
    font-size: 13px;
  }
  .task-title[data-done='true'] {
    text-decoration: line-through;
    color: hsl(var(--muted-foreground));
  }
  .task-due {
    font-size: 11px;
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
  .deal-amount {
    font-size: 13px;
    font-weight: 600;
    color: hsl(var(--primary));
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
