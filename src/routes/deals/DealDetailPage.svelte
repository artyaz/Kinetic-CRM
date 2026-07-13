<script lang="ts">
  /**
   * DealDetailPage — tabbed detail with Overview, Activity, Notes, Tasks.
   */
  import Link from '$lib/components/layout/Link.svelte';
  import { navigate } from '$lib/router.svelte';
  import { Avatar } from '$lib/components/ui/avatar';
  import { Badge } from '$lib/components/ui/badge';
  import { Button } from '$lib/components/ui/button';
  import { ScrollArea } from '$lib/components/ui/scroll-area';
  import { ArrowLeft, MoreHorizontal, Target } from '@lucide/svelte';
  import {
    getDeal,
    getStage,
    getContact,
    getCompany,
    getActivities,
    getNotes,
    getTasks,
    formatCurrency,
    formatRelativeTime,
  } from '$lib/stores/data';

  interface Props {
    id: string;
  }
  let { id }: Props = $props();

  const deal = $derived(getDeal(id));
  const stage = $derived(deal ? getStage(deal.stageId) : undefined);
  const contact = $derived(
    deal?.primaryContactId ? getContact(deal.primaryContactId) : undefined,
  );
  const company = $derived(
    deal?.companyId ? getCompany(deal.companyId) : undefined,
  );
  const dealActivities = $derived(deal ? getActivities('deal', deal._id) : []);
  const dealNotes = $derived(deal ? getNotes('deal', deal._id) : []);
  const dealTasks = $derived(deal ? getTasks('deal', deal._id) : []);
  let activeTab = $state<'overview' | 'activity' | 'notes' | 'tasks'>(
    'overview',
  );
</script>

<svelte:head
  ><title>{deal ? `${deal.name} · Kinetic-CRM` : 'Deal · Kinetic-CRM'}</title
  ></svelte:head
>

{#if !deal}
  <div class="not-found">
    <h1>Deal not found</h1>
    <Button variant="outline" onclick={() => navigate('/deals')}
      >Back to deals</Button
    >
  </div>
{:else}
  <div class="detail">
    <header class="header">
      <div class="header-left">
        <button
          class="back-btn"
          onclick={() => navigate('/deals')}
          aria-label="Back"
        >
          <ArrowLeft size={15} strokeWidth={1.75} />
        </button>
        <div class="deal-icon"><Target size={18} strokeWidth={1.75} /></div>
        <div class="identity">
          <h1 class="name">{deal.name}</h1>
          <p class="meta">
            {#if stage}<span class="stage-dot" style="background: {stage.color}"
              ></span>{stage.name}{/if}
            · {formatCurrency(deal.amount, deal.currency)}
            · {Math.round(deal.probability * 100)}% probability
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
      {#each [['overview', 'Overview'], ['activity', `Activity (${dealActivities.length})`], ['notes', `Notes (${dealNotes.length})`], ['tasks', `Tasks (${dealTasks.length})`]] as [key, label]}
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
              <p class="field-label">Amount</p>
              <p class="field-value">
                {formatCurrency(deal.amount, deal.currency)}
              </p>
            </div>
            <div class="field">
              <p class="field-label">Stage</p>
              <p class="field-value">{stage?.name ?? '—'}</p>
            </div>
            <div class="field">
              <p class="field-label">Probability</p>
              <p class="field-value">{Math.round(deal.probability * 100)}%</p>
            </div>
            <div class="field">
              <p class="field-label">Expected close</p>
              <p class="field-value">
                {deal.expectedCloseDate
                  ? new Date(deal.expectedCloseDate).toLocaleDateString()
                  : '—'}
              </p>
            </div>
            <div class="field">
              <p class="field-label">Owner</p>
              <p class="field-value">Artem Azmiev</p>
            </div>
            <div class="field">
              <p class="field-label">Created</p>
              <p class="field-value">{formatRelativeTime(deal.createdAt)}</p>
            </div>
          </div>
          {#if contact || company}
            <div class="related">
              <p class="section-label">Linked records</p>
              {#if company}
                <Link href={`/companies/${company._id}`} class="related-row">
                  <span class="related-type">Company</span>
                  <span class="related-name">{company.name}</span>
                </Link>
              {/if}
              {#if contact}
                <Link href={`/contacts/${contact._id}`} class="related-row">
                  <Avatar name={contact.fullName} size="xs" />
                  <span class="related-type">Contact</span>
                  <span class="related-name">{contact.fullName}</span>
                </Link>
              {/if}
            </div>
          {/if}
          {#if deal.tags.length > 0}
            <div class="tags-section">
              <p class="section-label">Tags</p>
              <div class="tags">
                {#each deal.tags as tag}<Badge variant="secondary">{tag}</Badge
                  >{/each}
              </div>
            </div>
          {/if}
        {:else if activeTab === 'activity'}
          <div class="timeline">
            {#each dealActivities as activity (activity._id)}
              <div class="timeline-item">
                <div class="timeline-time">
                  {formatRelativeTime(activity.occurredAt)}
                </div>
                <div class="timeline-content">
                  <p class="timeline-title">
                    {activity.subject ?? activity.type}
                  </p>
                  <p class="timeline-desc">{activity.body}</p>
                </div>
              </div>
            {/each}
            {#if dealActivities.length === 0}<p class="empty">
                No activity yet.
              </p>{/if}
          </div>
        {:else if activeTab === 'notes'}
          <div class="notes-list">
            {#each dealNotes as note (note._id)}
              <div class="note-card" data-pinned={note.pinned}>
                <p class="note-body">{note.body}</p>
                <p class="note-meta">{formatRelativeTime(note.createdAt)}</p>
              </div>
            {/each}
            {#if dealNotes.length === 0}<p class="empty">No notes yet.</p>{/if}
          </div>
        {:else if activeTab === 'tasks'}
          <div class="tasks-list">
            {#each dealTasks as task (task._id)}
              <div class="task-item" data-done={task.status === 'done'}>
                <button class="check"></button>
                <span class="task-title">{task.title}</span>
                <Badge
                  variant={task.priority === 'urgent'
                    ? 'destructive'
                    : task.priority === 'high'
                      ? 'warning'
                      : 'secondary'}>{task.priority}</Badge
                >
              </div>
            {/each}
            {#if dealTasks.length === 0}<p class="empty">No tasks yet.</p>{/if}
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
  .deal-icon {
    width: 32px;
    height: 32px;
    border-radius: 6px;
    background: hsl(var(--muted));
    display: flex;
    align-items: center;
    justify-content: center;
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
  .stage-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    display: inline-block;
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
    margin-bottom: 24px;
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
  .related {
    margin-bottom: 24px;
  }
  .section-label {
    font-size: 11px;
    font-weight: 600;
    color: hsl(var(--muted-foreground));
    text-transform: uppercase;
    letter-spacing: 0.04em;
    margin: 0 0 8px;
  }
  :global(.related-row) {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 6px 8px;
    border-radius: 5px;
    text-decoration: none;
    color: inherit;
    transition: background-color 90ms;
  }
  :global(.related-row:hover) {
    background: hsl(var(--secondary));
  }
  .related-type {
    font-size: 11px;
    color: hsl(var(--muted-foreground));
    min-width: 60px;
  }
  .related-name {
    font-size: 13px;
    font-weight: 500;
  }
  .tags-section {
    margin-bottom: 24px;
  }
  .tags {
    display: flex;
    gap: 4px;
    flex-wrap: wrap;
  }
  .timeline {
    display: flex;
    flex-direction: column;
    gap: 12px;
    max-width: 700px;
  }
  .timeline-item {
    display: flex;
    gap: 12px;
  }
  .timeline-time {
    font-size: 11px;
    color: hsl(var(--muted-foreground));
    min-width: 80px;
    padding-top: 1px;
  }
  .timeline-content {
    flex: 1;
  }
  .timeline-title {
    font-size: 13px;
    font-weight: 500;
    margin: 0 0 2px;
  }
  .timeline-desc {
    font-size: 12px;
    color: hsl(var(--muted-foreground));
    margin: 0;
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
  }
  .task-title {
    flex: 1;
    font-size: 13px;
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
