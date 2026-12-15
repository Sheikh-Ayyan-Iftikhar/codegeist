# ReadyForge — Phase 5 Scope (UX & Reliability Hardening)

**Status:** Planning approved (documentation only). **No implementation authorized.**  
**Date:** 2026-12-14 (owner approval recorded)  
**Inputs:** Phase 1–4 v1 complete (see `PHASE_4_COMPLETION_REPORT.md`), existing codebase review.

## Owner approval (recorded)
Owner officially approved the Phase 5 UX & Reliability Hardening plan (2026-12-14):
1. Approve Phase 5 scope: UX & Reliability Hardening.
2. **P5-F1:** Option A — Show Copy Readiness Report and Post Readiness Comment buttons in disabled states before analysis, with "Run analysis first" helper text.
3. **P5-F3:** Auto-run analysis is excluded.
4. **P5-F2:** Approve rule-details transparency.
5. **P5-F4:** Approve session repost guard and explicit "Post again" confirmation.
6. **P5-F5:** Approve mocked backend action/resolver tests.
7. **P5-F6:** Approve error and empty-state improvements.
8. **P5-F7:** Approve README, setup, permission and limitations documentation.
9. No new Jira actions or permissions.
10. P4-A2–A5 remain deferred.
11. Phase 3 AI/LLM remains deferred.

## 1) Phase 5 objective
Improve ReadyForge’s usability, clarity, and reliability for the existing Phase 1–4 v1 workflow (view issue -> analyze -> copy/post report) without adding AI/LLM or expanding Jira mutation scope.

## 2) Confirmed baseline (must be preserved)
- Deterministic analysis engine R-001–R-009, D1 labels, D7 fail-safe.
- Resolvers: `getHealth`, `getIssue`, `analyzeIssue`, `postReadinessComment`.
- UI: Jira issue panel showing issue data, analysis, copy report, post comment with explicit confirmation.
- Permissions: `read:jira-work`, `write:jira-work` (broader than comment-only; code uses comment post only).
- P4-A6/P4-A1 manually verified on KAN-2 (comment ID 10000).

## 3) Known gaps / opportunities (verified)
- Copy/Post controls appear only after analysis result exists (UX sequencing limitation).
- Readiness result lacks compact rule-by-rule visibility (only failed rules shown).
- No session indication of "comment already posted" / repost guard.
- Limited frontend tests; backend action resolver has no unit/integration-style test with mocked Jira API.
- README is empty.

## 4) Approved Phase 5 features

| ID | Feature | Priority | Decision |
|---|---|---|---|
| P5-F1 | Show Copy/Post actions before analysis as disabled with "Run analysis first" helper text | High | **Approved (Option A)** |
| P5-F2 | Rule-details transparency: show all rule results (pass/fail) with severity, message, suggestion/evidence | High | **Approved** |
| P5-F3 | Auto-run analysis on load | — | **Excluded** |
| P5-F4 | Session repost guard: show posted comment ID; disable immediate repost; explicit "Post again" confirmation | Medium | **Approved** |
| P5-F5 | Mocked backend action/resolver tests for `postReadinessComment` and report formatter | High | **Approved** |
| P5-F6 | Error and empty-state improvements (clear 401/403 permission message, loading/empty consistency) | Low | **Approved** |
| P5-F7 | README, setup, permission, and limitations documentation | Medium | **Approved** |

## 5) Explicitly out of scope
- Auto-run analysis (P5-F3 excluded).
- Phase 3 AI/LLM (deferred).
- Phase 5 UI redesign / new design system / dashboard.
- P4-A2-A5 (deferred).
- New Jira mutations beyond existing comment post.
- Manifest permission expansion.
- Production deployment.
- Automatic/bulk Jira actions.

## 6) Deferred features (unchanged)

| Feature | Status |
|---|---|
| P4-A2 Add suggested labels | Deferred |
| P4-A3 Add suggested components | Deferred |
| P4-A4 Assign issue | Deferred |
| P4-A5 Transition issue | Deferred |
| Phase 3 AI/LLM | Deferred |

## 7) Success criteria (Phase 5)
- Copy/Post buttons visible before analysis but disabled with "Run analysis first" helper text.
- Deterministic analysis results are transparent (rule-level details).
- Post comment still requires explicit confirmation; session repost guard prevents accidental duplicates.
- Existing P4-A1/P4-A6 flows remain working.
- Added tests cover report/comment action paths.
- README documents setup, permissions (including `write:jira-work` breadth), and limitations.
