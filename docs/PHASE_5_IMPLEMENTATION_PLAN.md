# ReadyForge — Phase 5 Implementation Plan (UX & Reliability Hardening)

**Status:** Planning approved (documentation only). **No implementation authorized.**  
**Date:** 2026-12-14 (owner approval recorded)

## Owner approval (recorded)
Owner officially approved Phase 5 UX & Reliability Hardening (2026-12-14):
- Scope: UX & Reliability Hardening.
- P5-F1: Option A (disabled Copy/Post before analysis + "Run analysis first" helper). P5-F3 auto-run excluded.
- P5-F2, P5-F4, P5-F5, P5-F6, P5-F7 approved.
- No new Jira actions/permissions. P4-A2–A5 deferred. Phase 3 AI/LLM deferred.

## 1) Preconditions
- [x] Owner approval recorded.
- [ ] Separate explicit Phase 5 implementation authorization.

## 2) Approved implementation sequence

### P5-T1 — Frontend action visibility (P5-F1, Option A)
- Show Copy/Post actions before analysis.
- When analysis missing: disabled + helper "Run analysis first".
- When analysis present: enabled as today.
- Keep existing confirmation for post.

### P5-T2 — Rule details transparency (P5-F2)
- Render all rule results with pass/fail, severity, message.
- Show suggestion/evidence compactly.
- Keep summary counts.

### P5-T3 — Comment post UX hardening (P5-F4)
- After success, show comment ID and "posted" state.
- Disable immediate repost; require explicit "Post again" confirmation.
- Preserve existing explicit confirmation before any Jira write.

### P5-T4 — Error/empty-state polish (P5-F6)
- Map 401/403 to clear permission message.
- Keep existing loading/empty/error states consistent.

### P5-T5 — Backend action tests (P5-F5)
- Add tests for `postReadinessComment` validation/mapping/error handling.
- Mock Jira API/resolver dependencies.

### P5-T6 — Docs (P5-F7)
- Update README: setup, build, deploy, permissions (including `write:jira-work` breadth), usage, limitations.

### P5-T7 — Verification
- Run unit tests, typecheck, build, forge lint, forge build.
- Manual smoke (dev): KAN-2 load, disabled actions before analysis, run analysis, rule details visible, copy, post confirmation, repost guard, no duplicate post.

## 3) Excluded
- **P5-T(auto-run):** excluded (P5-F3 not approved).
- No new Jira actions/permissions. No P4-A2–A5. No AI/LLM. No UI redesign.

## 4) Estimated effort (solo dev)
- P5-T1/T2/T3/T4: 0.5–1 day
- P5-T5: 0.5 day
- P5-T6: small
- Total: ~1–1.5 days

## 5) Acceptance criteria
- Copy/Post visible before analysis but disabled with "Run analysis first" helper (Option A).
- Rule results visible and understandable.
- Post comment still requires explicit confirmation; session repost guard prevents accidental duplicate.
- No duplicate accidental post on repeated clicks.
- 401/403 errors show clear permission messaging.
- Existing flows pass regression.
- README complete.

## 6) Rollback
- Frontend-only changes can be reverted easily.
- No manifest/permission changes.
