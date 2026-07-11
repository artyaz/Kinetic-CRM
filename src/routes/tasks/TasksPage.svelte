<script lang="ts">
  /**
   * TasksPage — task list with filters, grouped by status.
   * Source: research/twenty-04-tasks.md
   */
  import { Badge } from '$lib/components/ui/badge';
  import { Button } from '$lib/components/ui/button';
  import { Input } from '$lib/components/ui/input';
  import { ScrollArea } from '$lib/components/ui/scroll-area';
  import { Separator } from '$lib/components/ui/separator';
  import { Avatar } from '$lib/components/ui/avatar';

  interface Task {
    _id: string;
    title: string;
    status: 'todo' | 'in_progress' | 'done' | 'cancelled';
    priority: 'low' | 'medium' | 'high' | 'urgent';
    assignee: string;
    dueDate?: number;
    parentType?: string;
    parentName?: string;
  }

  const now = Date.now();
  const dayMs = 86400000;

  const tasks: Task[] = [
    {
      _id: 't1',
      title: 'Follow up with Alice Chen on pricing',
      status: 'todo',
      priority: 'high',
      assignee: 'Artem Azmiev',
      dueDate: now + dayMs,
      parentType: 'contact',
      parentName: 'Alice Chen',
    },
    {
      _id: 't2',
      title: 'Prepare proposal for Globex renewal',
      status: 'in_progress',
      priority: 'urgent',
      assignee: 'Artem Azmiev',
      dueDate: now + 2 * dayMs,
      parentType: 'deal',
      parentName: 'Globex — 500-seat renewal',
    },
    {
      _id: 't3',
      title: 'Send contract to David Kim',
      status: 'todo',
      priority: 'medium',
      assignee: 'Artem Azmiev',
      dueDate: now + 3 * dayMs,
      parentType: 'deal',
      parentName: 'Umbrella — Compliance add-on',
    },
    {
      _id: 't4',
      title: 'Schedule demo with Initech',
      status: 'todo',
      priority: 'medium',
      assignee: 'Artem Azmiev',
      dueDate: now + 5 * dayMs,
      parentType: 'company',
      parentName: 'Initech',
    },
    {
      _id: 't5',
      title: 'Update contact info for Emma Williams',
      status: 'done',
      priority: 'low',
      assignee: 'Artem Azmiev',
      dueDate: now - dayMs,
      parentType: 'contact',
      parentName: 'Emma Williams',
    },
    {
      _id: 't6',
      title: 'Review Q4 forecast with team',
      status: 'todo',
      priority: 'high',
      assignee: 'Artem Azmiev',
      dueDate: now + 7 * dayMs,
    },
    {
      _id: 't7',
      title: 'Call back Frank Liu re: training',
      status: 'todo',
      priority: 'medium',
      assignee: 'Artem Azmiev',
      dueDate: now + dayMs,
      parentType: 'contact',
      parentName: 'Frank Liu',
    },
    {
      _id: 't8',
      title: 'Negotiate terms with Stark Industries',
      status: 'in_progress',
      priority: 'urgent',
      assignee: 'Artem Azmiev',
      dueDate: now + 4 * dayMs,
      parentType: 'deal',
      parentName: 'Stark — Multi-year platform deal',
    },
  ];

  let filter = $state<'all' | 'today' | 'overdue' | 'done'>('all');
  let search = $state('');

  const filtered = $derived.by(() => {
    let result = tasks;
    if (filter === 'today') {
      result = result.filter(
        (t) => t.dueDate && t.dueDate < now + dayMs && t.status !== 'done',
      );
    } else if (filter === 'overdue') {
      result = result.filter(
        (t) => t.dueDate && t.dueDate < now && t.status !== 'done',
      );
    } else if (filter === 'done') {
      result = result.filter((t) => t.status === 'done');
    } else {
      result = result.filter((t) => t.status !== 'done');
    }
    const q = search.trim().toLowerCase();
    if (q) {
      result = result.filter((t) => t.title.toLowerCase().includes(q));
    }
    return result;
  });

  const priorityColors: Record<string, string> = {
    urgent: 'destructive',
    high: 'warning',
    medium: 'info',
    low: 'secondary',
  };

  function formatDue(ts?: number): string {
    if (!ts) return '';
    const diff = ts - now;
    if (diff < 0) return `${Math.ceil(-diff / dayMs)}d overdue`;
    if (diff < dayMs) return 'today';
    if (diff < 2 * dayMs) return 'tomorrow';
    return `in ${Math.ceil(diff / dayMs)} days`;
  }
</script>

<div class="tasks-page">
  <header class="page-header">
    <div class="header-left">
      <h1 class="page-title">Tasks</h1>
      <Badge variant="secondary">{filtered.length}</Badge>
    </div>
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
      New task
    </Button>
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
        placeholder="Search tasks…"
        value={search}
        oninput={(e) => (search = (e.target as HTMLInputElement).value)}
        class="search-input"
      />
    </div>
    <div class="filter-pills">
      {#each [['all', 'All'], ['today', 'Today'], ['overdue', 'Overdue'], ['done', 'Done']] as [key, label]}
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
    <div class="task-list">
      {#each filtered as task (task._id)}
        <div class="task-row" data-status={task.status}>
          <button
            class="check-btn"
            aria-label="Toggle complete"
            data-done={task.status === 'done'}
          ></button>
          <div class="task-main">
            <div class="task-top">
              <span class="task-title" data-done={task.status === 'done'}
                >{task.title}</span
              >
              <Badge
                variant={priorityColors[task.priority] as
                  'destructive' | 'warning' | 'info' | 'secondary'}
                class="priority-badge"
              >
                {task.priority}
              </Badge>
            </div>
            <div class="task-meta">
              {#if task.parentName}
                <span class="meta-item"
                  >{task.parentType}: {task.parentName}</span
                >
              {/if}
              {#if task.dueDate}
                <span
                  class="meta-item due"
                  data-overdue={task.dueDate < now && task.status !== 'done'}
                >
                  {formatDue(task.dueDate)}
                </span>
              {/if}
            </div>
          </div>
          <Avatar name={task.assignee} size="xs" />
        </div>
      {/each}

      {#if filtered.length === 0}
        <div class="empty-state">
          <p class="empty-title">No tasks</p>
          <p class="empty-desc">
            {search ? 'Try a different search.' : "You're all caught up!"}
          </p>
        </div>
      {/if}
    </div>
  </ScrollArea>
</div>

<style>
  .tasks-page {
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

  .task-list {
    padding: 4px 12px 12px;
  }

  .task-row {
    display: flex;
    align-items: flex-start;
    gap: 10px;
    padding: 10px 8px;
    border-radius: 8px;
    transition: background-color 90ms;
  }

  .task-row:hover {
    background: hsl(var(--secondary));
  }

  .check-btn {
    flex-shrink: 0;
    width: 16px;
    height: 16px;
    border: 1.5px solid hsl(var(--border));
    border-radius: 4px;
    margin-top: 2px;
    cursor: pointer;
    transition: all 90ms;
  }

  .check-btn:hover {
    border-color: hsl(var(--primary));
  }

  .check-btn[data-done='true'] {
    background: hsl(var(--primary));
    border-color: hsl(var(--primary));
  }

  .task-main {
    flex: 1;
    min-width: 0;
  }

  .task-top {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 4px;
  }

  .task-title {
    font-size: 13px;
    font-weight: 500;
    color: hsl(var(--foreground));
    flex: 1;
  }

  .task-title[data-done='true'] {
    text-decoration: line-through;
    color: hsl(var(--muted-foreground));
  }

  :global(.priority-badge) {
    font-size: 10px;
    text-transform: capitalize;
  }

  .task-meta {
    display: flex;
    gap: 10px;
    font-size: 11px;
    color: hsl(var(--muted-foreground));
  }

  .meta-item {
    display: inline-flex;
    align-items: center;
  }

  .due[data-overdue='true'] {
    color: hsl(var(--destructive));
    font-weight: 500;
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
