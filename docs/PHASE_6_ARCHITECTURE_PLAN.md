# ReadyForge — Phase 6 Architecture/Operations Plan (Deployment & Live Jira Verification)

**Status:** Planning only. No deployment/install/commit/push/live mutation authorized.

## 1) Deployment target (existing)
- Forge app: `readyforge-app` (`ari:cloud:ecosystem::app/07fe5eec-9d9d-4215-8ecb-15108efa14ae`)
- Environment: `development`
- Site: `sheikh-ayyan.atlassian.net` (Jira)
- Existing install: development, version 3.0.0 (Phase 4 deployment), Up-to-date as of last check
- Issue panel: `jira:issuePanel` resource `static/readyforge`
- Backend: single resolver function `backend/index.handler`

## 2) Change package to deploy (current working tree)
### Phase 4 functional package (already deployed earlier as v3.0.0, but code uncommitted)
- `manifest.yml` permission add: `write:jira-work` (required for comment endpoint)
- `src/backend/index.ts` adds `postReadinessComment` resolver
- `src/backend/actions/reportFormatter.ts` (new)
- `src/shared/types/actions.ts` (new)
- `src/frontend/App.tsx` adds analysis + copy + post comment UI baseline
- `tests/unit/reportFormatter.test.mjs` (new)

### Phase 5 hardening package (not deployed)
- `src/frontend/App.tsx` (disabled actions before analysis, rule-details transparency, repost guard, clearer 401/403/error states)
- `src/backend/index.ts` + `src/backend/actions/postReadinessComment.ts` (handler extraction, same behavior/contract)
- `tests/unit/postReadinessComment.test.mjs` (new)
- `README.md` (docs)

### Overlap (cannot be cleanly separated by file)
- `src/frontend/App.tsx`, `src/backend/index.ts` contain both Phase 4 and Phase 5 edits.

## 3) Recommended release architecture/strategy
- **Single deployment package** for the current working tree (Phase 4+5 together) after owner approval.
- Rationale: mixed-file overlap makes clean Phase 4/5 runtime separation risky; Phase 5 is audit-PASS and includes Phase 4 behavior.
- Do not deploy partial file subsets.

## 4) Permission verification (`write:jira-work`)
- Current manifest scope: `read:jira-work`, `write:jira-work`.
- `write:jira-work` is broader than comment-only (issue create/edit/delete/worklogs by scope capability).
- Code uses only comment POST (`POST /rest/api/3/issue/{issueIdOrKey}/comment`) with explicit confirmation.
- Phase 5 did not change scopes. No new scopes allowed in Phase 6.
- Owner must explicitly re-acknowledge scope breadth before any install/upgrade.

## 5) Safe execution gates
| Gate | Action | Owner authorization |
|---|---|---|
| G1 | Working-tree audit/classification | Required before commit/deploy planning moves to execution |
| G2 | Local validation (tests/typecheck/build/forge lint/build) | Required before deploy |
| G3 | Forge deploy to development | **Explicit required** |
| G4 | Forge install --upgrade with --confirm-scopes (dev) | **Explicit required** (scope acceptance) |
| G5 | Live KAN-2 read-only verification | **Explicit required** |
| G6 | Live KAN-2 comment post verification | **Explicit required at action time** (Jira mutation) |
| G7 | Git commit | **Explicit required** |
| G8 | Git push | **Explicit required separately** |

## 6) Runtime verification architecture
- Read path: Jira panel -> `getIssue` / `analyzeIssue` -> deterministic engine -> UI.
- Copy path: UI local clipboard only (no Jira mutation).
- Write path (only): UI explicit confirmation -> `postReadinessComment` -> `POST /rest/api/3/issue/{issueIdOrKey}/comment` via `asUser()`.
- Expected live verification order: getHealth (resolver) -> getIssue -> analyzeIssue -> copy -> post comment (confirmed).

## 7) Rollback/recovery model
- **UI/code regression:** redeploy previous known-good version (requires owner auth) or fix-forward.
- **Comment post created by test:** manual Jira deletion by owner (cannot be undone by app); avoid duplicates via confirmation.
- **Install/upgrade issue:** re-run install upgrade after confirming scopes; do not add scopes.
- **Bad commit:** revert commit locally (no force push) only with owner approval.
