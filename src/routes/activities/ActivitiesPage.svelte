<script lang="ts">
  /**
   * ActivitiesPage — unified activity timeline.
   * Source: research/twenty-05-activities.md
   */
  import { Badge } from '$lib/components/ui/badge';
  import { Input } from '$lib/components/ui/input';
  import { ScrollArea } from '$lib/components/ui/scroll-area';
  import { Separator } from '$lib/components/ui/separator';
  import { Avatar } from '$lib/components/ui/avatar';

  interface Activity {
    _id: string;
    type: 'email' | 'call' | 'meeting' | 'note' | 'task' | 'stage_change';
    title: string;
    description: string;
    user: string;
    contactName: string;
    timestamp: number;
  }

  const now = Date.now();
  const hr = 3600000;
  const day = 86400000;

  const activities: Activity[] = [
    {
      _id: 'a1',
      type: 'email',
      title: 'Email sent to Alice Chen',
      description:
        'Re: Q4 platform proposal — following up on pricing and timeline.',
      user: 'Artem Azmiev',
      contactName: 'Alice Chen',
      timestamp: now - 2 * hr,
    },
    {
      _id: 'a2',
      type: 'call',
      title: 'Call with Bob Martinez',
      description:
        'Discovery call — 24 min. Discussed use cases, team size, integration needs.',
      user: 'Artem Azmiev',
      contactName: 'Bob Martinez',
      timestamp: now - 5 * hr,
    },
    {
      _id: 'a3',
      type: 'meeting',
      title: 'Meeting with Carla Rodriguez',
      description: 'Product demo — 45 min. Showed analytics module and API.',
      user: 'Artem Azmiev',
      contactName: 'Carla Rodriguez',
      timestamp: now - day,
    },
    {
      _id: 'a4',
      type: 'note',
      title: 'Note on David Kim',
      description:
        'Interested in enterprise tier. Needs SSO + audit logs for compliance.',
      user: 'Artem Azmiev',
      contactName: 'David Kim',
      timestamp: now - 2 * day,
    },
    {
      _id: 'a5',
      type: 'stage_change',
      title: 'Deal moved to Negotiation',
      description:
        'Globex — 500-seat renewal moved from Proposal to Negotiation.',
      user: 'Artem Azmiev',
      contactName: 'Bob Martinez',
      timestamp: now - 3 * day,
    },
    {
      _id: 'a6',
      type: 'email',
      title: 'Email received from Emma Williams',
      description:
        'Thanks for the call. Can you send over the enterprise pricing?',
      user: 'Emma Williams',
      contactName: 'Emma Williams',
      timestamp: now - 4 * day,
    },
    {
      _id: 'a7',
      type: 'task',
      title: 'Task completed',
      description: 'Send contract to Frank Liu — marked done.',
      user: 'Artem Azmiev',
      contactName: 'Frank Liu',
      timestamp: now - 5 * day,
    },
    {
      _id: 'a8',
      type: 'call',
      title: 'Call with Grace Patel',
      description: 'Check-in call — 15 min. VP Sales is interested in a pilot.',
      user: 'Artem Azmiev',
      contactName: 'Grace Patel',
      timestamp: now - 6 * day,
    },
  ];

  let filter = $state<'all' | 'email' | 'call' | 'meeting' | 'note'>('all');
  let search = $state('');

  const filtered = $derived.by(() => {
    let result = activities;
    if (filter !== 'all') result = result.filter((a) => a.type === filter);
    const q = search.trim().toLowerCase();
    if (q) {
      result = result.filter(
        (a) =>
          a.title.toLowerCase().includes(q) ||
          a.description.toLowerCase().includes(q),
      );
    }
    return result;
  });

  const typeConfig: Record<
    string,
    { icon: string; color: string; label: string }
  > = {
    email: {
      icon: 'M2 4h20v16H2zM2 4l10 8 10-8',
      color: '#1f6feb',
      label: 'Email',
    },
    call: {
      icon: 'M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z',
      color: '#0bbfc2',
      label: 'Call',
    },
    meeting: {
      icon: 'M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 7a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75',
      color: '#7c5cff',
      label: 'Meeting',
    },
    note: {
      icon: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z M14 2v6h6',
      color: '#b86a00',
      label: 'Note',
    },
    task: {
      icon: 'M9 11l3 3L22 4M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11',
      color: '#0a8a3b',
      label: 'Task',
    },
    stage_change: {
      icon: 'M3 3v18h18M7 16l4-4 4 4 6-6',
      color: '#7c5cff',
      label: 'Stage',
    },
  };

  function formatTime(ts: number): string {
    const diff = now - ts;
    if (diff < hr) return `${Math.floor(diff / 60000)}m ago`;
    if (diff < day) return `${Math.floor(diff / hr)}h ago`;
    if (diff < 2 * day) return 'yesterday';
    return `${Math.floor(diff / day)}d ago`;
  }

  function dayLabel(ts: number): string {
    const diff = now - ts;
    if (diff < day) return 'Today';
    if (diff < 2 * day) return 'Yesterday';
    if (diff < 7 * day) return 'This week';
    return 'Earlier';
  }
</script>

<div class="activities-page">
  <header class="page-header">
    <div class="header-left">
      <h1 class="page-title">Activities</h1>
      <Badge variant="secondary">{filtered.length}</Badge>
    </div>
  </header>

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
        aria-hidden="true"
      >
        <circle cx="11" cy="11" r="8" />
        <path d="m21 21-4.35-4.35" />
      </svg>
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
          onclick={() => (filter = key as typeof filter)}
        >
          {label}
        </button>
      {/each}
    </div>
  </div>

  <Separator />

  <ScrollArea class="list-scroll">
    <div class="timeline">
      {#if filtered.length > 0}
        {#each filtered as activity, i (activity._id)}
          {@const dayLbl = dayLabel(activity.timestamp)}
          {@const prevItem = i > 0 ? filtered[i - 1] : undefined}
          {@const prevDay = prevItem ? dayLabel(prevItem.timestamp) : ''}
          {@const cfg = typeConfig[activity.type] ?? {
            icon: '',
            color: '#888',
            label: 'Activity',
          }}
          {#if dayLbl !== prevDay}
            <p class="day-label">{dayLbl}</p>
          {/if}
          <div class="activity-item">
            <div class="activity-icon" style="background: {cfg.color}">
              <svg
                viewBox="0 0 24 24"
                width="12"
                height="12"
                fill="none"
                stroke="white"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
              >
                <path d={cfg.icon} />
              </svg>
            </div>
            <div class="activity-content">
              <div class="activity-top">
                <span class="activity-title">{activity.title}</span>
                <span class="activity-time"
                  >{formatTime(activity.timestamp)}</span
                >
              </div>
              <p class="activity-desc">{activity.description}</p>
              <div class="activity-meta">
                <Avatar name={activity.user} size="xs" />
                <span class="meta-text">{activity.user}</span>
                <span class="meta-dot">·</span>
                <span class="meta-text">{cfg.label}</span>
              </div>
            </div>
          </div>
        {/each}
      {:else}
        <div class="empty-state">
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
  .activities-page {
    display: flex;
    flex-direction: column;
    height: 100%;
    overflow: hidden;
  }

  .page-header {
    padding: 16px 20px 12px;
  }

  .header-left {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .page-title {
    font-size: 18px;
    font-weight: 600;
    margin: 0;
  }

  .toolbar {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 0 20px 12px;
  }

  .search-box {
    position: relative;
    display: flex;
    align-items: center;
    flex: 1;
    max-width: 280px;
  }

  .search-box svg {
    position: absolute;
    left: 10px;
    color: hsl(var(--muted-foreground));
    pointer-events: none;
    z-index: 1;
  }

  :global(.search-input) {
    padding-left: 32px;
    height: 30px;
    width: 100%;
  }

  .filter-pills {
    display: flex;
    gap: 2px;
    background: hsl(var(--muted));
    border-radius: 6px;
    padding: 2px;
  }

  .filter-pill {
    padding: 4px 10px;
    font-size: 12px;
    font-weight: 500;
    color: hsl(var(--muted-foreground));
    border-radius: 4px;
    transition:
      background-color 90ms,
      color 90ms;
  }

  .filter-pill[data-active='true'] {
    background: hsl(var(--card));
    color: hsl(var(--foreground));
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
  }

  .list-scroll {
    flex: 1;
    min-height: 0;
  }

  .timeline {
    padding: 8px 20px 20px;
  }

  .day-label {
    font-size: 10px;
    font-weight: 600;
    color: hsl(var(--muted-foreground));
    text-transform: uppercase;
    letter-spacing: 0.06em;
    margin: 16px 0 8px;
    padding-left: 36px;
  }

  .activity-item {
    display: flex;
    gap: 12px;
    padding: 10px 0;
  }

  .activity-icon {
    flex-shrink: 0;
    width: 24px;
    height: 24px;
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
    margin-bottom: 2px;
  }

  .activity-title {
    font-size: 13px;
    font-weight: 600;
    color: hsl(var(--foreground));
  }

  .activity-time {
    font-size: 11px;
    color: hsl(var(--muted-foreground));
    flex-shrink: 0;
  }

  .activity-desc {
    font-size: 13px;
    color: hsl(var(--muted-foreground));
    margin: 0 0 6px;
    line-height: 1.4;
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

  .empty-state {
    padding: 48px 20px;
    text-align: center;
  }

  .empty-title {
    font-size: 14px;
    font-weight: 600;
    margin: 0 0 4px;
  }

  .empty-desc {
    font-size: 13px;
    color: hsl(var(--muted-foreground));
    margin: 0;
  }
</style>
