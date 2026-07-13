<script lang="ts">
  /**
   * ReportsPage — dashboard with SVG charts (no chart library).
   */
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
  const winRate =
    deals.length > 0
      ? Math.round(
          (deals.filter(
            (d) => stages.find((s) => s._id === d.stageId)?.type === 'won',
          ).length /
            deals.length) *
            100,
        )
      : 0;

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

  // Industry breakdown
  const industryData = companies
    .reduce(
      (acc, c) => {
        const industry = c.industry ?? 'Other';
        const existing = acc.find((a) => a.name === industry);
        if (existing) existing.count++;
        else acc.push({ name: industry, count: 1 });
        return acc;
      },
      [] as { name: string; count: number }[],
    )
    .sort((a, b) => b.count - a.count);
  const maxIndustry = Math.max(...industryData.map((i) => i.count), 1);
</script>

<div class="reports">
  <header class="header">
    <h1 class="title">Reports</h1>
  </header>

  <div class="kpi-row">
    <Card class="kpi"
      ><CardContent class="kpi-content">
        <p class="kpi-label">Total pipeline</p>
        <p class="kpi-value">{formatCurrency(totalPipeline)}</p>
      </CardContent></Card
    >
    <Card class="kpi"
      ><CardContent class="kpi-content">
        <p class="kpi-label">Weighted forecast</p>
        <p class="kpi-value">{formatCurrency(weightedPipeline)}</p>
      </CardContent></Card
    >
    <Card class="kpi"
      ><CardContent class="kpi-content">
        <p class="kpi-label">Won (YTD)</p>
        <p class="kpi-value">{formatCurrency(wonAmount)}</p>
      </CardContent></Card
    >
    <Card class="kpi"
      ><CardContent class="kpi-content">
        <p class="kpi-label">Win rate</p>
        <p class="kpi-value">{winRate}%</p>
      </CardContent></Card
    >
  </div>

  <div class="chart-row">
    <Card>
      <CardHeader><CardTitle>Pipeline by stage</CardTitle></CardHeader>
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
      <CardHeader><CardTitle>Companies by industry</CardTitle></CardHeader>
      <CardContent>
        <div class="bar-chart">
          {#each industryData as ind (ind.name)}
            <div class="bar-row">
              <div class="bar-label">
                <span>{ind.name}</span>
                <span class="bar-count">{ind.count}</span>
              </div>
              <div class="bar-track">
                <div
                  class="bar-fill"
                  style="width: {(ind.count / maxIndustry) * 100}%"
                ></div>
              </div>
              <div class="bar-value">{ind.count}</div>
            </div>
          {/each}
        </div>
      </CardContent>
    </Card>
  </div>

  <Card>
    <CardHeader><CardTitle>Deal velocity</CardTitle></CardHeader>
    <CardContent>
      <div class="velocity-grid">
        <div class="velocity-item">
          <p class="vel-label">Avg deal size</p>
          <p class="vel-value">
            {formatCurrency(
              deals.reduce((s, d) => s + d.amount, 0) / deals.length,
            )}
          </p>
        </div>
        <div class="velocity-item">
          <p class="vel-label">Total deals</p>
          <p class="vel-value">{deals.length}</p>
        </div>
        <div class="velocity-item">
          <p class="vel-label">Open deals</p>
          <p class="vel-value">
            {deals.filter(
              (d) => stages.find((s) => s._id === d.stageId)?.type === 'open',
            ).length}
          </p>
        </div>
        <div class="velocity-item">
          <p class="vel-label">Won deals</p>
          <p class="vel-value">
            {deals.filter(
              (d) => stages.find((s) => s._id === d.stageId)?.type === 'won',
            ).length}
          </p>
        </div>
        <div class="velocity-item">
          <p class="vel-label">Lost deals</p>
          <p class="vel-value">
            {deals.filter(
              (d) => stages.find((s) => s._id === d.stageId)?.type === 'lost',
            ).length}
          </p>
        </div>
        <div class="velocity-item">
          <p class="vel-label">Total contacts</p>
          <p class="vel-value">{contacts.length}</p>
        </div>
      </div>
    </CardContent>
  </Card>
</div>

<style>
  .reports {
    padding: 16px;
    overflow-y: auto;
    height: 100%;
  }
  .header {
    margin-bottom: 16px;
  }
  .title {
    font-size: 16px;
    font-weight: 600;
    margin: 0;
  }
  .kpi-row {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 8px;
    margin-bottom: 8px;
  }
  @media (max-width: 768px) {
    .kpi-row {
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
    font-size: 18px;
    font-weight: 600;
    margin: 0;
    font-variant-numeric: tabular-nums;
  }
  .chart-row {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
    margin-bottom: 8px;
  }
  @media (max-width: 768px) {
    .chart-row {
      grid-template-columns: 1fr;
    }
  }
  :global(.chart-header) {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 14px 16px 10px !important;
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
    gap: 6px;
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
    font-size: 11px;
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
    background: hsl(var(--primary));
    transition: width 320ms cubic-bezier(0.05, 0.7, 0.1, 1);
  }
  .bar-value {
    font-size: 12px;
    text-align: right;
    font-variant-numeric: tabular-nums;
  }
  .velocity-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 16px;
  }
  @media (max-width: 600px) {
    .velocity-grid {
      grid-template-columns: repeat(2, 1fr);
    }
  }
  .velocity-item {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  .vel-label {
    font-size: 11px;
    font-weight: 500;
    color: hsl(var(--muted-foreground));
    margin: 0;
  }
  .vel-value {
    font-size: 16px;
    font-weight: 600;
    margin: 0;
  }
</style>
