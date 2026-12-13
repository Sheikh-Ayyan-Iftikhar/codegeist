import test from 'node:test';
import assert from 'node:assert/strict';

// Node 26+ can import .ts when using --experimental-strip-types (used by test runner invocation).
import { extractDescription, mapIssueResponse, normalizeIssueKey } from '../../src/backend/jiraIssue.ts';

test('normalizeIssueKey validates and normalizes Jira issue keys', () => {
  assert.equal(normalizeIssueKey('abc-123'), 'ABC-123');
  assert.equal(normalizeIssueKey(' A1-2 '), 'A1-2');
  assert.equal(normalizeIssueKey('not-a-key'), null);
  assert.equal(normalizeIssueKey('123-ABC'), null);
  assert.equal(normalizeIssueKey(''), null);
  assert.equal(normalizeIssueKey(null), null);
});

test('extractDescription renders supported ADF nodes to readable text', () => {
  const adf = {
    type: 'doc',
    content: [
      { type: 'heading', attrs: { level: 2 }, content: [{ type: 'text', text: 'Summary' }] },
      {
        type: 'paragraph',
        content: [
          { type: 'text', text: 'Hello ' },
          { type: 'text', text: 'world' },
          { type: 'hardBreak' },
          { type: 'text', text: 'Next line' }
        ]
      },
      {
        type: 'bulletList',
        content: [
          {
            type: 'listItem',
            content: [
              { type: 'paragraph', content: [{ type: 'text', text: 'First' }] },
              {
                type: 'orderedList',
                content: [
                  { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Nested' }] }] }
                ]
              }
            ]
          },
          { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Second' }] }] }
        ]
      }
    ]
  };

  const text = extractDescription(adf);
  assert.ok(text);
  assert.match(text, /Summary/);
  assert.match(text, /Hello world/);
  assert.match(text, /Next line/);
  assert.match(text, /- First/);
  assert.match(text, /1\. Nested/);
  assert.match(text, /- Second/);
});

test('extractDescription handles empty/unsupported ADF safely', () => {
  assert.equal(extractDescription(null), null);
  assert.equal(extractDescription(''), null);
  assert.equal(extractDescription({ type: 'doc', content: [] }), null);
  assert.equal(extractDescription({ type: 'doc', content: [{ type: 'paragraph', content: [] }] }), null);
  // unknown object (not ADF doc) should not leak JSON
  assert.equal(extractDescription({ foo: 'bar' }), null);
});

test('mapIssueResponse maps valid Jira issue and normalizes missing optional fields', () => {
  const issue = mapIssueResponse(
    {
      key: 'abc-1',
      fields: {
        summary: 'Test issue',
        description: { type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Desc' }] }] },
        issuetype: { name: 'Task' },
        status: { name: 'To Do', statusCategory: { name: 'To Do' } },
        priority: { name: 'High' },
        assignee: { accountId: 'u1', displayName: 'Alice' },
        reporter: null,
        labels: ['a', 'b'],
        components: [{ name: 'UI' }]
      }
    },
    'ABC-1'
  );

  assert.equal(issue.key, 'ABC-1');
  assert.equal(issue.summary, 'Test issue');
  assert.equal(issue.description, 'Desc');
  assert.equal(issue.issueType, 'Task');
  assert.deepEqual(issue.status, { name: 'To Do', category: 'To Do' });
  assert.equal(issue.priority, 'High');
  assert.deepEqual(issue.assignee, { accountId: 'u1', displayName: 'Alice' });
  assert.equal(issue.reporter, null);
  assert.deepEqual(issue.labels, ['a', 'b']);
  assert.deepEqual(issue.components, ['UI']);
});

test('mapIssueResponse throws explicit errors for invalid/malformed payloads', () => {
  assert.throws(() => mapIssueResponse(null, 'ABC-1'), /Invalid Jira issue response/);
  assert.throws(() => mapIssueResponse({}, 'ABC-1'), /missing fields|missing issue key|Invalid/);
  assert.throws(() => mapIssueResponse({ key: 'ABC-1', fields: {} }, 'ABC-1'), /missing summary/);
  assert.throws(
    () => mapIssueResponse({ key: 'ABC-1', fields: { summary: 'Ok', labels: 'nope' } }, 'ABC-1'),
    /malformed labels/
  );
  assert.throws(
    () => mapIssueResponse({ key: 'ABC-1', fields: { summary: 'Ok', assignee: 'nope' } }, 'ABC-1'),
    /malformed assignee/
  );
});
