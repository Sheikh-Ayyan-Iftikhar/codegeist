# ReadyForge — Phase 5 Architecture Plan (UX & Reliability Hardening)

**Status:** Planning approved (documentation only). **No implementation authorized.**  
**Date:** 2026-12-14 (owner approval recorded)

## Owner approval (recorded)
Owner officially approved Phase 5 UX & Reliability Hardening (2026-12-14). Key architecture-impacting decisions:
- P5-F1: **Option A** — show Copy/Post buttons disabled before analysis with "Run analysis first" helper text.
- P5-F3: **Auto-run analysis excluded.**
- P5-F2/P5-F4/P5-F5/P5-F6/P5-F7 approved.
- No new Jira actions or permissions. P4-A2–A5 deferred. Phase 3 AI/LLM deferred.

## 1) Existing architecture (confirmed)
- Frontend: single `src/frontend/App.tsx` panel; loads issue via bridge context + `getIssue`; runs `analyzeIssue`; copies report locally; posts comment via `postReadinessComment`.
- Backend: `src/backend/index.ts` resolvers (`getHealth`, `getIssue`, `analyzeIssue`, `postReadinessComment`); `analysis/*` engine; `actions/reportFormatter.ts`.
- Shared types: `issue.ts`, `analysis.ts`, `actions.ts`, `health.ts`.
- Manifest: `read:jira-work`, `write:jira-work` (no change planned).

## 2) Design constraints
- No new Jira mutations.
- No manifest permission changes.
- No AI/LLM.
- No major UI redesign; small additive improvements in existing panel.
- Preserve existing resolver contracts.
- No auto-run analysis (P5-F3 excluded).

## 3) Approved UI architecture (minimal)

```text
App.tsx (existing)
  Issue load (existing)
  Readiness section
    - Run/Re-run analysis button (existing)
    - [P5-F1A] Copy/Post action buttons visible but disabled until analysis ready
      + helper text: "Run analysis first"
    - [P5-F2] rule results list (all rules, pass/fail, severity, message, suggestion/evidence)
    - [P5-F6] clearer status/error/empty states
  Actions
    - Copy report (enabled after analysis) (existing behavior)
    - Post comment (enabled after analysis; explicit confirmation)
    - [P5-F4] after success: show comment ID; disable immediate repost; explicit "Post again" confirmation
```

## 4) Component impact

| Area | Change | Notes |
|---|---|---|
| `src/frontend/App.tsx` | modify (contained) | disabled action visibility, helper text, rule details, post guard, error copy |
| `src/frontend/components/*` | optional/new only if needed | avoid unnecessary refactor; prefer small extraction only for readability |
| `src/backend/*` | no functional change expected | existing endpoints sufficient |
| `src/shared/types/*` | no change expected | existing AnalysisResult already contains rule details |
| `manifest.yml` | no change | none |

## 5) Data flow changes (approved)
- **P5-F1A:** no new data flow; render disabled buttons when `!analysis` with "Run analysis first" helper.
- **P5-F2:** render `analysis.results` (all rules) with pass/fail; compact suggestion/evidence display.
- **P5-F4:** store `lastPostedCommentId`/posted state in component state; disable direct post after success and require explicit "Post again" confirmation.
- **P5-F6:** map 401/403 to clear permission-denied copy.
- **P5-F3:** excluded (no auto-run on load).

## 6) Backend/test architecture (P5-F5)
- Add resolver-level tests for `postReadinessComment` using mocked `@forge/api` (or extracted handler logic) to verify:
  - confirm required
  - invalid key rejected
  - success maps response
  - 401/403/404/429 mapped
- Keep/extend report formatter tests as needed.

## 7) Non-goals
- No new Forge modules.
- No storage.
- No Jira issue editing.
- No AI.
- No auto-run analysis.
- No new permissions/actions.
