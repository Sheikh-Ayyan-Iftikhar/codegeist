import test from 'node:test';
import assert from 'node:assert/strict';

import { postReadinessCommentHandler } from '../../src/backend/actions/postReadinessComment.ts';

const sampleIssue = { key: 'KAN-2', summary: 'x', description: 'desc', issueType: 'Task', status: { name: 'To Do' }, priority: 'Medium', assignee: null, reporter: null, labels: [], components: [] };
const sampleAnalysis = {
  issueKey: 'KAN-2',
  readiness: 'READY',
  summary: { total: 9, passed: 8, failed: 1, critical: 0, warning: 0, info: 1 },
  results: [],
  errors: [],
  meta: { engineVersion: 'phase2-v1', analyzedAt: '2026-01-01T00:00:00.000Z', source: 'jira-issue' }
};

function normalizeIssueKey(value) {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim().toUpperCase();
  return /^[A-Z][A-Z0-9_]+-\d+$/.test(trimmed) ? trimmed : null;
}

function makeDeps(overrides = {}) {
  const calls = { request: 0, fetch: 0 };
  const deps = {
    normalizeIssueKeyFn: normalizeIssueKey,
    fetchIssueFn: async (key) => { calls.fetch++; return { ...sampleIssue, key }; },
    analyzeFn: () => sampleAnalysis,
    formatFn: () => ({ type: 'doc', version: 1, content: [] }),
    requestJiraFn: async () => { calls.request++; return { ok: true, status: 201, json: async () => ({ id: '10000' }) }; },
    ...overrides
  };
  return { deps, calls };
}

test('postReadinessCommentHandler rejects missing issue key', async () => {
  const { deps } = makeDeps();
  await assert.rejects(() => postReadinessCommentHandler({ payload: { confirm: true } }, deps), /Missing or invalid issue key/);
});

test('postReadinessCommentHandler rejects invalid issue key', async () => {
  const { deps } = makeDeps();
  await assert.rejects(() => postReadinessCommentHandler({ payload: { issueKey: 'bad key', confirm: true } }, deps), /Missing or invalid issue key/);
});

test('postReadinessCommentHandler requires explicit confirmation', async () => {
  const { deps, calls } = makeDeps();
  await assert.rejects(() => postReadinessCommentHandler({ payload: { issueKey: 'KAN-2', confirm: false } }, deps), /Explicit confirmation is required/);
  assert.equal(calls.fetch, 0);
  assert.equal(calls.request, 0);
});

test('postReadinessCommentHandler posts comment and returns structured response', async () => {
  const { deps, calls } = makeDeps({
    requestJiraFn: async (key, body) => { calls.request++; assert.equal(key, 'KAN-2'); assert.equal(body.type, 'doc'); return { ok: true, status: 201, json: async () => ({ id: '10000' }) }; }
  });
  const res = await postReadinessCommentHandler({ payload: { issueKey: 'KAN-2', confirm: true } }, deps);
  assert.deepEqual(res, {
    ok: true,
    action: 'postReadinessComment',
    issueKey: 'KAN-2',
    commentId: '10000',
    message: 'Readiness report comment posted to Jira.',
    analysis: { readiness: 'READY', summary: sampleAnalysis.summary }
  });
  assert.equal(calls.fetch, 1);
  assert.equal(calls.request, 1);
});

test('postReadinessCommentHandler maps 403 permission error', async () => {
  const { deps } = makeDeps({ requestJiraFn: async () => ({ ok: false, status: 403, json: async () => ({ errorMessages: ['Forbidden'] }) }) });
  await assert.rejects(() => postReadinessCommentHandler({ payload: { issueKey: 'KAN-2', confirm: true } }, deps), /Permission denied for Jira comment action \(403\)/);
});

test('postReadinessCommentHandler maps 401 permission error', async () => {
  const { deps } = makeDeps({ requestJiraFn: async () => ({ ok: false, status: 401, json: async () => ({}) }) });
  await assert.rejects(() => postReadinessCommentHandler({ payload: { issueKey: 'KAN-2', confirm: true } }, deps), /Permission denied for Jira comment action \(401\)/);
});

test('postReadinessCommentHandler maps 404 not found', async () => {
  const { deps } = makeDeps({ requestJiraFn: async () => ({ ok: false, status: 404, json: async () => ({}) }) });
  await assert.rejects(() => postReadinessCommentHandler({ payload: { issueKey: 'KAN-2', confirm: true } }, deps), /Issue not found/);
});

test('postReadinessCommentHandler maps 409 conflict', async () => {
  const { deps } = makeDeps({ requestJiraFn: async () => ({ ok: false, status: 409, json: async () => ({}) }) });
  await assert.rejects(() => postReadinessCommentHandler({ payload: { issueKey: 'KAN-2', confirm: true } }, deps), /conflict \(409\)/);
});

test('postReadinessCommentHandler maps 429 rate limit', async () => {
  const { deps } = makeDeps({ requestJiraFn: async () => ({ ok: false, status: 429, json: async () => ({}) }) });
  await assert.rejects(() => postReadinessCommentHandler({ payload: { issueKey: 'KAN-2', confirm: true } }, deps), /rate limit reached \(429\)/);
});
