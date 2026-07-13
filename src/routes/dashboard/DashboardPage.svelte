<script lang="ts">
  /**
   * DashboardPage — KPI cards + SVG charts. Lucide icons.
   */
  import Link from '$lib/components/layout/Link.svelte';
  import { Badge } from '$lib/components/ui/badge';
  import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
  } from '$lib/components/ui/card';
  import { TrendingUp, ArrowRight } from '@lucide/svelte';
  import {
    deals,
    stages,
    contacts,
    companies,
    formatCurrency,
  } from '$lib/stores/data';

  const totalPipeline = deals
    .filter((d) => stages.find((s) => s._id === d.stageId)?.type === 'open')
    .reduce((s, d) => s + d.amount, 0);
  const weightedPipeline = deals
    .filter((d) => stages.find((s) => s._id === d.stageId)?.type === 'open')
    .reduce((s, d) => s + d.amount * d.probability, 0);
  const wonAmount = deals
    .filter((d) => stages.find((s) => s._id === d.stageId)?.type === 'won')
    .reduce((s, d) => s + d.amount, 0);
  const openDeals = deals.filter(
    (d) => stages.find((s) => s._id === d.stageId)?.type === 'open',
  ).length;

  const openStages = stages.filter((s) => s.type === 'open');
  const stageData = openStages.map((s) => ({
    name: s.name,
    color: s.color,
    count: deals.filter((d) => d.stageId === s._id).length,
    sum: deals
      .filter((d) => d.stageId === s._id)
      .reduce((sum, d) => sum + d.amount, 0),
  }));
  const maxStageSum = Math.max(...stageData.map((s) => s.sum), 1);

  const activityData = Array.from(
    { length: 14 },
    (_, i) => 3 + (((i * 7 + 13) % 11) % 8),
  );
  const maxActivity = Math.max(...activityData, 1);
  const sparkPoints = activityData
    .map(
      (v, i) =>
        `${(i / (activityData.length - 1)) * 100},${30 - (v / maxActivity) * 28 - 1}`,
    )
    .join(' ');
</script>

<div class="dashboard">
  <header class="header">
    <div>
      <h1 class="title">Dashboard</h1>
      <p class="subtitle">Welcome back, Artem.</p>
    </div>
    <Badge variant="success" class="live-badge"
      ><span class="live-dot"></span>Live</Badge
    >
  </header>

  <div class="kpi-grid">
    <Card class="kpi"
      ><CardContent class="kpi-content">
        <p class="kpi-label">Weighted pipeline</p>
        <p class="kpi-value">{formatCurrency(weightedPipeline)}</p>
        <p class="kpi-delta up">
          <TrendingUp size={11} strokeWidth={2} /> 12% vs last month
        </p>
      </CardContent></Card
    >
    <Card class="kpi"
      ><CardContent class="kpi-content">
        <p class="kpi-label">Open pipeline</p>
        <p class="kpi-value">{formatCurrency(totalPipeline)}</p>
        <p class="kpi-delta muted">{openDeals} open deals</p>
      </CardContent></Card
    >
    <Card class="kpi"
      ><CardContent class="kpi-content">
        <p class="kpi-label">Closed won (YTD)</p>
        <p class="kpi-value">{formatCurrency(wonAmount)}</p>
        <p class="kpi-delta up">
          <TrendingUp size={11} strokeWidth={2} /> 23% vs last year
        </p>
      </CardContent></Card
    >
    <Card class="kpi"
      ><CardContent class="kpi-content">
        <p class="kpi-label">Contacts</p>
        <p class="kpi-value">{contacts.length}</p>
        <p class="kpi-delta muted">{companies.length} companies</p>
      </CardContent></Card
    >
  </div>

  <div class="chart-grid">
    <Card>
      <CardHeader class="chart-header">
        <CardTitle>Pipeline by stage</CardTitle>
        <Link href="/deals" class="chart-link"
          >View deals <ArrowRight size={11} strokeWidth={2} /></Link
        >
      </CardHeader>
      <CardContent>
        <div class="bar-chart">
          {#each stageData as stage (stage.name)}
            <div class="bar-row">
              <div class="bar-label">
                <span class="bar-dot" style="background: {stage.color}"></span>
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

    <Card>
      <CardHeader class="chart-header">
        <CardTitle>Activity (14 days)</CardTitle>
        <span class="chart-meta"
          >{activityData.reduce((a, b) => a + b, 0)} events</span
        >
      </CardHeader>
      <CardContent>
        <div class="spark-wrap">
          <svg
            class="sparkline"
            viewBox="0 0 100 32"
            preserveAspectRatio="none"
            role="img"
            aria-label="Activity over 14 days"
          >
            <defs>
              <linearGradient id="spark-grad" x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="0%"
                  stop-color="hsl(var(--primary))"
                  stop-opacity="0.2"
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
          <div class="spark-labels">
            <span class="muted">14d ago</span><span class="muted">Today</span>
          </div>
        </div>
      </CardContent>
    </Card>
  </div>

  <Card>
    <CardHeader class="chart-header">
      <CardTitle>Recent deals</CardTitle>
      <Link href="/deals" class="chart-link"
        >View all <ArrowRight size={11} strokeWidth={2} /></Link
      >
    </CardHeader>
    <CardContent>
      <div class="recent-list">
        {#each deals.slice(0, 6) as deal (deal._id)}
          {@const stage = stages.find((s) => s._id === deal.stageId)}
          <Link href={`/deals/${deal._id}`} class="recent-row">
            <span class="recent-name">{deal.name}</span>
            <span class="recent-stage">
              {#if stage}<span
                  class="stage-dot"
                  style="background: {stage.color}"
                ></span>{stage.name}{/if}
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
    padding: 16px;
    overflow-y: auto;
    height: 100%;
  }
  .header {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    margin-bottom: 16px;
  }
  .title {
    font-size: 18px;
    font-weight: 600;
    margin: 0 0 2px;
  }
  .subtitle {
    font-size: 12px;
    color: hsl(var(--muted-foreground));
    margin: 0;
  }
  :global(.live-badge) {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    font-size: 11px;
  }
  .live-dot {
    width: 5px;
    height: 5px;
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
      opacity: 0.3;
    }
  }
  .kpi-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 8px;
    margin-bottom: 8px;
  }
  @media (max-width: 768px) {
    .kpi-grid {
      grid-template-columns: repeat(2, 1fr);
    }
  }
  :global(.kpi-content) {
    padding: 14px 16px !important;
  }
  .kpi-label {
    font-size: 11px;
    font-weight: 500;
    color: hsl(var(--muted-foreground));
    margin: 0 0 4px;
  }
  .kpi-value {
    font-size: 20px;
    font-weight: 600;
    margin: 0 0 4px;
    font-variant-numeric: tabular-nums;
    line-height: 1;
  }
  .kpi-delta {
    font-size: 11px;
    margin: 0;
    display: flex;
    align-items: center;
    gap: 3px;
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
    gap: 8px;
    margin-bottom: 8px;
  }
  @media (max-width: 768px) {
    .chart-grid {
      grid-template-columns: 1fr;
    }
  }
  :global(.chart-header) {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 14px 16px 10px !important;
  }
  :global(.chart-link) {
    font-size: 11px;
    font-weight: 500;
    color: hsl(var(--primary));
    text-decoration: none;
    display: inline-flex;
    align-items: center;
    gap: 3px;
  }
  .chart-meta {
    font-size: 11px;
    color: hsl(var(--muted-foreground));
  }
  .bar-chart {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  .bar-row {
    display: grid;
    grid-template-columns: 120px 1fr 80px;
    align-items: center;
    gap: 8px;
  }
  .bar-label {
    display: flex;
    align-items: center;
    gap: 5px;
    font-size: 12px;
    color: hsl(var(--muted-foreground));
  }
  .bar-dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    flex-shrink: 0;
  }
  .bar-count {
    font-size: 10px;
    opacity: 0.7;
  }
  .bar-track {
    height: 6px;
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
    text-align: right;
    font-variant-numeric: tabular-nums;
  }
  .spark-wrap {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  .sparkline {
    width: 100%;
    height: 70px;
    display: block;
  }
  .spark-labels {
    display: flex;
    justify-content: space-between;
  }
  .muted {
    color: hsl(var(--muted-foreground));
    font-size: 10px;
  }
  .recent-list {
    display: flex;
    flex-direction: column;
    gap: 1px;
  }
  :global(.recent-row) {
    display: grid;
    grid-template-columns: 1fr 120px 100px;
    align-items: center;
    gap: 8px;
    padding: 7px 8px;
    border-radius: 5px;
    text-decoration: none;
    color: inherit;
    transition: background-color 90ms;
  }
  :global(.recent-row:hover) {
    background: hsl(var(--secondary));
  }
  .recent-name {
    font-size: 12px;
    font-weight: 500;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .recent-stage {
    display: flex;
    align-items: center;
    gap: 5px;
    font-size: 11px;
    color: hsl(var(--muted-foreground));
  }
  .stage-dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
  }
  .recent-amount {
    font-size: 12px;
    font-weight: 600;
    color: hsl(var(--primary));
    text-align: right;
    font-variant-numeric: tabular-nums;
  }
</style>
