<script lang="ts">
  /**
   * TasksPage — task list with filters + priorities. Lucide icons.
   */
  import { Badge } from '$lib/components/ui/badge';
  import { Button } from '$lib/components/ui/button';
  import { Input } from '$lib/components/ui/input';
  import { ScrollArea } from '$lib/components/ui/scroll-area';
  import { Separator } from '$lib/components/ui/separator';
  import { Avatar } from '$lib/components/ui/avatar';
  import { Search, Plus, Check } from '@lucide/svelte';
  import { tasks, formatDueDate, type Task } from '$lib/stores/data';

  let filter = $state<'all' | 'today' | 'overdue' | 'done'>('all');
  let search = $state('');
  let taskState: Task[] = $state(structuredClone(tasks));

  const now = Date.now();
  const day = 86400000;

  const filtered = $derived.by(() => {
    let result = taskState;
    if (filter === 'today')
      result = result.filter(
        (t) => t.dueDate && t.dueDate < now + day && t.status !== 'done',
      );
    else if (filter === 'overdue')
      result = result.filter(
        (t) => t.dueDate && t.dueDate < now && t.status !== 'done',
      );
    else if (filter === 'done')
      result = result.filter((t) => t.status === 'done');
    else result = result.filter((t) => t.status !== 'done');
    const q = search.trim().toLowerCase();
    if (q) result = result.filter((t) => t.title.toLowerCase().includes(q));
    return result;
  });

  function toggleTask(id: string) {
    taskState = taskState.map((t): Task => {
      if (t._id !== id) return t;
      if (t.status === 'done') {
        const rest = { ...t };
        delete rest.completedAt;
        return { ...rest, status: 'todo' as const };
      }
      return { ...t, status: 'done' as const, completedAt: now };
    });
  }

  const priorityVariant: Record<
    string,
    'destructive' | 'warning' | 'info' | 'secondary'
  > = {
    urgent: 'destructive',
    high: 'warning',
    medium: 'info',
    low: 'secondary',
  };
</script>

<div class="page">
  <header class="header">
    <div class="header-left">
      <h1 class="title">Tasks</h1>
      <span class="count">{filtered.length}</span>
    </div>
    <Button variant="default" size="sm"
      ><Plus size={13} strokeWidth={2} />New</Button
    >
  </header>

  <div class="toolbar">
    <div class="search-wrap">
      <Search size={13} strokeWidth={1.75} class="search-icon" />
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
          onclick={() => (filter = key as typeof filter)}>{label}</button
        >
      {/each}
    </div>
  </div>

  <Separator />

  <ScrollArea class="list-area">
    <div class="list">
      {#each filtered as task (task._id)}
        <div class="task-row">
          <button
            class="check-btn"
            data-done={task.status === 'done'}
            onclick={() => toggleTask(task._id)}
            aria-label="Toggle"
          >
            {#if task.status === 'done'}<Check
                size={11}
                strokeWidth={2.5}
              />{/if}
          </button>
          <div class="task-main">
            <div class="task-top">
              <span class="task-title" data-done={task.status === 'done'}
                >{task.title}</span
              >
              <Badge variant={priorityVariant[task.priority]} class="priority"
                >{task.priority}</Badge
              >
            </div>
            {#if task.dueDate}
              <span
                class="task-due"
                data-overdue={task.dueDate < now && task.status !== 'done'}
              >
                {formatDueDate(task.dueDate)}
              </span>
            {/if}
          </div>
          <Avatar name="Artem Azmiev" size="xs" />
        </div>
      {/each}
      {#if filtered.length === 0}
        <div class="empty">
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
  .list {
    padding: 4px 12px 12px;
  }
  .task-row {
    display: flex;
    align-items: flex-start;
    gap: 10px;
    padding: 8px 6px;
    border-radius: 5px;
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
    border-radius: 3px;
    margin-top: 2px;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    color: white;
    transition: all 90ms;
  }
  .check-btn[data-done='true'] {
    background: hsl(var(--primary));
    border-color: hsl(var(--primary));
  }
  .check-btn:hover:not([data-done='true']) {
    border-color: hsl(var(--primary));
  }
  .task-main {
    flex: 1;
    min-width: 0;
  }
  .task-top {
    display: flex;
    align-items: center;
    gap: 6px;
    margin-bottom: 2px;
  }
  .task-title {
    font-size: 13px;
    font-weight: 500;
    flex: 1;
  }
  .task-title[data-done='true'] {
    text-decoration: line-through;
    color: hsl(var(--muted-foreground));
  }
  :global(.priority) {
    font-size: 10px;
    text-transform: capitalize;
  }
  .task-due {
    font-size: 11px;
    color: hsl(var(--muted-foreground));
  }
  .task-due[data-overdue='true'] {
    color: hsl(var(--destructive));
    font-weight: 500;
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
