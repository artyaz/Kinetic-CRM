<script lang="ts">
  /**
   * DealsPage — kanban pipeline view with island layout.
   * Horizontal scroll of stage columns, each a floating card.
   * Drag-and-drop (mouse) + keyboard (arrow keys) for accessibility.
   *
   * Source: research/twenty-03-deals.md, research/09-crm-ux-patterns.md
   */
  import Link from '$lib/components/layout/Link.svelte';
  import { Avatar } from '$lib/components/ui/avatar';
  import { Badge } from '$lib/components/ui/badge';
  import { Button } from '$lib/components/ui/button';
  import { ScrollArea } from '$lib/components/ui/scroll-area';
  import {
    deals as allDeals,
    stages,
    getContact,
    getCompany,
    formatCurrency,
    type Deal,
  } from '$lib/stores/mock-data.svelte';

  let deals = $state<Deal[]>([...allDeals]);
  let draggedId: string | null = $state(null);
  let dragOverStageId: string | null = $state(null);

  const openStages = $derived(stages.filter((s) => s.type === 'open'));

  function dealsByStage(stageId: string): Deal[] {
    return deals.filter((d) => d.stageId === stageId);
  }

  function stageSum(stageId: string): number {
    return dealsByStage(stageId).reduce((sum, d) => sum + d.amount, 0);
  }

  function handleDragStart(e: DragEvent, deal: Deal) {
    draggedId = deal._id;
    if (e.dataTransfer) {
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', deal._id);
    }
  }

  function handleDragOver(e: DragEvent, stageId: string) {
    e.preventDefault();
    if (e.dataTransfer) e.dataTransfer.dropEffect = 'move';
    dragOverStageId = stageId;
  }

  function handleDrop(e: DragEvent, stageId: string) {
    e.preventDefault();
    if (draggedId) {
      deals = deals.map((d) => (d._id === draggedId ? { ...d, stageId } : d));
    }
    draggedId = null;
    dragOverStageId = null;
  }

  function handleDragEnd() {
    draggedId = null;
    dragOverStageId = null;
  }

  // Keyboard a11y — arrow keys move focused card between stages
  function handleCardKeydown(e: KeyboardEvent, deal: Deal) {
    const currentIdx = openStages.findIndex((s) => s._id === deal.stageId);
    if (currentIdx === -1) return;
    let targetIdx: number | null = null;
    if (e.key === 'ArrowLeft') targetIdx = Math.max(0, currentIdx - 1);
    else if (e.key === 'ArrowRight')
      targetIdx = Math.min(openStages.length - 1, currentIdx + 1);
    else if (e.key === 'Home') targetIdx = 0;
    else if (e.key === 'End') targetIdx = openStages.length - 1;

    if (targetIdx !== null && targetIdx !== currentIdx) {
      e.preventDefault();
      const target = openStages[targetIdx];
      if (target) {
        deals = deals.map((d) =>
          d._id === deal._id ? { ...d, stageId: target._id } : d,
        );
      }
    }
  }

  const totalPipeline = $derived(
    deals
      .filter((d) => stages.find((s) => s._id === d.stageId)?.type === 'open')
      .reduce((sum, d) => sum + d.amount * d.probability, 0),
  );
</script>

<div class="deals-page">
  <header class="page-header">
    <div class="header-left">
      <h1 class="page-title">Deals</h1>
      <Badge variant="secondary">{deals.length}</Badge>
      <span class="pipeline-total"
        >Weighted: {formatCurrency(totalPipeline)}</span
      >
    </div>
    <div class="header-actions">
      <Button variant="outline" size="sm">Board</Button>
      <Button variant="ghost" size="sm">List</Button>
      <Button variant="ghost" size="sm">Calendar</Button>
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
        New deal
      </Button>
    </div>
  </header>

  <ScrollArea orientation="horizontal" class="kanban-scroll">
    <div class="kanban">
      {#each openStages as stage (stage._id)}
        {@const stageDeals = dealsByStage(stage._id)}
        <div
          class="stage-column"
          data-drag-over={dragOverStageId === stage._id}
          ondragover={(e) => handleDragOver(e, stage._id)}
          ondrop={(e) => handleDrop(e, stage._id)}
          ondragleave={() =>
            dragOverStageId === stage._id && (dragOverStageId = null)}
          role="list"
          aria-label={stage.name}
        >
          <header class="stage-header">
            <div class="stage-title">
              <span
                class="stage-dot"
                style="background: {stage.color}"
                aria-hidden="true"
              ></span>
              <span class="stage-name">{stage.name}</span>
              <span class="stage-count">{stageDeals.length}</span>
            </div>
            <span class="stage-sum">{formatCurrency(stageSum(stage._id))}</span>
          </header>

          <div class="stage-body">
            {#each stageDeals as deal (deal._id)}
              {@const contact = deal.primaryContactId
                ? getContact(deal.primaryContactId)
                : undefined}
              {@const company = deal.companyId
                ? getCompany(deal.companyId)
                : undefined}
              <Link
                href={`/deals/${deal._id}`}
                class="deal-card"
                draggable={true}
                ondragstart={(e: DragEvent) => handleDragStart(e, deal)}
                ondragend={handleDragEnd}
                onkeydown={(e: KeyboardEvent) => handleCardKeydown(e, deal)}
                data-dragging={draggedId === deal._id}
                role="button"
                tabindex={0}
                ariaLabel={`Deal: ${deal.name}, ${formatCurrency(deal.amount, deal.currency)}, in ${stage.name}. Use arrow keys to move between stages.`}
              >
                <p class="deal-name">{deal.name}</p>
                <p class="deal-amount">
                  {formatCurrency(deal.amount, deal.currency)}
                </p>
                {#if company}
                  <p class="deal-company">{company.name}</p>
                {/if}
                <div class="card-footer">
                  {#if contact}
                    <div class="footer-left">
                      <Avatar name={contact.fullName} size="xs" />
                      <span class="contact-name">{contact.fullName}</span>
                    </div>
                  {:else}
                    <span></span>
                  {/if}
                  <Badge variant="outline" class="probability"
                    >{Math.round(deal.probability * 100)}%</Badge
                  >
                </div>
              </Link>
            {/each}

            {#if stageDeals.length === 0}
              <div class="empty-stage">
                <p>Drop deals here</p>
              </div>
            {/if}
          </div>
        </div>
      {/each}
    </div>
  </ScrollArea>
</div>

<style>
  .deals-page {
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
    flex-shrink: 0;
  }

  .header-left {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .page-title {
    font-size: 18px;
    font-weight: 600;
    color: hsl(var(--foreground));
    margin: 0;
  }

  .pipeline-total {
    font-size: 12px;
    color: hsl(var(--muted-foreground));
    margin-left: 4px;
  }

  .header-actions {
    display: flex;
    gap: 4px;
    align-items: center;
  }

  .kanban-scroll {
    flex: 1;
    min-height: 0;
  }

  .kanban {
    display: flex;
    gap: 10px;
    padding: 0 20px 20px;
    min-height: 100%;
  }

  .stage-column {
    flex: 0 0 280px;
    background: hsl(var(--muted));
    border-radius: 12px;
    padding: 10px;
    display: flex;
    flex-direction: column;
    gap: 6px;
    transition: background-color 90ms;
  }

  .stage-column[data-drag-over='true'] {
    background: hsl(var(--accent));
  }

  .stage-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 4px 6px 8px;
  }

  .stage-title {
    display: flex;
    align-items: center;
    gap: 6px;
  }

  .stage-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
  }

  .stage-name {
    font-size: 13px;
    font-weight: 600;
    color: hsl(var(--foreground));
  }

  .stage-count {
    font-size: 11px;
    color: hsl(var(--muted-foreground));
    background: hsl(var(--card));
    padding: 1px 6px;
    border-radius: 9999px;
  }

  .stage-sum {
    font-size: 11px;
    color: hsl(var(--muted-foreground));
    font-variant-numeric: tabular-nums;
  }

  .stage-body {
    display: flex;
    flex-direction: column;
    gap: 6px;
    flex: 1;
    min-height: 80px;
  }

  :global(.deal-card) {
    display: block;
    background: hsl(var(--card));
    border: 1px solid hsl(var(--border));
    border-radius: 8px;
    padding: 10px;
    text-decoration: none;
    cursor: grab;
    transition:
      box-shadow 90ms,
      opacity 90ms,
      transform 90ms;
  }

  :global(.deal-card:hover) {
    box-shadow:
      0 4px 8px rgba(15, 20, 30, 0.08),
      0 2px 4px rgba(15, 20, 30, 0.04);
    transform: translateY(-1px);
  }

  :global(.deal-card:focus-visible) {
    outline: none;
    box-shadow:
      0 0 0 2px hsl(var(--card)),
      0 0 0 4px hsl(var(--primary));
  }

  :global(.deal-card[data-dragging='true']) {
    opacity: 0.5;
    cursor: grabbing;
  }

  .deal-name {
    font-size: 13px;
    font-weight: 600;
    color: hsl(var(--foreground));
    margin: 0 0 4px;
    line-height: 1.3;
  }

  .deal-amount {
    font-size: 15px;
    font-weight: 600;
    color: hsl(var(--primary));
    margin: 0 0 2px;
    font-variant-numeric: tabular-nums;
  }

  .deal-company {
    font-size: 11px;
    color: hsl(var(--muted-foreground));
    margin: 0 0 8px;
  }

  .card-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-top: 8px;
    border-top: 1px solid hsl(var(--border));
  }

  .footer-left {
    display: flex;
    align-items: center;
    gap: 5px;
    min-width: 0;
  }

  .contact-name {
    font-size: 11px;
    color: hsl(var(--muted-foreground));
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  :global(.probability) {
    font-size: 10px;
    font-weight: 600;
  }

  .empty-stage {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 24px;
    color: hsl(var(--muted-foreground));
    font-size: 11px;
    border: 1px dashed hsl(var(--border));
    border-radius: 8px;
    margin: 4px 0;
  }
</style>
