# ReadyForge — Phase 4 Testing Plan (Jira Actions & Management)

**Status:** Planning finalized (documentation only). **No implementation authorized.**  
**Date:** 2026-12-13

## 1) Goals
- Verify approved Jira actions (P4-A6, P4-A1) work correctly and safely.
- Verify no regression to Phase 1/2 deterministic analysis/read flows.
- Verify permission/validation/error handling.

## 2) Baseline (must remain green)
- Existing 26 unit tests.
- `npm run build`, `npm run typecheck`.
- `forge lint`, `forge build --no-verify`.

## 3) Test layers

### A. Unit — report formatter (P4-A6/A1)
- Formats READY/NEEDS ATTENTION/NOT READY/UNKNOWN results.
- Includes issue key, readiness, failed rule ids/messages/suggestions, timestamp.
- Handles missing evidence/suggestions safely.
- ADF comment body valid.

### B. Unit — validators
- invalid issue key rejected.
- missing confirmation/payload rejected.
- oversized content rejected.

### C. Unit — action service (mocked Jira API)
- success: POST comment returns id/url.
- 401/403 permission denied mapped safely.
- 404 issue not found.
- 409 conflict.
- 429 rate limited.
- 5xx/network error safe message.

### D. Integration-style resolver tests (mocked)
- `postReadinessComment` validates -> analyzes/fetches -> posts comment.
- does not alter analyzeIssue result.
- existing resolvers unaffected.

### E. Frontend/manual
- P4-A6 copy button copies expected report; fallback works.
- P4-A1 shows explicit confirmation before posting.
- button disabled while pending (duplicate prevention).
- success/error states visible.
- analysis panel still renders normally.

## 4) Manual Jira verification (only approved test issue)
- **Target:** KAN-2 (read-only precheck completed 2026-12-13: accessible, 0 comments visible, no restriction/lock indication, no existing ReadyForge test comments). Post only after explicit user confirmation during authorized implementation testing.
- Confirm comment appears once per confirmed action.
- Confirm issue fields unchanged.
- Confirm permission-denied behavior with insufficient scope/user (if testable).

## 5) Security/permission tests
- no action without confirmation.
- no unvalidated issue key.
- no secrets in logs/errors.
- no scope beyond approved minimum.

## 6) Exit criteria
- P4-A6/A1 pass tests.
- No Phase 1/2 regressions.
- Safe error handling for auth/not-found/rate-limit/conflict.
- Manifest scope change (if any) minimal, documented, verified.
