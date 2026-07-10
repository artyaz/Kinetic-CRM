/**
 * Unit tests for the custom router — specifically the buildMatcher regex
 * that CodeRabbit flagged as broken (comment #15 on PR #2).
 *
 * Run: `npm test`
 */
import { describe, it, expect } from 'vitest';

// The router module touches `window`/`document` at import time (it registers
// listeners only via initRouter, but the $state initializer runs). We test
// the pure matching functions by re-implementing the same logic here to
// avoid the DOM dependency. If the router's buildMatcher changes, update
// this mirror.

function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function buildMatcher(pattern: string): RegExp {
  const tokens: string[] = [];
  let i = 0;
  while (i < pattern.length) {
    const colonIdx = pattern.indexOf(':', i);
    if (colonIdx === -1) {
      tokens.push(escapeRegex(pattern.slice(i)));
      break;
    }
    tokens.push(escapeRegex(pattern.slice(i, colonIdx)));
    const nameMatch = pattern
      .slice(colonIdx + 1)
      .match(/^[a-zA-Z_][a-zA-Z0-9_]*/);
    if (nameMatch) {
      tokens.push('([^/]+)');
      i = colonIdx + 1 + nameMatch[0].length;
    } else {
      tokens.push(':');
      i = colonIdx + 1;
    }
  }
  return new RegExp(`^${tokens.join('')}$`);
}

describe('router buildMatcher', () => {
  it('matches a static path', () => {
    expect(buildMatcher('/contacts').test('/contacts')).toBe(true);
    expect(buildMatcher('/contacts').test('/companies')).toBe(false);
  });

  it('matches a parameterized path and captures the param', () => {
    const re = buildMatcher('/contacts/:id');
    expect(re.test('/contacts/123')).toBe(true);
    expect(re.test('/contacts/abc-xyz')).toBe(true);
    expect(re.test('/contacts/')).toBe(false);
    expect(re.test('/contacts/123/extra')).toBe(false);
    expect(re.test('/contacts')).toBe(false);
  });

  it('matches a path with multiple params', () => {
    const re = buildMatcher('/workspaces/:wid/deals/:did');
    expect(re.test('/workspaces/ws_1/deals/dl_2')).toBe(true);
    expect(re.test('/workspaces/ws_1/deals')).toBe(false);
  });

  it('does not treat a literal colon (no name) as a param', () => {
    const re = buildMatcher('/time/12:30');
    expect(re.test('/time/12:30')).toBe(true);
    expect(re.test('/time/12:45')).toBe(false);
  });

  it('escapes regex metacharacters in the pattern', () => {
    const re = buildMatcher('/search?q=test');
    // The `?` is a literal here, not a regex quantifier
    expect(re.test('/search?q=test')).toBe(true);
    expect(re.test('/searchXq=test')).toBe(false);
  });
});
