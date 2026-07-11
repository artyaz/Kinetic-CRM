#!/usr/bin/env node
/**
 * Bundle size checker — enforces ≤14KB gzipped per route, ≤6KB shell,
 * ≤14KB vendor. Fails CI if any chunk exceeds its budget.
 *
 * Source: research/07-svelte-vite-14kb.md, research/16-testing-deploy.md
 */
import { readdirSync, statSync, readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, '..');
const distDir = join(root, 'dist');
const budgetPath = join(root, 'scripts', 'budget.json');

let budget;
try {
  budget = JSON.parse(readFileSync(budgetPath, 'utf-8'));
} catch (err) {
  console.error('✖ Could not read scripts/budget.json:', err.message);
  process.exit(2);
}

const shellBudget = budget.shellGzBudget ?? 6144;
const vendorBudget = budget.vendorGzBudget ?? 14336;
const routeBudget = budget.routeGzBudget ?? 14336;
const totalBudget = budget.totalGzBudget ?? 102400;

/**
 * Recursively list all files in dist/assets (or dist).
 */
function listJsFiles(dir) {
  const out = [];
  let entries;
  try {
    entries = readdirSync(dir);
  } catch {
    return out;
  }
  for (const entry of entries) {
    const full = join(dir, entry);
    const st = statSync(full);
    if (st.isDirectory()) {
      out.push(...listJsFiles(full));
    } else if (entry.endsWith('.js')) {
      out.push(full);
    }
  }
  return out;
}

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

/**
 * Classify a chunk by filename.
 * - vendor: matches known vendor chunk names (svelte, convex, etc.)
 * - route: matches a known route page name
 * - shell: everything else (index/main, app shell)
 */
function classify(relName) {
  if (/^(svelte|convex|vendor|react|preact|vue)/i.test(relName)) {
    return 'vendor';
  }
  if (
    /(contacts|companies|deals|tasks|activities|reports|settings|dashboard|auth|login|contactdetail|companydetail|dealdetail)/i.test(
      relName,
    )
  ) {
    return 'route';
  }
  return 'shell';
}

const files = listJsFiles(distDir);
if (files.length === 0) {
  console.error('✖ No JS files found in dist/. Did the build run?');
  process.exit(2);
}

let totalGz = 0;
let failed = false;
const rows = [];

for (const file of files) {
  const raw = readFileSync(file);
  const gz = gzipSync(raw);
  const gzSize = gz.length;
  totalGz += gzSize;

  const rel = file.replace(distDir + '/', '');
  // For classification, use just the filename (no assets/ prefix)
  const basename = rel.split('/').pop() ?? rel;
  const kind = classify(basename);
  const limit =
    kind === 'vendor' ? vendorBudget : kind === 'route' ? routeBudget : shellBudget;
  const pct = (gzSize / limit) * 100;
  const ok = gzSize <= limit;
  if (!ok) failed = true;
  rows.push({
    file: rel,
    raw: raw.length,
    gz: gzSize,
    limit,
    pct: pct.toFixed(0),
    ok,
    kind,
  });
}

// Print a table
const pad = (s, n) => String(s).padEnd(n);
console.log('\nKinetic-CRM Bundle Size Report');
console.log('================================');
console.log(
  pad('FILE', 50) +
    pad('RAW', 10) +
    pad('GZ', 10) +
    pad('LIMIT', 10) +
    pad('%', 6) +
    pad('KIND', 8) +
    'STATUS',
);
console.log('-'.repeat(104));
for (const r of rows) {
  console.log(
    pad(r.file.slice(0, 48), 50) +
      pad(formatBytes(r.raw), 10) +
      pad(formatBytes(r.gz), 10) +
      pad(formatBytes(r.limit), 10) +
      pad(r.pct + '%', 6) +
      pad(r.kind, 8) +
      (r.ok ? '✓' : '✖ OVER'),
  );
}
console.log('-'.repeat(104));
const totalPct = ((totalGz / totalBudget) * 100).toFixed(0);
const totalOk = totalGz <= totalBudget;
if (!totalOk) failed = true;
console.log(
  `Total gzipped: ${formatBytes(totalGz)} / ${formatBytes(totalBudget)} ` +
    `(${totalPct}%) ${totalOk ? '✓' : '✖ OVER'}`,
);
console.log(
  `Shell: ${formatBytes(shellBudget)} | Vendor: ${formatBytes(vendorBudget)} | Route: ${formatBytes(routeBudget)}`,
);

if (failed) {
  console.error(
    '\n✖ Bundle size check FAILED — at least one chunk exceeds its budget' +
      ' or the total first-paint budget was exceeded.',
  );
  console.error(
    '  Options: reduce deps, code-split further, lazy-load heavy components,',
  );
  console.error('  or update scripts/budget.json if the budget genuinely changed.');
  process.exit(1);
} else {
  console.log('\n✓ All chunks within budget, total first-paint within budget.');
}
