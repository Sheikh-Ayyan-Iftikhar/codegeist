import test from 'node:test';
import assert from 'node:assert/strict';

import { analyzeIssue, RULES } from '../../src/backend/analysis/engine.ts';

function makeIssue(overrides = {}) {
  return {
    key: 'ABC-1',
    summary: 'Implement login flow for dashboard',
    description: 'Users need to sign in with email and password so they can access their dashboard securely. Acceptance Criteria: user can sign in with valid credentials and sees dashboard.',
    issueType: 'Story',
    status: { name: 'To Do', category: 'To Do' },
    priority: 'High',
    assignee: { accountId: 'u1', displayName: 'Alice' },
    reporter: { accountId: 'u2', displayName: 'Bob' },
    labels: ['auth'],
    components: ['backend'],
    ...overrides
  };
}

test('analyzeIssue returns READY when all rules pass', () => {
  const result = analyzeIssue(makeIssue(), { analyzedAt: '2026-01-01T00:00:00.000Z' });
  assert.equal(result.issueKey, 'ABC-1');
  assert.equal(result.readiness, 'READY');
  assert.equal(result.errors.length, 0);
  assert.equal(result.summary.total, 9);
  assert.equal(result.summary.failed, 0);
  assert.equal(result.summary.passed, 9);
  assert.equal(result.meta.engineVersion, 'phase2-v1');
});

test('analyzeIssue returns NOT READY when a critical rule fails', () => {
  const result = analyzeIssue(makeIssue({ description: null }));
  assert.equal(result.readiness, 'NOT READY');
  assert.ok(result.summary.critical >= 1);
  const r003 = result.results.find((r) => r.ruleId === 'R-003');
  assert.equal(r003?.passed, false);
});

test('analyzeIssue returns NEEDS ATTENTION when only warning fails', () => {
  const result = analyzeIssue(makeIssue({ summary: 'Bug' })); // R-002 warning
  assert.equal(result.readiness, 'NEEDS ATTENTION');
  assert.equal(result.summary.critical, 0);
  assert.ok(result.summary.warning >= 1);
});

test('analyzeIssue returns READY when only info rules fail', () => {
  const result = analyzeIssue(makeIssue({ priority: null, assignee: null, labels: [], components: [], issueType: null }));
  // description has AC label so R-005 passes; summary is specific; description present and long enough
  assert.equal(result.readiness, 'READY');
  assert.equal(result.summary.critical, 0);
  assert.equal(result.summary.warning, 0);
  assert.ok(result.summary.info > 0);
});

test('analyzeIssue is deterministic for same input', () => {
  const input = makeIssue({ priority: null });
  const a = analyzeIssue(input, { analyzedAt: '2026-01-01T00:00:00.000Z' });
  const b = analyzeIssue(input, { analyzedAt: '2026-01-01T00:00:00.000Z' });
  assert.deepEqual(a, b);
});

test('D7: rule execution failure yields UNKNOWN and preserves successful results', () => {
  const original = RULES[1].evaluate;
  RULES[1].evaluate = () => {
    throw new Error('boom');
  };
  try {
    const result = analyzeIssue(makeIssue(), { analyzedAt: '2026-01-01T00:00:00.000Z' });
    assert.equal(result.readiness, 'UNKNOWN');
    assert.equal(result.results.length, 8); // other 8 rules preserved
    assert.equal(result.errors.length, 1);
    assert.equal(result.errors[0].code, 'RULE_EXECUTION_ERROR');
    assert.equal(result.errors[0].ruleId, 'R-002');
    assert.match(result.errors[0].message, /boom/);
  } finally {
    RULES[1].evaluate = original;
  }
});

test('invalid input returns UNKNOWN with INVALID_INPUT error', () => {
  const result = analyzeIssue(null);
  assert.equal(result.readiness, 'UNKNOWN');
  assert.equal(result.results.length, 0);
  assert.equal(result.errors[0].code, 'INVALID_INPUT');
});
