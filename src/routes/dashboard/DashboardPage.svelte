<script lang="ts">
  /**
   * DashboardPage — island-style KPI cards + hand-rolled SVG charts.
   * No chart library — all charts are inline SVG (≤1KB each).
   *
   * Source: research/12-analytics-reporting.md, research/05-design-system.md
   */
  import Link from '$lib/components/layout/Link.svelte';
  import { Badge } from '$lib/components/ui/badge';
  import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
  } from '$lib/components/ui/card';
  import {
    deals,
    stages,
    contacts,
    companies,
    formatCurrency,
  } from '$lib/stores/mock-data.svelte';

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

  // 14-day activity sparkline
  const activityData = $derived(
    Array.from({ length: 14 }, (_, i) => {
      const seed = (i * 7 + 13) % 11;
      return 3 + (seed % 8);
    }),
  );
  const maxActivity = $derived(Math.max(...activityData, 1));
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

<div class="dashboard">
  <header class="dash-header">
    <div>
      <h1 class="page-title">Dashboard</h1>
      <p class="subtitle">Welcome back, Artem. Here's what's happening.</p>
    </div>
    <Badge variant="success" class="live-badge">
      <span class="live-dot"></span>
      Live · realtime
    </Badge>
  </header>

  <!-- KPI cards (4 islands) -->
  <div class="kpi-grid">
    <Card class="kpi-card">
      <CardContent class="kpi-content">
        <p class="kpi-label">Weighted pipeline</p>
        <p class="kpi-value">{formatCurrency(weightedPipeline)}</p>
        <p class="kpi-delta up">▲ 12% vs last month</p>
      </CardContent>
    </Card>
    <Card class="kpi-card">
      <CardContent class="kpi-content">
        <p class="kpi-label">Open pipeline</p>
        <p class="kpi-value">{formatCurrency(totalPipeline)}</p>
        <p class="kpi-delta muted">{openDeals} open deals</p>
      </CardContent>
    </Card>
    <Card class="kpi-card">
      <CardContent class="kpi-content">
        <p class="kpi-label">Closed won (YTD)</p>
        <p class="kpi-value">{formatCurrency(wonAmount)}</p>
        <p class="kpi-delta up">▲ 23% vs last year</p>
      </CardContent>
    </Card>
    <Card class="kpi-card">
      <CardContent class="kpi-content">
        <p class="kpi-label">Contacts</p>
        <p class="kpi-value">{contacts.length}</p>
        <p class="kpi-delta muted">{companies.length} companies</p>
      </CardContent>
    </Card>
  </div>

  <!-- Charts row -->
  <div class="chart-grid">
    <Card class="chart-card">
      <CardHeader class="chart-header">
        <CardTitle>Pipeline by stage</CardTitle>
        <Link href="/deals" class="chart-link">View deals →</Link>
      </CardHeader>
      <CardContent>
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
      </CardContent>
    </Card>

    <Card class="chart-card">
      <CardHeader class="chart-header">
        <CardTitle>Activity (14 days)</CardTitle>
        <span class="chart-meta"
          >{activityData.reduce((a, b) => a + b, 0)} events</span
        >
      </CardHeader>
      <CardContent>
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
                  stop-color="hsl(var(--primary))"
                  stop-opacity="0.3"
                />
                <stop
                  offset="100%"
                  stop-color="hsl(var(--primary))"
                  stop-opacity="0"
                />
              </linearGradient>
            </defs>
            <polygon
              points="0,32 {sparkPoints} 100,32"
              fill="url(#spark-grad)"
            />
            <polyline
              points={sparkPoints}
              fill="none"
              stroke="hsl(var(--primary))"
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
      </CardContent>
    </Card>
  </div>

  <!-- Recent deals -->
  <Card class="recent-card">
    <CardHeader class="chart-header">
      <CardTitle>Recent deals</CardTitle>
      <Link href="/deals" class="chart-link">View all →</Link>
    </CardHeader>
    <CardContent>
      <div class="recent-list">
        {#each deals.slice(0, 6) as deal (deal._id)}
          {@const stage = stages.find((s) => s._id === deal.stageId)}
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
        {/each}
      </div>
    </CardContent>
  </Card>
</div>

<style>
  .dashboard {
    padding: 20px;
    overflow-y: auto;
    height: 100%;
  }

  .dash-header {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    margin-bottom: 20px;
  }

  .page-title {
    font-size: 22px;
    font-weight: 600;
    color: hsl(var(--foreground));
    margin: 0 0 2px;
  }

  .subtitle {
    font-size: 13px;
    color: hsl(var(--muted-foreground));
    margin: 0;
  }

  :global(.live-badge) {
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }

  .live-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: hsl(var(--success));
    animation: pulse 2s ease-in-out infinite;
  }

  @keyframes pulse {
    0%,
    100% {
      opacity: 1;
    }
    50% {
      opacity: 0.4;
    }
  }

  .kpi-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 10px;
    margin-bottom: 10px;
  }

  @media (max-width: 900px) {
    .kpi-grid {
      grid-template-columns: repeat(2, 1fr);
    }
  }

  :global(.kpi-card) {
    padding: 0;
  }

  :global(.kpi-content) {
    padding: 16px 18px !important;
  }

  .kpi-label {
    font-size: 11px;
    font-weight: 600;
    color: hsl(var(--muted-foreground));
    text-transform: uppercase;
    letter-spacing: 0.06em;
    margin: 0 0 8px;
  }

  .kpi-value {
    font-size: 24px;
    font-weight: 600;
    color: hsl(var(--foreground));
    margin: 0 0 4px;
    font-variant-numeric: tabular-nums;
    line-height: 1;
  }

  .kpi-delta {
    font-size: 12px;
    margin: 0;
  }

  .kpi-delta.up {
    color: hsl(var(--success));
  }

  .kpi-delta.muted {
    color: hsl(var(--muted-foreground));
  }

  .chart-grid {
    display: grid;
    grid-template-columns: 1.6fr 1fr;
    gap: 10px;
    margin-bottom: 10px;
  }

  @media (max-width: 900px) {
    .chart-grid {
      grid-template-columns: 1fr;
    }
  }

  :global(.chart-header) {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 16px 18px 12px !important;
  }

  :global(.chart-link) {
    font-size: 12px;
    font-weight: 500;
    color: hsl(var(--primary));
    text-decoration: none;
  }

  .chart-meta {
    font-size: 12px;
    color: hsl(var(--muted-foreground));
  }

  /* Bar chart */
  .bar-chart {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .bar-row {
    display: grid;
    grid-template-columns: 130px 1fr 90px;
    align-items: center;
    gap: 10px;
  }

  .bar-label {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 12px;
    color: hsl(var(--muted-foreground));
  }

  .bar-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    flex-shrink: 0;
  }

  .bar-count {
    color: hsl(var(--muted-foreground));
    font-size: 11px;
  }

  .bar-track {
    height: 8px;
    background: hsl(var(--muted));
    border-radius: 9999px;
    overflow: hidden;
  }

  .bar-fill {
    height: 100%;
    border-radius: 9999px;
    transition: width 320ms cubic-bezier(0.05, 0.7, 0.1, 1);
  }

  .bar-value {
    font-size: 12px;
    color: hsl(var(--foreground));
    font-variant-numeric: tabular-nums;
    text-align: right;
  }

  /* Sparkline */
  .sparkline-wrapper {
    display: flex;
    flex-direction: column;
    gap: 8px;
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

  .muted {
    color: hsl(var(--muted-foreground));
    font-size: 11px;
  }

  /* Recent deals */
  .recent-list {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  :global(.recent-row) {
    display: grid;
    grid-template-columns: 1fr 140px 100px;
    align-items: center;
    gap: 10px;
    padding: 8px 10px;
    border-radius: 6px;
    text-decoration: none;
    color: inherit;
    transition: background-color 90ms;
  }

  :global(.recent-row:hover) {
    background: hsl(var(--secondary));
  }

  .recent-name {
    font-size: 13px;
    font-weight: 500;
    color: hsl(var(--foreground));
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .recent-stage {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 12px;
    color: hsl(var(--muted-foreground));
  }

  .stage-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
  }

  .recent-amount {
    font-size: 13px;
    font-weight: 600;
    color: hsl(var(--primary));
    text-align: right;
    font-variant-numeric: tabular-nums;
  }
</style>
