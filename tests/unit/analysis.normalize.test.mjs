import test from 'node:test';
import assert from 'node:assert/strict';

import { normalizeIssue, detectAcceptanceCriteriaSignal, countWords } from '../../src/backend/analysis/engine.ts';

test('normalizeIssue trims and normalizes fields safely', () => {
  const normalized = normalizeIssue({
    key: ' ABC-1 ',
    summary: '  Fix login  ',
    description: '  Some description  ',
    issueType: ' Task ',
    status: { name: ' To Do ' },
    priority: ' High ',
    assignee: { accountId: 'u1', displayName: ' Alice ' },
    reporter: { accountId: 'u2', displayName: ' Bob ' },
    labels: [' bug ', '', 'frontend'],
    components: [' UI ', '']
  });

  assert.equal(normalized.key, 'ABC-1');
  assert.equal(normalized.summary, 'Fix login');
  assert.equal(normalized.description, 'Some description');
  assert.equal(normalized.issueType, 'Task');
  assert.equal(normalized.statusName, 'To Do');
  assert.equal(normalized.priority, 'High');
  assert.deepEqual(normalized.assignee, { accountId: 'u1', displayName: 'Alice' });
  assert.deepEqual(normalized.reporter, { accountId: 'u2', displayName: 'Bob' });
  assert.deepEqual(normalized.labels, ['bug', 'frontend']);
  assert.deepEqual(normalized.components, ['UI']);
});

test('normalizeIssue handles missing/null/malformed values', () => {
  const normalized = normalizeIssue({
    key: 'ABC-2',
    summary: '',
    description: null,
    issueType: null,
    status: null,
    priority: null,
    assignee: null,
    reporter: null,
    labels: /** @type {any} */ (null),
    components: /** @type {any} */ ('oops')
  });

  assert.equal(normalized.summary, '');
  assert.equal(normalized.description, null);
  assert.equal(normalized.issueType, null);
  assert.equal(normalized.statusName, null);
  assert.equal(normalized.priority, null);
  assert.equal(normalized.assignee, null);
  assert.equal(normalized.reporter, null);
  assert.deepEqual(normalized.labels, []);
  assert.deepEqual(normalized.components, []);
  assert.equal(normalized.descriptionWordCount, 0);
  assert.ok(normalized.missingData.includes('description'));
  assert.ok(normalized.missingData.includes('assignee'));
});

test('countWords counts whitespace-separated tokens', () => {
  assert.equal(countWords(''), 0);
  assert.equal(countWords('   '), 0);
  assert.equal(countWords('one two three'), 3);
  assert.equal(countWords(' one   two\nthree\tfour '), 4);
});

test('detectAcceptanceCriteriaSignal detects safeguarded signals', () => {
  assert.equal(detectAcceptanceCriteriaSignal(null), 'none');
  assert.equal(detectAcceptanceCriteriaSignal('No criteria here'), 'none');
  assert.equal(detectAcceptanceCriteriaSignal('Acceptance Criteria:\n- item'), 'label');
  assert.equal(detectAcceptanceCriteriaSignal('definition of done: all tests pass'), 'label');
  assert.equal(detectAcceptanceCriteriaSignal('AC: user can login'), 'label');
  assert.equal(detectAcceptanceCriteriaSignal('Given a user When they login Then they see dashboard'), 'gwt');
  assert.equal(detectAcceptanceCriteriaSignal('Given a user only'), 'none'); // only 1 token
  assert.equal(detectAcceptanceCriteriaSignal('It should work and must be fast'), 'none');
  assert.equal(detectAcceptanceCriteriaSignal('- bullet one\n- bullet two'), 'none');
});
