<script lang="ts">
  /**
   * ActivitiesPage — unified activity timeline. Lucide icons.
   */
  import { Input } from '$lib/components/ui/input';
  import { ScrollArea } from '$lib/components/ui/scroll-area';
  import { Separator } from '$lib/components/ui/separator';
  import { Avatar } from '$lib/components/ui/avatar';
  import {
    Search,
    Mail,
    Phone,
    Calendar,
    FileText,
    CheckSquare,
    GitBranch,
  } from '@lucide/svelte';
  import { activities, formatRelativeTime } from '$lib/stores/data';

  let filter = $state<'all' | 'email' | 'call' | 'meeting' | 'note'>('all');
  let search = $state('');

  const filtered = $derived.by(() => {
    let result = activities;
    if (filter !== 'all') result = result.filter((a) => a.type === filter);
    const q = search.trim().toLowerCase();
    if (q)
      result = result.filter(
        (a) =>
          (a.subject?.toLowerCase().includes(q) ?? false) ||
          (a.body?.toLowerCase().includes(q) ?? false),
      );
    return result;
  });

  const typeConfig: Record<
    string,
    { icon: typeof Mail; color: string; label: string }
  > = {
    email: { icon: Mail, color: '#2563eb', label: 'Email' },
    call: { icon: Phone, color: '#0bbfc2', label: 'Call' },
    meeting: { icon: Calendar, color: '#7c5cff', label: 'Meeting' },
    note: { icon: FileText, color: '#d97706', label: 'Note' },
    task: { icon: CheckSquare, color: '#16a34a', label: 'Task' },
    stage_change: { icon: GitBranch, color: '#7c5cff', label: 'Stage' },
  };

  function dayLabel(ts: number): string {
    const diff = Date.now() - ts;
    const day = 86400000;
    if (diff < day) return 'Today';
    if (diff < 2 * day) return 'Yesterday';
    if (diff < 7 * day) return 'This week';
    return 'Earlier';
  }
</script>

<div class="page">
  <header class="header">
    <div class="header-left">
      <h1 class="title">Activities</h1>
      <span class="count">{filtered.length}</span>
    </div>
  </header>

  <div class="toolbar">
    <div class="search-wrap">
      <Search size={13} strokeWidth={1.75} class="search-icon" />
      <Input
        type="search"
        placeholder="Search activities…"
        value={search}
        oninput={(e) => (search = (e.target as HTMLInputElement).value)}
        class="search-input"
      />
    </div>
    <div class="filter-pills">
      {#each [['all', 'All'], ['email', 'Email'], ['call', 'Calls'], ['meeting', 'Meetings'], ['note', 'Notes']] as [key, label]}
        <button
          class="filter-pill"
          data-active={filter === key}
          onclick={() => (filter = key as typeof filter)}>{label}</button
        >
      {/each}
    </div>
  </div>

  <Separator />

  <ScrollArea class="list-area">
    <div class="timeline">
      {#each filtered as activity, i (activity._id)}
        {@const dayLbl = dayLabel(activity.occurredAt)}
        {@const prevItem = i > 0 ? filtered[i - 1] : undefined}
        {@const prevDay = prevItem ? dayLabel(prevItem.occurredAt) : ''}
        {@const cfg = typeConfig[activity.type] ?? {
          icon: FileText,
          color: '#888',
          label: 'Activity',
        }}
        {#if dayLbl !== prevDay}
          <p class="day-label">{dayLbl}</p>
        {/if}
        <div class="activity-item">
          <div class="activity-icon" style="background: {cfg.color}">
            <cfg.icon size={11} strokeWidth={2} color="white" />
          </div>
          <div class="activity-content">
            <div class="activity-top">
              <span class="activity-title">{activity.subject ?? cfg.label}</span
              >
              <span class="activity-time"
                >{formatRelativeTime(activity.occurredAt)}</span
              >
            </div>
            <p class="activity-desc">{activity.body}</p>
            <div class="activity-meta">
              <Avatar name="Artem Azmiev" size="xs" />
              <span class="meta-text">Artem Azmiev</span>
              <span class="meta-dot">·</span>
              <span class="meta-text">{cfg.label}</span>
            </div>
          </div>
        </div>
      {/each}
      {#if filtered.length === 0}
        <div class="empty">
          <p class="empty-title">No activities</p>
          <p class="empty-desc">
            {search
              ? 'Try a different search.'
              : 'Activities will appear here.'}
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
  .toolbar {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 0 16px 8px;
  }
  .search-wrap {
    position: relative;
    display: flex;
    align-items: center;
    flex: 1;
    max-width: 240px;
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
  .filter-pills {
    display: flex;
    gap: 2px;
    background: hsl(var(--muted));
    border-radius: 5px;
    padding: 2px;
  }
  .filter-pill {
    padding: 3px 8px;
    font-size: 11px;
    font-weight: 500;
    color: hsl(var(--muted-foreground));
    border-radius: 3px;
    transition: background-color 90ms;
  }
  .filter-pill[data-active='true'] {
    background: hsl(var(--card));
    color: hsl(var(--foreground));
  }
  .list-area {
    flex: 1;
    min-height: 0;
  }
  .timeline {
    padding: 8px 16px 16px;
  }
  .day-label {
    font-size: 10px;
    font-weight: 600;
    color: hsl(var(--muted-foreground));
    text-transform: uppercase;
    letter-spacing: 0.04em;
    margin: 12px 0 6px;
    padding-left: 32px;
  }
  .activity-item {
    display: flex;
    gap: 10px;
    padding: 6px 0;
  }
  .activity-icon {
    flex-shrink: 0;
    width: 22px;
    height: 22px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .activity-content {
    flex: 1;
    min-width: 0;
  }
  .activity-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    margin-bottom: 1px;
  }
  .activity-title {
    font-size: 13px;
    font-weight: 500;
  }
  .activity-time {
    font-size: 11px;
    color: hsl(var(--muted-foreground));
    flex-shrink: 0;
  }
  .activity-desc {
    font-size: 12px;
    color: hsl(var(--muted-foreground));
    margin: 0 0 4px;
    line-height: 1.3;
  }
  .activity-meta {
    display: flex;
    align-items: center;
    gap: 4px;
    font-size: 11px;
    color: hsl(var(--muted-foreground));
  }
  .meta-text {
    line-height: 1;
  }
  .meta-dot {
    opacity: 0.5;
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
