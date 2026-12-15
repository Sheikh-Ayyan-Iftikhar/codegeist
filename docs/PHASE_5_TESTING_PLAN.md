# ReadyForge — Phase 5 Testing Plan

**Status:** Planning approved (documentation only). **No implementation authorized.**  
**Date:** 2026-12-14 (owner approval recorded)

## Owner approval (recorded)
Phase 5 UX & Reliability Hardening approved. P5-F1 Option A (disabled actions + "Run analysis first"), P5-F2, P5-F4, P5-F5, P5-F6, P5-F7 approved. P5-F3 auto-run excluded. No new Jira actions/permissions; P4-A2–A5 and Phase 3 AI/LLM deferred.

## 1) Baseline (must remain green)
- 29 existing unit tests.
- `npm run typecheck`
- `npm run build`
- `forge lint`
- `forge build --no-verify`

## 2) New/updated tests

### Frontend/manual smoke (primary)
- KAN-2 loads issue details.
- **P5-F1A:** Copy/Post buttons visible but disabled before analysis, with "Run analysis first" helper text.
- Run/Re-run analysis works; no duplicate concurrent requests.
- **P5-F2:** Rule results list shows pass/fail rules with severity/message (and suggestion/evidence where present).
- Copy report works after analysis.
- Post comment still requires explicit confirmation.
- **P5-F4:** After successful post, comment ID shown; immediate repost disabled; explicit "Post again" confirmation required.
- **P5-F6:** 401/403 shows permission-denied message; loading/empty/error states remain clear.
- **P5-F3 excluded:** no auto-run on load.

### Backend unit tests (P5-F5)
- `postReadinessComment` rejects missing/invalid key.
- rejects `confirm !== true`.
- success path returns structured response (mocked Jira/analysis).
- maps 401/403/404/409/429 to safe errors.

### Regression
- `getIssue`/`analyzeIssue` behavior unchanged.
- R-001–R-009 results unchanged.
- P4-A6/P4-A1 still function.

## 3) Manual Jira checks (dev, authorized only)
- KAN-2: run analysis and copy report.
- Post comment only when explicitly requested/confirmed (do not post during routine tests unless authorized).

## 4) Exit criteria
- All baseline tests pass.
- New action tests pass.
- No regression in Phase 1–4 flows.
- UX limitation (hidden actions before analysis) resolved by Option A.
- Session repost guard verified.
