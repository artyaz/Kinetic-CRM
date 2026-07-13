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
  import { Bubble, BubbleContent } from '$lib/components/ui/bubble';
  import { MessageScroller } from '$lib/components/ui/message';
  import { Search, Plus, Check, MessageSquare, Send, X } from '@lucide/svelte';
  import { tasks, formatDueDate, type Task } from '$lib/stores/data';

  let filter = $state<'all' | 'today' | 'overdue' | 'done'>('all');
  let search = $state('');
  let taskState: Task[] = $state(structuredClone(tasks));
  let selectedTaskId = $state<string | null>(null);
  let commentInput = $state('');

  interface Comment {
    id: string;
    author: string;
    body: string;
    timestamp: string;
  }

  let comments = $state<Record<string, Comment[]>>({
    t_1: [
      {
        id: 'c1',
        author: 'Artem Azmiev',
        body: 'Alice mentioned she needs the pricing by Friday. Let me prep the comparison sheet.',
        timestamp: '2h ago',
      },
      {
        id: 'c2',
        author: 'Artem Azmiev',
        body: 'Sent the sheet. Waiting for her feedback.',
        timestamp: '1h ago',
      },
    ],
    t_2: [
      {
        id: 'c3',
        author: 'Artem Azmiev',
        body: 'Bob wants a 10% discount on the renewal. Need to check with management.',
        timestamp: '3h ago',
      },
    ],
  });

  const selectedTask = $derived(
    taskState.find((t) => t._id === selectedTaskId) ?? null,
  );
  const selectedComments = $derived(
    selectedTaskId ? (comments[selectedTaskId] ?? []) : [],
  );

  function selectTask(id: string) {
    selectedTaskId = selectedTaskId === id ? null : id;
  }

  function addComment() {
    if (!commentInput.trim() || !selectedTaskId) return;
    const newComment: Comment = {
      id: Math.random().toString(36).slice(2, 9),
      author: 'Artem Azmiev',
      body: commentInput.trim(),
      timestamp: 'just now',
    };
    comments = {
      ...comments,
      [selectedTaskId]: [...(comments[selectedTaskId] ?? []), newComment],
    };
    commentInput = '';
  }

  function commentCount(taskId: string): number {
    return comments[taskId]?.length ?? 0;
  }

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

<div class="page-wrapper">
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
          <div
            class="task-row"
            data-selected={selectedTaskId === task._id}
            onclick={() => selectTask(task._id)}
            role="button"
            tabindex={0}
            onkeydown={(e) => e.key === 'Enter' && selectTask(task._id)}
          >
            <button
              class="check-btn"
              data-done={task.status === 'done'}
              onclick={(e) => {
                e.stopPropagation();
                toggleTask(task._id);
              }}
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
                {#if commentCount(task._id) > 0}
                  <span class="comment-count">
                    <MessageSquare size={10} strokeWidth={1.75} />
                    {commentCount(task._id)}
                  </span>
                {/if}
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

  <!-- Task detail + comments panel -->
  {#if selectedTask}
    <div class="detail-panel">
      <header class="detail-header">
        <div class="detail-title-row">
          <h2 class="detail-title">{selectedTask.title}</h2>
          <button
            class="close-btn"
            onclick={() => (selectedTaskId = null)}
            aria-label="Close"
          >
            <X size={15} strokeWidth={1.75} />
          </button>
        </div>
        <div class="detail-meta">
          <Badge variant={priorityVariant[selectedTask.priority]}
            >{selectedTask.priority}</Badge
          >
          <Badge
            variant={selectedTask.status === 'done' ? 'success' : 'secondary'}
          >
            {selectedTask.status.replace('_', ' ')}
          </Badge>
          {#if selectedTask.dueDate}
            <span class="detail-due"
              >Due {formatDueDate(selectedTask.dueDate)}</span
            >
          {/if}
        </div>
      </header>

      <MessageScroller class="comments-area">
        {#each selectedComments as comment (comment.id)}
          <div class="comment-row">
            <Avatar name={comment.author} size="sm" class="flex-shrink-0" />
            <div class="comment-body">
              <div class="comment-meta">
                <span class="comment-author">{comment.author}</span>
                <span class="comment-time">{comment.timestamp}</span>
              </div>
              <Bubble variant="outline" align="start">
                <BubbleContent>{comment.body}</BubbleContent>
              </Bubble>
            </div>
          </div>
        {/each}
        {#if selectedComments.length === 0}
          <div class="no-comments">
            <MessageSquare size={20} strokeWidth={1.5} class="muted-icon" />
            <p class="no-comments-text">No comments yet</p>
          </div>
        {/if}
      </MessageScroller>

      <div class="comment-composer">
        <div class="composer-box">
          <textarea
            class="composer-input"
            placeholder="Add a comment…"
            bind:value={commentInput}
            onkeydown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                addComment();
              }
            }}
            rows="1"
          ></textarea>
          <Button
            variant="default"
            size="sm"
            class="h-7 w-7 p-0"
            onclick={addComment}
            disabled={!commentInput.trim()}
            aria-label="Send comment"
          >
            <Send size={13} strokeWidth={1.75} />
          </Button>
        </div>
      </div>
    </div>
  {/if}
</div>

<style>
  .page-wrapper {
    display: flex;
    height: 100%;
    overflow: hidden;
  }
  .page {
    display: flex;
    flex-direction: column;
    height: 100%;
    overflow: hidden;
    flex: 1;
    min-width: 0;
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

  /* Task row selected + comment count */
  .task-row[data-selected='true'] {
    background: hsl(var(--accent));
  }
  .comment-count {
    display: inline-flex;
    align-items: center;
    gap: 2px;
    font-size: 10px;
    color: hsl(var(--muted-foreground));
  }
  .task-row:hover {
    cursor: pointer;
  }

  /* Detail panel */
  .detail-panel {
    width: 340px;
    flex-shrink: 0;
    border-left: 1px solid hsl(var(--border));
    background: hsl(var(--card));
    display: flex;
    flex-direction: column;
    height: 100%;
    overflow: hidden;
  }
  .detail-header {
    padding: 12px 16px;
    border-bottom: 1px solid hsl(var(--border));
    flex-shrink: 0;
  }
  .detail-title-row {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 8px;
    margin-bottom: 6px;
  }
  .detail-title {
    font-size: 14px;
    font-weight: 600;
    margin: 0;
    line-height: 1.3;
  }
  .close-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 24px;
    height: 24px;
    border-radius: 5px;
    color: hsl(var(--muted-foreground));
    flex-shrink: 0;
  }
  .close-btn:hover {
    background: hsl(var(--secondary));
    color: hsl(var(--foreground));
  }
  .detail-meta {
    display: flex;
    align-items: center;
    gap: 4px;
    flex-wrap: wrap;
  }
  .detail-due {
    font-size: 11px;
    color: hsl(var(--muted-foreground));
  }

  /* Comments */
  .comments-area {
    flex: 1;
    min-height: 0;
    padding: 12px;
    gap: 12px;
  }
  .comment-row {
    display: flex;
    gap: 8px;
  }
  .comment-body {
    display: flex;
    flex-direction: column;
    gap: 3px;
    min-width: 0;
    flex: 1;
  }
  .comment-meta {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 11px;
  }
  .comment-author {
    font-weight: 600;
    color: hsl(var(--foreground));
  }
  .comment-time {
    color: hsl(var(--muted-foreground));
  }
  .no-comments {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 32px;
    gap: 6px;
  }
  :global(.muted-icon) {
    color: hsl(var(--muted-foreground));
  }
  .no-comments-text {
    font-size: 12px;
    color: hsl(var(--muted-foreground));
    margin: 0;
  }

  /* Comment composer */
  .comment-composer {
    padding: 10px 12px;
    border-top: 1px solid hsl(var(--border));
    flex-shrink: 0;
  }
  .composer-box {
    display: flex;
    align-items: flex-end;
    gap: 4px;
    background: hsl(var(--background));
    border: 1px solid hsl(var(--border));
    border-radius: 8px;
    padding: 4px;
  }
  .composer-box:focus-within {
    border-color: hsl(var(--primary));
  }
  .composer-input {
    flex: 1;
    border: none;
    outline: none;
    background: transparent;
    font-family: var(--font-sans);
    font-size: 12px;
    color: hsl(var(--foreground));
    resize: none;
    padding: 4px;
    max-height: 80px;
  }
  .composer-input::placeholder {
    color: hsl(var(--muted-foreground));
  }
</style>
