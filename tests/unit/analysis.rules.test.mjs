import test from 'node:test';
import assert from 'node:assert/strict';

import { normalizeIssue, RULES } from '../../src/backend/analysis/engine.ts';

function makeIssue(overrides = {}) {
  return {
    key: 'ABC-1',
    summary: 'Implement login flow',
    description: 'Users need to sign in with email and password so they can access their dashboard securely and manage their account settings.',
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

function rule(id) {
  const r = RULES.find((x) => x.ruleId === id);
  if (!r) throw new Error(`Missing rule ${id}`);
  return r;
}

function evalRule(id, overrides = {}) {
  return rule(id).evaluate(normalizeIssue(makeIssue(overrides)));
}

test('R-001 Summary present', () => {
  assert.equal(evalRule('R-001', { summary: 'Add login' }).passed, true);
  assert.equal(evalRule('R-001', { summary: '' }).passed, false);
  assert.equal(evalRule('R-001', { summary: '   ' }).passed, false);
  assert.equal(evalRule('R-001', { summary: null }).passed, false);
  assert.equal(rule('R-001').severity, 'critical');
});

test('R-002 generic-only summary (no 10-char threshold)', () => {
  for (const bad of ['Bug', 'issue', 'TASK', 'update!!!', '[task]']) {
    const res = evalRule('R-002', { summary: bad });
    assert.equal(res.passed, false, `expected fail for ${bad}`);
    assert.equal(res.severity, 'warning');
  }
  for (const good of ['Bug fix login', 'Update payment API', 'Task 123 cleanup', 'Fix']) {
    const res = evalRule('R-002', { summary: good });
    assert.equal(res.passed, true, `expected pass for ${good}`);
  }
  // blank summary is skipped (R-001 handles)
  const skipped = evalRule('R-002', { summary: '   ' });
  assert.equal(skipped.passed, true);
  assert.match(skipped.message, /Skipped/i);
});

test('R-003 Description present', () => {
  assert.equal(evalRule('R-003', { description: 'Some detail' }).passed, true);
  assert.equal(evalRule('R-003', { description: null }).passed, false);
  assert.equal(evalRule('R-003', { description: '' }).passed, false);
  assert.equal(evalRule('R-003', { description: '   ' }).passed, false);
  assert.equal(rule('R-003').severity, 'critical');
});

test('R-004 Description minimum detail (info, <15 words)', () => {
  const short = evalRule('R-004', { description: 'Fix the login bug please now.' }); // 6 words
  assert.equal(short.passed, false);
  assert.equal(short.severity, 'info');
  const long = evalRule('R-004', { description: 'Users need to sign in with email and password so they can access their dashboard securely and manage account.' });
  assert.equal(long.passed, true);
  // missing description skipped (covered by R-003)
  const missing = evalRule('R-004', { description: null });
  assert.equal(missing.passed, true);
  assert.match(missing.message, /Skipped/i);
});

test('R-005 Acceptance criteria detected (safeguarded heuristic)', () => {
  const heading = evalRule('R-005', { description: 'Do thing.\nAcceptance Criteria:\n- works' });
  assert.equal(heading.passed, true);
  assert.match(heading.evidence, /signal:label/);

  const gwt = evalRule('R-005', { description: 'Given a user When they login Then they see dashboard' });
  assert.equal(gwt.passed, true);
  assert.match(gwt.evidence, /signal:gwt/);

  const onlyGiven = evalRule('R-005', { description: 'Given a user logs in' });
  assert.equal(onlyGiven.passed, false);

  const bulletsOnly = evalRule('R-005', { description: '- do this\n- do that' });
  assert.equal(bulletsOnly.passed, false);

  const shouldMustOnly = evalRule('R-005', { description: 'It should work and must be fast' });
  assert.equal(shouldMustOnly.passed, false);

  const missing = evalRule('R-005', { description: null });
  assert.equal(missing.passed, false);
  assert.match(missing.evidence, /description missing/);
  assert.equal(rule('R-005').severity, 'warning');
});

test('R-006 Issue type present', () => {
  assert.equal(evalRule('R-006', { issueType: 'Story' }).passed, true);
  assert.equal(evalRule('R-006', { issueType: null }).passed, false);
  assert.equal(evalRule('R-006', { issueType: '' }).passed, false);
  assert.equal(rule('R-006').severity, 'info');
});

test('R-007 Priority present', () => {
  assert.equal(evalRule('R-007', { priority: 'High' }).passed, true);
  assert.equal(evalRule('R-007', { priority: null }).passed, false);
  assert.equal(evalRule('R-007', { priority: '' }).passed, false);
  assert.equal(rule('R-007').severity, 'info');
});

test('R-008 Assignee present', () => {
  assert.equal(evalRule('R-008', { assignee: { accountId: 'u1', displayName: 'Alice' } }).passed, true);
  assert.equal(evalRule('R-008', { assignee: null }).passed, false);
  assert.equal(rule('R-008').severity, 'info');
});

test('R-009 Context signals present', () => {
  assert.equal(evalRule('R-009', { labels: ['a'], components: [] }).passed, true);
  assert.equal(evalRule('R-009', { labels: [], components: ['x'] }).passed, true);
  assert.equal(evalRule('R-009', { labels: [], components: [] }).passed, false);
  assert.equal(evalRule('R-009', { labels: null, components: null }).passed, false);
  assert.equal(rule('R-009').severity, 'info');
});

test('Rule set is complete and in fixed order', () => {
  assert.deepEqual(RULES.map((r) => r.ruleId), ['R-001','R-002','R-003','R-004','R-005','R-006','R-007','R-008','R-009']);
});
