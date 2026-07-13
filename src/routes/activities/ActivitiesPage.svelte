<script lang="ts">
  /**
   * ActivitiesPage — Linear/Jira-style activity feed.
   *
   * Clean, minimal timeline. No bubbles. Each entry is a single-line
   * summary with a subtle icon, actor, action, target, and timestamp.
   * Grouped by day. Filters by type. Search across all fields.
   *
   * Design: thin left rail with colored dot per type, monospaced timestamps,
   * inline target links, hover background. Inspired by Linear's activity feed.
   */
  import { Input } from '$lib/components/ui/input';
  import { ScrollArea } from '$lib/components/ui/scroll-area';
  import { Separator } from '$lib/components/ui/separator';
  import { Avatar } from '$lib/components/ui/avatar';
  import Link from '$lib/components/layout/Link.svelte';
  import {
    Search,
    Mail,
    Phone,
    Calendar,
    FileText,
    CheckSquare,
    GitBranch,
    Edit3,
  } from '@lucide/svelte';
  import {
    activities,
    contacts,
    deals,
    companies,
    formatRelativeTime,
  } from '$lib/stores/data';

  let filter = $state<
    'all' | 'email' | 'call' | 'meeting' | 'note' | 'task' | 'stage_change'
  >('all');
  let search = $state('');

  const typeConfig: Record<
    string,
    { icon: typeof Mail; color: string; label: string; verb: string }
  > = {
    email: {
      icon: Mail,
      color: '#2563eb',
      label: 'Email',
      verb: 'sent an email to',
    },
    call: {
      icon: Phone,
      color: '#0bbfc2',
      label: 'Call',
      verb: 'logged a call with',
    },
    meeting: {
      icon: Calendar,
      color: '#7c5cff',
      label: 'Meeting',
      verb: 'had a meeting with',
    },
    note: {
      icon: FileText,
      color: '#d97706',
      label: 'Note',
      verb: 'added a note on',
    },
    task: {
      icon: CheckSquare,
      color: '#16a34a',
      label: 'Task',
      verb: 'completed a task for',
    },
    stage_change: {
      icon: GitBranch,
      color: '#7c5cff',
      label: 'Stage Change',
      verb: 'moved',
    },
  };

  // Enrich activities with target names
  const enriched = activities.map((a) => {
    let targetName = 'a record';
    let targetHref = '';
    if (a.parentType === 'contact') {
      const c = contacts.find((x) => x._id === a.parentId);
      if (c) {
        targetName = c.fullName;
        targetHref = `/contacts/${c._id}`;
      }
    } else if (a.parentType === 'deal') {
      const d = deals.find((x) => x._id === a.parentId);
      if (d) {
        targetName = d.name;
        targetHref = `/deals/${d._id}`;
      }
    } else if (a.parentType === 'company') {
      const co = companies.find((x) => x._id === a.parentId);
      if (co) {
        targetName = co.name;
        targetHref = `/companies/${co._id}`;
      }
    }
    return { ...a, targetName, targetHref };
  });

  const filtered = $derived.by(() => {
    let result = enriched;
    if (filter !== 'all') result = result.filter((a) => a.type === filter);
    const q = search.trim().toLowerCase();
    if (q) {
      result = result.filter(
        (a) =>
          (a.subject?.toLowerCase().includes(q) ?? false) ||
          (a.body?.toLowerCase().includes(q) ?? false) ||
          a.targetName.toLowerCase().includes(q),
      );
    }
    return result.sort((a, b) => b.occurredAt - a.occurredAt);
  });

  function dayLabel(ts: number): string {
    const diff = Date.now() - ts;
    const day = 86_400_000;
    if (diff < day) return 'Today';
    if (diff < 2 * day) return 'Yesterday';
    if (diff < 7 * day) return 'This week';
    return 'Earlier';
  }

  const filterTabs = [
    { key: 'all', label: 'All' },
    { key: 'email', label: 'Email' },
    { key: 'call', label: 'Calls' },
    { key: 'meeting', label: 'Meetings' },
    { key: 'note', label: 'Notes' },
    { key: 'task', label: 'Tasks' },
    { key: 'stage_change', label: 'Changes' },
  ];
</script>

<div class="page">
  <header class="header">
    <div class="header-left">
      <h1 class="title">Activity</h1>
      <span class="count">{filtered.length}</span>
    </div>
  </header>

  <div class="toolbar">
    <div class="search-wrap">
      <Search size={13} strokeWidth={1.75} class="search-icon" />
      <Input
        type="search"
        placeholder="Search activity…"
        value={search}
        oninput={(e) => (search = (e.target as HTMLInputElement).value)}
        class="search-input"
      />
    </div>
    <div class="filter-tabs">
      {#each filterTabs as tab}
        <button
          class="filter-tab"
          data-active={filter === tab.key}
          onclick={() => (filter = tab.key as typeof filter)}
        >
          {tab.label}
        </button>
      {/each}
    </div>
  </div>

  <Separator />

  <ScrollArea class="list-area">
    <div class="feed">
      {#each filtered as activity, i (activity._id)}
        {@const dayLbl = dayLabel(activity.occurredAt)}
        {@const prevItem = i > 0 ? filtered[i - 1] : undefined}
        {@const prevDay = prevItem ? dayLabel(prevItem.occurredAt) : ''}
        {@const cfg = typeConfig[activity.type] ?? {
          icon: Edit3,
          color: '#888',
          label: 'Activity',
          verb: 'updated',
        }}

        {#if dayLbl !== prevDay}
          <div class="day-divider">
            <span class="day-label">{dayLbl}</span>
            <div class="day-line"></div>
          </div>
        {/if}

        <div class="entry">
          <!-- Left rail: icon dot -->
          <div class="rail">
            <div class="dot" style="background: {cfg.color}">
              <cfg.icon size={10} strokeWidth={2} color="white" />
            </div>
            {#if i < filtered.length - 1}
              <div class="rail-line"></div>
            {/if}
          </div>

          <!-- Entry content -->
          <div class="entry-body">
            <div class="entry-top">
              <Avatar name="Artem Azmiev" size="xs" class="entry-avatar" />
              <span class="actor">Artem</span>
              <span class="verb">{cfg.verb}</span>
              {#if activity.targetHref}
                <Link href={activity.targetHref} class="target"
                  >{activity.targetName}</Link
                >
              {:else}
                <span class="target-muted">{activity.targetName}</span>
              {/if}
              <span
                class="type-badge"
                style="color: {cfg.color}; background: {cfg.color}15"
                >{cfg.label}</span
              >
            </div>

            {#if activity.subject}
              <p class="entry-subject">{activity.subject}</p>
            {/if}
            {#if activity.body}
              <p class="entry-body-text">{activity.body}</p>
            {/if}

            <span class="entry-time"
              >{formatRelativeTime(activity.occurredAt)}</span
            >
          </div>
        </div>
      {/each}

      {#if filtered.length === 0}
        <div class="empty">
          <p class="empty-title">No activity</p>
          <p class="empty-desc">
            {search
              ? 'Try a different search.'
              : 'Activity will appear here as you work.'}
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
    flex-wrap: wrap;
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

  .filter-tabs {
    display: flex;
    gap: 1px;
    background: hsl(var(--muted));
    border-radius: 5px;
    padding: 2px;
  }
  .filter-tab {
    padding: 3px 8px;
    font-size: 11px;
    font-weight: 500;
    color: hsl(var(--muted-foreground));
    border-radius: 3px;
    transition: background-color 90ms;
  }
  .filter-tab[data-active='true'] {
    background: hsl(var(--card));
    color: hsl(var(--foreground));
  }
  .filter-tab:hover:not([data-active='true']) {
    color: hsl(var(--foreground));
  }

  .list-area {
    flex: 1;
    min-height: 0;
  }
  .feed {
    padding: 8px 16px 24px;
    max-width: 800px;
  }

  /* Day divider — Linear style */
  .day-divider {
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 16px 0 4px;
    padding-left: 28px;
  }
  .day-label {
    font-size: 10px;
    font-weight: 600;
    color: hsl(var(--muted-foreground));
    text-transform: uppercase;
    letter-spacing: 0.05em;
    white-space: nowrap;
  }
  .day-line {
    flex: 1;
    height: 1px;
    background: hsl(var(--border));
  }

  /* Entry — single row with left rail */
  .entry {
    display: flex;
    gap: 10px;
    padding: 6px 0;
    position: relative;
  }
  .entry:hover .entry-body {
    background: hsl(var(--secondary));
  }

  /* Left rail with dot + connecting line */
  .rail {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0;
    flex-shrink: 0;
    width: 20px;
  }
  .dot {
    width: 20px;
    height: 20px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    z-index: 1;
  }
  .rail-line {
    width: 1.5px;
    flex: 1;
    background: hsl(var(--border));
    margin-top: 2px;
    min-height: 8px;
  }

  /* Entry body */
  .entry-body {
    flex: 1;
    min-width: 0;
    padding: 6px 8px;
    border-radius: 5px;
    transition: background-color 90ms;
  }
  .entry-top {
    display: flex;
    align-items: center;
    gap: 4px;
    font-size: 12px;
    line-height: 1.4;
    flex-wrap: wrap;
  }
  :global(.entry-avatar) {
    flex-shrink: 0;
  }
  .actor {
    font-weight: 600;
    color: hsl(var(--foreground));
  }
  .verb {
    color: hsl(var(--muted-foreground));
  }
  :global(.target) {
    font-weight: 500;
    color: hsl(var(--primary));
    text-decoration: none;
  }
  :global(.target:hover) {
    text-decoration: underline;
  }
  .target-muted {
    font-weight: 500;
    color: hsl(var(--foreground));
  }
  .type-badge {
    font-size: 9px;
    font-weight: 600;
    padding: 1px 5px;
    border-radius: 9999px;
    margin-left: 2px;
    text-transform: uppercase;
    letter-spacing: 0.03em;
  }

  .entry-subject {
    font-size: 12px;
    font-weight: 500;
    color: hsl(var(--foreground));
    margin: 3px 0 0;
    line-height: 1.3;
  }
  .entry-body-text {
    font-size: 12px;
    color: hsl(var(--muted-foreground));
    margin: 2px 0 0;
    line-height: 1.4;
  }

  .entry-time {
    font-size: 10px;
    color: hsl(var(--muted-foreground));
    font-variant-numeric: tabular-nums;
    margin-top: 3px;
    display: block;
  }

  .empty {
    padding: 48px 20px;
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
