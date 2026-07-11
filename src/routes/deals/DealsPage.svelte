<script lang="ts">
  /**
   * DealsPage — kanban pipeline view.
   *
   * UX (research/09-crm-ux-patterns.md):
   *   - Vertical columns per stage
   *   - Cards show: name, amount, contact, company, owner avatar
   *   - Stage header: name + count + sum
   *   - Drag-and-drop (HTML5 native — no library)
   *   - Drop indicators
   *   - FLIP animation for reordering (future)
   */
  import Link from '$lib/components/layout/Link.svelte';
  import Avatar from '$lib/components/feedback/Avatar.svelte';
  import {
    deals as allDeals,
    stages,
    getContact,
    getCompany,
    formatCurrency,
    type Deal,
  } from '$lib/stores/mock-data.svelte';

  // Local copy for drag-and-drop (mock — would be Convex mutation in production)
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

  /**
   * Keyboard accessibility for the kanban — HTML5 drag-and-drop only works
   * with a mouse. Focused cards get:
   *   - ArrowLeft / ArrowRight: move the card to the previous/next stage
   *   - Home / End: move to first / last stage
   *   - Delete / Backspace: not implemented (would need a confirm dialog)
   *   - Enter: open the deal detail page
   * The card wrapper has tabindex="0" and role="button" with an aria-label
   * describing the current state, so screen readers announce the move.
   */
  function handleCardKeydown(e: KeyboardEvent, deal: Deal): void {
    const currentIdx = openStages.findIndex((s) => s._id === deal.stageId);
    if (currentIdx === -1) return;

    let targetIdx: number | null = null;
    if (e.key === 'ArrowLeft') {
      targetIdx = Math.max(0, currentIdx - 1);
    } else if (e.key === 'ArrowRight') {
      targetIdx = Math.min(openStages.length - 1, currentIdx + 1);
    } else if (e.key === 'Home') {
      targetIdx = 0;
    } else if (e.key === 'End') {
      targetIdx = openStages.length - 1;
    }

    if (targetIdx !== null && targetIdx !== currentIdx) {
      e.preventDefault();
      const targetStage = openStages[targetIdx];
      if (targetStage) {
        deals = deals.map((d) =>
          d._id === deal._id ? { ...d, stageId: targetStage._id } : d,
        );
      }
    }
  }

  // Total pipeline value
  const totalPipeline = $derived(
    deals
      .filter((d) => stages.find((s) => s._id === d.stageId)?.type === 'open')
      .reduce((sum, d) => sum + d.amount * d.probability, 0),
  );
</script>

<svelte:head><title>Deals · Kinetic-CRM</title></svelte:head>

<section class="page">
  <header class="page-header">
    <div>
      <h1>Deals</h1>
      <p class="muted">Weighted pipeline: {formatCurrency(totalPipeline)}</p>
    </div>
  </header>

  <div class="kanban">
    {#each openStages as stage (stage._id)}
      {@const stageDeals = dealsByStage(stage._id)}
      <div
        class="column"
        data-drag-over={dragOverStageId === stage._id}
        ondragover={(e) => handleDragOver(e, stage._id)}
        ondrop={(e) => handleDrop(e, stage._id)}
        ondragleave={() =>
          dragOverStageId === stage._id && (dragOverStageId = null)}
        role="list"
        aria-label={stage.name}
      >
        <header class="column-header">
          <div class="column-title">
            <span
              class="stage-dot"
              style="background: {stage.color}"
              aria-hidden="true"
            ></span>
            <h2>{stage.name}</h2>
            <span class="count">{stageDeals.length}</span>
          </div>
          <span class="column-sum">{formatCurrency(stageSum(stage._id))}</span>
        </header>

        <div class="column-body">
          {#each stageDeals as deal (deal._id)}
            {@const contact = deal.primaryContactId
              ? getContact(deal.primaryContactId)
              : undefined}
            {@const company = deal.companyId
              ? getCompany(deal.companyId)
              : undefined}
            <Link
              href={`/deals/${deal._id}`}
              class="card"
              draggable={true}
              ondragstart={(e: DragEvent) => handleDragStart(e, deal)}
              ondragend={handleDragEnd}
              onkeydown={(e: KeyboardEvent) => handleCardKeydown(e, deal)}
              data-dragging={draggedId === deal._id}
              role="button"
              tabindex={0}
              ariaLabel={`Deal: ${deal.name}, ${formatCurrency(deal.amount, deal.currency)}, in ${stage.name}. Use left and right arrow keys to move between stages.`}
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
                <span class="probability"
                  >{Math.round(deal.probability * 100)}%</span
                >
              </div>
            </Link>
          {/each}

          {#if stageDeals.length === 0}
            <div class="empty-column">
              <p>Drop deals here</p>
            </div>
          {/if}
        </div>
      </div>
    {/each}
  </div>
</section>

<style>
  .page {
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
  }

  .page-header {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: var(--space-4);
  }

  h1 {
    font-size: var(--text-display-md);
    margin: 0;
  }

  .muted {
    color: var(--color-ink-muted);
    font-size: var(--text-body-sm);
    margin: 0;
  }

  .kanban {
    display: flex;
    gap: var(--space-3);
    overflow-x: auto;
    padding-bottom: var(--space-4);
    min-height: 60vh;
  }

  .column {
    flex: 0 0 280px;
    background: var(--color-bg-sunken);
    border-radius: var(--radius-md);
    padding: var(--space-3);
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
    transition: background-color var(--duration-quick) var(--ease-standard);
  }

  .column[data-drag-over='true'] {
    background: var(--color-bg-selected);
  }

  .column-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: var(--space-1) var(--space-2) var(--space-2);
  }

  .column-title {
    display: flex;
    align-items: center;
    gap: var(--space-2);
  }

  .stage-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
  }

  .column-title h2 {
    font-size: var(--text-body-sm);
    font-weight: 600;
    color: var(--color-ink-primary);
    margin: 0;
  }

  .count {
    font-size: var(--text-caption);
    color: var(--color-ink-muted);
    background: var(--color-bg-surface);
    padding: 1px 6px;
    border-radius: var(--radius-full);
  }

  .column-sum {
    font-size: var(--text-caption);
    color: var(--color-ink-muted);
    font-variant-numeric: tabular-nums;
  }

  .column-body {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
    flex: 1;
    min-height: 100px;
  }

  :global(.card) {
    display: block;
    background: var(--color-bg-surface);
    border: 1px solid var(--color-border-subtle);
    border-radius: var(--radius-sm);
    padding: var(--space-3);
    cursor: grab;
    transition:
      box-shadow var(--duration-quick) var(--ease-standard),
      opacity var(--duration-quick) var(--ease-standard),
      transform var(--duration-quick) var(--ease-standard);
    text-decoration: none;
  }

  :global(.card:hover) {
    box-shadow: var(--shadow-md);
    transform: translateY(-1px);
  }

  /* Keyboard focus ring — pairs with tabindex="0" for a11y */
  :global(.card:focus-visible) {
    outline: none;
    box-shadow: var(--focus-ring), var(--shadow-md);
  }

  :global(.card[data-dragging='true']) {
    opacity: 0.5;
    cursor: grabbing;
  }

  .deal-name {
    font-size: var(--text-body-sm);
    font-weight: 600;
    color: var(--color-ink-primary);
    margin: 0 0 var(--space-1);
    line-height: 1.3;
  }

  .deal-amount {
    font-size: var(--text-body);
    font-weight: 600;
    color: var(--color-ink-brand);
    margin: 0 0 var(--space-1);
    font-variant-numeric: tabular-nums;
  }

  .deal-company {
    font-size: var(--text-caption);
    color: var(--color-ink-muted);
    margin: 0 0 var(--space-2);
  }

  .card-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-top: var(--space-2);
    border-top: 1px solid var(--color-border-subtle);
  }

  .footer-left {
    display: flex;
    align-items: center;
    gap: var(--space-1-5);
    min-width: 0;
  }

  .contact-name {
    font-size: var(--text-caption);
    color: var(--color-ink-secondary);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .probability {
    font-size: var(--text-overline);
    font-weight: 600;
    color: var(--color-ink-muted);
    background: var(--color-bg-sunken);
    padding: 2px 6px;
    border-radius: var(--radius-full);
  }

  .empty-column {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: var(--space-6);
    color: var(--color-ink-faint);
    font-size: var(--text-caption);
    border: 1px dashed var(--color-border-default);
    border-radius: var(--radius-sm);
  }
</style>
