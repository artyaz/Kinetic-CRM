<script lang="ts">
  /**
   * DashboardPage — overview with KPIs and SVG charts.
   *
   * Charts are hand-rolled SVG (≤1KB each) per research/12-analytics-reporting.md.
   * No chart library — keeps the route well under the 14KB budget.
   */
  import Link from '$lib/components/layout/Link.svelte';
  import Badge from '$lib/components/feedback/Badge.svelte';
  import {
    deals,
    stages,
    contacts,
    companies,
    formatCurrency,
  } from '$lib/stores/mock-data.svelte';

  // KPIs
  const totalPipeline = $derived(
    deals
      .filter((d) => stages.find((s) => s._id === d.stageId)?.type === 'open')
      .reduce((sum, d) => sum + d.amount, 0),
  );
  const weightedPipeline = $derived(
    deals
      .filter((d) => stages.find((s) => s._id === d.stageId)?.type === 'open')
      .reduce((sum, d) => sum + d.amount * d.probability, 0),
  );
  const wonAmount = $derived(
    deals
      .filter((d) => stages.find((s) => s._id === d.stageId)?.type === 'won')
      .reduce((sum, d) => sum + d.amount, 0),
  );
  const openDeals = $derived(
    deals.filter(
      (d) => stages.find((s) => s._id === d.stageId)?.type === 'open',
    ).length,
  );

  // Pipeline by stage (for bar chart)
  const openStages = $derived(stages.filter((s) => s.type === 'open'));
  const stageData = $derived(
    openStages.map((s) => ({
      name: s.name,
      color: s.color,
      count: deals.filter((d) => d.stageId === s._id).length,
      sum: deals
        .filter((d) => d.stageId === s._id)
        .reduce((sum, d) => sum + d.amount, 0),
    })),
  );
  const maxStageSum = $derived(Math.max(...stageData.map((s) => s.sum), 1));

  // 14-day activity sparkline (mock data)
  const activityData = $derived(
    Array.from({ length: 14 }, (_, i) => {
      const seed = (i * 7 + 13) % 11;
      return 3 + (seed % 8);
    }),
  );
  const maxActivity = $derived(Math.max(...activityData, 1));

  // Sparkline points
  const sparkPoints = $derived(
    activityData
      .map((v, i) => {
        const x = (i / (activityData.length - 1)) * 100;
        const y = 30 - (v / maxActivity) * 28 - 1;
        return `${x},${y}`;
      })
      .join(' '),
  );
</script>

<svelte:head><title>Dashboard · Kinetic-CRM</title></svelte:head>

<section class="page">
  <header class="page-header">
    <div>
      <h1>Dashboard</h1>
      <p class="muted">Welcome back, Artem. Here's what's happening.</p>
    </div>
    <Badge variant="success" dot>Live · realtime</Badge>
  </header>

  <!-- KPI cards -->
  <div class="kpi-grid">
    <div class="kpi-card">
      <p class="kpi-label">Weighted pipeline</p>
      <p class="kpi-value">{formatCurrency(weightedPipeline)}</p>
      <p class="kpi-delta up">▲ 12% vs last month</p>
    </div>
    <div class="kpi-card">
      <p class="kpi-label">Open pipeline</p>
      <p class="kpi-value">{formatCurrency(totalPipeline)}</p>
      <p class="kpi-delta muted">{openDeals} open deals</p>
    </div>
    <div class="kpi-card">
      <p class="kpi-label">Closed won (YTD)</p>
      <p class="kpi-value">{formatCurrency(wonAmount)}</p>
      <p class="kpi-delta up">▲ 23% vs last year</p>
    </div>
    <div class="kpi-card">
      <p class="kpi-label">Contacts</p>
      <p class="kpi-value">{contacts.length}</p>
      <p class="kpi-delta muted">{companies.length} companies</p>
    </div>
  </div>

  <!-- Charts -->
  <div class="chart-grid">
    <div class="card">
      <div class="card-header">
        <h2>Pipeline by stage</h2>
        <Link href="/deals" class="card-link">View deals →</Link>
      </div>
      <div class="bar-chart">
        {#each stageData as stage (stage.name)}
          <div class="bar-row">
            <div class="bar-label">
              <span
                class="bar-dot"
                style="background: {stage.color}"
                aria-hidden="true"
              ></span>
              <span>{stage.name}</span>
              <span class="bar-count">{stage.count}</span>
            </div>
            <div class="bar-track">
              <div
                class="bar-fill"
                style="width: {(stage.sum / maxStageSum) *
                  100}%; background: {stage.color}"
              ></div>
            </div>
            <div class="bar-value">{formatCurrency(stage.sum)}</div>
          </div>
        {/each}
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <h2>Activity (14 days)</h2>
        <span class="muted"
          >{activityData.reduce((a, b) => a + b, 0)} events</span
        >
      </div>
      <div class="sparkline-wrapper">
        <svg
          class="sparkline"
          viewBox="0 0 100 32"
          preserveAspectRatio="none"
          aria-label="Activity over the last 14 days"
          role="img"
        >
          <defs>
            <linearGradient id="spark-grad" x1="0" y1="0" x2="0" y2="1">
              <stop
                offset="0%"
                stop-color="var(--color-brand)"
                stop-opacity="0.3"
              />
              <stop
                offset="100%"
                stop-color="var(--color-brand)"
                stop-opacity="0"
              />
            </linearGradient>
          </defs>
          <polygon points="0,32 {sparkPoints} 100,32" fill="url(#spark-grad)" />
          <polyline
            points={sparkPoints}
            fill="none"
            stroke="var(--color-brand)"
            stroke-width="1.5"
            stroke-linejoin="round"
            stroke-linecap="round"
            vector-effect="non-scaling-stroke"
          />
        </svg>
        <div class="sparkline-labels">
          <span class="muted">14 days ago</span>
          <span class="muted">Today</span>
        </div>
      </div>
    </div>
  </div>

  <!-- Recent deals -->
  <div class="card">
    <div class="card-header">
      <h2>Recent deals</h2>
      <Link href="/deals" class="card-link">View all →</Link>
    </div>
    <ul class="recent-list">
      {#each deals.slice(0, 5) as deal (deal._id)}
        {@const stage = stages.find((s) => s._id === deal.stageId)}
        <li>
          <Link href={`/deals/${deal._id}`} class="recent-row">
            <span class="recent-name">{deal.name}</span>
            <span class="recent-stage">
              {#if stage}
                <span
                  class="stage-dot"
                  style="background: {stage.color}"
                  aria-hidden="true"
                ></span>
                {stage.name}
              {/if}
            </span>
            <span class="recent-amount"
              >{formatCurrency(deal.amount, deal.currency)}</span
            >
          </Link>
        </li>
      {/each}
    </ul>
  </div>
</section>

<style>
  .page {
    display: flex;
    flex-direction: column;
    gap: var(--space-5);
  }

  .page-header {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: var(--space-4);
  }

  h1 {
    font-size: var(--text-display-md);
    margin: 0 0 var(--space-1);
  }

  .muted {
    color: var(--color-ink-muted);
    font-size: var(--text-body-sm);
    margin: 0;
  }

  .kpi-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: var(--space-4);
  }

  @media (max-width: 900px) {
    .kpi-grid {
      grid-template-columns: repeat(2, 1fr);
    }
  }

  .kpi-card {
    background: var(--color-bg-surface);
    border: 1px solid var(--color-border-subtle);
    border-radius: var(--radius-md);
    padding: var(--space-4) var(--space-5);
  }

  .kpi-label {
    font-size: var(--text-overline);
    font-weight: 600;
    color: var(--color-ink-faint);
    text-transform: uppercase;
    letter-spacing: var(--text-overline-spacing);
    margin: 0 0 var(--space-2);
  }

  .kpi-value {
    font-size: var(--text-display-md);
    font-weight: 600;
    color: var(--color-ink-primary);
    margin: 0 0 var(--space-1);
    font-variant-numeric: tabular-nums;
    line-height: 1;
  }

  .kpi-delta {
    font-size: var(--text-caption);
    margin: 0;
  }

  .kpi-delta.up {
    color: var(--color-success);
  }

  .kpi-delta.muted {
    color: var(--color-ink-muted);
  }

  .chart-grid {
    display: grid;
    grid-template-columns: 1.6fr 1fr;
    gap: var(--space-4);
    align-items: start;
  }

  @media (max-width: 900px) {
    .chart-grid {
      grid-template-columns: 1fr;
    }
  }

  .card {
    background: var(--color-bg-surface);
    border: 1px solid var(--color-border-subtle);
    border-radius: var(--radius-md);
    padding: var(--space-5);
  }

  .card-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: var(--space-4);
  }

  .card-header h2 {
    font-size: var(--text-title);
    font-weight: 600;
    margin: 0;
  }

  :global(.card-link) {
    font-size: var(--text-body-sm);
    font-weight: 500;
  }

  /* Bar chart */
  .bar-chart {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
  }

  .bar-row {
    display: grid;
    grid-template-columns: 140px 1fr 100px;
    align-items: center;
    gap: var(--space-3);
  }

  .bar-label {
    display: flex;
    align-items: center;
    gap: var(--space-1-5);
    font-size: var(--text-body-sm);
    color: var(--color-ink-secondary);
  }

  .bar-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    flex-shrink: 0;
  }

  .bar-count {
    color: var(--color-ink-muted);
    font-size: var(--text-caption);
  }

  .bar-track {
    height: 8px;
    background: var(--color-bg-sunken);
    border-radius: var(--radius-full);
    overflow: hidden;
  }

  .bar-fill {
    height: 100%;
    border-radius: var(--radius-full);
    transition: width var(--duration-long) var(--ease-decelerate);
  }

  .bar-value {
    font-size: var(--text-body-sm);
    color: var(--color-ink-primary);
    font-variant-numeric: tabular-nums;
    text-align: right;
  }

  /* Sparkline */
  .sparkline-wrapper {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
  }

  .sparkline {
    width: 100%;
    height: 80px;
    display: block;
  }

  .sparkline-labels {
    display: flex;
    justify-content: space-between;
  }

  /* Recent deals */
  .recent-list {
    display: flex;
    flex-direction: column;
    gap: var(--space-1);
  }

  :global(.recent-row) {
    display: grid;
    grid-template-columns: 1fr 160px 120px;
    align-items: center;
    gap: var(--space-3);
    padding: var(--space-2) var(--space-3);
    border-radius: var(--radius-sm);
    transition: background-color var(--duration-quick) var(--ease-standard);
  }

  :global(.recent-row:hover) {
    background: var(--color-bg-hover);
  }

  .recent-name {
    font-size: var(--text-body-sm);
    font-weight: 500;
    color: var(--color-ink-primary);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .recent-stage {
    display: flex;
    align-items: center;
    gap: var(--space-1-5);
    font-size: var(--text-body-sm);
    color: var(--color-ink-secondary);
  }

  .stage-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
  }

  .recent-amount {
    font-size: var(--text-body-sm);
    font-weight: 600;
    color: var(--color-ink-brand);
    text-align: right;
    font-variant-numeric: tabular-nums;
  }
</style>
