<script lang="ts">
  /**
   * DealsPage — kanban pipeline. Lucide icons, slim design.
   */
  import Link from '$lib/components/layout/Link.svelte';
  import { Avatar } from '$lib/components/ui/avatar';
  import { Badge } from '$lib/components/ui/badge';
  import { Button } from '$lib/components/ui/button';
  import { ScrollArea } from '$lib/components/ui/scroll-area';
  import { LayoutGrid, List, Calendar, Plus } from '@lucide/svelte';
  import {
    deals as allDeals,
    stages,
    getContact,
    getCompany,
    formatCurrency,
    type Deal,
  } from '$lib/stores/data';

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
    if (draggedId)
      deals = deals.map((d) => (d._id === draggedId ? { ...d, stageId } : d));
    draggedId = null;
    dragOverStageId = null;
  }
  function handleDragEnd() {
    draggedId = null;
    dragOverStageId = null;
  }
  function handleCardKeydown(e: KeyboardEvent, deal: Deal) {
    const currentIdx = openStages.findIndex((s) => s._id === deal.stageId);
    if (currentIdx === -1) return;
    let targetIdx: number | null = null;
    if (e.key === 'ArrowLeft') targetIdx = Math.max(0, currentIdx - 1);
    else if (e.key === 'ArrowRight')
      targetIdx = Math.min(openStages.length - 1, currentIdx + 1);
    if (targetIdx !== null && targetIdx !== currentIdx) {
      e.preventDefault();
      const target = openStages[targetIdx];
      if (target)
        deals = deals.map((d) =>
          d._id === deal._id ? { ...d, stageId: target._id } : d,
        );
    }
  }
  const totalPipeline = $derived(
    deals
      .filter((d) => stages.find((s) => s._id === d.stageId)?.type === 'open')
      .reduce((sum, d) => sum + d.amount * d.probability, 0),
  );
</script>

<div class="page">
  <header class="header">
    <div class="header-left">
      <h1 class="title">Deals</h1>
      <span class="count">{deals.length}</span>
      <span class="weighted">Weighted: {formatCurrency(totalPipeline)}</span>
    </div>
    <div class="actions">
      <Button variant="outline" size="sm" class="view-btn"
        ><LayoutGrid size={13} strokeWidth={1.75} /></Button
      >
      <Button variant="ghost" size="sm" class="view-btn"
        ><List size={13} strokeWidth={1.75} /></Button
      >
      <Button variant="ghost" size="sm" class="view-btn"
        ><Calendar size={13} strokeWidth={1.75} /></Button
      >
      <Button variant="default" size="sm"
        ><Plus size={13} strokeWidth={2} />New</Button
      >
    </div>
  </header>

  <ScrollArea orientation="horizontal" class="kanban-scroll">
    <div class="kanban">
      {#each openStages as stage (stage._id)}
        {@const stageDeals = dealsByStage(stage._id)}
        <div
          class="stage-col"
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
              <span class="stage-dot" style="background: {stage.color}"></span>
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
                ariaLabel={`Deal: ${deal.name}, ${formatCurrency(deal.amount, deal.currency)}, in ${stage.name}`}
              >
                <p class="deal-name">{deal.name}</p>
                <p class="deal-amount">
                  {formatCurrency(deal.amount, deal.currency)}
                </p>
                {#if company}<p class="deal-company">{company.name}</p>{/if}
                <div class="card-footer">
                  {#if contact}
                    <div class="footer-left">
                      <Avatar name={contact.fullName} size="xs" />
                      <span class="contact-name">{contact.fullName}</span>
                    </div>
                  {:else}<span></span>{/if}
                  <Badge variant="secondary" class="prob"
                    >{Math.round(deal.probability * 100)}%</Badge
                  >
                </div>
              </Link>
            {/each}
            {#if stageDeals.length === 0}
              <div class="empty-stage"><p>Drop deals here</p></div>
            {/if}
          </div>
        </div>
      {/each}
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
  .weighted {
    font-size: 11px;
    color: hsl(var(--muted-foreground));
    margin-left: 4px;
  }
  .actions {
    display: flex;
    gap: 4px;
    align-items: center;
  }
  :global(.view-btn) {
    padding: 0 !important;
    width: 28px;
    height: 28px;
  }
  .kanban-scroll {
    flex: 1;
    min-height: 0;
  }
  .kanban {
    display: flex;
    gap: 8px;
    padding: 0 16px 16px;
    min-height: 100%;
  }
  .stage-col {
    flex: 0 0 260px;
    background: hsl(var(--muted));
    border-radius: 6px;
    padding: 8px;
    display: flex;
    flex-direction: column;
    gap: 4px;
    transition: background-color 90ms;
  }
  .stage-col[data-drag-over='true'] {
    background: hsl(var(--accent));
  }
  .stage-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 4px 4px 6px;
  }
  .stage-title {
    display: flex;
    align-items: center;
    gap: 5px;
  }
  .stage-dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
  }
  .stage-name {
    font-size: 12px;
    font-weight: 600;
  }
  .stage-count {
    font-size: 10px;
    color: hsl(var(--muted-foreground));
    background: hsl(var(--card));
    padding: 0 5px;
    height: 14px;
    border-radius: 9999px;
    display: inline-flex;
    align-items: center;
  }
  .stage-sum {
    font-size: 10px;
    color: hsl(var(--muted-foreground));
    font-variant-numeric: tabular-nums;
  }
  .stage-body {
    display: flex;
    flex-direction: column;
    gap: 4px;
    flex: 1;
    min-height: 60px;
  }
  :global(.deal-card) {
    display: block;
    background: hsl(var(--card));
    border: 1px solid hsl(var(--border));
    border-radius: 5px;
    padding: 8px;
    text-decoration: none;
    cursor: grab;
    transition:
      border-color 90ms,
      opacity 90ms;
  }
  :global(.deal-card:hover) {
    border-color: hsl(var(--muted-foreground));
  }
  :global(.deal-card:focus-visible) {
    outline: none;
    border-color: hsl(var(--primary));
  }
  :global(.deal-card[data-dragging='true']) {
    opacity: 0.4;
    cursor: grabbing;
  }
  .deal-name {
    font-size: 12px;
    font-weight: 600;
    margin: 0 0 3px;
    line-height: 1.3;
  }
  .deal-amount {
    font-size: 13px;
    font-weight: 600;
    color: hsl(var(--primary));
    margin: 0 0 1px;
    font-variant-numeric: tabular-nums;
  }
  .deal-company {
    font-size: 10px;
    color: hsl(var(--muted-foreground));
    margin: 0 0 6px;
  }
  .card-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-top: 5px;
    border-top: 1px solid hsl(var(--border));
  }
  .footer-left {
    display: flex;
    align-items: center;
    gap: 4px;
    min-width: 0;
  }
  .contact-name {
    font-size: 10px;
    color: hsl(var(--muted-foreground));
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  :global(.prob) {
    font-size: 9px;
    font-weight: 600;
  }
  .empty-stage {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 20px;
    color: hsl(var(--muted-foreground));
    font-size: 10px;
    border: 1px dashed hsl(var(--border));
    border-radius: 5px;
  }
</style>
